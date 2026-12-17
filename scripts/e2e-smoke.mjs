/**
 * Smoke test end-to-end untuk AUI Research Workbench.
 *
 * Prasyarat:
 *   1. Aplikasi berjalan (npm run dev atau npm run start).
 *   2. playwright-core terpasang (devDependency).
 *   3. Chrome/Edge tersedia. Set CHROME_PATH bila lokasinya berbeda.
 *
 * Jalankan:
 *   set BASE_URL=http://localhost:3000 && npm run test:e2e
 */
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const candidates = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const executablePath = candidates.find((candidate) => existsSync(candidate));
if (!executablePath) {
  console.error("Chrome/Edge tidak ditemukan. Set CHROME_PATH ke executable browser.");
  process.exit(1);
}

const errors = [];
const failedRequests = [];

function log(step) {
  console.log(`✓ ${step}`);
}

const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({ viewport: { width: 1360, height: 900 } });
const page = await context.newPage();

page.on("console", (message) => {
  if (message.type() === "error") {
    const text = message.text();
    const location = message.location();
    if (!text.includes("favicon") && !location.url?.endsWith("/favicon.ico")) {
      errors.push(location.url ? `${text} (${location.url})` : text);
    }
  }
});
page.on("response", (response) => {
  if (response.status() >= 400) {
    failedRequests.push(`${response.status()} ${response.url()}`);
  }
});

