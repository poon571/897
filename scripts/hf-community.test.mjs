import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { farmLevel, goals } from "../lib/community-farm.mjs";

test("actual farm stages use scores and never depend on the demo amounts", () => {
  assert.deepEqual(goals.map(g=>g.baht), [1000,3000,5000,10000,20000]);
  assert.equal(farmLevel(null),0);
  [1,10,25,50,100].forEach((n,i)=>{
    assert.equal(farmLevel(n-1),i);
    assert.equal(farmLevel(n),i+1);
  });
  assert.equal(farmLevel(20001),5);
});

// Run the route against an isolated query function with no database access.
function community(query) {
  const source = readFileSync(new URL("../app/api/community/route.js",import.meta.url),"utf8")
    .replace(/^import .*;$/gm, "").replace("export async function GET", "async function GET");
  return vm.runInNewContext(source+"\nGET()", {query, Response});
}

test("the farm exposes only the count of positive score records", async () => {
  let sql;
  const res = await community(async q => {
    sql=q;
    return {rows:[{seeds:"22",username:"private"}]};
  });
  assert.match(sql, /SELECT COUNT\(\*\) AS seeds FROM player_scores WHERE score > 0/i);
  assert.equal(res.status,200);
  assert.match(res.headers.get("Cache-Control"), /no-store/);
  assert.deepEqual(await res.json(),{seeds:22});
});

test("offline or invalid farm totals are distinct from zero saved scores", async () => {
  for(const query of [
    async ()=>{throw new Error("offline");},
    async ()=>({rows:[{seeds:"-1"}]}),
    async ()=>({rows:[{seeds:null}]}),
    async ()=>({rows:[{seeds:"bad"}]})
  ]){
    const res=await community(query);
    assert.equal(res.status,503);
    assert.deepEqual(await res.json(),{seeds:null});
  }
  const empty = await community(async ()=>({rows:[{seeds:"0"}]}));
  assert.deepEqual(await empty.json(),{seeds:0});
});
