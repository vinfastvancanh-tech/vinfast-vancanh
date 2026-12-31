import assert from "node:assert/strict";
import test from "node:test";
import { googleMapsEmbedSrc } from "../src/features/marketing/lib/google-maps-embed";
import { verifiedShowroomMapTargets, VERIFIED_SHOWROOM_MAP_URL, VERIFIED_SHOWROOM_MAP_QUERY } from "../src/features/marketing/lib/verified-showroom-map";
const address="58–60 đường 422B, xã Sơn Đồng, Hà Nội (Vân Canh, Hoài Đức cũ; đối diện chợ Vân Canh)";

test("verified current map sends CTA/schema directly to the known place and keeps working search iframe", () => {
  for (const url of [VERIFIED_SHOWROOM_MAP_QUERY, VERIFIED_SHOWROOM_MAP_URL]) {
    const t=verifiedShowroomMapTargets(address,url);
    assert.equal(t?.link,VERIFIED_SHOWROOM_MAP_URL);
    const embed=googleMapsEmbedSrc(t!.embedSource);
    assert.ok(embed);
    assert.equal(new URL(embed).searchParams.get("q"),"Vinfast Vân Canh, Sơn Đồng, Hà Nội");
    assert.equal(new URL(embed).searchParams.get("output"),"embed");
  }
});
test("do not override any future CMS link or changed address", () => {
  for(const u of [undefined,"", "https://www.google.com/maps/search/?api=1&query=VinFast+Binh+Huong",VERIFIED_SHOWROOM_MAP_QUERY+"&query_place_id=elsewhere","https://maps.app.goo.gl/example"]) assert.equal(verifiedShowroomMapTargets(address,u),undefined);
  assert.equal(verifiedShowroomMapTargets("Địa chỉ khác",VERIFIED_SHOWROOM_MAP_QUERY),undefined);
});
