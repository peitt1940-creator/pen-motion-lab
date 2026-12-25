'use strict';
(function(root){
const R=5,N=(R*2+1)**2;
function gray(img){let d=img.data,g=new Float32Array(img.width*img.height);for(let i=0;i<g.length;i++){let j=i*4;g[i]=.299*d[j]+.587*d[j+1]+.114*d[j+2]}return {g,w:img.width,h:img.height}}
function patch(f,x,y){x=Math.round(x);y=Math.round(y);if(x<R||y<R||x>=f.w-R||y>=f.h-R)return null;let vals=new Float32Array(N),k=0,sum=0,sq=0;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){let v=f.g[(y+dy)*f.w+x+dx];vals[k++]=v;sum+=v;sq+=v*v}let mean=sum/N,sd=Math.sqrt(Math.max(0,sq/N-mean*mean));if(sd<5)return null;for(let i=0;i<N;i++)vals[i]=(vals[i]-mean)/sd;return {vals,mean,sd}}
function match(f,t,x,y,radius=28){let best={score:-Infinity,x,y};let cx=Math.round(x),cy=Math.round(y);
function tryAt(a,b){if(a<R||a>=f.w-R||b<R||b>=f.h-R)return;let sum=0,sq=0,dot=0,k=0;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){let v=f.g[(b+dy)*f.w+a+dx];sum+=v;sq+=v*v;dot+=v*t.vals[k++]}let mean=sum/N,sd=Math.sqrt(Math.max(0,sq/N-mean*mean));if(sd<5)return;let score=dot/(N*sd)-Math.abs(mean-t.mean)/430-Math.abs(sd-t.sd)/500-Math.hypot(a-cx,b-cy)/radius*.025;if(score>best.score)best={score,x:a,y:b}}
for(let j=-radius;j<=radius;j+=2)for(let i=-radius;i<=radius;i+=2)tryAt(cx+i,cy+j);
let bx=best.x,by=best.y;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)tryAt(bx+i,by+j);return best}
root.MotionTracker={gray,patch,match};if(typeof module!=='undefined')module.exports=root.MotionTracker;
})(typeof window==='undefined'?globalThis:window);
