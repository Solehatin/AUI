import "server-only";

import { cookies } from "next/headers";
import {
  DEMO_PROFILES,
  FeatureVector,
  NEUTRAL_UI_SPEC,
  UISpec,
} from "./domain";
import { classifyFeatures, classifySession, getSessionFeatures } from "./classify";
import { SESSION_COOKIE } from "./session";
import type { DecisionResult } from "./types";

export interface StorefrontState {
  mode: "demo" | "live" | "neutral";
  demoKey: string | null;
  sessionId: string | null;
  decision: DecisionResult | null;
  features: FeatureVector;
  spec: UISpec;
}

export async function resolveStorefront(demoParam?: string | null): Promise<StorefrontState> {
  const demoKey =
    demoParam && Object.prototype.hasOwnProperty.call(DEMO_PROFILES, demoParam) ? demoParam : null;

  if (demoKey) {
    const features = DEMO_PROFILES[demoKey];
    const decision = await classifyFeatures(features);
    return {
      mode: "demo",
      demoKey,
      sessionId: null,
      decision,
      features,
      spec: decision.uiSpec,
    };
  }

  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value ?? null;

  if (sessionId) {
    try {
      const decision = await classifySession(sessionId);
      const features = await getSessionFeatures(sessionId);
      return {
        mode: "live",
        demoKey: null,
        sessionId,
        decision,
        features,
        spec: decision.uiSpec,
      };
    } catch {
      // Sesi lama / cookie tidak valid: lanjut dengan UI netral.
    }
  }

  return {
    mode: "neutral",
    demoKey: null,
    sessionId: null,
    decision: null,
    features: {},
    spec: NEUTRAL_UI_SPEC,
  };
}

export function demoQuery(demoKey: string | null | undefined) {
  return demoKey ? `?demo=${encodeURIComponent(demoKey)}` : "";
}

export function withDemo(path: string, demoKey: string | null | undefined) {
  return `${path}${demoQuery(demoKey)}`;
}
