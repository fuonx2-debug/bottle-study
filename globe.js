// Orthographic and equirectangular projections use the same local relief map.
const rad=Math.PI/180,pi=Math.PI;
const clamp=(x,l,r)=>Math.min(r,Math.max(l,x));
const wrap=x=>((x+180)%360+360)%360-180;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function globe(container,{en,choose,initial}){
 const el=k=>container.querySelector(k);
 const canvas=el('.mapBase'),overlay=el('.pins'),c=canvas.getContext('2d'),g=overlay.getContext('2d');
 const scratch=document.createElement('canvas'),ctx=scratch.getContext('2d',{willReadFrequently:true});
 let bitmap,large=false,off=false,w,h,dpr,rawKey='',frame=0,anim=0,drag=false;
 const v={lat:31,lon:17,zoom:1,flat:false,...initial};
 const points=new Map();let items=[],picks=[],active='',hot='',start,pinch;
 const size=()=>v.zoom*(v.flat?Math.min(.97*w/(2*pi),.78*h/pi):Math.min(w*.439,h*.416));
 function load(big){
  const im=new Image();im.onload=()=>{
   if(off||(!big&&bitmap))return;
   scratch.width=im.width;scratch.height=im.height;ctx.drawImage(im,0,0);
   bitmap=ctx.getImageData(0,0,im.width,im.height);scratch.width=scratch.height=1;
   rawKey='';container.classList.add('ready');schedule();
  };im.src='assets/globe'+(big?'':'-sm')+'.webp';
 }
 function resize(){
  w=container.clientWidth;h=container.clientHeight;if(!w||!h)return;
  dpr=Math.min(2,devicePixelRatio||1);
  for(const e of [canvas,overlay]){e.width=Math.round(w*dpr);e.height=Math.round(h*dpr)}
  g.setTransform(dpr,0,0,dpr,0,0);rawKey='';schedule();
 }
 function base(){
  if(!bitmap)return;
  const fast=!!anim||drag, sign=[v.lon,v.lat,v.zoom,v.flat,fast].join(':');
  if(rawKey===sign)return;rawKey=sign;
  if(v.zoom>3&&!large&&w>460){large=true;load(true)}
  const ratio=fast?Math.min(1,460/Math.max(w,h)):Math.min(dpr,1480/Math.max(w,h));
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
    const tx=Math.floor(((a/(2*pi)+1.5)%1)*bitmap.width);
    const ty=clamp(Math.floor((.5-b/pi)*bitmap.height),0,bitmap.height-1),k=4*(tx+ty*bitmap.width),o=4*(i+j*W);
    dest[o]=data[k]*light+rim*.78;dest[o+1]=data[k+1]*light+rim;dest[o+2]=data[k+2]*light+rim*.95;dest[o+3]=255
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
  if(v.zoom>7)return;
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
  const boxes=picks.map(a=>[a.x-7,a.y-7,a.x+7,a.y+7]);
  g.textBaseline='middle';g.textAlign='center';
  let count=0;
  for(const a of picks){
   const {x,y,p}=a,em=p.id===active||p.id===hot,many=a.all.length>1;
   const r=em?7:many?5.9:4.5;
   if(em||many)circle(x,y,r+5,em?'#ec622965':'#ac3f283b',em?'#fff5d8':'#963519aa');
   circle(x,y,r+.8,'#6e301e','#ffeccd',1.5);circle(x,y,r-.5,em?'#ffb764':'#d34e1c');
   if(many)circle(x,y,1.8,'#fff4d3');
   if(!em&&count>=(w<550?5:9))continue;
   g.font=(em?'670 ':'550 ')+(w<550?13:14)+'px Face,TC,sans-serif';
   let s=p.title;if(s.length>23)s=s.slice(0,22)+'…';
   const W=g.measureText(s).width+16,H=w<550?24:27;
   const options=[[x,y-26],[x,y+26],[x+14+W/2,y],[x-14-W/2,y]];
   const pos=options.find(([u,v])=>u-W/2>=4&&u+W/2<w-4&&v-H/2>=5&&v+H/2<h-6&&!boxes.some(([l,t,r,b])=>u+W/2>l&&u-W/2<r&&v+H/2>t&&v-H/2<b));
   if(!pos&&!em)continue;
   const [u,j]=pos||[clamp(x,W/2+2,w-W/2-2),y>45?y-26:y+26];
   g.beginPath();g.roundRect(u-W/2,j-H/2,W,H,3);g.fillStyle=em?'#ffe0ae':'#112f27ec';g.fill();
   g.fillStyle=em?'#123326':'#fbf3e2';g.fillText(s,u,j+.7);
   a.box=[u-W/2-2,j-H/2-3,u+W/2+2,j+H/2+3];boxes.push(a.box);count++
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
 function zoom(r){cancel();v.zoom=clamp(v.zoom*r,1,36);schedule()}
 function toggle(flat){
  cancel();
  if(flat!==v.flat){
   if(v.zoom<=1.01){v.lon=flat?0:17;v.lat=flat?0:31}
   else v.zoom=clamp(v.zoom*(flat?2.4:1/2.4),1,36)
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
  if(points.size===2){const r=dist(...points.values());if(r&&pinch)zoom(r/pinch);pinch=r;return}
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
 overlay.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-130,130)*.0025))};
 overlay.onkeydown=e=>{
  const k=e.key,step=19/v.zoom;
  if(k==='+'||k==='=')zoom(1.6);else if(k==='-')zoom(.625);else if(k==='Home')choose([]);
  else if(k==='ArrowLeft'||k==='ArrowRight')v.lon=wrap(v.lon+(k==='ArrowLeft'?-step:step));
  else if(k==='ArrowUp'||k==='ArrowDown')v.lat=clamp(v.lat+(k==='ArrowUp'?step:-step),-83,83);else return;
  e.preventDefault();schedule()
 };
 const ro=new ResizeObserver(resize);ro.observe(container);resize();toggle(v.flat);load(false);
 document.fonts.ready.then(schedule);
 return {set(list,key){items=list;active=key;hot='';schedule()},fly,view:()=>({...v}),
  home(){fly(v.flat?0:17,v.flat?0:31,1)},destroy(){off=true;ro.disconnect();cancel();cancelAnimationFrame(frame);bitmap=null}}
}
