const {chromium}=require('playwright');
const B='http://localhost:4173';
const S=__dirname+'/shots5/';
let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++};
(async()=>{
 const b=await chromium.launch(); const errors=[];
 const ctx=await b.newContext({viewport:{width:1440,height:900}});
 const p=await ctx.newPage();
 p.on('pageerror',e=>errors.push('pageerror '+e.message));
 p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|Failed to load resource/.test(m.text()))errors.push(m.text())});
 await p.goto(B+'/community'); await p.waitForSelector('h1');
 await p.screenshot({path:S+'community.png',fullPage:true});
 ok(await p.locator('#popular-clubs').count()===1,'popular section');
 ok(await p.locator('#trending').count()===1,'trending section');
 // browse tabs
 await p.getByRole('tab',{name:'Language clubs'}).click();
 const n=await p.locator('#browse').locator('xpath=ancestor::section//article').count();
 ok(n>=9,'language clubs listed: '+n);
 await p.getByRole('tab',{name:'My clubs'}).click();
 ok(await p.locator('#browse').locator('xpath=ancestor::section//article').count()>=3,'my clubs from seed');
 await p.getByRole('tab',{name:'All clubs'}).click();
 await p.getByLabel('Search clubs').fill('thai');
 ok(await p.locator('#browse').locator('xpath=ancestor::section//article').count()>=1,'search thai');
 // open a club
 await p.goto(B+'/community/l-ko'); await p.waitForSelector('h1');
 ok((await p.locator('h1').innerText()).includes('Korean'),'club page title');
 await p.screenshot({path:S+'club.png',fullPage:true});
 // join
 await p.getByRole('button',{name:/^Join Korean/}).first().click();
 await p.getByRole('button',{name:/Leave/}).first().waitFor();
 ok(true,'joined -> leave button');
 // post discussion
 await p.getByRole('button',{name:/Share something/}).click();
 await p.getByLabel('Post title').fill('안녕하세요 모두');
 await p.getByLabel('Your post').fill('오늘 소설 한 권을 다 읽었어요. 정말 좋았어요!');
 await p.getByRole('button',{name:'Post',exact:true}).click();
 await p.waitForTimeout(300);
 ok(await p.getByText('안녕하세요 모두').count()>=1,'post created');
 ok(await p.getByText(/Korean/).count()>0,'language shown');
 // like
 const post=p.locator('article',{hasText:'안녕하세요 모두'}).first();
 await post.getByRole('button',{name:/like/i}).first().click();
 // comment
 await post.getByRole('button',{name:/comments/}).click();
 await post.getByLabel('Write a comment').fill('Welcome!');
 await post.getByRole('button',{name:'Post comment'}).click();
 ok(await post.getByText('Welcome!').count()===1,'comment added');
 // poll
 await p.getByRole('button',{name:/Share something/}).click();
 await p.getByRole('radio',{name:'Poll'}).click();
 await p.getByLabel('Poll question').fill('Next read?');
 await p.getByLabel('Option 1').fill('A'); await p.getByLabel('Option 2').fill('B');
 await p.getByRole('button',{name:'Post',exact:true}).click();
 const poll=p.locator('article',{hasText:'Next read?'}).first();
 await poll.getByRole('radio',{name:/^A/}).click();
 ok(await poll.getByText(/100%|1 vote/).count()>0,'poll vote shows results');
 // share journal
 await p.getByRole('button',{name:/Share something/}).click();
 await p.getByRole('radio',{name:'Share journal'}).click();
 await p.locator('[role=radio][aria-checked]').nth(5).click().catch(()=>{});
 const radios=p.locator('fieldset [role=radio]'); ok(await radios.count()>0,'journal entries listed');
 await radios.first().click();
 await p.getByRole('button',{name:'Post',exact:true}).click();
 await p.waitForTimeout(300);
 ok(await p.locator('form[aria-label="New post"]').count()===0,'journal shared');
 // translate seed post
 await p.goto(B+'/community/l-ko'); await p.waitForSelector('h1');
 const tbtn=p.getByRole('button',{name:/translate/i}).first();
 ok(await tbtn.count()>0,'translate button present');
 // persistence
 await p.reload(); await p.waitForSelector('h1');
 ok(await p.getByText('안녕하세요 모두').count()>=1,'post persists');
 // private
 await p.goto(B+'/community/i-trans'); await p.waitForSelector('h1');
 ok(await p.getByText(/members-only/).count()>0,'private locked');
 await p.getByRole('button',{name:/Request to join/}).first().click();
 ok(await p.getByRole('button',{name:/Cancel request/}).count()>0,'request pending');
 // challenge + rsvp on a club page w/ them
 await p.goto(B+'/community'); await p.waitForSelector('h1');
 const join=p.getByRole('button',{name:'Join challenge'}).first();
 if(await join.count()){await join.click(); ok(await p.getByRole('button',{name:/Log one/}).count()>0,'challenge joined')}
 const rsvp=p.getByRole('button',{name:/RSVP|Going|I’m in/i}).first(); ok(await rsvp.count()>0,'rsvp button');
 // create club
 await p.getByRole('button',{name:'Create a club'}).first().click();
 const d=p.getByRole('dialog'); await d.getByRole('button',{name:'Create club'}).click();
 ok(await d.locator('[role=alert]').count()>=2,'create validation');
 await d.getByLabel('Club name').fill('Midnight Manga Readers');
 await d.getByLabel('Description').fill('We read manga after dark and chat about it.');
 await d.getByRole('radio',{name:'Private'}).click();
 await d.getByRole('button',{name:'Create club'}).click();
 await p.waitForURL(/community\/club-/);
 await p.waitForSelector('h1:has-text("Midnight")').catch(()=>{});ok((await p.locator('h1').innerText()).includes('Midnight'),'created club page');
 ok(await p.getByText('Your club').count()>0,'owner badge');
 await p.getByRole('button',{name:'Delete club'}).click();
 await p.getByRole('button',{name:'Yes, delete'}).click();
 await p.waitForURL(/\/community$/);
 await p.waitForTimeout(300);ok(await p.locator('main, #root').getByRole('link',{name:'Midnight Manga Readers'}).count()===0,'club deleted');
 // profile + home
 await p.goto(B+'/profile'); await p.waitForSelector('h1');
 await p.screenshot({path:S+'profile.png'});
 await p.goto(B+'/'); await p.waitForSelector('h1'); ok(true,'home loads');
 await p.goto(B+'/community/nope'); ok(await p.getByText(/couldn’t find that club/).count()>0,'unknown club');
 // mobile
 const m=await b.newContext({viewport:{width:375,height:800}}); const mp=await m.newPage();
 for(const u of ['/community','/community/l-ko']){await mp.goto(B+u);await mp.waitForSelector('h1');
  ok(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'no h-overflow '+u);}
 await mp.screenshot({path:S+'m-club.png',fullPage:true});
 console.log('errors',errors); console.log('fails',fails+errors.length); await b.close();
})();
