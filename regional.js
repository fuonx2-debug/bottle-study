// Geographic sheets cover 30° x 30°. Each carries quantized Natural Earth
// geometry, bilingual reference towns and the corresponding 1' hillshade.
const R=Math.PI/180, clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const longitude=x=>((x+180)%360+360)%360-180;
const N=1800;
function unpack(bytes){
 const view=new DataView(bytes),raw=new Uint8Array(bytes);
 if(view.getUint32(0)!==0x42533031)throw Error('Unknown atlas sheet');
 const end=12+view.getUint32(4,true),start=end+view.getUint32(8,true);
 const towns=JSON.parse(new TextDecoder().decode(raw.subarray(end,start)));
 const paths=[];let cursor=12;
 function delta(){
  let v=0,s=0,b;
  do{b=raw[cursor++];v|=(b&127)<<s;s+=7}while(b&128);
  return (v>>>1)^-(v&1)
 }
 while(cursor<end){
  const type=raw[cursor],rank=raw[cursor+1],n=view.getUint16(cursor+2,true);
  let x=view.getInt32(cursor+4,true),y=view.getInt32(cursor+8,true);
  cursor+=12;
  const points=new Float32Array(n*2);
  let west=x,east=x,north=y,south=y;
  for(let i=0;i<n;i++){
   if(i){x+=delta();y+=delta()}
   west=Math.min(west,x);east=Math.max(east,x);north=Math.max(north,y);south=Math.min(south,y);
   points[i*2]=x/10000;points[i*2+1]=y/10000
  }
  paths.push({points,type,rank,west:west/10000,east:east/10000,north:north/10000,south:south/10000})
 }
 return {paths,towns,raster:raw.subarray(start)}
}
async function relief(source){
 const img=new Image(),url=URL.createObjectURL(new Blob([source],{type:'image/webp'}));
 try{
  img.src=url;await img.decode();
  const sheet=document.createElement('canvas');sheet.width=sheet.height=N;
  const q=sheet.getContext('2d',{willReadFrequently:true});
  q.drawImage(img,0,0);
  const rgb=q.getImageData(0,0,N,N).data,grey=new Uint8Array(N*N);
  for(let k=0;k<grey.length;k++)grey[k]=rgb[k*4];
  sheet.width=sheet.height=1;
  return grey
 }finally{URL.revokeObjectURL(url)}
}
function bounds(v,S,w,h){
 const hw=w*.5/S,hh=h*.5/S;
 if(Math.hypot(hw,hh)>.60)return null;
 const dy=(v.flat?hh:Math.asin(hh))/R;
 let north=v.lat+dy,south=v.lat-dy,dx=hw/R;
 if(!v.flat){
  const a=v.lat*R,sa=Math.sin(a),ca=Math.cos(a),z=Math.sqrt(1-hw*hw-hh*hh);
  const corner=y=>Math.asin(clamp(y*ca+z*sa,-1,1))/R;
  north=Math.max(north,corner(hh));south=Math.min(south,corner(-hh));
  dx=north>=90||south<=-90?180:Math.atan2(hw,z*ca-hh*Math.abs(sa))/R
 }
 const band={north:Math.min(north+.03,89.999),south:Math.max(south-.03,-89.999),left:v.lon-dx-.03,right:v.lon+dx+.03};
 const keys=new Set();
 for(let i=Math.floor((90-band.north)/30);i<=Math.floor((90-band.south)/30);i++)
  for(let j=Math.floor((band.left+180)/30);j<=Math.floor((band.right+180)/30);j++)keys.add(i*12+(j+12)%12);
 return {...band,keys:[...keys]}
}
function visible(p,b,v){
 if(p.north<b.south||p.south>b.north)return false;
 return Math.abs(longitude((p.east+p.west)/2-v.lon))<=(p.east-p.west+b.right-b.left)/2+.06
}
function shape(v,s,w,h,b,sheets){
 const paths=Array.from({length:6},()=>new Path2D());
 const u=v.lat*R,su=Math.sin(u),cu=Math.cos(u);
 for(const sheet of sheets)for(const entry of sheet.paths){
  if(!visible(entry,b,v))continue;
  const {type,rank,points:p}=entry;
  const out=paths[type===2&&rank<=5?5:type];
  for(let i=0;i<p.length;i+=2){
   let a=p[i]-v.lon;
   if(a>180)a-=360;if(a< -180)a+=360;
   const lon=a*R,lat=p[i+1]*R,cos=Math.cos(lat);
   const x=w/2+s*(v.flat?lon:cos*Math.sin(lon));
   const y=h/2-s*(v.flat?lat-u:cu*Math.sin(lat)-su*cos*Math.cos(lon));
   if(!i)out.moveTo(x,y);else out.lineTo(x,y)
  }
  if(type<=1)out.closePath()
 }
 return paths
}
function shades(q,v,S,w,h,cache,scale){
 const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
 q.canvas.width=W;q.canvas.height=H;
 const pixels=q.createImageData(W,H),out=pixels.data;
 const lon=v.lon*R,lat=v.lat*R,ca=Math.cos(lat),sa=Math.sin(lat),size=S*scale;
 let last=-1,grid;
 for(let j=0;j<H;j++){
  const y=(H*.5-j-.5)/size;
  for(let i=0;i<W;i++){
   const x=(i+.5-W*.5)/size,d=Math.sqrt(Math.max(0,1-x*x-y*y));
   let u=6+(lon+(v.flat?x:Math.atan2(x,d*ca-y*sa)))/(30*R);
   if(u<0)u+=12;if(u>=12)u-=12;
   const t=3-(v.flat?lat+y:Math.asin(clamp(y*ca+d*sa,-1,1)))/(30*R);
   if(t<0||t>=6)continue;
   const tx=u|0,ty=t|0,key=ty*12+tx;
   if(last!==key){last=key;grid=cache.get(key)?.grey}
   let value=206;
   if(grid){
    const ix=clamp((u-tx)*N-.5,0,N-1.001),iy=clamp((t-ty)*N-.5,0,N-1.001);
    const X=ix|0,Y=iy|0,dx=ix-X,dy=iy-Y,k=Y*N+X;
    value=(grid[k]*(1-dx)+grid[k+1]*dx)*(1-dy)+(grid[k+N]*(1-dx)+grid[k+N+1]*dx)*dy
   }
   const tilt=v.flat?0:4*y-6*x+10*(d-1);
   const m=(value-206)*.99+tilt,offset=(j*W+i)*4;
   out[offset]=228+m*1.14;out[offset+1]=219+m*.99;out[offset+2]=186+m*.93;out[offset+3]=255
  }
 }
 q.putImageData(pixels,0,0);
}
export function regional(schedule){
 const cache=new Map(),working=new Map(),failed=new Map();
 const q=document.createElement('canvas').getContext('2d');
 const abort=new AbortController();
 let wanted=[],cities=[],timer=0,disposed=false;
 async function request(k){
  working.set(k,true);
  try{
   const r=await fetch('atlas-data/'+String(k).padStart(2,'0')+'.bin',{signal:abort.signal});
   if(!r.ok)throw Error('Atlas sheet unavailable');
   const f=unpack(await r.arrayBuffer());
   if(disposed)return;
   if(cache.size>=9){
    const old=[...cache.keys()].find(i=>!wanted.includes(i));
    if(old!==undefined)cache.delete(old)
   }
   cache.set(k,f);
   try{f.grey=await relief(f.raster)}catch{}
   delete f.raster
  }catch{failed.set(k,Date.now())}
  finally{
   working.delete(k);
   if(!disposed){if(wanted.includes(k))schedule();pump()}
  }
 }
 function pump(){
  if(disposed)return;
  for(const k of wanted){
   if(working.size>=3)return;
   if(!cache.has(k)&&!working.has(k)&&Date.now()-(failed.get(k)||0)>20000)request(k)
  }
 }
 function draw(c,v,w,h,s,dpr,fast){
  const b=bounds(v,s,w,h);
  cities=[];clearTimeout(timer);
  if(!b){wanted=[];return false}
  wanted=b.keys;
  if(!fast)pump();else timer=setTimeout(pump,135);
  const sheets=b.keys.map(k=>cache.get(k));
  if(sheets.some(x=>!x))return false;
  const [land,lake,river,border,region,major]=shape(v,s,w,h,b,sheets);
  const ratio=fast?Math.min(1,550/Math.max(w,h)):Math.min(dpr,1.75,1400/Math.max(w,h));
  shades(q,v,s,w,h,cache,ratio);
  c.save();c.setTransform(dpr,0,0,dpr,0,0);
  c.clearRect(0,0,w,h);
  const water=c.createLinearGradient(0,0,w*.4,h);
  water.addColorStop(0,'#477c78');water.addColorStop(1,'#1e514e');
  if(v.flat){c.beginPath();c.rect(0,h/2+(v.lat-90)*R*s,w,Math.PI*s);c.clip()}
  c.fillStyle=water;c.fillRect(0,0,w,h);
  c.save();c.fillStyle='#efe3c2';c.shadowColor='#092f339e';c.shadowBlur=6*dpr;
  c.shadowOffsetY=dpr*1.4;c.fill(land,'evenodd');c.restore();
  c.save();c.clip(land,'evenodd');c.drawImage(q.canvas,0,0,w,h);
  c.lineCap=c.lineJoin='round';
  function line(path,ink,width){c.strokeStyle=ink;c.lineWidth=width;c.stroke(path)}
  c.setLineDash([3,3]);line(region,'#6c604786',.7);c.setLineDash([]);
  line(border,'#f8eecfb3',2.6);line(border,'#715841a8',1.05);
  line(river,'#4a888ac7',clamp(s/4800,.62,1.15));line(major,'#3e7e82',clamp(s/3400,.93,1.78));
  c.restore();
  c.fillStyle='#538c8a';c.fill(lake,'evenodd');c.restore();
  cities=sheets.flatMap(f=>f.towns).filter(t=>t[1]>=b.south&&t[1]<=b.north&&Math.abs(longitude(t[0]-v.lon))<(b.right-b.left)/2);
  cities.sort((a,b)=>b[4]-a[4]);
  return true
 }
 return {draw,towns:()=>cities,dispose(){disposed=true;abort.abort();clearTimeout(timer);cache.clear();q.canvas.width=q.canvas.height=1}}
}
