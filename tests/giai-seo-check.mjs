import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const base = process.env.VF_TEST_BASE || "http://127.0.0.1:3201";
assert(["127.0.0.1","localhost"].includes(new URL(base).hostname),"Only isolated local test targets are allowed.");
const browser = await chromium.launch({executablePath:process.env.VF_TEST_CHROMIUM || undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const page = await browser.newPage({viewport:{width:390,height:844}});
await page.route("**/*", route => {
  const url = new URL(route.request().url());
  return (url.hostname === "127.0.0.1" || url.hostname === "localhost") ? route.continue() : route.abort();
});
try {
  await page.goto(base, {waitUntil:"domcontentloaded"});
  await page.getByRole("heading",{name:"Chọn xe theo cách của bạn"}).waitFor({timeout:15000});
  const links = await page.locator('a[href^="/xe/"]').evaluateAll(els => [...new Set(els.map(e=>e.getAttribute("href")))]);
  assert.equal(links.length,23); console.log("PASS: 23 distinct vehicle links");
  const combo=page.getByRole("combobox",{name:"Mẫu xe quan tâm",exact:true});
  await combo.waitFor({timeout:10000});
  const labelId=await combo.getAttribute("id");
  assert.equal(await page.locator('label[for="'+labelId+'"]').innerText(),"Mẫu xe quan tâm");
  await combo.click();
  const opt=page.getByRole("option",{name:"Evo Grand Lite",exact:true});
  await opt.click();
  assert.match(await combo.innerText(),/Evo Grand Lite/);
  console.log("PASS: named combobox, associated visible label and selected model");
  const consent = page.getByRole("checkbox",{name:/Tôi đồng ý/});
  assert.equal(await consent.isChecked(),false);
  await page.getByRole("button",{name:"Gửi yêu cầu tư vấn",exact:true}).click();
  await page.getByText("Vui lòng đồng ý để đại lý liên hệ tư vấn.",{exact:true}).first().waitFor({timeout:5000});
  console.log("PASS: invalid blank submission blocked; consent remains unchecked");
  // The successful lead path writes to the disposable test DB only.
  await page.getByPlaceholder("Họ tên của bạn").fill("GIAI TEST ONLY");
  await page.getByPlaceholder("09xxxxxxxx").fill("0900000000");
  await consent.check();
  await page.getByRole("button",{name:"Gửi yêu cầu tư vấn",exact:true}).click();
  await page.waitForFunction(()=>window.dataLayer?.some(e=>e.event==="generate_lead"),{},{timeout:15000});
  console.log("PASS: successful test lead, first-party event without PII");
  const dl=await page.evaluate(()=>window.dataLayer.filter(e=>e.event==="generate_lead"));
  assert.deepEqual(dl,[{event:"generate_lead",placement:"landing"}]);
  await page.goto(base+"/xe/evo-lite-neo",{waitUntil:"domcontentloaded"});
  assert.match(await page.locator("main").innerText(),/Thời hạn bảo hành ắc quy 12V/);
  console.log("PASS: Evo Lite Neo battery type and warranty");
} finally {await browser.close();}
