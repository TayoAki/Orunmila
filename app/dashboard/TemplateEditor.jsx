"use client";
import {useRef,useState} from "react";
const tokens=["{post_problem_summary}","{product_benefit}","{product_url}","{name}"];
export default function TemplateEditor({value="",update}){
 const input=useRef(null),preview=useRef(null);
 const [menu,setMenu]=useState(false);
 const used=tokens.filter(t=>value.includes(t));
 function insert(token){
   const el=input.current,end=el.selectionEnd;
   const start=el.selectionStart-(value[el.selectionStart-1]==="{"?1:0);
   update({template:value.slice(0,start)+token+value.slice(end)});
   setMenu(false);
   requestAnimationFrame(()=>{el.focus();el.setSelectionRange(start+token.length,start+token.length)});
 }
 return <div className="dmVars" onKeyDown={e=>{if(e.key==="Escape"){setMenu(false);input.current.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setMenu(false)}}>
   <small>{menu?"Available Variables:":used.length?"Used Variables:":"Available Variables:"}</small>
   {(menu||!used.length?tokens:used).map(t=><button type="button" className="token" data-var={tokens.indexOf(t)} key={t} onClick={()=>insert(t)}>{t}</button>)}
   <div className="dmInput">
     <div ref={preview} aria-hidden="true">{value.split(/(\{[a-z_]+\})/g).map((s,i)=>tokens.includes(s)?<mark key={i} data-var={tokens.indexOf(s)}>{s}</mark>:s)}{"\n"}</div>
     <textarea id="dm-template" aria-label="Template" ref={input} value={value} onScroll={e=>preview.current.scrollTop=e.target.scrollTop}
       onChange={e=>{const el=e.target;setMenu(el.value[el.selectionStart-1]==="{");update({template:el.value})}}
       onKeyDown={e=>{if(menu&&e.key==="ArrowDown"){e.preventDefault();e.currentTarget.closest(".dmVars").querySelector("button")?.focus()}}}/>
   </div>
   <small>This template will be used to generate personalized DMs. Use variables to make messages dynamic and relevant. Type “{"{"}” to see available variables.</small>
 </div>
}
