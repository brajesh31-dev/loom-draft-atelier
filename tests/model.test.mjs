import assert from "node:assert/strict";
import{test}from "node:test";
import{PATTERNS,DEFAULT,layout,normalize,createHistory}from "../site/model.mjs";
// Independent oracle encodes each tie row as a bit mask instead of indexing a matrix.
function oracle(s){
  const p=PATTERNS[s.pattern],masks=p.tie.map(r=>
    r.reduce((n,v,i)=>n+(v?2**i:0),0));
  if(s.flip)masks[s.pick]^=2**s.shaft;
  const picks=p.picks.slice(s.phase).concat(p.picks.slice(0,s.phase));
  const g=picks.map(t=>p.thread.map(h=>Math.floor(masks[t]/2**h)%2));
  const vertical=p.thread.map((_,i)=>g.map(r=>r[i]).join(""));
  const horizontal=g.map(r=>r.join(""));
  const maxRun=(lines,regex)=>Math.max(0,...lines.flatMap(s=>
    [...s.matchAll(regex)].map(m=>m[0].length)));
  const warp=vertical.join("").replaceAll("0","").length;
  return {grid:g,picks,warp,weft:64-warp,maxWarp:maxRun(vertical,/1+/g),
    maxWeft:maxRun(horizontal,/0+/g)};
}
test("every pattern, phase and bounded single tie edit",()=>{
  for(const pattern of Object.keys(PATTERNS))for(let phase=0;phase<8;phase++){
    for(let shaft=0;shaft<4;shaft++)for(let pick=0;pick<4;pick++){
      for(const flip of [false,true]){
        const s={pattern,phase,shaft,pick,flip},m=layout(s),o=oracle(s);
        for(const k of Object.keys(o))assert.deepEqual(m[k],o[k]);
        assert.equal(m.warp+m.weft,64);
        assert.ok(m.maxWarp>=0&&m.maxWarp<=8&&m.maxWeft>=0&&m.maxWeft<=8);
      }
    }
  }
});
test("state bounds and reversible history",()=>{
  assert.deepEqual(normalize({pattern:"bad",phase:9,shaft:6,pick:-3,flip:true}),
    {pattern:"alternation",phase:7,shaft:3,pick:0,flip:true});
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);
  assert.equal(h.apply({...DEFAULT,phase:5,flip:true}),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,DEFAULT);
  h.apply({...DEFAULT,pattern:"block"});h.reset();assert.equal(h.canUndo,false);
});
