import { defineConfig } from 'vite';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

function offlineApp() {
 return { name: 'novelbridge-offline', apply: 'build', closeBundle() {
   const dir='dist';
   const walk=(p='')=>readdirSync(join(dir,p),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(p,e.name)): [join(p,e.name).replaceAll('\\','/')]);
   const assets=walk().filter(x=>x!=='sw.js');
   const hash=createHash('sha256');
   for(const file of assets.sort())hash.update(readFileSync(join(dir,file)));
   const key='novelbridge-app-'+hash.digest('hex').slice(0,16);
   writeFileSync(join(dir,'sw.js'),`
const CACHE=${JSON.stringify(key)};
const FILES=${JSON.stringify(assets.map(x=>'./'+x))};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('novelbridge-app-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);if(e.request.mode==='navigate'){try{return await fetch(e.request)}catch{return await c.match(new URL('index.html',self.registration.scope))||Response.error()}}return await c.match(e.request)||fetch(e.request)})());
});
`);
 }};
}
export default defineConfig({base:'./',plugins:[offlineApp()],worker:{format:'es'},build:{target:'es2022'}});
