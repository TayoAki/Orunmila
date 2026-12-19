import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const source=await fs.readFile('app/api/monitor/route.js','utf8')
const {POST}=await import('data:text/javascript;base64,'+Buffer.from(source.replace('"../bazzly.mjs"',JSON.stringify(new URL('./app/api/bazzly.mjs',import.meta.url).href)).replace('"../inference"',JSON.stringify(new URL('./app/api/inference.js',import.meta.url).href))).toString('base64'))
const origin='http://127.0.0.1:3150'
const projectId=crypto.randomUUID()
process.env.BAZZLY_READ_KEY='test-key'
process.env.REDDIT_READ_TOKEN='other-test-key'
const seen=[]
global.fetch=async (url,params)=>{
 const {hostname,pathname,searchParams}=new URL(url)
 assert(!params.method||params.method==='GET')
 seen.push(hostname+pathname)
 if(hostname==='api.bazzly.ai'){
  assert.equal(params.headers.Authorization,'Bearer test-key')
  if(pathname.endsWith('/projects'))return Response.json({data:[{id:projectId,product_url:'https://www.example.org'}]})
  if(pathname.endsWith('/leads'))return Response.json({data:[]})
  if(pathname.includes('/projects/'))return Response.json({})
  assert.equal(pathname,'/public/v1/opportunities')
  assert.equal(searchParams.get('projectId'),projectId)
  return Response.json({data:[{id:'sp-'+crypto.randomUUID(),projectId,source:'top-ranked',fitScore:.91,fitReason:'Example',post:{title:'A calendar for remote work',url:'https://www.reddit.com/r/example/comments/abc/test/',subreddit:'example',body:'Sample question',score:7,numComments:9,createdUtc:1700000000},serpPosition:2,estimatedTraffic:350}],total:1,nextOffset:null})
 }
 if(hostname==='oauth.reddit.com'){
  assert.equal(params.headers.Authorization,'Bearer other-test-key')
  assert.equal(pathname,'/r/example/new')
  return Response.json({data:{children:[{data:{id:'abc',subreddit:'example',title:'A calendar for teams',created_utc:1700000000,num_comments:4,score:1}}]}})
 }
 assert.equal(hostname,'arctic-shift.photon-reddit.com')
 assert(!params.headers.Authorization)
 if(searchParams.get('subreddit')==='badtest')return new Response('',{status:422})
 return Response.json({data:[{id:'def',subreddit:'example',title:'Team calendars',created_utc:1700000000}]})
}
for(const provider of ['Bazzly','Reddit','Arctic Shift']){
 const key=crypto.randomUUID()
 const config={provider,url:'https://example.org',classes:Array(7).fill('type'),name:'Demo',terms:'calendar',subs:provider==='Arctic Shift'?'badtest,example':'example',auto:false}
 const send=async action=>(await POST(new Request(origin+'/api/monitor',{method:'POST',headers:{origin,host:'127.0.0.1:3150','x-local':'1'},body:JSON.stringify({key,action,config})}))).json()
 try{
 await send('configure')
 await new Promise(r=>setTimeout(r,provider==='Arctic Shift'?1000:100))
 const result=await send('poll')
 assert.equal(result.events.length,1)
 const x=result.events[0].row
 assert.equal(x.created,1700000000000)
 assert.equal(x.sub,'example')
 assert.equal(x.kind,provider==='Bazzly'?'Top-Ranked':'Recent')
 if(provider==='Bazzly')assert.deepEqual([x.score,x.comments,x.ups,x.rank,x.traffic],[91,9,7,2,350])
 if(provider==='Arctic Shift')assert.match(result.error,/422/)
 console.log(provider+' synthetic payload passed')
 } finally{await send('stop')}
}
assert.equal(seen.length,8)
