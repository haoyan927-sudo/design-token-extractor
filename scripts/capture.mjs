// Optional isolated Chromium adapter. No profile, cookies or remote debugging endpoint.
import fs from 'node:fs'
import {createRequire} from 'node:module'
const [url,selector,out,fields='']=process.argv.slice(2)
const fixture=url==='--fixture'
if(!fixture){
  const u=new URL(url)
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error('仅支持普通网页 URL')
}
const pw=createRequire(process.cwd()+'/package.json')('playwright')
const inspect=Function('return ('+fs.readFileSync(new URL('./inspect.js',import.meta.url),'utf8')+'\n)')()
const b=await pw.chromium.launch({chromiumSandbox:true})
try{
  const data=[]
  for(const colorScheme of ['light','dark']){
    const page=await b.newPage({colorScheme,viewport:{width:1440,height:960}})
    if(fixture)await page.setContent(fs.readFileSync(new URL('../tests/fixture.html',import.meta.url),'utf8'))
    else await page.goto(url,{waitUntil:'load'})
    await page.locator('css='+selector).waitFor({state:'visible'})
    await page.evaluate(()=>document.fonts.ready.then(()=>true))
    const sample=await page.evaluate(inspect,{selector,props:fields.split(',').filter(Boolean)})
    sample.label=(fixture?'本地测试':new URL(page.url()).origin)+' · prefers-color-scheme '+colorScheme
    sample.viewport=page.viewportSize()
    sample.time=new Date().toISOString()
    const c=await page.context().newCDPSession(page)
    await c.send('DOM.enable')
    await c.send('CSS.enable')
    const {root}=await c.send('DOM.getDocument')
    const {nodeId}=await c.send('DOM.querySelector',{nodeId:root.nodeId,selector})
    const m=await c.send('CSS.getMatchedStylesForNode',{nodeId})
    const wanted=new Set([...Object.keys(sample.nodes[0].computed),...sample.rules.map(r=>r.k)])
    function selected(style){
      return (style?.cssProperties||[]).filter(p=>wanted.has(p.name)&&p.text&&!/url\s*\(/i.test(p.text)).map(({name,text,range,important,disabled,parsedOk})=>({name,text,range,important,disabled,parsedOk}))
    }
    function group(g){
      return {inline:selected(g.inlineStyle),rules:(g.matches||g.matchedCSSRules||[]).map(({rule:r})=>({selector:r.selectorList.text,sheet:r.styleSheetId,origin:r.origin,media:r.media?.map(x=>x.text),layers:r.layers?.map(x=>x.text),declarations:selected(r.style)})).filter(r=>r.declarations.length)}
    }
    sample.matched={target:group(m),parents:(m.inherited||[]).map(group),pseudo:(m.pseudoElements||[]).map(g=>({type:g.pseudoType,...group(g)}))}
    data.push(sample)
    await page.close()
  }
  fs.writeFileSync(out,JSON.stringify(data,null,2),{flag:'wx'})
}finally{await b.close()}
