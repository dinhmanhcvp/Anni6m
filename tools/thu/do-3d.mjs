// Đo tải bản 3D: node tools/thu/do-3d.mjs ten "query" W H soKhung "js mỗi khung"; DIST=thư mục bản dựng khác. Đếm lượt vẽ, tam giác theo từng đích, tải ảnh, biên dịch, thời gian mã.
import { JSDOM } from 'jsdom'; import fs from 'fs'; 
import { createCanvas, loadImage, Path2D, DOMMatrix } from '@napi-rs/canvas';
const createGL=(await import('gl')).default;
const D=process.env.DIST||new URL('../../dist/',import.meta.url).pathname;const [,,ten,query='',W=450,H=900,soKhung=4,them='']=process.argv;const w=+W,h=+H;
const html=fs.readFileSync(D+'the-gioi.html','utf8');const js=html.match(/src="\.\/(assets\/[^"]+)"/)[1];
const dom=new JSDOM('<main id="khung"><canvas id="canh"></canvas></main>',{url:'https://nha.test/the-gioi.html?'+query,pretendToBeVisual:false});const win=dom.window;
const G=globalThis;for(const k of['window','document','location','HTMLElement','HTMLCanvasElement','HTMLTextAreaElement','Element','Node','getComputedStyle','MutationObserver','HTMLImageElement','Event','MouseEvent','CustomEvent','localStorage'])G[k]=k==='window'?win:win[k];
Object.defineProperty(G,'navigator',{value:win.navigator,configurable:true});G.addEventListener=win.addEventListener.bind(win);G.removeEventListener=win.removeEventListener.bind(win);G.self=G;G.devicePixelRatio=+(process.env.DPR??1);G.matchMedia=()=>({matches:false});G.Path2D=Path2D;G.DOMMatrix=DOMMatrix;G.ResizeObserver=class{observe(){}};G.indexedDB=undefined;
if(process.env.LUU)win.localStorage.setItem('anni6m.tien-trinh',fs.readFileSync(process.env.LUU,'utf8'));const kho=new WeakMap();const lay=e=>{let c=kho.get(e);const a=e.width||1,b=e.height||1;if(!c||c.width!==a||c.height!==b){c=createCanvas(a,b);kho.set(e,c)}return c};
const P=win.HTMLCanvasElement.prototype;const chinh=win.document.getElementById('canh');for(const[k,v]of[['clientWidth',w],['clientHeight',h]])Object.defineProperty(win.HTMLElement.prototype,k,{get(){return v}});
let gl;const px=(s,flip)=>{const c=s instanceof win.HTMLCanvasElement?lay(s):s;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;if(!flip)return[c.width,c.height,new Uint8Array(d)];const r=new Uint8Array(d.length),k=c.width*4;for(let y=0;y<c.height;y++)r.set(d.subarray(y*k,y*k+k),(c.height-1-y)*k);return[c.width,c.height,r]};
P.getContext=function(k,o){if(this===chinh&&/webgl/.test(k)){if(gl)return gl;gl=createGL(w*G.devicePixelRatio,h*G.devicePixelRatio,{antialias:true,preserveDrawingBuffer:true,alpha:false},{contextType:'webgl2'});gl.canvas??=this;let flip=false;const ps=gl.pixelStorei.bind(gl);gl.pixelStorei=(p,v)=>{if(p===gl.UNPACK_FLIP_Y_WEBGL){flip=!!v;return ps(p,false)}return ps(p,v)};for(const n of['texImage2D','texSubImage2D']){const f=gl[n].bind(gl);gl[n]=(...a)=>{const s=a[a.length-1];if(s instanceof win.HTMLCanvasElement||s?.getContext){const[W2,H2,d]=px(s,flip);return n==='texImage2D'?f(a[0],a[1],a[2],W2,H2,0,a[a.length-3],a[a.length-2],d):a.length===7?f(a[0],a[1],a[2],a[3],W2,H2,a[4],a[5],d):f(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],d)}return f(...a)}}
 const cs=gl.compileShader.bind(gl);gl.compileShader=s=>{cs(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.log('SHADER',gl.getShaderInfoLog(s))};return gl}if(/webgl/.test(k))return null;const that=this;if(!this._ctx){const boc=x=>x instanceof win.HTMLCanvasElement?lay(x):x?._n??x;this._ctx=new Proxy({},{get(_,k){const g=lay(that).getContext('2d'),v=g[k];if(k==='drawImage')return(i,...a)=>g.drawImage(boc(i),...a);if(k==='createPattern')return(i,m)=>g.createPattern(boc(i),m);return typeof v==='function'?v.bind(g):v},set(_,k,v){lay(that).getContext('2d')[k]=v;return true}})}return this._ctx};
