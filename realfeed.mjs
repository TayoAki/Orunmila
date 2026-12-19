import assert from 'node:assert/strict'
const origin='http://127.0.0.1:3150'
for (const kind of ['posts','comments']) {
 const res=await fetch(origin+'/api/signals',{method:'POST',headers:{origin,'x-local':'1','Content-Type':'application/json'},body:JSON.stringify({brands:['SaaS','software','customer','business'],kind,sub:'SaaS'})})
 const j=await res.json()
 console.log(kind,res.status,j.checked,'scanned',j.rows?.length,'matches',j.newest?new Date(j.newest).toISOString():'',j.error||'')
 assert(res.ok && j.checked && j.rows.length)
 assert(j.rows.every(x=>x.full&&x.url.startsWith('https://www.reddit.com/')&&x.title))
 console.log('Longest body',Math.max(...j.rows.map(r=>r.body.length)),'Parent bodies',j.rows.filter(r=>r.parentBody).length)
 await new Promise(resolve=>setTimeout(resolve,1600))
}
