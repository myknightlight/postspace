// SPDX-License-Identifier: AGPL-3.0-only
import MarkdownIt from 'markdown-it';
import footnote from 'markdown-it-footnote';
import mark from 'markdown-it-mark';
import sub from 'markdown-it-sub';
import sup from 'markdown-it-sup';
import DOMPurify from 'dompurify';
import TurndownService from 'turndown';
import {gfm} from 'turndown-plugin-gfm';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import python from 'highlight.js/lib/languages/python';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import sql from 'highlight.js/lib/languages/sql';
import katex from 'katex';
export const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const [name,language] of Object.entries({javascript,typescript,html:xml,xml,css,python,json,bash,sql}))hljs.registerLanguage(name,language);
export const languages=['plaintext','javascript','typescript','html','css','python','json','bash','sql'];
const localImage=src=>/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z\d+/=\s]+$/i.test(src||'');
DOMPurify.addHook('uponSanitizeAttribute',(node,data)=>{if(data.attrName==='srcset'||(data.attrName==='src'&&!(node.nodeName==='IMG'&&localImage(data.attrValue))))data.keepAttr=false;if(data.attrName==='style')data.attrValue=data.attrValue.split(';').filter(rule=>/^\s*(?:text-align\s*:\s*(?:left|right|center|justify)|color\s*:\s*(?:#[a-f\d]{3,8}|rgb\([\d\s,]+\))|(?:break-before|page-break-before)\s*:\s*(?:page|always))\s*$/i.test(rule)).join(';')});
export function clean(input){
 const doc=new DOMParser().parseFromString(DOMPurify.sanitize(input,{FORBID_TAGS:['iframe','video','audio','style','svg','form','textarea','button'],ADD_ATTR:['contenteditable']}),'text/html');
 doc.querySelectorAll('input:not([type="checkbox"])').forEach(el=>el.remove());
 doc.querySelectorAll('img').forEach(img=>{if(!localImage(img.getAttribute('src')))img.remove();else{img.removeAttribute('srcset');img.removeAttribute('loading');const width=Number(img.getAttribute('width'));if(width)img.setAttribute('width',String(Math.max(40,Math.min(1600,width))))}});
 doc.querySelectorAll('[style]').forEach(el=>{const alignment=el.style.textAlign,color=el.style.color,pageBreak=el.style.breakBefore||el.style.pageBreakBefore;el.removeAttribute('style');if(['left','center','right','justify'].includes(alignment))el.style.textAlign=alignment;if(/^(#[a-f\d]{3,8}|rgb\([\d\s,]+\))$/i.test(color))el.style.color=color;if(pageBreak==='page'||pageBreak==='always')el.style.breakBefore='page'});
 doc.querySelectorAll('font').forEach(el=>{const span=doc.createElement('span'),color=el.getAttribute('color');span.innerHTML=el.innerHTML;if(/^#[a-f\d]{6}$/i.test(color||''))span.style.color=color;el.replaceWith(span)});
 return doc.body.innerHTML;
}
const md=new MarkdownIt({html:true,breaks:true,linkify:false,highlight:(code,lang)=>hljs.getLanguage(lang)?hljs.highlight(code,{language:lang,ignoreIllegals:true}).value:''}).use(footnote).use(mark).use(sub).use(sup);
const originalValidate=md.validateLink.bind(md);md.validateLink=url=>localImage(url)||originalValidate(url);
function mathMarkup(source,display,env){const raw=(display?'$$\n':'$')+source+(display?'\n$$':'$');if(env.rich)return `<span class="math-token" contenteditable="false" data-md-source="${escapeHtml(raw)}">${escapeHtml(raw)}</span>`;try{const math=katex.renderToString(source,{displayMode:display,throwOnError:false,trust:false,output:'mathml',maxExpand:500}).replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g,'');return `<span class="math-formula">${math}</span>`}catch{return escapeHtml(raw)}}
md.inline.ruler.before('escape','inline_math',(state,silent)=>{const start=state.pos;if(state.src[start]!=='$'||state.src[start+1]==='$'||/\s/.test(state.src[start+1]||''))return false;let end=start+1;while((end=state.src.indexOf('$',end))!==-1&&state.src[end-1]==='\\')end++;if(end<0||/\s/.test(state.src[end-1]))return false;if(!silent){const token=state.push('inline_math','',0);token.content=state.src.slice(start+1,end)}state.pos=end+1;return true});
md.renderer.rules.inline_math=(tokens,i,options,env)=>mathMarkup(tokens[i].content,false,env);
md.block.ruler.before('fence','block_math',(state,start,end,silent)=>{const line=state.src.slice(state.bMarks[start]+state.tShift[start],state.eMarks[start]);if(line.trim()!=='$$')return false;let next=start+1;while(next<end&&state.src.slice(state.bMarks[next]+state.tShift[next],state.eMarks[next]).trim()!=='$$')next++;if(next===end)return false;if(silent)return true;const token=state.push('block_math','',0);token.content=state.getLines(start+1,next,0,false);token.map=[start,next+1];state.line=next+1;return true});
md.renderer.rules.block_math=(tokens,i,options,env)=>'<p>'+mathMarkup(tokens[i].content.trim(),true,env)+'</p>\n';
md.core.ruler.after('inline','task_lists',state=>{for(let i=0;i<state.tokens.length;i++){const token=state.tokens[i];if(token.type!=='inline'||!/^\[[ xX]\] /.test(token.content)||state.tokens[i-1]?.type!=='paragraph_open'||state.tokens[i-2]?.type!=='list_item_open')continue;const checked=/^\[[xX]\]/.test(token.content);if(token.children[0]?.type!=='text')continue;token.children[0].content=token.children[0].content.slice(4);const box=new state.Token('html_inline','',0);box.content=`<input type="checkbox" disabled ${checked?'checked':''}>`;token.children.unshift(box)}});
function render(source,rich=false){const env={rich};let result=md.render(source,env);if(rich&&env.footnotes?.list){const doc=new DOMParser().parseFromString(result,'text/html');doc.querySelectorAll('.footnote-ref').forEach(el=>{const n=Number(el.querySelector('a')?.getAttribute('href')?.match(/fn(\d+)/)?.[1])-1,label=env.footnotes.list[n]?.label;if(label){el.setAttribute('data-md-source',`[^${label}]`);el.setAttribute('contenteditable','false')}});doc.querySelectorAll('.footnotes,.footnotes-sep').forEach(el=>el.remove());const definitions=source.match(/^\[\^[^\]]+\]:.*(?:\n(?:[ \t]+.*|(?=\n[ \t])))*$/gm)?.join('\n\n');if(definitions){const section=doc.createElement('div');section.dataset.mdSource=definitions;section.contentEditable='false';section.className='footnote-source';section.textContent=definitions;doc.body.append(section)}result=doc.body.innerHTML}return clean(result)}
export const html=source=>render(source);
export const richHtml=source=>render(source,true);
const td=new TurndownService({headingStyle:'atx',codeBlockStyle:'fenced',bulletListMarker:'-',blankReplacement:(content,node)=>node.nodeType===1&&(node.classList.contains('page-break')||node.style.breakBefore==='page')?'\n\n'+node.outerHTML+'\n\n':node.isBlock?'\n\n':''});td.use(gfm);
td.addRule('codeLanguage',{filter:'pre',replacement:(content,node)=>{const code=node.querySelector('code'),text=(code||node).textContent.replace(/\n$/,'');const language=code?.className.match(/language-([\w-]+)/)?.[1]||'';const fence='`'.repeat(Math.max(3,...[...text.matchAll(/`+/g)].map(m=>m[0].length+1)));return `\n\n${fence}${language}\n${text}\n${fence}\n\n`}});
td.addRule('taskItem',{filter:node=>node.nodeName==='LI'&&!!node.querySelector(':scope > input[type="checkbox"], :scope > p > input[type="checkbox"]'),replacement:(content,node)=>'\n- ['+(node.querySelector('input').checked?'x':' ')+'] '+content.trim()+'\n'});
td.addRule('checkbox',{filter:node=>node.nodeName==='INPUT'&&node.type==='checkbox',replacement:()=>''});
td.addRule('strikethrough',{filter:['del','s','strike'],replacement:content=>'~~'+content+'~~'});
td.addRule('highlight',{filter:'mark',replacement:content=>'=='+content+'=='});
td.addRule('extendedHtml',{filter:node=>['U','SUB','SUP','DETAILS','FIGURE'].includes(node.nodeName)||node.hasAttribute('style')||node.classList.contains('page-break'),replacement:(content,node)=>['U','SUB','SUP','SPAN'].includes(node.nodeName)?node.outerHTML:'\n\n'+node.outerHTML+'\n\n'});
td.addRule('protectedSource',{filter:node=>node.hasAttribute('data-md-source'),replacement:(content,node)=>{const raw=node.getAttribute('data-md-source')||'';return node.nodeName==='DIV'||raw.startsWith('$$')?'\n\n'+raw+'\n\n':raw}});
export function toMarkdown(input){return td.turndown(clean(input))}
export const exportStyle=`img{max-width:100%;height:auto}figure{margin:1em 0}figcaption{font-size:.85em;color:#666}pre{white-space:pre-wrap;overflow-wrap:anywhere}code{font-family:monospace}.hljs-keyword,.hljs-selector-tag{color:#8c3564}.hljs-string,.hljs-attr{color:#27623f}.hljs-number,.hljs-literal{color:#8c4f13}.hljs-comment{color:#666}.page-break{break-before:page}details{margin:1em 0}mark{background:#fff0a8;color:#25221c}table{border-collapse:collapse}td,th{border:1px solid #999;padding:8px}math[display=block]{display:block;text-align:center;margin:1em 0}`;
