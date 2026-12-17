import { prisma } from "../src/lib/db";
import { RULE_DEFINITIONS, UI_CLASSES } from "../src/lib/domain";
import { crossValidateNaiveBayes } from "../src/lib/ml/naive-bayes";
import { generateSyntheticData } from "../src/lib/ml/synthetic";

const DEMO_PREFIX = "P-DEMO-";

const demoParticipants = [
  {
    code: `${DEMO_PREFIX}0001`,
    profile: {
      ageGroup: ">40",
      gender: "Perempuan",
      education: "SMA/SMK",
      income: "1-3 juta",
      digitalExperience: "Rendah",
      userStatus: "Baru",
    },
    preferences: {
      layoutRating: 4,
      fontRating: 5,
      colorRating: 5,
      navRating: 5,
      preferredLayout: "List",
      preferredFont: "Besar",
      preferredColor: "Kontras tinggi",
      preferredNav: "Bawah",
      prototypeRatings: {
        Senior_Simple: 5,
        Young_Interactive: 2,
        Mature_Efficient: 3,
        Young_Guided: 3,
      },
    },
    session: {
      deviceType: "Mobile",
      networkQuality: "Sedang",
      clicks: 8,
      durationSec: 420,
      frequency: 1,
      pagesVisited: ["/shop", "/shop/batik-gajah-oling", "/cart"],
      navPattern: "Linear",
    },
    prediction: {
      classKey: "Senior_Simple",
      confidence: 0.86,
      probabilities: {
        Senior_Simple: 0.86,
        Young_Interactive: 0.05,
        Mature_Efficient: 0.06,
        Young_Guided: 0.03,
      },
      fallback: false,
    },
    feedback: { ease: 5, comfort: 5, satisfaction: 5, trust: 4, intentionToBuy: 4 },
  },
  {
    code: `${DEMO_PREFIX}0002`,
    profile: {
      ageGroup: "18-25",
      gender: "Laki-laki",
      education: "S1",
      income: "1-3 juta",
      digitalExperience: "Tinggi",
      userStatus: "Lama",
    },
    preferences: {
      layoutRating: 5,
      fontRating: 4,
      colorRating: 5,
      navRating: 4,
      preferredLayout: "Grid",
      preferredFont: "Kecil",
      preferredColor: "Gelap",
      preferredNav: "Atas",
      prototypeRatings: {
        Senior_Simple: 2,
        Young_Interactive: 5,
        Mature_Efficient: 3,
        Young_Guided: 3,
      },
    },
    session: {
      deviceType: "Mobile",
      networkQuality: "Cepat",
      clicks: 34,
      durationSec: 980,
      frequency: 4,
      pagesVisited: ["/shop", "/shop/kopi-arabika-ijen", "/shop/keripik-talas", "/cart", "/checkout"],
      navPattern: "Eksploratif",
    },
    prediction: {
      classKey: "Young_Interactive",
      confidence: 0.91,
      probabilities: {
        Senior_Simple: 0.02,
        Young_Interactive: 0.91,
        Mature_Efficient: 0.05,
        Young_Guided: 0.02,
      },
      fallback: false,
    },
    feedback: { ease: 4, comfort: 4, satisfaction: 5, trust: 4, intentionToBuy: 5 },
  },
  {
    code: `${DEMO_PREFIX}0003`,
    profile: {
      ageGroup: "26-40",
      gender: "Laki-laki",
      education: "S2/S3",
      income: "5-10 juta",
      digitalExperience: "Tinggi",
      userStatus: "Lama",
    },
    preferences: {
      layoutRating: 5,
      fontRating: 4,
      colorRating: 4,
      navRating: 5,
      preferredLayout: "Grid",
      preferredFont: "Sedang",
      preferredColor: "Terang",
      preferredNav: "Breadcrumb",
      prototypeRatings: {
        Senior_Simple: 2,
        Young_Interactive: 3,
        Mature_Efficient: 5,
        Young_Guided: 3,
      },
    },
    session: {
      deviceType: "Desktop",
      networkQuality: "Cepat",
      clicks: 18,
      durationSec: 640,
      frequency: 3,
      pagesVisited: ["/shop", "/shop/madu-hutan-ijen", "/shop/teh-herbal-banyuwangi", "/cart"],
      navPattern: "Pencarian",
    },
    prediction: {
      classKey: "Mature_Efficient",
      confidence: 0.78,
      probabilities: {
        Senior_Simple: 0.05,
        Young_Interactive: 0.12,
        Mature_Efficient: 0.78,
        Young_Guided: 0.05,
      },
      fallback: false,
    },
    feedback: { ease: 5, comfort: 4, satisfaction: 4, trust: 5, intentionToBuy: 4 },
  },
];

