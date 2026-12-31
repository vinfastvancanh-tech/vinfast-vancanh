// From the repository root: node tests/ga4-network.e2e.mjs
// No server, property, real tag, cookies from the user's browser or database.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { chromium, expect } from "@playwright/test";

const require = createRequire(import.meta.url);
// Use the bundler already installed with the project's tsx toolchain.
const { build } = createRequire(require.resolve("tsx"))("esbuild");
const origin = "https://synthetic.invalid";
const id = "G-FAKE123456";
const notice = "SYNTHETIC NOTICE";
const digest = createHash("sha256").update(notice).digest("hex");
const path = "/ga4-privacy.txt?v=" + digest;
const key = "vf-analytics-consent-v2";
const scope = id + ":" + digest;
const campaign = "?utm_source=facebook&utm_medium=organic_social&utm_campaign=thuong_hieu&utm_content=fanpage&private=PRIVATE_QUERY";
const entry = `
import { createRoot } from "react-dom/client";
import { AnalyticsConsentControl } from "@/features/marketing/components/analytics-consent";
import { MarketingEventListener } from "@/features/marketing/components/marketing-event-listener";
import { ContactForm } from "@/features/marketing/components/contact-form";
import { SiteFooter } from "@/features/marketing/components/site-footer";
createRoot(document.getElementById("root")).render(<>
  <MarketingEventListener />
  <a id="phone" href="tel:0900000000">Phone</a>
  <a id="map" href="https://www.google.com/maps/place/fixture">Directions</a>
  <a id="zalo" href="https://zalo.me/0900000000">Zalo</a>
  <a id="vehicle" href="/xe/evo">Evo</a>
  <button id="consult" data-consultation="true">Ask</button>
  <ContactForm variant={location.pathname.startsWith("/xe/") ? "pdp-footer" : "default"} />
  <SiteFooter settings={{phone:null,email:null,addressLine:"",aboutTitle:"Test",socialLinks:{}}} />
  <AnalyticsConsentControl />
</>);
document.addEventListener("click", e => { if(e.target.closest("a")) e.preventDefault(); },true);
`;
async function bundle(ready, version, measurement) {
  const mocks = {
    "@/features/contact/lib/actions/contact": `export async function submitContact() {
      window.attempts = (window.attempts || 0) + 1;
      if (!window.saved) return {ok:false,error:"simulated rejection"};
      return {ok:true};
    }`,
    "@/features/marketing/hooks/use-landing-queries": "export const useLandingVehiclesQuery = () => ({});",
    "next/image": "export default function Image(){return null}",
    "next/link": 'export default "a"',
  };
  const result = await build({
    stdin: {contents: entry, loader: "tsx", resolveDir: process.cwd()},
    bundle: true, minify: true, write: false, jsx: "automatic", platform: "browser",
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID": JSON.stringify(measurement),
      "process.env.NEXT_PUBLIC_GA4_PRIVACY_READY": JSON.stringify(ready),
      "process.env.VF_GA4_NOTICE_SHA256": JSON.stringify(version),
    },
    plugins: [{ name:"isolated-fixtures", setup(b) {
      b.onResolve({filter: /.*/}, ({path}) => Object.hasOwn(mocks,path) ? {path,namespace:"mock"} : null);
      b.onLoad({filter: /.*/, namespace:"mock"}, ({path}) => ({contents:mocks[path]}));
    }}],
  });
  return result.outputFiles[0].text;
}

