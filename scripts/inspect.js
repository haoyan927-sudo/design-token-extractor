// Pass this function literally to the browser's read-only evaluate.
function inspect({selector,props=[],depth=8,extra=[]}){
  const list=document.querySelectorAll(selector)
  if(list.length!==1)throw Error('目标数量 '+list.length+'，请缩小范围')
  const el=list[0], rules=[], blocked=[], nodes=[], contexts=[]
  const all='color background-color fill stroke font-family font-size font-weight font-style line-height letter-spacing text-align text-transform padding margin row-gap column-gap border-radius border outline box-shadow text-shadow filter opacity background-image background-size background-position transition animation transform display position width height min-width max-width min-height max-height box-sizing flex flex-direction align-items justify-content grid-template-columns grid-template-rows z-index'.split(' ')
  const properties=[...new Set([...(props.length?props:all),'overflow','clip-path','opacity','transform','mix-blend-mode','filter','backdrop-filter','isolation'])]
  function add(e,id,pseudo=''){
    const s=getComputedStyle(e,pseudo||null)
    if(pseudo&&['none','normal'].includes(s.content))return
    const read=names=>Object.fromEntries(names.map(k=>[k,s.getPropertyValue(k).trim()]))
    nodes.push({id,tag:e.tagName,pseudo,computed:read(properties),vars:read(extra)})
    contexts.push({id,e,pseudo,s})
  }
  let a=el,i=0
  for(;a&&i<=depth;a=a.parentElement,i++){
    let id=i?'parent'+i:'target'
    for(const p of ['','::before','::after'])add(a,id+p,p)
  }
  if(a){blocked.push('祖先链截断');add(document.documentElement,'root')}
  function record(style,selector,source,conditions,match){
    for(let j=0;j<style.length;j++){
      const k=style[j]||style.item?.(j)
      if(!k){blocked.push(source+' 无法枚举属性');break}
      if(!k.startsWith('--')&&!properties.some(p=>p===k||p.startsWith(k+'-')||k.startsWith(p+'-')||(p==='background-image'&&k==='background'))&&k!=='all')continue
      let value=style.getPropertyValue(k)
      if(/url\s*\(/i.test(value))value='[资源省略]'
      rules.push({selector,source,conditions,match,k,value,important:style.getPropertyPriority(k)})
    }
  }
  function walk(rs,src,cond=[],prefix=''){
    let index=0
    for(const r of rs){
      const loc=src+'#'+prefix+(++index)
      try{
        if(r.styleSheet){sheet(r.styleSheet,[...cond,'@import '+(r.media?.mediaText||'')]);continue}
        if(r.selectorText&&r.style){
          const q=r.selectorText
          const match=contexts.filter(({e,pseudo})=>{
            if(!pseudo)return e.matches(q)
            if(!q.includes(pseudo)&&!q.includes(pseudo.slice(1)))return false
            if(q.includes(',')){blocked.push(loc+' 复合伪元素需复核');return false}
            return e.matches(q.replace(/::?(before|after)$/i,'')||'*')&&q.endsWith(pseudo.slice(1))
          }).map(x=>x.id)
          record(r.style,q,loc,cond,match)
        }
        if(r.cssRules?.length)walk(r.cssRules,src,[...cond,r.cssText.split('{')[0].trim()],prefix+index+'.')
      }catch{blocked.push(loc)}
    }
  }
  let serial=0
  function sheet(s,cond=[]){
    const src=(s.href||'inline'+(++serial)).split(/[?#]/)[0]
    try{walk(s.cssRules,src,[...cond,...(s.disabled?['disabled']:[]),...(s.media?.mediaText?['@media '+s.media.mediaText]:[])])}catch{blocked.push(src)}
  }
  for(const s of [...document.styleSheets,...(document.adoptedStyleSheets||[])])sheet(s)
  for(const {e,id,pseudo} of contexts)if(!pseudo&&e.style?.length)record(e.style,'[style]',id,[],[id])
  const names=new Set(extra),seen=new Map()
  for(const r of rules){
    if(r.k.startsWith('--')){
      if(!seen.has(r.k))seen.set(r.k,[])
      seen.get(r.k).push(r)
    }
  }
  function refs(v){for(const m of v.matchAll(/var\(\s*(--[\w\u0080-\uffff-]+)/gi))names.add(m[1])}
  for(const r of rules)if(!r.k.startsWith('--')&&(r.match.length||['box-shadow','filter'].includes(r.k)&&properties.includes('box-shadow')))refs(r.value)
  for(const n of names)for(const r of seen.get(n)||[])refs(r.value)
  const stems=new Set([...names].map(n=>n.slice(0,n.lastIndexOf('-')+1)).filter(p=>p.length>3))
  for(const n of seen.keys())if(stems.has(n.slice(0,n.lastIndexOf('-')+1))||properties.includes('box-shadow')&&/(shadow|elevation)/i.test(n))names.add(n)
  for(const n of names)for(const r of seen.get(n)||[])refs(r.value)
  for(let j=0;j<nodes.length;j++)for(const n of names){
    const v=contexts[j].s.getPropertyValue(n).trim()
    if(v&&!/url\s*\(/i.test(v))nodes[j].vars[n]=v
  }
  const b=el.getBoundingClientRect()
  return {selector,box:[b.x,b.y,b.width,b.height],rootSize:getComputedStyle(document.documentElement).fontSize,
    blocked,nodes,rules:rules.filter(r=>r.k.startsWith('--')?names.has(r.k):r.match.length||[...r.value.matchAll(/var\(\s*(--[\w\u0080-\uffff-]+)/gi)].some(m=>names.has(m[1])))}
}
