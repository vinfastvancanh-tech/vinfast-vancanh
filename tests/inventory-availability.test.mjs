import { test } from "node:test";
import assert from "node:assert/strict";
import { matchPublicStockColors, parsePublicStockSnapshot } from "../src/features/vehicles/lib/inventory-availability.ts";

const now = new Date("2001-01-01T03:00:00Z");
const sample = () => ({
  observedAt: "2001-01-01T02:00:00.000Z",
  sourceModifiedAt: "2000-12-31T16:00:00.000Z",
  validUntil: "2001-01-01T14:00:00.000Z",
  models: [{slug:"demo-a", availableColorGroups:["Đen", "Xanh Oliu"]}],
});

test("valid current exact model returns only date and broad color groups",()=>{
  assert.deepEqual(matchPublicStockColors(sample(),"demo-a",now),
    {observedAt:"2001-01-01T02:00:00.000Z",availableColorGroups:["Đen","Xanh Oliu"]});
  assert.equal(matchPublicStockColors(sample(),"demo-a-lite",now),null);
  assert.equal(matchPublicStockColors(sample(),"DEMO-A",now),null);
});
test("fails closed on stale or future observations, modified dates or wrong expiry",()=>{
  assert.equal(parsePublicStockSnapshot(sample(),new Date("2001-01-01T14:00:00Z")),null);
  assert.equal(parsePublicStockSnapshot(sample(),new Date("2001-01-01T01:59:59Z")),null);
  assert.equal(parsePublicStockSnapshot({...sample(),sourceModifiedAt:"2001-01-01T02:00:01.000Z"},now),null);
  assert.equal(parsePublicStockSnapshot({...sample(),sourceModifiedAt:"2000-12-31T02:00:00.000Z",
    validUntil:"2001-01-01T02:00:00.000Z"},now),null);
  assert.equal(parsePublicStockSnapshot({...sample(),validUntil:"2001-01-03T00:00:00.000Z"},now),null);
});
test("rejects raw amounts, noncanonical colors, duplicate slugs and colors",()=>{
  for (const row of [
    {slug:"demo-a",availableColorGroups:["Đen"],quantity:2},
    {slug:"demo-a",availableColorGroups:["Đen Bóng"]},
    {slug:"demo-a",availableColorGroups:["Đen","Đen"]},
    {slug:"demo-a",availableColorGroups:[]},
  ]) assert.equal(parsePublicStockSnapshot({...sample(),models:[row]},now),null);
  assert.equal(parsePublicStockSnapshot({...sample(),models:[...sample().models,...sample().models]},now),null);
  assert.equal(parsePublicStockSnapshot({...sample(),sourceId:"demo"},now),null);
});
test("valid empty candidate never says out of stock",()=>{
  assert.equal(matchPublicStockColors({...sample(),models:[]},"demo-a",now),null);
});
test("only model color groups and checked timestamp can be exposed; all inventory quantity fields rejected",()=>{
  const fields = ["qty","stock","count","total","totalQuantity","quantity","colorCounts"];
  for (const field of fields) {
    const payload = sample();
    payload.models[0][field] = 5;
    assert.equal(matchPublicStockColors(payload,"demo-a",now),null);
    assert.equal(matchPublicStockColors({...sample(),[field]:5},"demo-a",now),null);
  }
  const available = matchPublicStockColors(sample(),"demo-a",now);
  assert.deepEqual(Object.keys(available).sort(), ["availableColorGroups","observedAt"]);
});
