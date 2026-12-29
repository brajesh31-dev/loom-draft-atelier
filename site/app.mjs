import{PATTERNS,DEFAULT,normalize,layout,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory({...DEFAULT,
  pattern:Object.hasOwn(PATTERNS,query)?query:DEFAULT.pattern});
const pattern=$("pattern"),phase=$("phase"),shaft=$("shaft"),pick=$("pick"),flip=$("flip");
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function draft(){return normalize({pattern:pattern.value,phase:phase.value,
  shaft:shaft.value,pick:pick.value,flip:flip.checked});}
function reportDraft(){
  const d=draft(),c=history.current;
  $("draft-phase").textContent=String(d.phase);
  $("draft-status").textContent=Object.keys(d).every(k=>d[k]===c[k])?
    "Applied settings":"Draft differs from applied settings";
}
function paint(){
  const m=layout(history.current),out=$("drawdown"),tie=$("tie-values"),grid=$("grid-values");
  out.replaceChildren();tie.replaceChildren();grid.replaceChildren();
  for(let y=0;y<8;y++){
    const row=document.createElement("tr");
    for(let x=0;x<8;x++){
      const v=m.grid[y][x],cx=26+44*x,cy=26+44*y;
      const g=node("g",{"data-row":y,"data-col":x,"data-top":v?"warp":"weft"});
      const h=node("line",{x1:cx-21,y1:cy,x2:cx+21,y2:cy,class:"weft-strand"});
      const w=node("line",{x1:cx,y1:cy-21,x2:cx,y2:cy+21,class:"warp-strand"});
      g.append(...(v?[h,w]:[w,h]));out.append(g);
      const td=document.createElement("td");td.textContent=v?"W":"F";row.append(td);
    }
    grid.append(row);
  }
  for(const values of m.tie){
    const tr=document.createElement("tr");
    for(const v of values){const td=document.createElement("td");td.textContent=String(v);tr.append(td);}
    tie.append(tr);
  }
  $("threading").textContent=m.thread.map(x=>x+1).join(" · ");
  $("picks").textContent=m.picks.map(x=>x+1).join(" · ");
  $("applied").textContent=m.state.pattern+" / phase "+m.state.phase+
    (m.state.flip?" / flip "+(m.state.pick+1)+":"+(m.state.shaft+1):" / original tie");
  $("warp").textContent=String(m.warp);$("weft").textContent=String(m.weft);
  $("float-warp").textContent=String(m.maxWarp);$("float-weft").textContent=String(m.maxWeft);
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;pattern.value=s.pattern;phase.value=String(s.phase);
  shaft.value=String(s.shaft);pick.value=String(s.pick);flip.checked=s.flip;
  reportDraft();paint();
}
for(const e of [pattern,phase,shaft,pick,flip])e.addEventListener("input",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
