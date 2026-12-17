import assert from 'node:assert/strict'
import {layers,refs,trace,report} from '../scripts/report.mjs'
import fs from 'node:fs'
import os from 'node:os'
import vm from 'node:vm'
const box='rgba(10, 30, 60, 0.2) 0px 4px 12px -2px, rgb(255, 255, 255) 0px 0px 1px 0px inset'
const filter='brightness(1) drop-shadow(rgb(0 0 0 / 25%) 2px 3px 4px) drop-shadow(#0008 0px 1px)'
const l=layers(box)
assert.equal(l.length,2)
assert.equal(l[0].opacity,.2)
assert.equal(l[0].spread,-2)
assert.equal(l[1].inset,true)
assert.equal(layers(filter,true).length,2)
assert.equal(layers(filter,true)[0].opacity,.25)
assert.equal(layers(filter,true)[1].spread,null)
assert.equal(layers('none').length,0)
assert.equal(refs('var(--x,var(--y, rgb(1,2,3)))')[0].nested[0].fallback,'rgb(1,2,3)')
assert.equal(trace([{k:'--x',value:'var(--y)'},{k:'--y',value:'var(--x)'}],'var(--x)').cycles.length,1)
function style(map){return Object.assign(Object.keys(map),{getPropertyValue:k=>map[k]||'',getPropertyPriority:()=>''})}
const vars={'--card-shadow':box,'--shadow-md':box,'--shadow-lg':'0 10px 25px #0003','--shadow-fake':'5px','--ink':'rgba(10,30,60,.2)'}
const rules=[{selectorText:':root',style:style({...vars,'--shadow-md':'0 4px 12px -2px var(--ink), inset 0 0 1px #fff'})},{selectorText:'main',style:style({'--card-shadow':'var(--missing,var(--shadow-md))'})},{selectorText:'article',style:style({'box-shadow':'var(--card-shadow)',filter})},{selectorText:'article::before',style:style({opacity:'.8'})}]
function element(tagName,parentElement){return {tagName,parentElement,matches:q=>q===tagName,getBoundingClientRect:()=>({width:320,height:160,x:0,y:0})}}
const root=element(':root'),el=element('article',element('main',root))
const document={documentElement:root,querySelectorAll:()=>[el],styleSheets:[{cssRules:rules},{get cssRules(){throw Error('blocked')}}]}
const getComputedStyle=(e,p)=>({...style({...vars,...(e===el&&!p?{'box-shadow':box,filter}:{}),opacity:'1'}),content:p==='::before'&&e===el?'""':'none',fontSize:'16px'})
const inspect=vm.runInNewContext('('+fs.readFileSync(new URL('../scripts/inspect.js',import.meta.url),'utf8')+'\n)',{document,getComputedStyle})
const s=inspect({selector:'#card',props:['box-shadow','filter']})
s.label='模拟数据 · 卡片'
assert.equal(s.blocked.length,1)
assert(s.nodes.some(n=>n.id==='target::before'))
assert.equal(s.nodes[0].vars['--ink'],vars['--ink'])
const dir=process.argv[2]||fs.mkdtempSync(os.tmpdir()+'/tokens-')+'/out'
report([s],dir)
assert.equal(fs.readdirSync(dir).length,5)
assert(s.nodes[0].traces[0].edges.some(e=>e.name==='--missing'&&!e.definitions.length))
assert(s.tokens.some(t=>t.k==='--shadow-md'&&t.uses.length))
const html=fs.readFileSync(dir+'/compare.html','utf8')
assert(!html.includes('--shadow-fake'))
assert(html.includes('--shadow-lg'))
assert.throws(()=>report([s],dir),/EEXIST/)
console.log('PASS · 模拟 CSSOM / 变量图 / 阴影 / 五份报告 / 禁止覆盖')
