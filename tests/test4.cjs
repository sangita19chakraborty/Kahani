const {chromium}=require('playwright');
const B='http://localhost:4173';
const S='/tmp/claude-0/-home-claude/3e0b61a3-7771-584e-8869-cd9a4929d640/scratchpad/shots4/';
let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++};
(async()=>{
 const b=await chromium.launch(); const errors=[];
 const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const p=await ctx.newPage();
 p.on('pageerror',e=>errors.push('pageerror '+e.message));
 p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|Failed to load resource/.test(m.text()))errors.push(m.text())});
 await p.goto(B+'/journal'); await p.waitForSelector('h1');
 // seed counts
 const cards=()=>p.locator('section[aria-label="Your entries"] article').count();
 ok(await cards()===8,'8 seeded entries in diary: '+await cards());
 ok(await p.locator('#world article').count()===8,'8 community reviews');
 await p.screenshot({path:S+'journal-d.png',fullPage:true});
 // tabs
 await p.getByRole('tab',{name:/Drafts/}).click(); await p.waitForTimeout(200); ok(await cards()===1,'drafts tab 1');
 await p.getByRole('tab',{name:/Published/}).click(); await p.waitForTimeout(200); ok(await cards()===5,'published 5');
 await p.getByRole('tab',{name:/^All/}).click();
 // validation
 await p.getByRole('button',{name:'Create review'}).first().click();
 const dlg=p.getByRole('dialog'); await dlg.waitFor();
 await dlg.getByRole('button',{name:'Save to journal'}).click();
 ok(await dlg.locator('[role=alert]').count()>=3,'validation errors shown');
 await p.screenshot({path:S+'editor-errors.png'});
 // fill
 await dlg.getByRole('button',{name:'Book',exact:true}).click();
 await dlg.getByLabel('Search Book titles').fill('kitchen');
 await dlg.getByRole('button',{name:/Kitchen/}).first().click();
 const star=dlg.locator('[role=slider]'); const box=await star.boundingBox();
 await p.mouse.click(box.x+box.width*0.9,box.y+box.height/2);
 ok((await star.getAttribute('aria-valuenow'))==='4.5','rating 4.5: '+await star.getAttribute('aria-valuenow'));
 await dlg.getByLabel('Review heading').fill('부엌에서 찾은 위로');
 await dlg.getByLabel('Your thoughts').fill('요시모토 바나나의 문장은 따뜻한 수프 같다. 부엌이라는 공간이 이렇게 큰 위로가 될 수 있다니, 읽는 내내 마음이 놓였다.');
 await p.waitForTimeout(600);
 ok((await dlg.getByLabel(/Written in/).inputValue())==='Korean','auto-detected Korean');
 await dlg.getByLabel('Favourite quote or memorable scene').fill('Mikage sleeping beside the humming refrigerator.');
 const tag=dlg.getByLabel('Personal tags'); await tag.fill('comfort'); await tag.press('Enter'); await tag.fill('food,');
 ok(await dlg.getByRole('button',{name:'Remove tag food'}).count()===1,'tag via comma');
 await dlg.getByRole('radio',{name:'Postcard'}).click(); await dlg.getByRole('radio',{name:'Sage theme'}).click();
 await dlg.getByRole('radio',{name:/Publish to profile/}).click();
 await p.screenshot({path:S+'editor-filled.png'});
 await dlg.getByRole('button',{name:'Publish entry'}).click();
 await p.waitForTimeout(300);
 ok(await cards()===9,'new entry added');
 ok(await p.getByText('Published to your profile').count()>0,'toast shown');
 // draft
 await p.getByRole('button',{name:'Create review'}).first().click();
 await p.getByRole('dialog').getByRole('button',{name:'Movie',exact:true}).click();
 await p.getByRole('dialog').getByLabel('Search Movie titles').fill('amelie');
 await p.getByRole('dialog').getByRole('button',{name:/Amélie/}).first().click();
 await p.getByRole('dialog').getByRole('button',{name:'Save as draft'}).click(); await p.waitForTimeout(200);
 ok(await cards()===10,'draft saved w/o review text');
 // reader + translate on community
 await p.locator('#world').getByRole('button',{name:/Translate review of Almond/}).click();
 const rd=p.getByRole('dialog'); await rd.waitFor();
 ok(await rd.getByText('Learning what it is to feel').count()===0,'original shown first');
 await rd.getByRole('button',{name:'Translate',exact:true}).click();
 await rd.getByText('Translated · English').first().waitFor({timeout:3000});
 ok(await rd.getByRole('heading',{name:'Learning what it is to feel'}).count()===1,'translated heading');
 ok(await rd.getByText(/hand-written sample translation/).count()>0,'demo disclosure');
 await p.screenshot({path:S+'translate.png'});
 await rd.getByRole('radio',{name:/Original/}).click();
 await p.waitForTimeout(500); ok(await rd.getByRole('heading',{name:'감정을 배운다는 것'}).count()===1,'switch back to original');
 await rd.locator('select').selectOption('Japanese'); await rd.getByRole('button',{name:'Translate',exact:true}).click();
 await rd.getByText(/No sample translation to Japanese/).waitFor({timeout:3000}); ok(true,'unavailable message');
 await p.screenshot({path:S+'translate-unavailable.png'});
 await p.keyboard.press('Escape');
 // own reader: edit, privacy, delete
 await p.getByRole('button',{name:'Read more: Kitchen'}).click();
 const r2=p.getByRole('dialog'); await r2.getByRole('button',{name:'Make private'}).click(); await p.waitForTimeout(100);
 ok(await r2.getByRole('button',{name:'Publish to profile'}).count()===1,'made private');
 await r2.getByRole('button',{name:'Edit'}).click();
 const ed=p.getByRole('dialog'); await ed.getByLabel('Review heading').fill('부엌, 다시'); await ed.getByRole('button',{name:'Save to journal'}).click(); await p.waitForTimeout(200);
 ok(await p.getByText('부엌, 다시').count()>0,'edit saved');
 await p.getByRole('button',{name:'Read more: Kitchen'}).click();
 await p.getByRole('dialog').getByRole('button',{name:'Delete'}).click(); await p.getByRole('button',{name:'Yes, delete'}).click(); await p.waitForTimeout(200);
 ok(await cards()===9,'deleted');
 // persistence
 await p.reload(); await p.waitForSelector('h1'); ok(await cards()===9,'persisted after reload');
 // profile tabs
 await p.goto(B+'/profile?tab=book-reviews'); await p.waitForSelector('[role=tablist]');
 ok(await p.locator('[role=tabpanel] article').count()===2,'profile book reviews (published): '+await p.locator('[role=tabpanel] article').count());
 await p.goto(B+'/profile?tab=screen-reviews'); ok(await p.locator('[role=tabpanel] article').count()===2,'screen reviews 2 (CLOY, Your Name)');
 await p.goto(B+'/profile?tab=movie-reviews'); ok(await p.locator('[role=tabpanel] article').count()===1,'movie reviews 1');
 await p.goto(B+'/profile?tab=journal'); ok(await p.locator('[role=tabpanel] article').count()===9,'all entries 9');
 await p.screenshot({path:S+'profile-journal.png',fullPage:true});
 await p.getByRole('button',{name:'Preview public view'}).click(); ok(await p.locator('[role=tabpanel] article').count()===5,'public view only published: '+await p.locator('[role=tabpanel] article').count());
 // nav
 await p.goto(B+'/'); await p.getByRole('button',{name:/menu/i}).first().click();
 ok(await p.getByRole('link',{name:/My Journal/}).count()>0,'burger My Journal');
 await p.keyboard.press('Escape');
 await p.goto(B+'/journal?new=1'); await p.getByRole('dialog').waitFor(); ok(true,'?new=1 opens editor'); ok(!p.url().includes('new=1'),'param cleared');
 await p.keyboard.press('Escape');
 await p.goto(B+'/library?kind=reading&status=completed'); ok(await p.getByRole('link',{name:'Write a review'}).count()>0,'library write-a-review link');
 await p.getByRole('link',{name:'Write a review'}).first().click(); await p.getByRole('dialog').waitFor();
 ok(await p.getByRole('dialog').getByText(/Change title/).count()>0,'editor preselected item');
 await p.keyboard.press('Escape');
 // migration
 await p.goto(B+'/'); const mig=await p.evaluate(()=>{const k='kahani:v1:userdata:demo-user';const d=JSON.parse(localStorage.getItem(k));d.version=1;delete d.journal;d.profile.name='Migrated Mira';localStorage.setItem(k,JSON.stringify(d));return true});
 await p.goto(B+'/journal'); await p.waitForSelector('h1');
 ok(await cards()===8,'v1→v2 migration seeds journal'); await p.goto(B+'/profile'); ok(await p.getByText('Migrated Mira').count()>0,'migration preserved profile');
 // mobile
 const m=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}); const mp=await m.newPage();
 mp.on('pageerror',e=>errors.push('m pageerror '+e.message));
 for(const u of ['/journal','/profile?tab=journal','/profile?tab=book-reviews','/library?kind=reading&status=completed','/']){
  await mp.goto(B+u); await mp.waitForTimeout(500);
  const o=await mp.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth); ok(o<=0,'mobile overflow '+u+' = '+o);
 }
 await mp.goto(B+'/journal'); await mp.screenshot({path:S+'journal-m.png',fullPage:false});
 await mp.getByRole('button',{name:'Create review'}).first().click(); await mp.waitForTimeout(400);
 const o2=await mp.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth); ok(o2<=0,'mobile editor overflow '+o2);
 await mp.screenshot({path:S+'editor-m.png'});
 const dw=await mp.evaluate(()=>{const d=document.querySelector('[role=dialog]');return d.scrollWidth-d.clientWidth}); ok(dw<=0,'editor internal overflow '+dw);
 console.log('errors:',JSON.stringify(errors)); console.log('fails',fails); await b.close();
})().catch(e=>{console.error('CRASH',e.message);process.exit(1)});
