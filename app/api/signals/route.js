import {local} from "../inference";
import {scan} from "./scan.mjs";
export async function POST(req){
  if(!local(req))return new Response(null,{status:403});
  try{
    const {sub,kind,brands,provider}=await req.json();
    const communities=typeof sub==="string"?sub.split("+"):[];
    if(!communities.length||communities.length>(provider==="reddit"?10:1)||communities.some(name=>!/^[a-z0-9_]{2,21}$/i.test(name))||!["posts","comments"].includes(kind)||!Array.isArray(brands)||!brands.length||brands.length>100||brands.some(x=>typeof x!=="string"||!x.trim()||x.length>200))
      return Response.json({error:"Invalid community or brand."},{status:400});
    return Response.json(await scan(sub,kind,brands,req.signal,provider),{headers:{"Cache-Control":"no-store"}});
  }catch(e){
    if(e.message==="missing"||e.message==="401"||e.message==="403")return Response.json({error:"Reddit read access unavailable."},{status:403});
    const limited=e.message==="429";
    return Response.json({error:limited?"Source rate limit reached.":"Source unavailable."},{status:limited?429:503});
  }
}