// This test double forwards only the app's event arguments to an intercepted
// endpoint. It does not reproduce Google's private wire encoding or behavior.
const vendor = `
window.vendorReady = true;
const original = window.gtag;
window.gtag = function(...args) {
  if (window.vendorError) throw new Error("synthetic vendor failure");
  original(...args);
  if(args[0]==="event") fetch("https://collector.invalid/collect", {
    method: "POST", mode:"no-cors", body:JSON.stringify(args)
  });
};`;
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const compiled = new Map();
async function scenario({ready="true", version=digest, measurement=id, response=notice,
                         record, block=false, legacy=false, mime="text/plain"}={}) {
  const ctx = await browser.newContext({viewport:{width:390,height:844}, isMobile:true,
    hasTouch:true, serviceWorkers:"block"});
  const config = JSON.stringify([ready,version,measurement]);
  if (!compiled.has(config)) compiled.set(config,await bundle(ready,version,measurement));
  const traffic = {tags:[],events:[],policy:[],unexpected:[],errors:[]};
  await ctx.route("**/*", async route => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.origin === origin && req.method()==="GET") {
      if (["/","/xe/evo","/tin-tuc/fixture"].includes(u.pathname)) return route.fulfill({contentType:"text/html",
        body:'<meta name="viewport" content="width=device-width"><div id="root"></div><script src="/app.js"></script>'});
      if (u.pathname==="/app.js") return route.fulfill({contentType:"application/javascript",body:compiled.get(config)});
      if (u.pathname + u.search === path) {
        traffic.policy.push(req.headers().referer || "");
        return route.fulfill({status:response === null ? 404 : 200, contentType:mime,body:response || ""});
      }
    }
    if (u.href === "https://www.googletagmanager.com/gtag/js?id="+id) {
      traffic.tags.push(req.headers().referer || "");
      return route.fulfill({contentType:"application/javascript",body:vendor});
    }
    if (u.href === "https://collector.invalid/collect") {
      traffic.events.push(JSON.parse(req.postData()));
      return route.fulfill({status:204});
    }
    traffic.unexpected.push(u.origin);
    return route.abort();
  });
  await ctx.addInitScript(({key,record,block,legacy})=>{
    if (location.origin !== "https://synthetic.invalid") return;
    if (record && !localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(record));
    if (legacy && !localStorage.getItem(key)) localStorage.setItem("vf-analytics-consent-v1","granted");
    if (block) Object.defineProperty(window, "localStorage", {
      get:()=>{throw new DOMException("test","SecurityError")}
    });
  },{key,record,block,legacy});
  ctx.on("page",p=>p.on("pageerror",e=>traffic.errors.push(e.message)));
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(origin + "/" + campaign);
  await expect(page.locator("form button[type=submit]")).toBeEnabled();
  const button = name => page.getByRole("button",{name,exact:true});
  const finish = async () => {
    assert.deepEqual(traffic.unexpected,[]);
    assert.deepEqual(traffic.errors,[]);
    await ctx.close();
  };
  return {ctx,page,traffic,button,finish};
}
const allow = "Đồng ý đo lường";
const deny = "Không đồng ý";
const options = "Tùy chọn đo lường website";
const stored = {choice:"granted",recordedAt:Date.now(),scope};
async function fill(page) {
  await page.locator("[name=fullName]").fill("PRIVATE_PERSON");
  await page.locator("[name=phone]").fill("0900000001");
  await page.locator("[name=email]").fill("private@example.invalid");
  if (new URL(page.url()).pathname === "/") await page.locator("textarea").fill("PRIVATE_MESSAGE");
  await page.locator("[name=consent]").check();
}

