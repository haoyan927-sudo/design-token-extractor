import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
export function split(s,sep=','){
  let level=0,q='',part='',out=[]
  for(let i=0;i<s.length;i++){
    let c=s[i]
    if(c==='\\'){part+=c+(s[++i]||'');continue}
    if(q){if(c===q)q=''}
    else if(c==='"'||c==="'")q=c
    else if(c==='(')level++
    else if(c===')')level--
    else if(!level&&(sep===' '?/\s/.test(c):c===sep)){if(part.trim())out.push(part.trim());part='';continue}
    part+=c
  }
  if(part.trim())out.push(part.trim())
  return out
}
export function refs(s){
  let out=[]
  for(let i=0;i<s.length;i++){
    if(s[i]==='"'||s[i]==="'"){let q=s[i];while(++i<s.length&&s[i]!==q)if(s[i]==='\\')i++;continue}
    if(s.slice(i,i+4).toLowerCase()!=='var(')continue
    let j=i+4,d=1
    for(;j<s.length&&d;j++){if(s[j]==='(')d++;if(s[j]===')')d--}
    if(d)break
    let v=s.slice(i+4,j-1),p=v.indexOf(','),fallback=p<0?null:v.slice(p+1).trim()
    out.push({name:(p<0?v:v.slice(0,p)).trim(),fallback,nested:fallback?refs(fallback):[]})
    i=j-1
  }
  return out
}
function alpha(c){
  if(!c||/currentcolor|calc\(|color-mix\(/i.test(c))return null
  if(c==='transparent')return 0
  if(/^#[a-f\d]{4}$/i.test(c))return parseInt(c.slice(-1),16)/15
  if(/^#[a-f\d]{8}$/i.test(c))return parseInt(c.slice(-2),16)/255
  let m=c.match(/\/\s*([\d.]+%?)\s*\)$/)||c.match(/^rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+%?)\)$/)
  if(m)return parseFloat(m[1])/(m[1].endsWith('%')?100:1)
  return /\/|none/i.test(c)?null:1
}
export function layers(value,filter=false){
  if(!value||value==='none')return []
  const items=filter?split(value,' ').filter(x=>x.startsWith('drop-shadow(')):split(value)
  return items.map(css=>{
    let t=split(filter?css.slice(12,-1):css,' '),inset=t.includes('inset')
    let lengths=t.filter(x=>/^([+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?px|0)$/i.test(x))
    let colors=t.filter(x=>!lengths.includes(x)&&x!=='inset')
    if(lengths.length<2||lengths.length>(filter?3:4)||colors.length>1||filter&&inset)return {css,error:'需人工核对单位或表达式'}
    let [x,y,blur=0,spread=0]=lengths.map(parseFloat),color=colors[0]||null
    return {css,x,y,blur,spread:filter?null:spread,color,opacity:alpha(color),inset,
      figma:filter?'轮廓滤镜，Blur 为 σ，不等价':inset?'Inner shadow':'Drop shadow'}
  })
}
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const row=(...a)=>'| '+a.map(x=>String(x??'待核').replaceAll('|','&#124;').replaceAll('<','&lt;').replace(/\s+/g,' ')).join(' | ')+' |\n'
function preview(cards){
  return '<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>设计参数对照</title><style>body{margin:0;font:15px system-ui;color:#182333;background:#f4f6fa}body:has(:checked){background:#12171f;color:#eef2fa;--tile:#272f3c}main{max-width:1100px;margin:auto;padding:5vw}label{float:right;padding:10px;cursor:pointer}h1{font-size:26px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:24px}article{border:1px solid #8999ad55;padding:24px;border-radius:18px;overflow-wrap:anywhere}div{background:var(--tile,white);border-radius:14px;height:106px;width:78%;margin:42px auto;display:grid;place-items:center}code{font:13px/1.6 monospace;opacity:.84}p{margin-bottom:36px}</style><main><label><input type=checkbox> 深色背景</label><h1>设计参数对照</h1><p>统一样片 · 切换背景仅改变衬底。变量样片为作用域内的候选值，未模拟父级合成。</p><section>'+
    cards.map(([title,k,v])=>{
      let safe=/^(box-shadow|filter|color|background-color|background-image|border-radius|border|opacity|font-size|font-weight|letter-spacing)$/.test(k)&&!/[;{}\\<>"'@]|url\s*\(|image-set|var\(/i.test(v)
      return '<article><b>'+html(title)+'</b><div style="'+(safe?html(k+':'+v):'')+'">'+(safe?'Aa  研究':'数值参考')+'</div><code>'+html(k+' · '+v)+'</code></article>'
    }).join('')+'</section></main></html>'
}
function flatten(list){return list.flatMap(x=>[x,...flatten(x.nested)])}
export function trace(rules,value){
  const index=new Map(), edges=[], visited=new Set(), cycles=[]
  for(const [i,r] of rules.entries())if(r.k.startsWith('--')){
    if(!index.has(r.k))index.set(r.k,[])
    index.get(r.k).push(i)
  }
  function visit(v,from,path){
    for(const ref of flatten(refs(v))){
      const definitions=index.get(ref.name)||[]
      edges.push({from,...ref,definitions})
      if(path.includes(ref.name)){cycles.push([...path,ref.name]);continue}
      if(visited.has(ref.name))continue
      visited.add(ref.name)
      for(const i of definitions)visit(rules[i].value,i,[...path,ref.name])
    }
  }
  visit(value,null,[])
  return {edges,cycles}
}
export function report(samples,dir){
  if(!Array.isArray(samples)||!samples.length)throw Error('请提供样本数组')
  fs.mkdirSync(dir)
  let md='# 设计参数分析\n\n',fig='# Figma 参数参考\n\n单位为 CSS px。透明度仅指颜色 alpha。滤镜按像素轮廓依次合成，不能直接套用框阴影。保留层序，逐层复核扩展、裁剪、色域及父级透明度。\n\n'+row('样本','层','效果','X','Y','Blur / σ','Spread','Color','Opacity','Inset','计算 CSS','声明与 Token 线索')+'|---|---|---|---|---|---|---|---|---|---|---|---|\n'
  let css='/* 研究摘录，仅供阅读。CSSOM 可能规范化格式。 */\n',cards=[]
  for(const s of samples){
    md+='\n## '+row(s.label,s.selector).trim().slice(1,-1)+'\n\n范围限制 '+(s.blocked.join('、')||'仅当前样本及可读规则')+'\n\n'+row('节点','属性','计算值','匹配候选（待核级联）')+'|---|---|---|---|\n'
    for(const r of s.rules)r.references=refs(r.value)
    s.tokens=s.rules.filter(r=>r.k.startsWith('--')).map(r=>{
      let uses=s.rules.filter(u=>flatten(u.references).some(t=>t.name===r.k)).map(u=>[u.selector,u.k,u.source])
      const wrappers=r.conditions.filter(c=>/^@(media|supports|layer|scope|container)\b/.test(c))
      css+='/* '+[s.label,r.source,...r.conditions,r.selector].join(' ').replaceAll('*/','* /')+' */\n'+wrappers.map(c=>c+' {\n').join('')+r.selector+' { '+r.k+': '+r.value+(r.important?' !important':'')+'; }'+' }'.repeat(wrappers.length)+'\n'
      return {...r,uses,resolved:Object.fromEntries(s.nodes.map(n=>[n.id,n.vars[r.k]||null]))}
    })
    for(const n of s.nodes){
      n.layers=[]; n.traces=[]
      for(const [k,v] of Object.entries(n.computed)){
        const matches=s.rules.filter(r=>r.match.includes(n.id)&&(r.k===k||r.k.startsWith(k+'-')||k.startsWith(r.k+'-')))
        for(const r of matches)if(r.references.length)n.traces.push({property:k,rule:s.rules.indexOf(r),...trace(s.rules,r.value)})
        let clue=matches.map(r=>r.selector+' '+r.k+': '+r.value+' @ '+r.source).join(' / ')||'未定位'
        md+=row(n.id,k,v,clue)
        if(!v||v==='none')continue
        let title=s.label+' · '+n.id
        if(k!=='box-shadow'&&k!=='filter'&&n.id==='target')fig+=row(title,'—',k,'—','—','—','—','—','—','—',v,clue)
        if(k==='box-shadow'||k==='filter'){
          let items=layers(v,k==='filter')
          if(items.length)cards.push([title,k,v])
          items.forEach((l,i)=>{
            const proof=n.verified?.[k]?.[i]
            n.layers.push({...l,property:k,candidates:matches,verified:proof||null})
            fig+=row(title,i+1,l.figma||l.error,l.x,l.y,l.blur,k==='filter'?'不适用':l.spread,l.color,l.opacity==null?null:+(l.opacity*100).toFixed(3)+'%',l.inset,l.css,proof?JSON.stringify(proof):'候选 '+clue)
          })
        }else if(n.id==='target'&&!['overflow','mix-blend-mode','isolation'].includes(k))cards.push([title,k,v])
      }
      if(n.id==='target')for(const [name,v] of Object.entries(n.vars)){
        if(!s.tokens.some(t=>t.k===name)||!v||!layers(v).every(l=>!l.error)||v==='none')continue
        if(s.rules.some(r=>r.k==='box-shadow'&&r.references.some(x=>x.name===name))||/shadow|elevation/i.test(name))cards.push([s.label+' · 候选 '+name,'box-shadow',v])
      }
    }
  }
  for(const [file,data] of Object.entries({'analysis.md':md,'figma.md':fig,'variables.css':css,'tokens.json':JSON.stringify({format:'design-token-evidence/1',samples},null,2),'compare.html':preview(cards)}))fs.writeFileSync(dir+'/'+file,data,{flag:'wx'})
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)report(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),process.argv[3])
