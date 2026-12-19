import assert from 'node:assert/strict'
import {scan} from './app/api/signals/scan.mjs'
import {mergeMentions} from './app/dashboard/signalSync.mjs'
const signal=new AbortController().signal
const now=Date.now()/1000
process.env.REDDIT_READ_TOKEN='synthetic'
const record={subreddit:'test',body:'Demo '+ 'abc'.repeat(6000),link_id:'t3_def',id:'abc',created_utc:now}
let calls=0
globalThis.fetch=async(url,opts)=>{
  assert.equal(new URL(url).hostname,'oauth.reddit.com')
  assert.equal(opts.headers.Authorization,'Bearer synthetic')
  assert.equal(opts.redirect,'error')
  calls++
  const data=url.includes('/api/info')?[{id:'def',title:'Example question',selftext:'Parent text'}]:[record,{...record,id:'bad',over_18:true},{...record,id:'old',created_utc:now-31*86400}]
  return Response.json({data:{children:data.map(data=>({data}))}})
}
const {rows}=await scan('test','comments',['Demo'],signal,'reddit')
assert.equal(calls,2)
assert.equal(rows.length,1)
assert.equal(rows[0].body.length,18005)
assert.equal(rows[0].parentBody,'Parent text')
const old={id:'old-id',url:'https://reddit.com/r/test/comments/def/title/abc',reply:'my reply',body:'…',hidden:true}
const result=mergeMentions([old],rows)
assert.equal(result.added,0)
assert.equal(result.signals[0].reply,old.reply)
assert.equal(result.signals[0].hidden,true)
assert.equal(result.signals[0].body,record.body)
console.log('Synthetic Reddit read transport, parent joins, long body, age and content filters, URL identity, local reply and hidden flag passed')
globalThis.fetch=async url=>{
 assert.match(url,/r\/test\+demo\/new\?limit=100/)
 return Response.json({data:{children:['test','demo','other'].map(subreddit=>({data:{subreddit,id:subreddit,title:'Demo',selftext:'Full post',created_utc:now}}))}})
}
const combined=await scan('test+demo','posts',['Demo'],signal,'reddit')
assert.deepEqual(combined.rows.map(x=>x.sub),['test','demo'])
console.log('Combined direct feed and community filtering passed')
