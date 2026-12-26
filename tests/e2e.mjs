/**
 * End-to-end check of every visitor and admin flow in a real browser.
 * Uses throwaway data. Usage: npm run build && npm run test:e2e
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";

const external = process.env.BASE_URL;
const PORT = 3217;
const BASE = external || `http://localhost:${PORT}`;
const EMAIL = process.env.TEST_ADMIN_EMAIL || "";
const PASSWORD = process.env.TEST_ADMIN_PASSWORD || "correct-horse-battery";
let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` ${detail}`}`);
};

(async () => {
  let server;
  if (!external) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vc-e2e-"));
    server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
      env: { ...process.env, DATA_DIR: dir, ADMIN_PASSWORD: PASSWORD, ADMIN_SESSION_SECRET: "test", SUPABASE_URL: "", RESEND_API_KEY: "" },
      stdio: ["ignore", "ignore", "inherit"],
    });
    for (let i = 0; i < 60; i++) {
      if (await fetch(BASE).then((r) => r.ok, () => false)) break;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  const browser = await chromium.launch();
  try {
    await run(browser);
  } catch (e) {
    check("run completed", false, e.stack);
  }
  await browser.close();
  server?.kill();
  console.log(failed ? `\n${failed} failed` : "\nall passed");
  process.exit(failed ? 1 : 0);
})();

async function run(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "ko-KR" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10_000);
  const problems = [];
  for (const p of [page]) {
    p.on("pageerror", (e) => problems.push(e.message));
    p.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  }
  const get = (p, init) => fetch(BASE + p, { redirect: "manual", ...init });

  // --- Routing, languages, SEO
  const home = await (await get("/")).text();
  check("home is Korean", home.includes('<html lang="ko"') && home.includes("상담 문의"));
  const en = await (await get("/en")).text();
  check("/en is English", en.includes('<html lang="en"') && en.includes("Explore services"));
  const ko = await get("/ko/services/hotel");
  check("/ko redirects to the root address", ko.status === 308 && ko.headers.get("location").endsWith("/services/hotel"));
  const missing = await get("/no-such-page");
  check("unknown page is 404", missing.status === 404 && (await missing.text()).includes("페이지를 찾을 수 없습니다"));
  check("unknown service is 404", (await get("/services/nope")).status === 404);
  check("canonical and hreflang", /rel="canonical" href="[^"]+"/.test(en) && /hrefLang="ko"/i.test(en));
  const map = await (await get("/sitemap.xml")).text();
  check("sitemap lists services", map.includes("/en/services/casino-vip") && !map.includes("/admin"));
  check("security headers", (await get("/")).headers.get("content-security-policy")?.includes("frame-ancestors 'none'"));
  check("media path traversal refused", (await get("/media/..%2f..%2finquiries.json")).status === 404);

  // Every internal link on the site resolves.
  const seen = new Set();
  const queue = ["/", "/en"];
  while (queue.length) {
    const p = queue.pop();
    if (seen.has(p)) continue;
    seen.add(p);
    const r = await get(p);
    if (!r.ok) check(`link ${p}`, false, r.status);
    if (r.headers.get("content-type")?.includes("html"))
      for (const [, h] of (await r.text()).matchAll(/<a[^>]+href="(\/[^"#?]*)/g)) if (!seen.has(h)) queue.push(h);
  }
  check(`all ${seen.size} internal links resolve`, true);
  check("admin is not linked from the site", ![...seen].some((p) => p.startsWith("/admin")));

  // --- Navigation
  await page.goto(BASE);
  await page.getByRole("link", { name: "TRANSPORTATION INQUIRY", exact: false }).click(); // leaves ?service= in the address
  for (const id of ["about", "services", "benefits", "gallery", "contact", "home"]) {
    await page.locator(`header nav a[href="/#${id}"]`).click();
    await page.waitForFunction((i) => Math.abs(document.getElementById(i).getBoundingClientRect().top) < 140, id);
  }
  check("menu items scroll to their sections", true);
  await page.getByRole("link", { name: "English" }).first().click();
  await page.waitForURL(/\/en$/);
  check("language switch", (await page.locator("html").getAttribute("lang")) === "en");
  await page.goto(`${BASE}/services/hotel`);
  await page.getByRole("link", { name: "English" }).first().click();
  await page.waitForURL(/\/en\/services\/hotel$/);
  check("language switch keeps the page", true);

  // --- Service cards
  await page.goto(BASE);
  check("seven service cards", (await page.locator("#services article").count()) === 7);
  await page.getByRole("link", { name: "Golf & Leisure INQUIRY" }).click();
  await page.waitForFunction(() => document.getElementById("f-service").value === "golf-leisure");
  await page.waitForFunction(() => Math.abs(document.getElementById("contact").getBoundingClientRect().top) < 140);
  check("INQUIRY selects the service and moves to the form", true);
  await page.selectOption("#f-service", "hotel");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("link", { name: "Golf & Leisure INQUIRY" }).click();
  await page.waitForFunction(() => document.getElementById("f-service").value === "golf-leisure" && Math.abs(document.getElementById("contact").getBoundingClientRect().top) < 140);
  check("a second INQUIRY click works again", true);
  await page.getByRole("link", { name: "Casino VIP VIEW DETAILS" }).click();
  await page.waitForURL(/\/services\/casino-vip$/);
  check("VIEW DETAILS opens the detail page", (await page.locator("h1").innerText()).toUpperCase().includes("CASINO VIP"));
  await page.getByRole("link", { name: "이 서비스 상담하기" }).click();
  await page.waitForFunction(() => document.getElementById("f-service")?.value === "casino-vip");
  check("detail page leads to a preselected form", true);

  // --- Gallery
  await page.goto(BASE);
  await page.locator("#gallery button[aria-pressed]", { hasText: "Golf" }).click();
  check("gallery filter", (await page.locator("#gallery li").count()) === 2);
  const thumb = page.locator("#gallery li button").first();
  await thumb.click();
  const box = page.locator("#gallery dialog");
  check("lightbox opens", (await box.innerText()).includes("1 / 2"));
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(() => document.querySelector("#gallery dialog").innerText.includes("2 / 2"));
  await page.keyboard.press("Escape");
  check("lightbox closes with Escape and returns focus", !(await box.isVisible()) && (await thumb.evaluate((e) => e === document.activeElement)));

  // --- Inquiry form
  const send = page.getByRole("button", { name: "문의 보내기" });
  await send.click();
  await page.getByText("이름을 입력해 주세요.").waitFor();
  check("empty form shows field errors", (await page.locator('#contact [aria-invalid="true"]').count()) >= 7);
  check("focus moves to the first mistake", await page.locator("#f-name").evaluate((e) => e === document.activeElement));
  await page.fill("#f-name", "테스트 <b>고객</b>");
  await page.selectOption("#f-nationality", "KR");
  await page.fill("#f-email", "not-an-email");
  await page.selectOption("#f-service", "custom-package");
  await page.fill("#f-arrival", "2099-05-10");
  await page.fill("#f-departure", "2099-05-08");
  await page.fill("#f-guests", "4");
  await page.fill("#f-message", "가족 4명이 방문합니다. =1+1");
  await page.check('input[name="adult"]');
  await page.check('input[name="consent"]');
  await send.click();
  await page.getByText("이메일 주소 형식을 확인해 주세요.").waitFor();
  check("typed values survive an error", (await page.inputValue("#f-message")).startsWith("가족 4명"));
  await page.fill("#f-email", "guest@example.com");
  await send.click();
  await page.getByText("출발일은 도착일 이후로 선택해 주세요.").waitFor();
  check("departure before arrival is refused", true);
  await page.fill("#f-departure", "2099-05-14");
  await send.click();
  await page.getByText("문의가 접수되었습니다").waitFor();
  check("inquiry accepted", true);

  // --- Mobile
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const m = await phone.newPage();
  m.setDefaultTimeout(10_000);
  m.on("pageerror", (e) => problems.push(e.message));
  await m.goto(BASE);
  const bar = m.locator('nav[aria-label="Quick contact"] a');
  check("mobile bar order", (await bar.allInnerTexts()).map((s) => s.trim()).join("|") === "KAKAO TALK|TELEGRAM|CALL");
  await bar.nth(0).click();
  await m.getByText("카카오톡 상담 채널은 준비 중입니다", { exact: false }).waitFor();
  check("unset channel leads to the form with an explanation", true);
  await m.getByRole("button", { name: "메뉴" }).click();
  await m.locator("dialog[open]").getByRole("link", { name: "GALLERY" }).click();
  await m.waitForFunction(() => Math.abs(document.getElementById("gallery").getBoundingClientRect().top) < 140);
  check("mobile menu navigates and closes", (await m.locator("header dialog[open]").count()) === 0);
  check("mobile gallery swipes sideways", await m.locator("#gallery ul").evaluate((e) => e.scrollWidth > e.clientWidth * 2));

  // --- Admin
  for (const p of ["/admin", "/admin/inquiries", "/admin/settings", "/admin/services", "/admin/services/hotel"]) {
    const r = await get(p);
    check(`${p} requires sign-in`, r.status === 307 && r.headers.get("location").endsWith("/admin/login"), r.status);
  }
  check("export requires sign-in", (await get("/admin/inquiries/export")).status === 401);
  check("forged cookie refused", (await get("/admin", { headers: { cookie: "vc_admin=9999999999999.forged" } })).status === 307);

  await page.goto(`${BASE}/admin/login`);
  if (EMAIL) await page.fill('input[name="email"]', EMAIL);
  await page.fill('input[name="password"]', "wrong-password");
  await page.getByRole("button", { name: "로그인" }).click();
  await page.getByText("로그인 정보가 맞지 않습니다.").waitFor();
  check("wrong password refused", true);
  if (EMAIL) await page.fill('input[name="email"]', EMAIL);
  await page.fill('input[name="password"]', PASSWORD);
  await page.getByRole("button", { name: "로그인" }).click();
  await page.getByRole("heading", { name: "현황" }).waitFor();
  check("sign in", true);
  const load = page.getByRole("button", { name: "기본 콘텐츠 불러오기" });
  if (await load.count()) {
    await load.click();
    await load.waitFor({ state: "detached" });
    check("default content loaded", true);
  }

  await page.locator("aside").getByRole("link", { name: "고객 문의" }).click();
  await page.getByRole("link", { name: /테스트/ }).first().click();
  await page.locator("main p", { hasText: "가족 4명이 방문합니다." }).waitFor();
  await page.selectOption('select[name="status"]', "in_progress");
  await page.fill('textarea[name="memo"]', "내일 오전 연락");
  await page.getByRole("button", { name: "저장" }).click();
  await page.getByText("저장했습니다.").waitFor();
  await page.reload();
  check("inquiry status and memo saved", (await page.inputValue('select[name="status"]')) === "in_progress" && (await page.inputValue('textarea[name="memo"]')) === "내일 오전 연락");
  const csv = await (await ctx.request.get(`${BASE}/admin/inquiries/export`)).text();
  check("CSV export", csv.includes("내일 오전 연락") && csv.includes("맞춤") === false && csv.includes("custom-package"));

  // Save, then look at the public page.
  const visitor = async (p = "/") => (await get(p)).text();
  const saved = () => page.getByText("저장했습니다.").waitFor();
  await page.goto(`${BASE}/admin/settings`);
  await page.fill('[name="contact.kakaoUrl"]', "javascript:alert(1)");
  await page.getByRole("button", { name: "저장" }).click();
  await page.getByText("https:// 로 시작하는 주소를 입력해 주세요.").waitFor();
  check("unsafe link refused", true);
  await page.fill('[name="contact.kakaoUrl"]', "https://pf.kakao.com/_test/chat");
  await page.fill('[name="contact.telegramUrl"]', "https://t.me/test");
  await page.fill('[name="contact.phone"]', "+63 917 000 0000");
  await page.getByRole("button", { name: "저장" }).click();
  await saved();
  const live = await visitor();
  check("contact changes reach the site", live.includes('href="https://pf.kakao.com/_test/chat"') && live.includes('href="https://t.me/test"') && live.includes('href="tel:+639170000000"'));

  await page.goto(`${BASE}/admin/services/hotel`);
  await page.fill('[name="title.ko"]', "호텔 수정됨");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
  await page.setInputFiles('input[type="file"]', { name: "fake.png", mimeType: "image/png", buffer: Buffer.from("<svg onload=alert(1)>") });
  await page.getByText("이미지만 올릴 수 있습니다", { exact: false }).waitFor();
  check("fake image refused", true);
  await page.setInputFiles('input[type="file"]', { name: "ok.png", mimeType: "image/png", buffer: png });
  await page.waitForFunction(() => /media\//.test(document.querySelector('input[name="image"]').value));
  const image = await page.inputValue('input[name="image"]');
  check("uploaded image is served", (await fetch(new URL(image, BASE))).headers.get("content-type") === "image/png");
  await page.getByRole("button", { name: "저장" }).click();
  await saved();
  check("service edit reaches the site", (await visitor("/services/hotel")).includes("호텔 수정됨") && (await visitor()).includes("호텔 수정됨"));

  await page.goto(`${BASE}/admin/notices/new`);
  await page.fill('[name="title.ko"]', "점검 공지 <script>");
  await page.fill('[name="body.ko"]', "본문입니다.\n\n둘째 문단");
  await page.getByRole("button", { name: "저장" }).click();
  await page.waitForURL(/\/admin\/notices\?saved=1/);
  const list = await visitor("/notices");
  const noticePath = list.match(/href="(\/notices\/[0-9a-f-]{36})"/)?.[1];
  check("new notice is public and escaped", Boolean(noticePath) && list.includes("점검 공지 &lt;script&gt;") && (await visitor(noticePath)).includes("둘째 문단"));
  await page.getByRole("link", { name: /점검 공지/ }).click();
  await page.getByRole("button", { name: "삭제" }).first().click();
  await page.locator("dialog[open]").getByRole("button", { name: "삭제" }).click();
  await page.waitForURL(/\/admin\/notices\?deleted=1/);
  check("deleted notice is gone", (await get(noticePath)).status === 404);

  check("no reviews are shown by default", live.includes("아직 공개된 후기가 없습니다."));
  await page.goto(`${BASE}/admin/reviews/new`);
  await page.fill('[name="nickname"]', "검증용");
  await page.fill('[name="body"]', "비공개 리뷰 본문");
  await page.uncheck('[name="published"]');
  await page.getByRole("button", { name: "저장" }).click();
  await page.waitForURL(/reviews\?saved=1/);
  check("unpublished review stays hidden", !(await visitor()).includes("비공개 리뷰 본문"));
  await page.getByRole("link", { name: /비공개 리뷰/ }).click();
  await page.check('[name="published"]');
  await page.getByRole("button", { name: "저장" }).click();
  await saved();
  check("published review appears", (await visitor()).includes("비공개 리뷰 본문"));

  await page.goto(`${BASE}/admin/inquiries`);
  await page.getByRole("link", { name: /테스트/ }).first().click();
  await page.getByRole("button", { name: "문의 삭제" }).click();
  await page.locator("dialog[open]").getByRole("button", { name: "문의 삭제" }).click();
  await page.waitForURL(/inquiries\?deleted=1/);
  check("inquiry deleted", (await page.getByText("해당하는 문의가 없습니다.").count()) === 1);

  await page.locator("aside").getByRole("button", { name: "로그아웃" }).last().click();
  await page.waitForURL(/\/admin\/login/);
  await page.goto(`${BASE}/admin`);
  check("sign out", page.url().endsWith("/admin/login"));

  check("no browser errors", problems.length === 0, JSON.stringify([...new Set(problems)].slice(0, 5)));
}
