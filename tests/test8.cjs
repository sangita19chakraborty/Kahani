const {chromium}=require('playwright');
const B='http://localhost:4173'; const S=__dirname+'/shots8/';
require('fs').mkdirSync(S,{recursive:true});
let fails=0; const ok=(c,m)=>{if(!c){console.log('FAIL '+m);fails++}else if(process.env.V)console.log('PASS '+m)};
(async()=>{
 const b=await chromium.launch(); const errors=[]; require('playwright').chromium; 
 const VPS={desktop:{width:1440,height:900},tablet:{width:820,height:1180},mobile:{width:390,height:844}};
 const ROUTES=['/','/discover','/country/south-korea','/language/korean','/community','/community/c1','/community/saved','/journal','/events','/events?view=map','/profile','/profile?tab=events','/profile?view=public','/library','/collections','/search?q=love','/notifications','/settings/account','/settings/language','/settings/translation','/settings/location','/settings/privacy','/settings/notifications','/u/joon.k','/nope'];
 const watch=(p,tag)=>{p.on('pageerror',e=>errors.push(tag+' pageerror '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|Failed to load resource|tile\.openstreetmap/.test(m.text()))errors.push(tag+' '+m.text())})};
 for(const [vn,vp] of Object.entries(VPS)){
  const c=await b.newContext({viewport:vp}); const p=await c.newPage(); watch(p,vn);
  const hrefs=new Set();
  for(const r of ROUTES){
   await p.goto(B+r); await p.waitForLoadState('networkidle').catch(()=>{}); await p.waitForTimeout(250);
   const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth); ok(ov<=1,`${vn} overflow ${r} (${ov})`);
   const broken=await p.evaluate(()=>[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src.slice(0,60)));
   ok(broken.length===0,`${vn} broken images ${r}: ${broken}`);
   if(r!=='/nope') ok(await p.locator('h1').count()>0,`${vn} h1 ${r}`);
   const tiny=await p.evaluate(()=>[...document.querySelectorAll('button,a')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(!e.innerText.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('title')&&!e.querySelector('img[alt]:not([alt=""])'))}).map(e=>e.outerHTML.slice(0,80)));
   ok(tiny.length===0,`${vn} unlabeled controls ${r}: ${tiny.slice(0,2)}`);
   (await p.locator('main a[href^="/"]').evaluateAll(a=>a.map(x=>x.getAttribute('href')))).forEach(h=>hrefs.add(h.split('#')[0]));
   if(vn==='desktop') await p.screenshot({path:S+vn+'-'+(r==='/'?'home':r.replace(/[^a-z0-9]/gi,'_'))+'.png',fullPage:true});
  }
  // internal link crawl
  const list=[...hrefs].filter(h=>!h.startsWith('//')).slice(0,vn==='desktop'?150:40);
  for(const h of list){ await p.goto(B+h); await p.waitForTimeout(120);
    const nf=await p.getByText(/couldn’t find|Page not found|doesn’t exist/i).count(); ok(nf===0,`${vn} dead link ${h}`); }
  await c.close();
 }
 // ---- persistence across refresh (desktop)
 const c=await b.newContext({viewport:VPS.desktop}); const p=await c.newPage(); watch(p,'persist');
 await p.goto(B+'/profile'); await p.waitForTimeout(400);
 await p.getByRole('button',{name:/edit profile/i}).first().click(); await p.waitForTimeout(300);
 const nm=p.getByLabel(/display name|^name/i).first(); await nm.fill('QA Tester'); await p.getByRole('button',{name:/save/i}).last().click(); await p.waitForTimeout(400);
 await p.reload(); await p.waitForTimeout(500); ok(await p.getByText('QA Tester').count()>0,'profile edit persists');
 // save a title, collection, join/leave club, event save + rsvp
 await p.goto(B+'/discover'); await p.waitForTimeout(500);
 const saveBtn=p.getByRole('button',{name:/^Save /}).first(); const sn=await saveBtn.count(); ok(sn>0,'save buttons exist');
 if(sn){ await saveBtn.click(); await p.waitForTimeout(300); const dlg=p.getByRole('dialog'); if(await dlg.count()){ await dlg.getByRole('button',{name:/save|add|done/i}).last().click(); await p.waitForTimeout(300);} }
 await p.goto(B+'/community'); await p.waitForTimeout(400);
 const join=p.getByRole('button',{name:/^Join/}).first(); if(await join.count()){ await join.click(); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(400); ok(await p.getByRole('button',{name:/^(Joined|Leave)/}).count()>0,'club join persists'); const lv=p.getByRole('button',{name:/^(Joined|Leave)/}).first(); await lv.click(); await p.waitForTimeout(300); const cf=p.getByRole('dialog'); if(await cf.count()) await cf.getByRole('button',{name:/leave/i}).last().click(); await p.waitForTimeout(300); }
 await p.goto(B+'/events'); await p.waitForTimeout(500);
 await p.getByRole('button',{name:/^Save/}).first().click().catch(()=>{}); await p.waitForTimeout(300);
 const keysBefore=await p.evaluate(()=>JSON.stringify(Object.keys(localStorage)));
 await p.reload(); await p.waitForTimeout(500); ok(keysBefore===await p.evaluate(()=>JSON.stringify(Object.keys(localStorage))),'storage keys stable');
 await p.goto(B+'/events?view=map'); await p.waitForTimeout(800); ok(await p.locator('.leaflet-container').count()>0,'map renders');
 await p.goto(B+'/events?view=list'); await p.waitForTimeout(300);
 // corrupted storage recovery
 await p.evaluate(()=>{for(const k of Object.keys(localStorage)) if(k.includes('userdata')) localStorage.setItem(k,'{broken')}); await p.reload(); await p.waitForTimeout(500);
 ok(await p.locator('h1').count()>0,'app survives corrupted storage');
 console.log('errors',JSON.stringify(errors.slice(0,8)));
 console.log(fails?('FAILS '+fails):'ALL PASS'); await b.close();
})();
