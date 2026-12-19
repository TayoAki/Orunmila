import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const source=await fs.readFile('app/api/monitor/route.js','utf8')
const {POST}=await import('data:text/javascript;base64,'+Buffer.from(source.replace('"../bazzly.mjs"',JSON.stringify(new URL('./app/api/bazzly.mjs',import.meta.url).href)).replace('"../inference"',JSON.stringify(new URL('./app/api/inference.js',import.meta.url).href))).toString('base64'))
const key=crypto.randomUUID(),origin='http://127.0.0.1:3150'
const config={provider:'Arctic Shift',name:'Cal.com',subs:'SaaS',terms:'meeting, calendar, schedule',classes:Array(7).fill('type'),minutes:5,auto:false}
async function send(action,from=origin){return POST(new Request(origin+'/api/monitor',{method:'POST',headers:{origin:from,host:'127.0.0.1:3150','x-local':'1'},body:JSON.stringify({key,config,action})}))}
const sleep=n=>new Promise(r=>setTimeout(r,n))
const real=Date.now
try{
assert.equal((await send('configure','https://example.org')).status,403)
await send('configure')
const j=globalThis.bazJobs.get(key)
for(let i=0;i<25&&j.running;i++)await sleep(1000)
assert(j.checked>0,j.error)
assert(Math.abs(j.next-real()-300000)<5000)
const previous=j.last
Date.now=()=>real()+301000
for(let i=0;i<42&&(j.running||previous===j.last);i++)await sleep(1000)
assert(j.last>previous&&!j.running&&!j.error,j.error)
assert(new Set(j.events.map(e=>e.row.url)).size===j.events.length)
console.log('Real archive, accelerated clock: scheduled refresh without tab, duplicate suppression and cross-origin rejection passed')
}finally{Date.now=real;await send('stop');assert(!globalThis.bazJobs.has(key))}
