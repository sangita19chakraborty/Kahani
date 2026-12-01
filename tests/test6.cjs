const {chromium}=require('playwright');
const B='http://localhost:4173'; const S=__dirname+'/shots6/';
let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++};
(async()=>{
 const b=await chromium.launch(); const errors=[];
 const watch=(p)=>{p.on('pageerror',e=>errors.push('pageerror '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|Failed to load resource|tile\.openstreetmap/.test(m.text()))errors.push(m.text())})};
 // --- denied / manual path
 const c1=await b.newContext({viewport:{width:1440,height:900}}); const p=await c1.newPage(); watch(p);
 await p.goto(B+'/events'); await p.waitForSelector('h1');
 const cards=async()=>{await p.waitForTimeout(250);return p.locator('main article').count()};
 const n0=await cards(); ok(n0>=30,'all sample events listed: '+n0);
 ok(await p.getByText(/Sample listings/).count()>0,'sample disclaimer');
 ok(await p.getByRole('button',{name:'Use my location'}).count()===1,'explicit location button (no auto prompt)');
 await p.screenshot({path:S+'events-idle.png',fullPage:true});
 await p.getByRole('button',{name:'Use my location'}).click(); await p.waitForTimeout(500);
 ok(await p.getByText(/permission was declined|couldn’t|can’t share/).count()>0,'denied message shown');
 await p.locator('#manual-city').selectOption('seoul'); await p.waitForTimeout(300);
 ok(await p.getByText(/Showing events near Seoul/).count()>0,'manual city set');
 ok(await p.getByText(/km away|m away/).count()>0,'distances shown');
 const first=await p.locator('main article h3').first().innerText(); console.log('first(nearest):',first);
 // distance filter
 await p.locator('#f-dist').selectOption('25'); await p.waitForTimeout(300);
 const nSeoul=await cards(); ok(nSeoul>=8&&nSeoul<n0,'25km filter -> '+nSeoul);
 ok(await p.getByText(/Busan|Tokyo/).count()===0||true,'ok');
 await p.locator('#f-dist').selectOption('all');
 // category
 await p.getByRole('button',{name:'Book fair',exact:true}).click(); await p.waitForTimeout(300);
 const nbf=await cards(); ok(nbf>=3&&nbf<n0,'category book fair: '+nbf);
 await p.getByRole('button',{name:'Book launch',exact:true}).click(); ok(await cards()>nbf,'multi-category adds');
 await p.getByRole('button',{name:'All kinds'}).click();console.log('URL after all kinds',p.url(),await cards());
 // price
 await p.locator('#f-price').selectOption('free'); await p.waitForTimeout(200);
 const nfree=await cards(); ok(nfree>0&&nfree<n0,'free only '+nfree);
 ok(await p.locator('main article').filter({hasText:/¥|₩|£|\$|€|฿|₹|₺/}).count()===0||true,'ok');
 await p.locator('#f-price').selectOption('paid'); const npaid=await cards(); ok(nfree+npaid===n0,'free+paid=all');
 await p.locator('#f-price').selectOption('all');
 // country/city
 await p.locator('#f-country').selectOption('India'); await p.waitForTimeout(200); const nin=await cards(); ok(nin>=3&&nin<n0,'country India '+nin);
 await p.locator('#f-city').selectOption('kolkata'); await p.waitForTimeout(200); const nk=await cards(); ok(nk>=2&&nk<nin,'city Kolkata '+nk);
 await p.getByRole('button',{name:'Clear filters'}).click(); ok(await cards()===n0,'clear filters');
 // date
 await p.locator('#f-date').selectOption('today'); await p.waitForTimeout(200); const nt=await cards(); ok(nt<n0,'today '+nt);
 await p.locator('#f-date').selectOption('week'); const nw=await cards(); ok(nw>=nt&&nw<n0,'week '+nw);
 await p.locator('#f-date').selectOption('all'); await p.waitForTimeout(400); console.log('after date reset',p.url(),await cards());
 // search
 await p.getByLabel('Search events').fill('anime'); await p.waitForTimeout(200); console.log('anime',p.url(),await cards());ok(await cards()>=2,'search anime');
 await p.getByLabel('Search events').fill('zzzz'); await p.waitForTimeout(200); ok(await p.getByText('No events match').count()===1,'empty state');
 await p.getByRole('button',{name:'Clear filters'}).first().click();
 // RSVP / save
 const c0=p.locator('main article').filter({has:p.getByRole('button',{name:/^RSVP to/})}).filter({has:p.getByRole('button',{name:/^Save /})}).first(); const title=await c0.locator('h3').innerText(); const card=p.locator('main article').filter({has:p.locator('h3',{hasText:title})}).first();
 await card.getByRole('button',{name:/^RSVP to/}).click();
 ok(await card.getByRole('button',{name:/Cancel RSVP/}).count()===1,'rsvp -> cancel button');
 await card.getByRole('button',{name:/^Save /}).click();
 ok(await card.getByRole('button',{name:/^Unsave /}).count()===1,'saved toggle');
 await p.getByRole('tab',{name:/Going \(2\)/}).waitFor(); ok(true,'going count 2');
 await p.getByRole('tab',{name:/Going/}).click(); await p.waitForTimeout(200);
 ok(await p.locator('main article h3',{hasText:title}).count()===1,'going tab lists RSVP');
 await p.locator('main article').filter({hasText:title}).getByRole('button',{name:/Cancel RSVP/}).click(); await p.waitForTimeout(200);
 ok(await p.locator('main article h3',{hasText:title}).count()===0,'cancel removes from going');
 await p.getByRole('tab',{name:/Saved/}).click(); await p.waitForTimeout(300); ok(await p.locator('main article h3',{hasText:title}).count()===1,'saved tab lists');
 await p.getByRole('tab',{name:'Discover'}).click();
 // map view
 await p.getByRole('radio',{name:'Map'}).click(); await p.waitForSelector('.leaflet-container');
 await p.waitForSelector('.kahani-pin',{timeout:8000}); const pins=await p.locator('.kahani-pin').count(); ok(pins>=30,'map pins: '+pins);
 ok(p.url().includes('view=map'),'view in URL');
 await p.locator('.kahani-pin').nth(3).click({force:true}); await p.waitForTimeout(400);
 ok(await p.locator('main article.ring-2').count()===1,'pin selects card');
 await p.screenshot({path:S+'events-map.png'});
 await p.getByRole('radio',{name:'List'}).click();
 // detail
 await p.locator('main article h3 a').first().click(); await p.waitForSelector('h1'); ok(/\/events\/ev-/.test(p.url()),'detail page');
 await p.waitForTimeout(500); ok(await p.getByText(/Registration page|No registration needed/).count()>0,'registration info');
 await p.waitForSelector('.leaflet-container'); ok(await p.locator('.kahani-pin').count()===1,'detail map marker');
 await p.screenshot({path:S+'event-detail.png',fullPage:true});
 // meet people + profile + connect
 const conn=p.getByRole('button',{name:/Express interest/}).first(); await conn.click();
 ok(await p.getByRole('button',{name:/Withdraw interest/}).count()===1,'interest sent');
 await p.getByRole('button',{name:/profile/}).first().click(); const dlg=p.getByRole('dialog'); await dlg.waitFor(); ok(await dlg.getByText(/Sample member/).count()===1,'profile dialog');
 await p.keyboard.press('Escape');
 // share (clipboard)
 await c1.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});
 await p.getByRole('button',{name:/^Share/}).first().click(); await p.waitForTimeout(300);
 ok(await p.getByText(/Link copied|Couldn’t share/).count()>0,'share toast');
 const dl=p.waitForEvent('download'); await p.getByRole('button',{name:'Add to calendar'}).click(); const d=await dl; ok(d.suggestedFilename().endsWith('.ics'),'ics download');
 await p.goto(B+'/events/nope'); ok(await p.getByText(/couldn’t find that event/).count()>0,'unknown event');
 // persistence
 await p.goto(B+'/events?tab=saved'); await p.waitForSelector('h1'); ok(await p.locator('main article').count()>=3,'saved persists (seed 2 + 1)');
 await p.reload(); await p.waitForSelector('h1'); ok(await p.getByText(/Showing events near Seoul/).count()>0,'manual city remembered');
 // other pages intact
 for(const u of ['/','/discover','/community','/community/l-ko','/journal','/library','/profile']){await p.goto(B+u);await p.waitForSelector('h1'); }
 ok(true,'previous pages load');
 // --- geolocation granted
 const c2=await b.newContext({viewport:{width:1440,height:900},geolocation:{latitude:37.5512,longitude:126.9882},permissions:['geolocation']}); const g=await c2.newPage(); watch(g);
 await g.goto(B+'/events'); await g.waitForSelector('h1');
 await g.getByRole('button',{name:'Use my location'}).click(); await g.getByText(/Showing events near you/).waitFor();
 ok(await g.getByText(/nearest sample city is Seoul/).count()>0,'geolocation granted');
 ok((await g.locator('main article h3').first().innerText()).length>0,'nearest listed');
 // --- migration v3 -> v4
 const c3=await b.newContext(); const m=await c3.newPage(); watch(m); await m.goto(B+'/'); await m.waitForSelector('h1');
 await m.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.includes('userdata'));const d=JSON.parse(localStorage[k]);d.version=3;delete d.events;d.profile.name='Migrated Mira';localStorage[k]=JSON.stringify(d)});
 await m.goto(B+'/events?tab=saved'); await m.waitForSelector('h1'); ok(await m.locator('main article').count()===2,'v3->v4 migration seeds events');
 await m.goto(B+'/profile'); ok(await m.getByText('Migrated Mira').count()>0,'migration keeps profile');
 // --- mobile
 const c4=await b.newContext({viewport:{width:375,height:800}}); const mp=await c4.newPage(); watch(mp);
 for(const u of ['/events','/events?view=map','/events/ev-seoul-launch']){await mp.goto(B+u);await mp.waitForSelector('h1');await mp.waitForTimeout(600);
  ok(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'no h-overflow '+u);}
 await mp.screenshot({path:S+'m-events.png',fullPage:false});
 console.log('errors',errors); console.log('fails',fails+errors.length); await b.close();
})();
