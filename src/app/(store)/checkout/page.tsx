import { CheckoutView } from "@/components/store/checkout-view";
import { StoreShell } from "@/components/store/store-shell";
import { resolveStorefront } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout — Toko Osing",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const params = await searchParams;
  const state = await resolveStorefront(params.demo);

  return (
    <StoreShell
      spec={state.spec}
      decision={state.decision}
      features={state.features}
      mode={state.mode}
      demoKey={state.demoKey}
      sessionId={state.sessionId}
    >
      <CheckoutView spec={state.spec} demoKey={state.demoKey} sessionId={state.sessionId} />
    </StoreShell>
  );
}
