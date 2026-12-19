export function keyFor(x) {
  const parts=x.url?.match(/\/comments\/([a-z0-9]+)(?:\/[^/?#]*\/([a-z0-9]+))?/i);
  return parts?(parts[2]?"c:"+parts[2]:"p:"+parts[1]):x.url||x.id;
}
export function mergeMentions(previous,rows) {
  const merged=new Map(previous.map(x=>[keyFor(x),x]));
  let added=0;
  for(const row of rows){
    const key=keyFor(row),old=merged.get(key);
    if(!old)added++;
    const keep=old?.full&&!row.full;
    const combined=keep?{...row,...old}:{...old,...row};
    if(old?.reason&&!row.reason)combined.reason=old.reason;
    if(old?.parentBody&&!row.parentBody)combined.parentBody=old.parentBody;
    merged.set(key,{...combined,id:old?.id||"signal:"+key,signal:true,hidden:old?.hidden,reply:old?.reply,prior:old?.prior});
  }
  const signals=[...merged.values()];
  if(added)signals.sort((a,b)=>b.created-a.created);
  return {signals,added};
}
