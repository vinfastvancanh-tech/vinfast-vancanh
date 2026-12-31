import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {publicPriceImportSchema, buildPricePreview,priceToMillions} from "../src/features/vehicles/lib/price-sync";
const data=JSON.parse(fs.readFileSync(new URL("../data/public-vehicle-prices-2026-12-28.json",import.meta.url),"utf8"));
const current=publicPriceImportSchema.parse(data).rows.map((v)=>({
 slug:v.slug,name:v.slug,priceWithBattery:priceToMillions(v.priceWithBatteryVnd),
 priceRentBattery:v.priceRentBatteryVnd==null?null:priceToMillions(v.priceRentBatteryVnd),
 isPublished:true,updatedAt:new Date("2026-12-28T07:00:00Z")
}));
test("21 current store models with seven rental configurations and two unknown registration fees",()=>{
 const parsed=publicPriceImportSchema.parse(data);assert.equal(parsed.rows.length,21);
 assert.equal(parsed.rows.filter(r=>r.priceRentBatteryVnd!==null).length,7);
 assert.equal(parsed.rows.filter(r=>r.registrationFeeWithBatteryVnd===null).length,2);
 const result=buildPricePreview(parsed,current);assert.equal(result.canApply,true);assert.equal(result.changeCount,0);
 assert.equal(result.rows.some(r=>r.slug==="vero-x"||r.slug==="evo-lite-neo"),false);
});
test("strict public-only schema rejects internal columns, duplicate, fractional and higher rental price",()=>{
 const base=data.rows[0];
 for(const rows of [[{...base,wholesaleCost:1}],[base,base],[{...base,priceWithBatteryVnd:1.2}],
   [{...base,priceRentBatteryVnd:base.priceWithBatteryVnd+1}]]){
  assert.equal(publicPriceImportSchema.safeParse({asOfDate:data.asOfDate,rows}).success,false);
 }
});
test("unknown, hidden and invalid current data block all applying",()=>{
 const parsed=publicPriceImportSchema.parse(data);
 assert.equal(buildPricePreview(parsed,current.slice(1)).canApply,false);
 assert.equal(buildPricePreview(parsed,current.map((r:any)=>r.slug===parsed.rows[0].slug?{...r,isPublished:false}:r)).canApply,false);
 assert.equal(buildPricePreview(parsed,current.map((r:any)=>r.slug===parsed.rows[0].slug?{...r,priceWithBattery:"invalid"}:r)).canApply,false);
});
test("changed price detected without treating null fee as zero",()=>{
 const parsed=publicPriceImportSchema.parse(data);parsed.rows[0].priceWithBatteryVnd+=100000;
 const p=buildPricePreview(parsed,current);assert.equal(p.changeCount,1);
 assert.equal(priceToMillions(21100000),"21.1");
});
