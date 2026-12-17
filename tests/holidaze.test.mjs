import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const code = readFileSync(new URL('../docs/assets/js/holidaze.js', import.meta.url), 'utf8');
const offers = JSON.parse(readFileSync(new URL('../content/holidaze-2026.json',import.meta.url)));
function run(time, bookingPage=false) {
  const elements = {}, location = {search:'?utm_source=wellgentic&utm_campaign=holidaze_2026&utm_content=d17&email=guest&foo=1',hash:''};
  const container = () => ({children:[],append(el){el.parent.children=el.parent.children.filter(x=>x!==el); el.parent=this; this.children.push(el)}});
  const schedule = elements['hz-schedule']=container(), past=elements['hz-past']=container();
  const main=elements['hz-main']={},banner=elements['hz-banner']={};
  elements['hz-regular']={};
  const target = {href:'https://book.thrivedripspa.com/?loc=201102'};
  if (bookingPage) elements['holidaze-lounges']={querySelectorAll:()=>[target]};
  else elements.holidaze={};
  const links=[main];
  for (const [day] of offers) {
    const a={href:day===20?'#holidaze-calls':'book.html'};
    if(day!==20)links.push(a);
    const row={dataset:{day},a,parent:schedule,querySelector:s=>s==='a'?a:{},classList:{toggle:(k,b)=>{row.today=b}}};
    schedule.children.push(row);
  }
  const document={getElementById:k=>elements[k],querySelectorAll:s=>s==='[data-hz-book]'?links:[],querySelector:()=>null,addEventListener(){}};
  let refresh;
  vm.runInNewContext(code,{document,window:{addEventListener(){}},location,Date:class extends Date {constructor(){super(time)}},URL,URLSearchParams,setInterval:f=>{refresh=f}});
  return {main,banner,schedule,past,target,setTime:t=>{time=t;refresh()}};
}
test('December 12–23 Central time, including midnight rollover and gift card handling',()=>{
  const ctx=run('2026-12-12T05:59:59Z');
  assert.equal(ctx.banner.hidden,true);
  for(let d=12;d<=23;d++){
    ctx.setTime('2026-12-'+d+'T06:00:00Z');
    const current=ctx.schedule.children[0];
    assert.equal(current.dataset.day,d);
    assert.equal(current.today,true);
    assert.equal(ctx.schedule.children.length,24-d);
    assert.ok(ctx.past.children.every(r=>r.a.hidden));
    assert.equal(ctx.main.href,current.a.href);
    if(d===20)assert.equal(current.a.href,'#holidaze-calls');
    else assert.equal(current.a.href,'book.html?utm_source=wellgentic&utm_campaign=holidaze_2026&utm_content=d17#holidaze-lounges');
  }
  ctx.setTime('2026-12-24T06:00:00Z');
  assert.equal(ctx.banner.hidden,true);
});
test('booking retains location and campaign labels only',()=>{
  const ctx=run('2026-12-17T06:00:00Z',true);
  assert.equal(ctx.target.href,'https://book.thrivedripspa.com/?loc=201102&utm_source=wellgentic&utm_campaign=holidaze_2026&utm_content=d17');
});
