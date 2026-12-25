'use strict';
(function(root){
const N=24,M=(1<<24)-1;
const pop=x=>{x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return (((x+(x>>>4))&0x0F0F0F0F)*0x01010101)>>>24};
const dilate=rows=>Array.from(rows,(v,i)=>{let s=v|(rows[i-1]||0)|(rows[i+1]||0);return (s|(s<<1)|(s>>>1))&M});
function raster(strokes){let p=strokes.flat();if(!p.length)return null;
let minX=Math.min(...p.map(q=>q[0])),maxX=Math.max(...p.map(q=>q[0])),minY=Math.min(...p.map(q=>q[1])),maxY=Math.max(...p.map(q=>q[1]));
let w=maxX-minX,h=maxY-minY,s=20/Math.max(w,h,1),ox=(N-1-w*s)/2,oy=(N-1-h*s)/2,r=new Uint32Array(N);
function put(x,y){x=Math.round(x);y=Math.round(y);if(x>=0&&x<N&&y>=0&&y<N)r[y]|=1<<x}
for(let stroke of strokes){let a=stroke.map(([x,y])=>[ox+(x-minX)*s,oy+(y-minY)*s]);if(a.length===1)put(...a[0]);for(let j=1;j<a.length;j++){let [x1,y1]=a[j-1],[x2,y2]=a[j],m=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)*3));for(let k=0;k<=m;k++)put(x1+(x2-x1)*k/m,y1+(y2-y1)*k/m)}}return r}
function decodeRows(bytes,k){let rows=new Uint32Array(N);for(let y=0;y<N;y++){let b=k*72+y*3;rows[y]=bytes[b]|bytes[b+1]<<8|bytes[b+2]<<16}return rows}
function compare(strokes,chars,bytes){let r=raster(strokes);if(!r)return [];let qn=r.reduce((a,v)=>a+pop(v),0);if(qn<4)return [];let rd=dilate(r);let best=[];
for(let k=0;k<chars.length;k++){let m=decodeRows(bytes,k),mn=m.reduce((a,v)=>a+pop(v),0);if(!mn)continue;let md=dilate(m),exact=0,queryNear=0,targetNear=0;
for(let y=0;y<N;y++){exact+=pop(r[y]&m[y]);queryNear+=pop(r[y]&md[y]);targetNear+=pop(m[y]&rd[y])}
let near=2*(queryNear/qn)*(targetNear/mn)/Math.max(.0001,queryNear/qn+targetNear/mn);
let strict=2*exact/(qn+mn);
let score=.70*near+.30*strict;let item={char:chars[k],score};if(best.length<8||score>best[7].score){best.push(item);best.sort((a,b)=>b.score-a.score);best.length=Math.min(best.length,8)}}return best}
let cache;
async function load(){if(cache)return cache;let [chars,...pieces]=await Promise.all([fetch('characters.txt').then(r=>{if(!r.ok)throw Error('字庫下載失敗');return r.text().then(s=>s.slice(s.indexOf('\n')+1))}),...Array.from({length:8},(_,i)=>fetch('shape-'+i+'.txt').then(r=>{if(!r.ok)throw Error('字庫下載失敗');return r.text().then(s=>s.slice(s.indexOf('\n')+1))}))]);if(typeof DecompressionStream==='undefined')throw Error('此瀏覽器不支援字庫解壓縮，請更新瀏覽器');let raw=Uint8Array.from(atob(pieces.join('')),c=>c.charCodeAt(0)),data=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());let glyphs=Array.from(chars);if(data.length!==glyphs.length*72)throw Error('字庫不完整');return cache={chars:glyphs,data}}
root.HanziShape={raster,compare,load};if(typeof module!=='undefined')module.exports=root.HanziShape
})(typeof window==='undefined'?globalThis:window);
