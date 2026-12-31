import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { motion } from "framer-motion";
import {
  pdpFadeUpItem, pdpFeatureBikeReveal, pdpInViewOnce, pdpItem,
  pdpReveal, pdpStaggerContainer,
} from "../src/features/vehicles/lib/vehicle-pdp-motion";

function render(reduced: boolean | null) {
  return renderToStaticMarkup(createElement(motion.form,
    pdpReveal(reduced, pdpStaggerContainer),
    createElement(motion.div, pdpItem(pdpFadeUpItem, reduced), "Đăng ký tư vấn"),
  ));
}

test("server, default and reduced motion share the initial form markup", () => {
  const server = render(null);
  assert.match(server, /translateY\(22px\)/);
  assert.equal(render(false), server);
  assert.equal(render(true), server);
});

test("only default motion waits for the viewport and staggers the reveal", () => {
  assert.deepEqual(pdpReveal(false, pdpStaggerContainer), {
    initial: "hidden", whileInView: "visible", viewport: pdpInViewOnce, variants: pdpStaggerContainer,
  });
  assert.deepEqual(pdpReveal(true, pdpStaggerContainer), { initial: "hidden", animate: "visible" });
  for (const item of [pdpFadeUpItem, pdpFeatureBikeReveal]) {
    const original = item.visible;
    assert.ok(typeof original === "object");
    assert.deepEqual(pdpItem(item, true).variants.visible, {
      ...original, transition: { duration: 0 },
    });
    assert.equal(pdpItem(item, false).variants, item);
    assert.equal(item.visible, original);
  }
});
