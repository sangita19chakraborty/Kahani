const {chromium}=require('playwright');
const fixPage=(p)=>{const og=p.goto.bind(p); p.goto=async(u,o)=>{const r=await og(u,o); await p.waitForLoadState('networkidle').catch(()=>{}); await p.waitForTimeout(200); return r}; return p};
const fixCtx=(c)=>{const np=c.newPage.bind(c); c.newPage=async()=>fixPage(await np()); return c};
const ol=chromium.launch.bind(chromium);
chromium.launch=async(...a)=>{const b=await ol(...a); const nc=b.newContext.bind(b); b.newContext=async(...x)=>fixCtx(await nc(...x)); const np=b.newPage.bind(b); b.newPage=async(...x)=>fixPage(await np(...x)); return b};