try {
  // ---------- Respondent wizard ----------
  await page.goto(`${BASE}/participate`, { waitUntil: "networkidle" });
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: /Saya setuju, mulai/ }).click();
  await page.getByRole("heading", { name: "Tentang Anda" }).waitFor();
  log("consent step");

  await page.selectOption("#ageGroup", "18-25");
  await page.selectOption("#gender", "Perempuan");
  await page.selectOption("#education", "SMA/SMK");
  await page.selectOption("#income", "<1 juta");
  await page.selectOption("#digitalExperience", "Rendah");
  await page.selectOption("#userStatus", "Baru");
  await page.getByRole("button", { name: /^Lanjut/ }).click();
  await page.getByRole("heading", { name: "Preferensi Anda" }).waitFor();
  log("profile step");

  await page.getByRole("button", { name: /^Daftar/ }).click();
  await page.getByRole("button", { name: /Teks sedang/ }).click();
  await page.getByRole("button", { name: /^Hangat/ }).click();
  await page.getByRole("button", { name: /^Navigasi bawah/ }).click();

  for (const label of [
    "Kesesuaian Tata letak produk",
    "Kesesuaian Ukuran teks",
    "Kesesuaian Tema warna",
    "Kesesuaian Gaya navigasi",
  ]) {
    await page
      .locator(`[role="radiogroup"][aria-label="${label}"] button[aria-label="5 dari 5"]`)
      .click();
  }

  await page.getByRole("button", { name: /Simpan & lihat hasil/ }).click();
  await page.getByRole("heading", { name: "Profil Anda tersimpan." }).waitFor({ timeout: 20000 });
  const classText = await page.locator("h2").first().textContent();
  log(`prediction rendered: ${classText?.trim()}`);

  const code = await page.locator(".font-mono.font-semibold").first().textContent();
  console.log(`  participant code: ${code}`);

  await page.getByRole("link", { name: /Masuk ke toko adaptif/ }).click();
  await page.waitForURL(/\/shop/);
  await page.locator("#katalog").waitFor();
  const theme = await page.locator("[data-aui-theme]").first().getAttribute("data-aui-theme");
  const modeLabel = await page.locator("text=/Sesi aktif/").first().textContent();
  log(`store live mode, theme=${theme}, label=${modeLabel?.trim()}`);
  if (!theme) throw new Error("Tema adaptif tidak ditemukan di /shop.");

  // ---------- Cart & checkout ----------
  await page.getByRole("button", { name: /^Tambah / }).first().click();
  await page.waitForTimeout(300);
  await page.getByRole("link", { name: /Keranjang/ }).first().click();
  await page.waitForURL(/\/cart/);
  await page.getByRole("heading", { name: /produk siap dipesan/ }).waitFor();
  log("cart page");

  await page.getByRole("link", { name: /Lanjut ke checkout/ }).click();
  await page.waitForURL(/\/checkout/);
  await page.locator("#name").fill("Responden Uji");
  await page.locator("#phone").fill("081234567890");
  await page.locator("#city").fill("Banyuwangi");
  await page.locator("#address").fill("Jalan Uji No. 1");
  await page.locator("#postal").fill("68411");
  await page.getByRole("button", { name: /Buat pesanan/ }).click();
  await page.getByRole("heading", { name: "Pesanan dibuat!" }).waitFor({ timeout: 15000 });
  log("checkout success");

  // ---------- Feedback ----------
  await page.getByRole("link", { name: /Beri feedback/ }).click();
  await page.waitForURL(/\/feedback/);
  await page.getByRole("heading", { name: /Bagaimana pengalaman Anda/ }).waitFor();
  const ratingGroups = page.locator('[role="radiogroup"]');
  const groupCount = await ratingGroups.count();
  for (let index = 0; index < groupCount; index += 1) {
    await ratingGroups.nth(index).locator('button[aria-label="5 dari 5"]').click();
  }
  await page.locator("#comment").fill("Tampilan jelas dan mudah diikuti.");
  await page.getByRole("button", { name: /Kirim feedback/ }).click();
  await page.getByRole("heading", { name: "Terima kasih!" }).waitFor({ timeout: 15000 });
  log(`feedback submitted (${groupCount} dimensi)`);

  // ---------- Adaptive explainability panel ----------
  await page.goto(`${BASE}/shop`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Mengapa tampilan ini?" }).click();
  await page.getByRole("dialog").waitFor();
  const posterior = await page.getByRole("dialog").locator("text=Probabilitas posterior").count();
  if (posterior === 0) throw new Error("Panel penjelasan tidak memuat posterior.");
  await page.keyboard.press("Escape");
  log("explainability panel");

  // ---------- Admin ----------
  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Dashboard peneliti" }).waitFor();
  const adminText = await page.locator("body").innerText();
  if (!adminText.includes("Distribusi kelas prediksi")) throw new Error("Dashboard tidak lengkap.");
  log("admin dashboard");

  await page.goto(`${BASE}/admin/dataset`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /Dataset & responden/ }).waitFor();
  const datasetRows = await page.locator("table tbody tr").count();
  log(`dataset page rendered (${datasetRows} baris terlihat)`);

  await page.goto(`${BASE}/admin/model-lab`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Model Lab" }).waitFor();
  const labText = await page.locator("body").innerText();
  if (!labText.includes("Confusion matrix")) throw new Error("Model Lab tidak lengkap.");
  log("model lab");

  await page.goto(`${BASE}/admin/knowledge-base`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /Kelas & aturan adaptasi/ }).waitFor();
  log("knowledge base");

  // ---------- Session detail from dashboard ----------
  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  const sessionLink = page.locator('a[href^="/admin/sessions/"]').first();
  await sessionLink.click();
  await page.getByText("Session replay").first().waitFor({ timeout: 15000 });
  const replayText = await page.locator("body").innerText();
  if (!replayText.includes("Timeline interaksi")) throw new Error("Session replay tidak lengkap.");
  log("session replay");

  // ---------- Demo modes ----------
  for (const demo of ["Senior_Simple", "Young_Interactive", "Mature_Efficient", "Young_Guided"]) {
    const response = await page.goto(`${BASE}/shop?demo=${demo}`, { waitUntil: "networkidle" });
    if (!response || response.status() !== 200) throw new Error(`Demo ${demo} gagal dimuat.`);
    const specTheme = await page.locator("[data-aui-theme]").first().getAttribute("data-aui-theme");
    const navBottom = await page.locator('nav[aria-label="Navigasi utama"]').count();
    console.log(`  ${demo}: theme=${specTheme}, bottomNav=${navBottom > 0}`);
  }
  log("four demo classes");

  if (errors.length > 0) {
    console.log("\nConsole errors:");
    for (const error of errors) console.log(`  ✗ ${error}`);
  }
  if (failedRequests.length > 0) {
    console.log("\nFailed requests:");
    for (const request of failedRequests) console.log(`  ✗ ${request}`);
  }

  console.log("\nE2E selesai tanpa error fatal.");
} finally {
  await browser.close();
}