const submit = page => page.locator("form button[type=submit]");
async function loaded(page) {
  await page.waitForFunction(() => window.vendorReady === true);
}
try {
  for (const config of [{ready:"false"}, {version:""}, {measurement:"invalid"}]) {
    const {page,traffic,button,finish} = await scenario({...config,record:stored});
    await page.waitForLoadState("networkidle");
    await page.locator("#phone").tap();
    await expect(button(options)).toHaveCount(0);
    assert.deepEqual([traffic.policy,traffic.tags,traffic.events],[[],[],[]]);
    await finish();
  }
  console.log("PASS disabled, no notice, invalid ID");
  for (const config of [{response:null},{response:"changed"},{mime:"text/html"}]) {
    const {traffic,button,finish} = await scenario({...config,record:stored});
    await button(options).tap();
    await expect(button(allow)).toBeDisabled();
    assert.deepEqual([traffic.policy,traffic.tags,traffic.events],[[""],[],[]]);
    await finish();
  }
  console.log("PASS missing, changed or wrong MIME public notice despite saved grant");
  {
    const {page,traffic,button,finish} = await scenario({block:true});
    await button(allow).tap();
    await expect(page.getByRole("alert")).toBeVisible();
    await page.locator("#map").tap();
    assert.deepEqual([traffic.tags,traffic.events],[[],[]]);
    await finish();
  }
  console.log("PASS blocked storage");
  for (const config of [{legacy:true},{record:{...stored,scope:undefined}},
      {record:{...stored,scope:"G-OTHER123:"+digest}},
      {record:{...stored,scope:id+":"+"0".repeat(64)}},
      {record:{...stored,recordedAt:Date.now()-91*86400000}}]) {
    const {page,traffic,button,finish} = await scenario(config);
    await button(deny).tap();
    await page.reload();
    await expect(button(options)).toBeVisible();
    await expect(button(allow)).toHaveCount(0);
    await page.locator("#vehicle").tap();
    assert.deepEqual([traffic.tags,traffic.events],[[],[]]);
    await finish();
  }
  console.log("PASS legacy, unscoped, different ID or notice, expired; denial survives reload");
  {
    const {page,traffic,button,finish} = await scenario();
    for (const selector of ["footer", "[role=region]"]) {
      await expect(page.locator(selector+' a[href^="/ga4-privacy"]')).toHaveAttribute("href",path);
    }
    await page.locator("#phone").tap();
    assert.deepEqual([traffic.policy,traffic.tags,traffic.events],[[""],[],[]]);
    await page.evaluate(()=>{window.saved=true});
    await fill(page);
    await submit(page).tap();
    await expect(page.locator("[name=fullName]")).toHaveValue("");
    assert.deepEqual([traffic.tags,traffic.events],[[],[]]);
    assert.equal(await page.evaluate(()=>window.dataLayer),undefined);
    await page.evaluate(()=>{window.saved=false;window.attempts=0});
    await button(allow).tap();
    await loaded(page);
    assert.deepEqual(traffic.tags,[""]);
    const queue = await page.evaluate(()=>window.dataLayer.map(args=>Array.from(args)));
    assert.deepEqual(queue.map(a=>a[0]),["consent","js","config"]);
    assert.deepEqual(queue[0],["consent","default",{analytics_storage:"granted",
      ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"}]);
    assert.equal(queue[2][1],id);
    const cfg = queue[2][2];
    for (const field of ["send_page_view","allow_google_signals","allow_ad_personalization_signals","cookie_update"]) {
      assert.equal(cfg[field],false);
    }
    assert.equal(cfg.cookie_domain,"none");
    assert.ok(cfg.cookie_expires>0 && cfg.cookie_expires<=90*86400);
    for (const link of ["phone","map","zalo","vehicle","consult"]) {
      await page.locator("#"+link).tap();
    }
    await expect.poll(()=>traffic.events.length).toBe(5);
    await fill(page);
    await submit(page).tap();
    await expect.poll(()=>page.evaluate(()=>window.attempts)).toBe(1);
    await expect(submit(page)).toBeEnabled();
    assert.equal(traffic.events.length,5);
    await page.evaluate(()=>{window.saved=true});
    await submit(page).tap();
    await expect(page.locator("[name=fullName]")).toHaveValue("");
    await expect.poll(()=>traffic.events.length).toBe(6);
    assert.deepEqual(traffic.events.map(a=>a[1]).sort(),["consultation_click","generate_lead",
      "maps_click","phone_click","vehicle_detail_click","zalo_click"]);
    for (const [command,,payload] of traffic.events) {
      assert.equal(command,"event");
      assert.deepEqual(payload,{
        send_to:id,placement:"landing",page_location:"https://vinfastvancanh.vn/",
        page_title:"VinFast Vân Canh", page_referrer:"",ignore_referrer:true,
        campaign_source:"facebook",campaign_medium:"organic_social",
        campaign_name:"thuong_hieu",campaign_content:"fanpage",
      });
    }
    assert.doesNotMatch(JSON.stringify([queue,traffic.events]),/private|090000000|utm_|example\.invalid/i);
    await page.evaluate(()=>{window.vendorError=true});
    await fill(page);
    await submit(page).tap();
    await expect(page.locator("[name=fullName]")).toHaveValue("");
    assert.equal(await page.evaluate(id=>window["ga-disable-"+id],id),true);
    assert.equal(traffic.events.length,6);
    await finish();
  }
  console.log("PASS opt-in, no replay, ads denied, 5 clicks, failed then saved lead, vendor exception");
  {
    const {page,traffic,finish} = await scenario({record:stored});
    await loaded(page);
    await page.goto(origin+"/xe/evo?utm_source=PRIVATE");
    await loaded(page);
    await page.evaluate(()=>{window.saved=true});
    await fill(page);
    await submit(page).tap();
    await expect.poll(()=>traffic.events.length).toBe(1);
    await page.goto(origin+"/tin-tuc/fixture");
    await loaded(page);
    await page.locator("#phone").tap();
    await expect.poll(()=>traffic.events.length).toBe(2);
    assert.deepEqual(traffic.events.map(([,name,p])=>[name,p.placement,p.campaign_source]),[
      ["generate_lead","vehicle_detail","(not set)"], ["phone_click","article","(not set)"]
    ]);
    assert.doesNotMatch(JSON.stringify(traffic.events),/private|090000000|utm_|example\.invalid/i);
    await finish();
  }
  console.log("PASS vehicle lead and article phone placements, unapproved UTM excluded");
  {
    const {ctx,page,traffic,button,finish} = await scenario();
    await button(allow).tap();
    await loaded(page);
    const other = await ctx.newPage();
    other.setDefaultTimeout(5000);
    await other.goto(origin);
    await loaded(other);
    await ctx.addCookies(["vfga_ga","vfga_ga_"+id.slice(2),"control"].map(name=>({
      name,value:"fixture",url:origin,secure:true
    })));
    await button(options).tap();
    await Promise.all([page.waitForEvent("load"),other.waitForEvent("load"),button(deny).tap()]);
    for (const tab of [page,other]) {
      await expect(tab.getByRole("button",{name:options,exact:true})).toBeVisible();
      await tab.locator("#map").tap();
      assert.equal(await tab.evaluate(()=>window.gtag),undefined);
    }
    assert.deepEqual((await ctx.cookies()).map(c=>c.name),["control"]);
    assert.deepEqual([traffic.tags,traffic.events],[["",""],[]]);
    await finish();
  }
  console.log("PASS saved grant, two-tab revocation, scoped cookie removal");
} finally {
  await browser.close();
}
