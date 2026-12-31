import assert from "node:assert/strict";
import test from "node:test";
import {legacyVehiclePath} from "../src/features/marketing/lib/legacy-vehicle-links.ts";
test("restore two observed broken root links to their verified canonical PDP",()=>{
 assert.equal(legacyVehiclePath("/evo"),"/xe/evo");
 assert.equal(legacyVehiclePath("/feliz-2025"),"/xe/feliz-2025");
 assert.equal(legacyVehiclePath("/amio-s/"),"/xe/amio-s");
});
test("only known, exact root paths may redirect",()=>{
 for(const p of ["/","/admin","/xe/evo","/api/media/evo","/tin-tuc","/evo-unknown","//evo","/evo/extra"])assert.equal(legacyVehiclePath(p),null,p);
});
