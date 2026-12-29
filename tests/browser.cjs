const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/loom-draft-atelier/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const proof=async(rows)=>{
    const actual=await l("drawdown").locator("g").evaluateAll(gs=>gs.map(g=>{
      const last=g.lastElementChild,a=last.getAttribute("class");
      const props=["x1","y1","x2","y2"].map(k=>Number(last.getAttribute(k)));
      const stroke=getComputedStyle(last);
      return {top:g.dataset.top,row:Number(g.dataset.row),col:Number(g.dataset.col),
        className:a,props,length:last.getTotalLength(),stroke:stroke.stroke};
    }));
    assert.equal(actual.length,64);
    for(const a of actual){
      const v=rows[a.row][a.col]==="1",cx=26+44*a.col,cy=26+44*a.row;
      assert.equal(a.top,v?"warp":"weft");assert.equal(a.className,v?"warp-strand":"weft-strand");
      assert.deepEqual(a.props,v?[cx,cy-21,cx,cy+21]:[cx-21,cy,cx+21,cy]);
      assert.equal(a.length,42);assert.notEqual(a.stroke,"none");
    }
    const digits=await l("grid-values").locator("td").allTextContents();
    assert.deepEqual(digits,rows.join("").split("").map(v=>v==="1"?"W":"F"));
  };
  const alt=["10101010","01010101","10101010","01010101",
    "10101010","01010101","10101010","01010101"];
  await text("applied","alternation / phase 0 / original tie");
  await text("warp",32);await text("weft",32);
  await text("float-warp",1);await text("float-weft",1);await proof(alt);
  await l("phase").focus();await page.keyboard.press("ArrowRight");
  await l("flip").check();await text("draft-phase",1);await text("warp",32);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","alternation / phase 1 / flip 1:1");
  await text("warp",24);await text("weft",40);await text("float-warp",1);
  await text("float-weft",3);
  await proof(["01010101","00100010","01010101","00100010",
    "01010101","00100010","01010101","00100010"]);
  assert.equal(await l("tie-values").locator("td").first().textContent(),"0");
  await l("undo").click();await proof(alt);
  await l("pattern").selectOption("chevron");await l("phase").focus();
  await page.keyboard.press("End");await l("apply").click();
  await text("applied","chevron / phase 7 / original tie");
  await text("float-warp",3);await text("float-weft",3);
  await proof(["00111001","10010011","11000110","01101100",
    "00111001","01101100","11000110","10010011"]);
  await l("reset").click();await proof(alt);assert.equal(await l("undo").isDisabled(),true);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=block"]').click();
  await text("applied","block / phase 0 / original tie");
  await text("float-warp",4);await text("float-weft",4);
  await proof(["11110000","11110000","11001100","11001100",
    "00110011","00110011","00001111","00001111"]);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted drawdown journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