async function main() {
  console.log("Seeding UI classes...");
  for (const profile of UI_CLASSES) {
    await prisma.uIClass.upsert({
      where: { key: profile.key },
      update: {
        name: profile.name,
        description: profile.description,
        prior: profile.prior,
        uiSpec: JSON.stringify(profile.uiSpec),
        active: true,
      },
      create: {
        key: profile.key,
        name: profile.name,
        description: profile.description,
        prior: profile.prior,
        uiSpec: JSON.stringify(profile.uiSpec),
      },
    });
  }

  console.log("Seeding rules...");
  for (const rule of RULE_DEFINITIONS) {
    const existing = await prisma.rule.findFirst({ where: { name: rule.name } });
    const data = {
      name: rule.name,
      priority: rule.priority,
      conditions: JSON.stringify(rule.conditions),
      overrides: JSON.stringify(rule.overrides),
      rationale: rule.rationale,
      active: true,
    };
    if (existing) {
      await prisma.rule.update({ where: { id: existing.id }, data });
    } else {
      await prisma.rule.create({ data });
    }
  }

  console.log("Generating synthetic dataset...");
  await prisma.datasetRecord.deleteMany({ where: { source: "synthetic" } });
  const synthetic = generateSyntheticData({ n: 600, s: 0.5, noise: 0.1, seed: 2026 });
  await prisma.datasetRecord.createMany({
    data: synthetic.map((record) => ({
      source: "synthetic",
      features: JSON.stringify(record.features),
      label: record.label,
      rating: record.rating,
    })),
  });

  console.log("Training Naive Bayes...");
  const nbRecords = synthetic.map((record) => ({ features: record.features, label: record.label }));
  const cv = crossValidateNaiveBayes(nbRecords, {
    classes: UI_CLASSES.map((profile) => profile.key),
    folds: 10,
    threshold: 0.6,
    alpha: 1,
    priorWeight: 10,
    priors: Object.fromEntries(UI_CLASSES.map((profile) => [profile.key, profile.prior])),
  });

  const modelName = "nb-seed-v1";
  const existingModel = await prisma.modelVersion.findFirst({ where: { name: modelName } });
  const modelData = {
    name: modelName,
    algorithm: "naive-bayes",
    config: JSON.stringify({
      n: synthetic.length,
      s: 0.5,
      noise: 0.1,
      seed: 2026,
      alpha: 1,
      priorWeight: 10,
      folds: 10,
      threshold: 0.6,
    }),
    metrics: JSON.stringify({ ...cv.metrics, predictions: cv.predictions }),
    artifact: JSON.stringify(cv.model),
  };
  if (existingModel) {
    await prisma.modelVersion.update({ where: { id: existingModel.id }, data: modelData });
  } else {
    await prisma.modelVersion.create({ data: modelData });
  }

  console.log("Seeding demo participants...");
  await prisma.participant.deleteMany({ where: { code: { startsWith: DEMO_PREFIX } } });

  for (const demo of demoParticipants) {
    const participant = await prisma.participant.create({
      data: {
        code: demo.code,
        consent: true,
        ...demo.profile,
        preferences: {
          create: {
            ...demo.preferences,
            prototypeRatings: JSON.stringify(demo.preferences.prototypeRatings),
          },
        },
      },
    });

    const session = await prisma.session.create({
      data: {
        participantId: participant.id,
        ...demo.session,
        pagesVisited: JSON.stringify(demo.session.pagesVisited),
        endedAt: new Date(),
      },
    });

    await prisma.prediction.create({
      data: {
        sessionId: session.id,
        classKey: demo.prediction.classKey,
        confidence: demo.prediction.confidence,
        probabilities: JSON.stringify(demo.prediction.probabilities),
        fallback: demo.prediction.fallback,
        explanation: JSON.stringify(
          [
            { feature: "IP1", label: "Kelompok usia", value: demo.profile.ageGroup, direction: "mendukung" },
            { feature: "IP5", label: "Pengalaman digital", value: demo.profile.digitalExperience, direction: "mendukung" },
          ],
        ),
      },
    });

    await prisma.feedback.create({
      data: {
        participantId: participant.id,
        sessionId: session.id,
        ...demo.feedback,
      },
    });

    await prisma.interactionEvent.createMany({
      data: [
        { sessionId: session.id, type: "page_view", page: "/shop" },
        { sessionId: session.id, type: "click", page: "/shop", target: "product_card" },
        { sessionId: session.id, type: "page_view", page: demo.session.pagesVisited[1] ?? "/shop" },
      ],
    });
  }

  console.log("Seed selesai.");
  console.log("Model metrics:", cv.metrics);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
