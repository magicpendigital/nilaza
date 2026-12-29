import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {calculateChart} from "../calculator.mjs";
import {correctPlaceTimezone,VN_SPLIT_LATITUDE} from "../place-timezone.mjs";
const data=JSON.parse(fs.readFileSync(new URL("../places.json",import.meta.url),"utf8"));
const find=(name)=>data.places.find(p=>p.country==="VN"&&p.name===name);
const utcOf=(place,date)=>calculateChart({revision:1,date,time:"12:00",precision:"exact",place:{id:place.id,source:"geonames",confirmed:true,latitude:place.latitude,longitude:place.longitude,timezone:place.timezone}}).time.utc;
test("every Vietnamese place follows the 17th parallel split",()=>{
 const vn=data.places.filter(p=>p.country==="VN");
 assert.ok(vn.length>300);
 for(const p of vn)assert.equal(p.timezone,p.latitude<VN_SPLIT_LATITUDE?"Asia/Ho_Chi_Minh":"Asia/Bangkok",p.name);
 for(const p of data.places.filter(p=>p.country!=="VN"))assert.equal(correctPlaceTimezone(p),p.timezone);
});
test("Hue (south) uses UTC+8 and Sam Son (north) uses UTC+7 for a 1968 birth",()=>{
 assert.equal(utcOf(find("Huế"),"1968-06-15"),"1968-06-15T04:00:00Z");
 assert.equal(utcOf(find("Sầm Sơn"),"1968-06-15"),"1968-06-15T05:00:00Z");
});
test("Hanoi and Ho Chi Minh City keep their zones, and both zones agree from mid-1975",()=>{
 assert.equal(find("Hanoi").timezone,"Asia/Bangkok");
 assert.equal(utcOf(find("Huế"),"1980-06-15"),utcOf(find("Sầm Sơn"),"1980-06-15"));
});
