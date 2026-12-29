const p=(thread,picks,tie)=>Object.freeze({
  thread:Object.freeze(thread),picks:Object.freeze(picks),
  tie:Object.freeze(tie.map(r=>Object.freeze(r)))
});
export const PATTERNS=Object.freeze({
  alternation:p([0,1,2,3,0,1,2,3],[0,1,0,1,0,1,0,1],
    [[1,0,1,0],[0,1,0,1],[1,1,0,0],[0,0,1,1]]),
  offset:p([0,1,2,3,0,1,2,3],[0,1,2,3,0,1,2,3],
    [[1,1,0,0],[0,1,1,0],[0,0,1,1],[1,0,0,1]]),
  chevron:p([0,1,2,3,2,1,0,3],[0,1,2,3,2,1,0,3],
    [[1,0,0,1],[1,1,0,0],[0,1,1,0],[0,0,1,1]]),
  block:p([0,0,1,1,2,2,3,3],[0,0,1,1,2,2,3,3],
    [[1,1,0,0],[1,0,1,0],[0,1,0,1],[0,0,1,1]])
});
export const DEFAULT=Object.freeze({pattern:"alternation",phase:0,shaft:0,pick:0,flip:false});
function bound(v,n){
  const x=Number(v);return Number.isFinite(x)?Math.max(0,Math.min(n,Math.round(x))):0;
}
export function normalize(s){
  return {pattern:Object.hasOwn(PATTERNS,s.pattern)?s.pattern:DEFAULT.pattern,
    phase:bound(s.phase,7),shaft:bound(s.shaft,3),pick:bound(s.pick,3),flip:s.flip===true};
}
function longest(a,value){
  let best=0,run=0;
  for(const v of a){run=v===value?run+1:0;best=Math.max(best,run);}
  return best;
}
export function layout(state){
  const s=normalize(state),p=PATTERNS[s.pattern],tie=p.tie.map(r=>[...r]);
  if(s.flip)tie[s.pick][s.shaft]=1-tie[s.pick][s.shaft];
  const picks=p.picks.map((_,i)=>p.picks[(i+s.phase)%8]);
  const grid=picks.map(t=>p.thread.map(h=>tie[t][h]));
  const warp=grid.flat().reduce((a,b)=>a+b,0);
  const maxWarp=Math.max(...p.thread.map((_,i)=>longest(grid.map(r=>r[i]),1)));
  const maxWeft=Math.max(...grid.map(r=>longest(r,0)));
  return {state:s,thread:p.thread,picks,tie,grid,warp,weft:64-warp,maxWarp,maxWeft};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return{
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(Object.keys(next).every(k=>next[k]===current[k]))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(DEFAULT);}
  };
}
