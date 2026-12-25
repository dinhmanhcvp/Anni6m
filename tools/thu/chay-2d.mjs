import { JSDOM } from 'jsdom'; import fs from 'fs'; import path from 'path';
import { createCanvas, Image as NImage, DOMMatrix, Path2D, loadImage } from '@napi-rs/canvas';
const D=new URL('../../dist/',import.meta.url).pathname;
export async function mo({w=390,h=844,ls={},gio}={}){
  const html=fs.readFileSync(D+'index.html','utf8').replace(/<script type="module"[^>]*><\/script>/,'').replace(/<link[^>]*>/g,'');
  const dom=new JSDOM(html,{url:'https://nha.test/',runScripts:'outside-only',pretendToBeVisual:false});
  const win=dom.window; const loi=[];
  win.console.error=(...a)=>loi.push(a.join(' ')); win.addEventListener('error',e=>loi.push(e.message));
  dom.virtualConsole.on('jsdomError',e=>loi.push('jsdom:'+e.message.slice(0,200)));
  for(const[k,v]of Object.entries(ls))win.localStorage.setItem(k,v);
  win.devicePixelRatio=2; win.DOMMatrix=DOMMatrix; win.Path2D=Path2D; win.matchMedia=()=>({matches:false});
  win.structuredClone=structuredClone;
  // canvas thật bằng skia
  const P=win.HTMLCanvasElement.prototype, kho=new WeakMap();
  const lay=e=>{let c=kho.get(e);const W=e.width||1,H=e.height||1;if(!c||c.width!==W||c.height!==H){c=createCanvas(W,H);kho.set(e,c)}return c};
  P.getContext=function(){let el=this;const c=lay(el);if(!el._ctx||el._c!==c){const g=c.getContext('2d');el._c=c;
    el._ctx=new Proxy(g,{get(t,k){const cur=lay(el);const r=cur===c?t:cur.getContext('2d');let v=r[k];if(k==='drawImage')return(im,...a)=>{const s=im instanceof win.HTMLCanvasElement?lay(im):im._n??im;return r.drawImage(s,...a)};if(k==='createPattern')return(im,m)=>r.createPattern(im instanceof win.HTMLCanvasElement?lay(im):im,m);return typeof v==='function'?v.bind(r):v},set(t,k,v){const cur=lay(el);(cur===c?t:cur.getContext('2d'))[k]=v;return true}})}return el._ctx};
  P.toDataURL=()=>'data:,';
  win.Image=class{set src(v){const f=D+v.replace(/^\.\//,'');loadImage(fs.readFileSync(f)).then(i=>{this._n=i;this.naturalWidth=i.width;this.naturalHeight=i.height;this.onload?.()},e=>{loi.push('img '+v+e.message);this.onerror?.()})}};
  win.ResizeObserver=class{constructor(f){this.f=f}observe(){setTimeout(()=>this.f([]),0)}};
  win.HTMLElement.prototype.getBoundingClientRect=function(){return{left:0,top:0,x:0,y:0,width:w,height:h,right:w,bottom:h}};
  Object.defineProperty(win.HTMLElement.prototype,'offsetHeight',{get(){return this.classList.contains('khay')?(this.classList.contains('hat-giong')?170:262):40}});
  Object.defineProperty(win.HTMLElement.prototype,'offsetWidth',{get(){return 200}});
  win.HTMLElement.prototype.scrollIntoView=()=>{}; win.HTMLElement.prototype.hasPointerCapture=()=>false; win.HTMLElement.prototype.setPointerCapture=()=>{};
  win.PointerEvent=class extends win.MouseEvent{constructor(t,o={}){super(t,o);this.pointerId=o.pointerId??1;this.pointerType=o.pointerType??'touch'}};
  if(gio!==undefined){const R=win.Date;win.eval(`{const R=Date;const l=${gio};Date.prototype.getHours=function(){return l}}`)}
  let q=[],t=0,n=0; win.document.fonts={ready:Promise.resolve()};win.requestAnimationFrame=f=>{q.push([++n,f]);return n}; win.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)};
  const js=fs.readdirSync(D+'assets').find(f=>f.endsWith('.js'));
  win.eval(fs.readFileSync(D+'assets/'+js,'utf8').replaceAll('import.meta.url','"https://nha.test/"'));
  const nghi=ms=>new Promise(r=>setTimeout(r,ms));
  const khung=(n=30)=>{for(let i=0;i<n;i++){t+=33;const a=q;q=[];for(const[,f]of a)f(t)}};
  const cho=async()=>{for(let i=0;i<14;i++){await nghi(60);khung(4)}};
  const cv=win.document.getElementById('canh');
  const ev=(el,k,x,y,o={})=>el.dispatchEvent(new win.PointerEvent(k,{clientX:x,clientY:y,bubbles:true,button:0,...o}));
  const keo=(el,x0,y0,x1,y1,n=14)=>{ev(el,'pointerdown',x0,y0);for(let i=1;i<=n;i++){ev(el,'pointermove',x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);khung(2)}ev(el,'pointerup',x1,y1);khung(3)};
  const cham=(x,y)=>{ev(cv,'pointerdown',x,y);ev(cv,'pointerup',x,y);khung(2)};
  const bam=(chu,trong=win.document)=>{const b=[...trong.querySelectorAll('button')].find(b=>!b.closest('[inert]')&&(b.textContent.trim()===chu||b.getAttribute('aria-label')===chu));if(!b)throw new Error('không thấy nút '+chu);b.click();return b};
  const luu=()=>JSON.parse(win.localStorage.getItem('anni6m.tien-trinh')||'null');
  const anh=(f,el=cv)=>fs.writeFileSync(f,lay(el).toBuffer('image/png'));
  return{win,loi,khung,cho,ev,keo,cham,bam,luu,anh,cv,nghi,lay};
}
