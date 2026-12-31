import assert from "node:assert/strict";
import test from "node:test";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { contactPublicBodySchema } from "../src/server/modules/contact/dto/contact.dto";

const fixture = {
  fullName: "Synthetic Test",
  phone: "0900000000",
  deviceId: "fixture-001",
};

// Request against a local in-memory Hono router only; no real lead or DB.
test("public consultation boundary rejects missing or non-true consent before handler", async () => {
  let called = 0;
  const app = new Hono().post("/", zValidator("json", contactPublicBodySchema), c => {
    called++;
    return c.json({ ok: true });
  });
  for (const payload of [fixture, {...fixture, consent:false}, {...fixture, consent:"true"}, {...fixture, consent:1}, {...fixture, consent:null}]) {
    const res = await app.request("/", {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
    assert.equal(res.status, 400);
  }
  assert.equal(called, 0);
});

test("explicit true consent preserves a valid public consultation request", async () => {
  let called = 0;
  const app = new Hono().post("/", zValidator("json", contactPublicBodySchema), c => {
    called++;
    const parsed = c.req.valid("json");
    assert.equal(parsed.consent, true);
    assert.equal(parsed.fullName, fixture.fullName);
    return c.json({ ok:true });
  });
  const res=await app.request("/",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...fixture, consent:true})});
  assert.equal(res.status,200);
  assert.equal(called,1);
});
