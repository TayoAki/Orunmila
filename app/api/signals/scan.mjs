const idOK=id=>typeof id==="string"&&/^[a-z0-9]+$/i.test(id);
const available=x=>x&&!x.over_18&&!x.removed_by_category&&!x.removed&&x.author!=="[deleted]"&&!/^\[(removed|deleted)\]$/i.test(x.body??x.selftext??"");
const clean=s=>String(s||"").replaceAll("&amp;","&").replaceAll("&lt;","<").replaceAll("&gt;",">");
const archive="https://arctic-shift.photon-reddit.com/api/";
async function read(path,signal){
  const r=await fetch(archive+path,{headers:{"User-Agent":"BazzlyLocalReader/1.0"},cache:"no-store",redirect:"error",signal:AbortSignal.any([signal,AbortSignal.timeout(13000)])});
  if(!r.ok)throw Error(String(r.status));
  const j=await r.json();
  if(!Array.isArray(j.data))throw Error("Invalid response");
  return j.data;
}
async function direct(path,signal) {
  const token=process.env.REDDIT_READ_TOKEN;
  if(!token)throw Error("missing");
  const r=await fetch("https://oauth.reddit.com/"+path,{headers:{"User-Agent":"BazzlyLocalReader/1.0",Authorization:"Bearer "+token},signal:AbortSignal.any([signal,AbortSignal.timeout(13000)]),redirect:"error",cache:"no-store"});
  if(!r.ok)throw Error(String(r.status));
  const j=await r.json();
  if(!Array.isArray(j.data?.children))throw Error("Invalid response");
  return j.data.children.map(item=>item.data);
}
export async function scan(sub,kind,brands,signal,provider="archive"){
  const comment=kind==="comments",useReddit=provider==="reddit";
  const allowed=new Set(sub.toLowerCase().split("+"));
  const data=useReddit?await direct("r/"+sub.split("+").map(encodeURIComponent).join("+")+"/"+(comment?"comments":"new")+"?limit=100&raw_json=1",signal):await read(kind+"/search?subreddit="+encodeURIComponent(sub)+"&limit=100&sort=desc",signal);
  const matches=[],parents=new Map();
  for(const x of data){
    if(!available(x)||!idOK(x.id)||!allowed.has(x.subreddit?.toLowerCase())||!(x.created_utc*1000>Date.now()-2592000000))continue;
    const body=clean(comment?x.body:x.selftext);
    const haystack=((comment?"":clean(x.title))+" "+body).toLowerCase();
    const brand=brands.find(name=>haystack.includes(name.toLowerCase()));
    if(!brand)continue;
    const parent=comment?x.link_id?.replace(/^t3_/,""):x.id;
    if(!idOK(parent))continue;
    if(comment)parents.set(parent,null);
    matches.push({signal:true,full:true,provider:useReddit?"Reddit":"Arctic Shift",brand,kind:comment?"Comment":"Post",created:x.created_utc*1000,sub:x.subreddit,
      title:comment?clean(x.link_title):clean(x.title),body,author:x.author,ups:x.score,comments:x.num_comments,parent,
      url:"https://www.reddit.com/r/"+x.subreddit+"/comments/"+parent+"/"+(comment?"_/"+x.id+"/":"")});
  }
  let partial=false;
  if(parents.size){
    try{
      const posts=useReddit?await direct("api/info?raw_json=1&id="+[...parents.keys()].map(id=>"t3_"+id).join(","),signal):await read("posts/ids?ids="+[...parents.keys()].join(","),signal);
      for(const post of posts)parents.set(post.id,post);
    }catch(e){if(e.message==="429")throw e;partial=true}
  }
  const rows=matches.filter(m=>{
    const p=parents.get(m.parent);
    if(p&&!available(p))return false;
    if(comment&&!p)partial=true;
    if(p){m.title=clean(p.title);m.parentBody=clean(p.selftext)}
    if(!m.title)m.title="Reddit discussion in r/"+m.sub;
    return true;
  });
  return {rows,partial,checked:data.length,newest:Math.max(0,...data.map(x=>Number(x.created_utc||0)*1000))};
}
