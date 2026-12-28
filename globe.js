import {regional} from './regional.js';
// Orthographic and equirectangular projections use the same local relief map.
const rad=Math.PI/180,pi=Math.PI;
const clamp=(x,l,r)=>Math.min(r,Math.max(l,x));
const wrap=x=>((x+180)%360+360)%360-180;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function globe(container,{en,choose,initial}){
 const el=k=>container.querySelector(k);
 const canvas=el('.mapBase'),overlay=el('.pins'),c=canvas.getContext('2d'),g=overlay.getContext('2d');
 const scratch=document.createElement('canvas'),ctx=scratch.getContext('2d',{willReadFrequently:true});
 let bitmap,close=false,off=false,w,h,dpr,rawKey='',frame=0,anim=0,drag=false;
 const sheets=regional(()=>{rawKey='';schedule()});
 const v={lat:31,lon:17,zoom:1,flat:false,...initial};
 const points=new Map();let items=[],picks=[],active='',hot='',start,pinch;
 const size=()=>v.zoom*(v.flat?Math.min(.97*w/(2*pi),.78*h/pi):Math.min(w*.439,h*.416));
 function load(){
  const im=new Image();im.onload=()=>{
   if(off)return;
   scratch.width=im.width;scratch.height=im.height;ctx.drawImage(im,0,0);
   bitmap=ctx.getImageData(0,0,im.width,im.height);scratch.width=scratch.height=1;
   rawKey='';container.classList.add('ready');schedule();
  };im.src='assets/globe-sm.webp';
 }
 function resize(){
  w=container.clientWidth;h=container.clientHeight;if(!w||!h)return;
  dpr=Math.min(w<600?3:2,devicePixelRatio||1,2700/Math.max(w,h));
  for(const e of [canvas,overlay]){e.width=Math.round(w*dpr);e.height=Math.round(h*dpr)}
  g.setTransform(dpr,0,0,dpr,0,0);rawKey='';schedule();
 }
 function base(){
  const fast=!!anim||drag, sign=[v.lon,v.lat,v.zoom,v.flat,fast].join(':');
  if(rawKey===sign)return;rawKey=sign;
  close=sheets.draw(c,v,w,h,size(),dpr,fast);
  container.classList.toggle('closeup',close);
  if(close||!bitmap)return;
  const ratio=fast?Math.min(1,580/Math.max(w,h)):Math.min(dpr,1750/Math.max(w,h));
  const W=Math.round(w*ratio),H=Math.round(h*ratio),S=size()*ratio;
  const out=ctx.createImageData(W,H),dest=out.data,data=bitmap.data;
  const ca=Math.cos(v.lat*rad),sa=Math.sin(v.lat*rad),L=v.lon*rad;
  for(let j=0;j<H;j++){
   const y=(H/2-j-.5)/S;
   for(let i=0;i<W;i++){
    const x=(i+.5-W/2)/S;
    let a,b,light=1,rim=0;
    if(v.flat){a=L+x;b=v.lat*rad+y;if(Math.abs(x)>pi||Math.abs(b)>.5*pi)continue}
    else{
     const d=1-x*x-y*y;if(d<0)continue;const z=Math.sqrt(d);
     a=L+Math.atan2(x,z*ca-y*sa);b=Math.asin(clamp(y*ca+z*sa,-1,1));
     light=.48+.61*z-.29*x+.2*y;rim=(1-z)**3*99
    }
    // Interpolate texels while a detailed regional sheet is being fetched.
    const bw=bitmap.width,bh=bitmap.height;
    const tx=(((a/(2*pi)+1.5)%1)*bw+bw-.5)%bw,ty=clamp((.5-b/pi)*bh-.5,0,bh-1.0001);
    const ix=tx|0,iy=ty|0,dx=tx-ix,dy=ty-iy;
    const k=4*(ix+iy*bw),l=ix<bw-1?k+4:k-4*(bw-1),B=bw*4,o=4*(i+j*W);
    for(let m=0;m<3;m++){
     const p=k+m,q=l+m;
     dest[o+m]=((data[p]*(1-dx)+data[q]*dx)*(1-dy)+(data[p+B]*(1-dx)+data[q+B]*dx)*dy)*light+rim*(m===0?.78:m===1?1:.95)
    }
    dest[o+3]=255
   }
  }
  scratch.width=W;scratch.height=H;ctx.putImageData(out,0,0);
  c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(scratch,0,0,canvas.width,canvas.height)
 }
 function project(lon,lat){
  const a=wrap(lon-v.lon)*rad,b=lat*rad,u=v.lat*rad,R=size();
  let x=a,y=b-u,z=1;
  if(!v.flat){
   const m=Math.cos(b)*Math.cos(a);
   z=Math.sin(u)*Math.sin(b)+Math.cos(u)*m;if(z<.025)return null;
   x=Math.cos(b)*Math.sin(a);y=Math.cos(u)*Math.sin(b)-Math.sin(u)*m
  }
  return {x:w/2+R*x,y:h/2-R*y,z}
 }
 function circle(x,y,r,color,outline,line=1){
  g.beginPath();g.arc(x,y,r,0,pi*2);
  if(color){g.fillStyle=color;g.fill()}
  if(outline){g.lineWidth=line;g.strokeStyle=outline;g.stroke()}
 }
 function grid(){
  if(close||v.zoom>7)return;
  g.beginPath();g.lineWidth=.75;g.strokeStyle='rgba(254,244,200,.22)';
  function line(a,b,dx,dy,n){
   let last=null;
   for(let i=0;i<=n;i++){
    const p=project(a+i*dx,b+i*dy);
    if(p){if(last&&dist(last,p)<size()*.3)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y)}
    last=p;
   }
  }
  for(let k=-165;k<=180;k+=15)line(k,-90,0,3,60);
  for(let k=-75;k<=75;k+=15)line(-180,k,3,0,120);
  g.stroke();
  if(v.flat)return;
  const r=size();circle(w/2,h/2,r,null,'#e7d2ad9e');
  if(v.zoom<1.1){
   circle(w/2,h/2,r+8,null,'#ccb88a55',.75);
   g.save();g.translate(w/2,h/2);
   for(let i=0;i<180;i++){g.fillStyle=i%15?'#fbe9bc4d':'#fbe9bca8';g.fillRect(-.5,r+8,1,i%15?2.4:8);g.rotate(pi/90)}
   g.restore()
  }
 }
 function draw(){
  frame=0;if(!w||!h||off)return;
  base();g.clearRect(0,0,w,h);grid();
  const list=items.map(p=>{const a=project(p.lon,p.lat);return a?{...a,p,all:[p]}:null}).filter(a=>a&&a.x>0&&a.y>0&&a.x<w&&a.y<h);
  list.sort((a,b)=>(b.p.id===active)-(a.p.id===active)||b.p.rank-a.p.rank||b.z-a.z);
  picks=[];
  for(const a of list){
   const b=picks.find(p=>dist(p,a)<(w<550?22:26));
   if(b)b.all.push(a.p);else picks.push(a)
  }
  const small=w<555;
  const boxes=picks.map(a=>[a.x-8,a.y-8,a.x+8,a.y+8]);
  const host=overlay.getBoundingClientRect();
  for(const selector of ['.magnify','.controls>div','.coords','.mapCaption']){
   const d=el(selector).getBoundingClientRect();
   if(d.width)boxes.push([d.left-host.left-5,d.top-host.top-4,d.right-host.left+5,d.bottom-host.top+4])
  }
  const fits=(u,j,W,H)=>u-W/2>=4&&u+W/2<w-4&&j-H/2>=4&&j+H/2<h-4&&!boxes.some(([l,t,r,b])=>u+W/2>l&&u-W/2<r&&j+H/2>t&&j-H/2<b);
  const fitText=(s,max)=>{
   if(g.measureText(s).width<=max)return s;
   while(s.length>2&&g.measureText(s+'…').width>max)s=s.slice(0,-1);
   return s+'…'
  };
  g.textBaseline='middle';g.textAlign='center';
  let count=0;
  for(const a of picks){
   const {x,y,p}=a,em=p.id===active||p.id===hot,many=a.all.length>1;
   const r=em?7:many?6:close?5.6:4.6;
   if(em||many)circle(x,y,r+5,em?p.color+'44':'#09281d32',em?'#fff5d8':'#20312c66');
   circle(x,y,r,p.color,'#fff8e6',1.8);
   if(many)circle(x,y,1.8,'#fff4d3');
   if(!em&&count>=(small?(close?6:4):(close?12:9)))continue;
   const face='px Face,TC,"PingFang TC",sans-serif',big=close||em;
   const topFont='690 '+(small?(big?13:12):14)+face;
   const subFont='580 '+(small?(big?12:11):12.5)+face;
   const maxWidth=small?Math.min(w*.43,big?150:91):big?204:132;
   g.font=topFont;
   const title=fitText(p.title,maxWidth),tw=g.measureText(title).width;
   g.font=subFont;
   const types=p.kinds.map(k=>k.type);
   let info=types.slice(0,2).join(' / ')+(types.length>2?' +'+(types.length-2):'');
   if(big&&p.note&&types.length===1&&!p.title.includes(p.note)&&g.measureText(info+' · '+p.note).width<=maxWidth)info+=' · '+p.note;
   info=fitText(info,maxWidth);
   const W=Math.ceil(Math.max(tw,g.measureText(info).width))+(big?22:16),H=small?(big?43:37):big?47:42;
   const dy=H/2+13,dx=W/2+13,a1=clamp(x,W/2+6,w-W/2-6),a2=clamp(y,H/2+6,h-H/2-6);
   const options=[[a1,y-dy],[a1,y+dy],[x+dx,a2],[x-dx,a2],[x+dx*.8,y-dy],[x-dx*.8,y+dy],[x-dx*.8,y-dy],[x+dx*.8,y+dy]];
   if(big&&x<w*.48)options.unshift([Math.max(W/2+5,x-dx),a2-12],[Math.max(W/2+5,x-dx),a2+5],[Math.max(W/2+5,x-dx),y-dy-8]);
   if(big)options.push([a1,y-dy-22],[a1,y+dy+22]);
   const pos=options.find(([u,j])=>fits(u,j,W,H));
   if(!pos)continue;
   const [u,j]=pos,left=u-W/2,top=j-H/2;
   g.beginPath();g.moveTo(x,y);g.lineTo(u,j);g.lineWidth=1.35;g.strokeStyle=p.color;g.stroke();
   circle(x,y,r,p.color,'#fff8e6',1.8);if(many)circle(x,y,1.8,'#fff4d3');
   g.save();
   g.beginPath();g.roundRect(left,top,W,H,4);
   g.shadowColor='#09241e45';g.shadowBlur=5*dpr;g.shadowOffsetY=1.5*dpr;
   g.fillStyle=big?'#fffaf0':'#102e28f5';g.fill();g.restore();
   if(big){g.strokeStyle=em?p.color:'#122c232c';g.lineWidth=em?1.8:.8;g.stroke()}
   g.fillStyle=big?'#142c24':'#fffbed';g.font=topFont;g.fillText(title,u,j-(small?7.6:8.4));
   g.fillStyle=big?p.color:'#ffdc99';g.font=subFont;g.fillText(info,u,j+(small?8.4:9.1));
   a.box=[left-3,top-3,left+W+3,top+H+3];boxes.push(a.box);count++
  }
  if(close){
   // Fixed-length scale at the centre parallel. Keep reference towns secondary.
   const px=size()/(6371*(v.flat?Math.max(.12,Math.cos(v.lat*rad)):1));
   const km=[1,2,5,10,20,25,50,100,200,250,500,1000,2000].filter(k=>k*px<=(small?84:116)).pop()||1;
   const len=Math.round(km*px),left=small?14:24,by=h-(small?13:16);
   g.fillStyle='#0e302add';g.fillRect(left,by-28,len+18,30);
   g.fillStyle='#fff9e6';g.font='550 11px Mono,TC,sans-serif';
   g.fillText(km+' km',left+9+len/2,by-17);g.fillRect(left+9,by-7,len,1.5);
   g.fillRect(left+9,by-10,1.5,4);g.fillRect(left+len+7.5,by-10,1.5,4);
   boxes.push([left-3,by-30,left+len+20,h]);
   g.font='520 '+(small?11.25:12)+'px Face,TC,sans-serif';
   let townCount=0;
   for(const t of sheets.towns()){
    if(townCount>=(small?5:11))break;
    const name=en?t[2]:t[3]||t[2],pt=project(t[0],t[1]);
    if(!name||!pt||pt.x<6||pt.x>w-6||pt.y<6||pt.y>h-6)continue;
    if(picks.some(a=>a.p.title===name||dist(pt,a)<32))continue;
    const W=g.measureText(name).width+15,H=18,u=pt.x+(W-10)/2,j=pt.y;
    if(!fits(u,j,W,H))continue;
    g.strokeStyle='#faf3dce6';g.lineWidth=3;g.lineJoin='round';g.strokeText(name,u+5,j);
    g.fillStyle='#334b40';g.fillText(name,u+5,j);
    circle(pt.x,pt.y,2.1,'#324f47','#f8f4da',.9);
    boxes.push([u-W/2-7,j-13,u+W/2+7,j+13]);townCount++
   }
  }
  el('.coords').textContent=Math.abs(v.lat).toFixed(1)+'°'+(v.lat>=0?' N':' S')+'   '+Math.abs(v.lon).toFixed(1)+'°'+(v.lon>=0?' E':' W')
 }
 function schedule(){if(!off&&!frame)frame=requestAnimationFrame(draw)}
 function cancel(){cancelAnimationFrame(anim);anim=0}
 function fly(lon,lat,z,immediate=false){
  cancel();hot='';
  const src={...v},start=performance.now(),dx=wrap(lon-v.lon);
  const duration=immediate||matchMedia('(prefers-reduced-motion:reduce)').matches?0:750;
  function tick(now){
   const t=duration?clamp((now-start)/duration,0,1):1,u=t*t*(3-2*t);
   v.lon=wrap(src.lon+dx*u);v.lat=src.lat+(lat-src.lat)*u;
   v.zoom=src.zoom**(1-u)*z**u;
   if(Math.abs(dx)>42&&src.zoom>2)v.zoom=1+(v.zoom-1)*Math.cos(pi*t)**2;
   anim=t<1?requestAnimationFrame(tick):0;schedule()
  }
  tick(start)
 }
 function zoom(r,at){
  cancel();
  const old=size();
  v.zoom=clamp(v.zoom*r,1,v.flat?115:40);
  if(at&&old>=Math.min(w,h)*.96){
   const shift=(1/old-1/size())/rad;
   v.lon=wrap(v.lon+(at.x-w/2)*shift/(v.flat?1:Math.max(.25,Math.cos(v.lat*rad))));
   v.lat=clamp(v.lat-(at.y-h/2)*shift,-83,83)
  }
  schedule()
 }
 function toggle(flat){
  cancel();
  if(flat!==v.flat){
   if(v.zoom<=1.01){v.lon=flat?0:17;v.lat=flat?0:31}
   else{const old=size();v.flat=flat;v.zoom=clamp(v.zoom*old/size(),1,flat?115:40)}
  }
  v.flat=flat;el('.round').setAttribute('aria-pressed',!flat);el('.flat').setAttribute('aria-pressed',flat);schedule()
 }
 el('.round').onclick=()=>toggle(false);el('.flat').onclick=()=>toggle(true);
 el('.plus').onclick=()=>zoom(1.6);el('.minus').onclick=()=>zoom(.625);el('.resetView').onclick=()=>choose([]);
 const xy=e=>({x:e.clientX-overlay.getBoundingClientRect().left,y:e.clientY-overlay.getBoundingClientRect().top});
 const hit=q=>picks.find(a=>a.box&&q.x>=a.box[0]&&q.x<=a.box[2]&&q.y>=a.box[1]&&q.y<=a.box[3])||picks.filter(a=>dist(a,q)<18).sort((a,b)=>dist(a,q)-dist(b,q))[0];
 overlay.onpointerdown=e=>{
  cancel();drag=true;hot='';const q=xy(e);points.set(e.pointerId,q);overlay.setPointerCapture(e.pointerId);
  start={...q,...v,moved:points.size>1};if(points.size===2)pinch=dist(...points.values())
 };
 overlay.onpointermove=e=>{
  const q=xy(e);if(!points.has(e.pointerId)){
    const k=hit(q)?.p.id;overlay.style.cursor=k?'pointer':'grab';if(k!==hot){hot=k;schedule()}return
  }
  points.set(e.pointerId,q);
  if(points.size===2){const r=dist(...points.values());if(r&&pinch){const [a,b]=points.values();zoom(r/pinch,{x:(a.x+b.x)/2,y:(a.y+b.y)/2})}pinch=r;return}
  if(dist(q,start)>4)start.moved=true;if(!start.moved)return;
  const a=1/size()/rad;
  v.lon=wrap(start.lon-(q.x-start.x)*a/(v.flat?1:Math.max(.3,Math.cos(start.lat*rad))));
  v.lat=clamp(start.lat+(q.y-start.y)*a,-83,83);schedule()
 };
 overlay.onpointercancel=overlay.onlostpointercapture=overlay.onpointerup=e=>{
  if(!points.has(e.pointerId))return;points.delete(e.pointerId);
  if(points.size){start={...[...points.values()][0],...v,moved:true};return}
  drag=false;schedule();if(e.type==='pointerup'&&!start.moved){const a=hit(xy(e));if(a)choose(a.all)}
 };
 overlay.onpointerleave=()=>{hot='';schedule()};
 overlay.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-130,130)*.0025),xy(e))};
 overlay.onkeydown=e=>{
  const k=e.key,step=19/v.zoom;
  if(k==='+'||k==='=')zoom(1.6);else if(k==='-')zoom(.625);else if(k==='Home')choose([]);
  else if(k==='ArrowLeft'||k==='ArrowRight')v.lon=wrap(v.lon+(k==='ArrowLeft'?-step:step));
  else if(k==='ArrowUp'||k==='ArrowDown')v.lat=clamp(v.lat+(k==='ArrowUp'?step:-step),-83,83);else return;
  e.preventDefault();schedule()
 };
 const ro=new ResizeObserver(resize);ro.observe(container);resize();toggle(v.flat);load();
 document.fonts.ready.then(schedule);
 return {set(list,key){items=list;active=key;hot='';schedule()},fly,view:()=>({...v}),
  home(){fly(v.flat?0:17,v.flat?0:31,1)},destroy(){off=true;sheets.dispose();ro.disconnect();cancel();cancelAnimationFrame(frame);bitmap=null}}
}
