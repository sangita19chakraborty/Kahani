const {chromium}=require('playwright');
const B='http://localhost:4173'; const S=__dirname+'/shots7/';
let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++};
(async()=>{
 const b=await chromium.launch(); const errors=[];
 const watch=(p)=>{p.on('pageerror',e=>errors.push('pageerror '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|Failed to load resource|tile\.openstreetmap/.test(m.text()))errors.push(m.text())})};
 const c=await b.newContext({viewport:{width:1440,height:900}}); const p=await c.newPage(); watch(p);
 await p.goto(B+'/'); await p.waitForSelector('h1');
 // ---- burger links: open menu, collect hrefs, visit each
 const openMenu=async()=>{await p.getByRole('button',{name:/menu/i}).first().click(); await p.waitForTimeout(250)};
 await openMenu();
 const dlg=p.getByRole('dialog').first();
 for(const s of ['Personal Space','Community','Explore','Settings']) ok(await dlg.getByText(s,{exact:true}).count()>0,'burger section '+s);
 await p.screenshot({path:S+'burger.png'});
 const hrefs=await dlg.locator('a[href]').evaluateAll(a=>[...new Set(a.map(x=>x.getAttribute('href')))]);
 ok(hrefs.length>=20,'burger links: '+hrefs.length);
 await p.keyboard.press('Escape');
 for(const h of hrefs){ if(!h.startsWith('/'))continue; await p.goto(B+h); await p.waitForTimeout(250);
   const bad=await p.getByText(/Page not found|couldn’t find that page/i).count(); const h1=await p.locator('h1').count();
   ok(bad===0&&h1>0,'route ok '+h+' -> '+p.url().replace(B,'')); }
 // ---- notifications bell
 await p.goto(B+'/'); await p.waitForTimeout(300);
 const badge=p.getByTestId('notification-badge'); const n0=Number(await badge.first().innerText()); ok(n0>0,'badge unread '+n0);
 await p.getByRole('button',{name:/notifications/i}).first().click(); await p.waitForTimeout(250);
 ok(await p.getByRole('region',{name:/notifications/i}).count()>0,'dropdown opens');
 await p.screenshot({path:S+'bell.png'});
 await p.getByRole('button',{name:/mark all/i}).first().click(); await p.waitForTimeout(250);
 ok(await badge.count()===0,'mark all read hides badge');
 await p.keyboard.press('Escape');
 await p.goto(B+'/notifications'); await p.waitForSelector('h1');
 ok(await p.locator('main li, main article').count()>=7,'notifications page lists items');
 for(const t of ['Unread','People','Community','Events']){ await p.getByRole('tab',{name:new RegExp('^'+t)}).click().catch(()=>p.getByRole('link',{name:new RegExp('^'+t)}).click()); await p.waitForTimeout(150);}
 await p.screenshot({path:S+'notifications.png',fullPage:true});
 // ---- global search
 await p.goto(B+'/'); const sb=p.getByRole('combobox').first();
 await sb.fill('mira'); await p.waitForTimeout(300); ok(await p.getByRole('listbox').count()>0,'typeahead appears');
 await p.keyboard.press('Enter'); await p.waitForTimeout(400); ok(p.url().includes('/search'),'enter -> /search');
 for(const q of ['love','club','seoul','book']){ await p.goto(B+'/search?q='+q); await p.waitForTimeout(300);
   ok(await p.locator('main a[href]').count()>3,'search results for '+q); }
 await p.goto(B+'/search?q=a'); await p.screenshot({path:S+'search.png',fullPage:true});
 // title page + member page
 const href=await p.locator('main a[href^="/title/"]').first().getAttribute('href'); await p.goto(B+href); await p.waitForSelector('h1');
 ok(await p.getByRole('link',{name:/Write a review/}).count()>0,'title page '+href); await p.screenshot({path:S+'title.png',fullPage:true});
 await p.goto(B+'/u/joon.k'); await p.waitForSelector('h1'); ok(await p.getByRole('button',{name:'Follow'}).count()===1,'member page');
 await p.getByRole('button',{name:'Follow'}).click(); await p.waitForTimeout(300); ok(await p.getByRole('button',{name:'Following'}).count()===1,'follow toggles');
 await p.screenshot({path:S+'member.png',fullPage:true});
 await p.goto(B+'/u/nobody-here'); ok(await p.getByText(/couldn’t find that member/).count()>0,'unknown member state');
 await p.goto(B+'/title/zzz'); ok(await p.getByText(/couldn’t find that title/).count()>0,'unknown title state');
 // ---- settings
 await p.goto(B+'/settings'); await p.waitForTimeout(300); ok(p.url().endsWith('/settings/account'),'settings redirect');
 await p.goto(B+'/settings/location'); await p.waitForTimeout(300);
 await p.getByRole('switch').first().click(); await p.waitForTimeout(200);
 await p.goto(B+'/events'); await p.waitForTimeout(400); ok(await p.getByText(/Location access is off/).count()>0,'events respects location off');
 await p.goto(B+'/settings/location'); await p.getByRole('switch').first().click();
 await p.goto(B+'/settings/notifications'); await p.waitForTimeout(300);
 await p.screenshot({path:S+'settings-notif.png',fullPage:true});
 await p.goto(B+'/settings/privacy'); await p.screenshot({path:S+'settings-privacy.png',fullPage:true});
 await p.goto(B+'/settings/language'); await p.screenshot({path:S+'settings-lang.png',fullPage:true});
 await p.goto(B+'/settings/bogus'); await p.waitForTimeout(300); ok(p.url().endsWith('/settings/account'),'bad section redirects');
 // ---- profile events tab + public view + saved discussions
 await p.goto(B+'/profile'); await p.waitForSelector('h1'); await p.getByRole('tab',{name:/Events/}).click(); await p.waitForTimeout(250);
 await p.screenshot({path:S+'profile-events.png',fullPage:true});
 await p.goto(B+'/profile?view=public'); await p.waitForTimeout(300); await p.screenshot({path:S+'profile-public.png',fullPage:true});
 await p.goto(B+'/community/saved'); ok(await p.getByText(/Nothing saved yet/).count()===1,'saved discussions empty');
 await p.goto(B+'/community/c1'); await p.waitForTimeout(400);
 await p.getByRole('button',{name:/^Save/}).first().click(); await p.waitForTimeout(250);
 await p.goto(B+'/community/saved'); ok(await p.locator('main article').count()>=1,'saved post appears');
 // ---- reactions after posting
 await p.goto(B+'/community/c1'); await p.waitForTimeout(300);
 const ta=p.locator('textarea').first(); if(await ta.count()){ await ta.fill('Testing reactions from the new notifications system.'); await p.getByRole('button',{name:/^Post/}).first().click(); await p.waitForTimeout(500);} 
 // ---- migration v4 -> v5
 const c2=await b.newContext({viewport:{width:1440,height:900}}); const q=await c2.newPage(); watch(q);
 await q.goto(B+'/'); await q.waitForSelector('h1');
 const keys=await q.evaluate(()=>Object.keys(localStorage)); const k=keys.find(x=>/kahani.*(user|data)/i.test(x)); console.log('storage key',k);
 if(k){ await q.evaluate((k)=>{const d=JSON.parse(localStorage.getItem(k)); d.version=4; delete d.settings; delete d.notifications; localStorage.setItem(k,JSON.stringify(d));},k);
  await q.reload(); await q.waitForSelector('h1'); const v=await q.evaluate((k)=>JSON.parse(localStorage.getItem(k)).version,k); ok(v===5,'migrated to v5 (got '+v+')');
  await q.goto(B+'/settings/account'); ok(await q.locator('input[type=email]').count()>0,'settings usable after migration'); }
 // ---- mobile
 const c3=await b.newContext({viewport:{width:390,height:844}}); const m=await c3.newPage(); watch(m);
 for(const u of ['/','/notifications','/search?q=a','/settings/account','/settings/location','/title/'+href.split('/').pop(),'/u/joon.k','/community/saved','/profile']){
   await m.goto(B+u); await m.waitForTimeout(350);
   const ov=await m.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth); ok(ov<=1,'no h-overflow '+u+' ('+ov+')'); }
 await m.goto(B+'/'); await m.getByRole('button',{name:/menu/i}).first().click(); await m.waitForTimeout(300); await m.screenshot({path:S+'burger-mobile.png'});
 await m.goto(B+'/notifications'); await m.screenshot({path:S+'notifications-mobile.png'});
 ok(errors.length===0,'no console errors '+errors.slice(0,5).join(' | '));
 console.log(fails?('FAILS: '+fails):'ALL PASS'); await b.close();
})();
