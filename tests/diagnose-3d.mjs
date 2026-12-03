import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('.');
const server=createServer(async(req,res)=>{
  try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end();return;}const file=path===root?resolve(root,'index.html'):path;const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};res.setHeader('Content-Type',mime[extname(file)]??'application/octet-stream');res.end(await readFile(file));}catch{res.writeHead(404).end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 for(const [name,base]of [['Unbundled Live Server',url],['Vite','http://localhost:5173']]){
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(base);await page.waitForSelector('#ignitionScene canvas');await page.locator('#skipIntro').click().catch(()=>{});await page.locator('#loadScene').click();await page.waitForFunction(()=>document.querySelector('#renderStatus').textContent.includes('3D ready'));
  assert.equal(await page.locator('#fallbackCar').isHidden(),true);const canvas=page.locator('#sceneHost canvas');assert.equal(await canvas.count(),1);assert(await canvas.evaluate(c=>c.width>0&&c.height>0));
  const before=await canvas.screenshot();await page.locator('#orbitLeft').click();await page.waitForTimeout(400);const after=await canvas.screenshot();assert(!before.equals(after),'Rotation should change rendered image');
  await page.locator('#environment').selectOption('Neon Tokyo');await page.getByRole('button',{name:'Arctic White',exact:true}).click();assert.equal(await page.locator('#finishName').textContent(),'Arctic White');
  await page.locator('#showroom').screenshot({path:`docs/3d-${name==='Vite'?'vite':'live-server'}.png`});assert.deepEqual(errors,[]);console.log('PASS:',name,'3D import, visible render, rotation, environment and paint; no console errors');await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
