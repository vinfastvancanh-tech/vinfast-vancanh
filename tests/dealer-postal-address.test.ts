import assert from "node:assert/strict";
import test from "node:test";
import { buildDealerPostalAddress } from "../src/features/seo/lib/dealer-postal-address";

const expected = {
  "@type": "PostalAddress",
  streetAddress: "58–60 đường 422B, xã Sơn Đồng",
  addressLocality: "Hà Nội",
  postalCode: "13224",
  addressCountry: "VN",
};

test("current live address and legacy landmark suffix are enriched", () => {
  for (const value of [
    "58–60 đường 422B, xã Sơn Đồng, Hà Nội (Vân Canh, Hoài Đức cũ; đối diện chợ Vân Canh)",
    "58-60 đường 422B, xã Sơn Đồng, Hà Nội",
    " 58—60 đường 422B, xã Sơn Đồng, Hà Nội (đối diện chợ Vân Canh) ",
    "58 − 60 ĐƯỜNG 422B, XÃ SƠN ĐỒNG, HÀ NỘI".normalize("NFD"),
  ]) {
    assert.deepEqual(buildDealerPostalAddress(value), expected);
  }
});

test("unverified, ambiguous or changed addresses never inherit current postal code", () => {
  for (const value of [
    "60 đường 422B, xã Sơn Đồng, Hà Nội",
    "58–60 đường 422B, xã Hoài Đức, Hà Nội",
    "58–60 đường 422B, xã Sơn Đồng, Hải Phòng",
    "58–60 đường 422B, xã Sơn Đồng, Hà Nội (địa điểm cũ)",
    "58–60 đường 422B, xã Sơn Đồng, Hà Nội, cơ sở khác",
    "Địa chỉ mới chưa xác minh",
  ]) {
    assert.deepEqual(buildDealerPostalAddress(value), {
      "@type": "PostalAddress",
      streetAddress: value,
      addressCountry: "VN",
    });
  }
});

test("blank addresses emit no PostalAddress", () => {
  for (const value of [undefined, "", "  "]) assert.equal(buildDealerPostalAddress(value), undefined);
});
