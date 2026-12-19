import assert from 'node:assert/strict'
import {profile,translate} from './app/api/bazzly.mjs'
const data={data:Array.from({length:9},(_,n)=>({type:n===8?'recent':'top_ranked',matchPercent:n<2?95:82,llmClassification:'ToolRequest',postTitle:'Example thread '+n,postBody:'Question about a booking calendar',postUrl:'https://www.reddit.com/r/example/comments/abc'+n+'/',postCreatedUtc:1700000000,postScore:8,postNumComments:4,subreddit:n<2?'paused':'example',matchReason:'Example fit'}))}
const leads={data:[{reddit_username:'synthetic',best_fit_score:.82,lead_reasons:[{fit_reason:'Calendar recommendations',social_posts:{title:'Booking question',platform_post_url:'https://www.reddit.com/r/example/comments/abc8/'}}]}]}
const auto={relevanceThreshold:.85,target:'all',threads:{notRepliedTo:[{reason:'commenting is paused here',subreddits:[{subreddit:'paused'}]}]}}
const {posts,prospects}=translate(data,leads,auto)
assert.deepEqual(['Recent','Top-Ranked','Own account'].map(k=>posts.filter(x=>x.kind===k).length),[1,6,2])
assert.equal(prospects[0].score,82)
assert.equal(posts[0].score,95)
assert.equal(posts[0].created,1700000000000)
assert.equal(posts[0].category,0)
const details=profile({discover_score_threshold:80,watched_subreddits:['example']},auto)
assert.equal(details.minimum,80)
assert.equal(details.threshold,85)
assert.equal(details.auto,undefined)
console.log('Flat opportunity, snake_case lead, paused community, project and Autopilot mappings passed.')
if(process.argv.includes('--fixture')){
const events=[...posts.map((row,i)=>({row:{...row,sub:row.subreddit,id:'t'+i,created:Date.now()}})),...prospects.map((lead,i)=>({lead:{...lead,id:'l'+i}}))]
console.log(JSON.stringify({active:true,events,history:[{at:Date.now(),message:'Anonymized records'}],profile:details,checked:9,newest:Date.now(),last:Date.now(),next:Date.now()+900000}))
}