P.setPointerCapture=()=>{};let q=[];G.requestAnimationFrame=f=>{q.push(f);return q.length};G.cancelAnimationFrame=()=>{};win.requestAnimationFrame=G.requestAnimationFrame;
// file trong dist và ảnh trong mô hình .glb
G.ProgressEvent=class{constructor(t,o){Object.assign(this,{type:t},o)}};const fetchGoc=G.fetch;const docFile=u=>{const s=String(u?.url??u);if(s.startsWith('blob:')||s.startsWith('data:'))return null;return D+decodeURIComponent(s.replace('https://nha.test/','').replace(/^\.\//,'').split('?')[0])};
G.Request=class{constructor(u){this.url=String(u)}};G.fetch=async u=>{const f=docFile(u);if(!f)return fetchGoc(String(u?.url??u));return new Response(fs.readFileSync(f),{status:200})};
G.createImageBitmap=async b=>{const i=await loadImage(Buffer.from(await b.arrayBuffer()));const c=createCanvas(i.width,i.height);c.getContext('2d').drawImage(i,0,0);c.close=()=>{};return c};
G.Image=class{set src(v){this._s=v;loadImage(v.startsWith('data:')?Buffer.from(v.slice(v.indexOf(',')+1),'base64'):fs.readFileSync(docFile(v))).then(i=>{this._n=i;this.width=this.naturalWidth=i.width;this.height=this.naturalHeight=i.height;this.onload?.()},e=>this.onerror?.(e))}get src(){return this._s}};
win.Element.prototype.scrollIntoView=()=>{};
// Vite chờ tệp css của phần tải sau: ở đây coi như tới ngay
{const g=win.document.head.appendChild.bind(win.document.head);win.document.head.appendChild=e=>{const r=g(e);if(e.tagName==='LINK')setTimeout(()=>e.dispatchEvent(new win.Event('load')),0);return r}}
const lois=[];const ce=console.error;console.error=(...a)=>{lois.push(a.map(x=>x?.stack??String(x)).join(' ').slice(0,900))};console.warn=(...a)=>lois.push('W '+a.join(' ').slice(0,1500));
const t0=performance.now();await import('file://'+D+js);await new Promise(r=>setTimeout(r,60));for(let i=0;i<100&&!(q.length&&!win.document.documentElement.dataset.cho);i++)await new Promise(r=>setTimeout(r,60));const t1=performance.now();
if(them)G.THEM=new Function('G','win','cv','i',them);// BUOC: số ms mỗi khung (16.7 hay 33.3); CHUP=10,14,18: chụp nhiều khung, mỗi khung một file

const FB={c:0,ten:new Map()};const bb=gl.bindFramebuffer.bind(gl);let fb=null;gl.bindFramebuffer=(a,b)=>{fb=b;return bb(a,b)};
let K;const dat=()=>{K={v:{},t:{},anh:0,anhB:0,dem:0,demB:0,ct:0,ms:0}};dat();const khoa=()=>{if(!fb)return'chinh';let k=FB.ten.get(fb);if(!k){k='phu'+FB.ten.size;FB.ten.set(fb,k)}return k};
const ghiV=(n,k=1)=>{const q=khoa();K.v[q]=(K.v[q]||0)+1;K.t[q]=(K.t[q]||0)+n*k/3};
gl.drawElements=(m,n)=>ghiV(n);gl.drawArrays=(m,a,n)=>ghiV(n);gl.drawElementsInstanced=(m,n,t,o,c)=>ghiV(n,c);gl.drawArraysInstanced=(m,a,n,c)=>ghiV(n,c);
let anhTong=0;for(const n of['texImage2D','texSubImage2D','compressedTexImage2D','texStorage2D']){const f=gl[n]?.bind(gl);if(!f)continue;gl[n]=(...a)=>{const s=a[a.length-1];const [w2,h2]=s&&s.width?[s.width,s.height]:n==='texImage2D'?[a[3],a[4]]:n==='texStorage2D'?[a[3],a[4]]:[a[4],a[5]];if(n!=='texStorage2D'){K.anh++;K.anhB+=(w2*h2*4)||0}return f(...a)}}
for(const n of['bufferData','bufferSubData']){const f=gl[n].bind(gl);gl[n]=(...a)=>{const s=a[n==='bufferData'?1:2];K.dem++;K.demB+=s?.byteLength??0;return f(...a)}}
{const f=gl.linkProgram.bind(gl);gl.linkProgram=p=>{K.ct++;return f(p)}}
const ks=[];let t=performance.now();const nghi=()=>new Promise(r=>setTimeout(r,0));const BUOC=+(process.env.BUOC||16.667);
for(let i=0;i<+soKhung;i++){t+=BUOC;G.THEM?.(G,win,chinh,i);dat();const a=q;q=[];const a0=performance.now();for(const f of a)f(t);K.ms=performance.now()-a0;K.i=i;ks.push(K);await nghi();}
const tb=(a,f)=>a.reduce((s,x)=>s+f(x),0)/a.length;const tu=+(process.env.TU||Math.min(120,soKhung/2|0));const cuoi=ks.slice(tu);const ms=cuoi.map(k=>k.ms).sort((a,b)=>a-b);
const le=cuoi.filter(k=>k.i%2),chan=cuoi.filter(k=>!(k.i%2));const dichs=[...new Set(cuoi.flatMap(k=>Object.keys(k.v)))];
const tex=ve3=>0;console.log(ten,query);for(const d of dichs)console.log('  đích',d,'lượt vẽ chẵn/lẻ',tb(chan,k=>k.v[d]||0).toFixed(0)+'/'+tb(le,k=>k.v[d]||0).toFixed(0),'nghìn tam giác',(tb(chan,k=>k.t[d]||0)/1e3).toFixed(0)+'/'+(tb(le,k=>k.t[d]||0)/1e3).toFixed(0));
console.log('  mã mỗi khung ms: giữa',ms[ms.length>>1].toFixed(1),'p95',ms[ms.length*.95|0].toFixed(1),'lớn nhất',ms.at(-1).toFixed(1),'| đệm KB/khung',(tb(cuoi,k=>k.demB)/1024).toFixed(0));
const kh=ks.filter(k=>k.i>3&&(k.ct||k.anhB>60000||k.ms>45));console.log('  khung có việc nặng (sau khung 3):',kh.length,kh.slice(0,40).map(k=>`${k.i}:${k.ms|0}ms`+(k.ct?` ct${k.ct}`:'')+(k.anhB>60000?` anh${k.anh}/${(k.anhB/1048576).toFixed(1)}MB`:'')).join(' '));
if(process.env.XEM)console.log(G.KQ??win.KQ);console.log([...new Set(lois)].slice(0,3).join('\n').slice(0,600));process.exit(0);
