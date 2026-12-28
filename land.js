// Orthographic height field, drawn from the horizon towards the viewer.
export function landscape(root,place,nearby,en){
 const status=root.nextElementSibling;
 const canvas=document.createElement('canvas'),button=document.createElement('button');
 root.append(canvas,button);
 canvas.setAttribute('aria-label',en?'Regional terrain':'區域地形');
 const ctx=canvas.getContext('2d',{alpha:false});
 let overhead=false,angle=0,active=true,x0=null,raf=0,field;
 const observer=new ResizeObserver(schedule);
 const lat=place.lat,lon=place.lon,cos=Math.cos(lat*Math.PI/180);
 function label(){button.textContent=overhead?(en?'Tilt':'斜視'):(en?'Top view':'俯視')}
 label();button.onclick=()=>{overhead=!overhead;schedule();label()};
 function schedule(){if(!raf&&field&&active)raf=requestAnimationFrame(draw)}
 function crop(img,n){
  const c=document.createElement('canvas');c.width=c.height=n;
  const g=c.getContext('2d'),w=360*n/(16/cos),h=180*n/16;
  for(let k=-1;k<=1;k++)g.drawImage(img,n/2-((lon+180)/360+k)*w,n/2-(90-lat)/180*h,w,h);
  return g.getImageData(0,0,n,n).data
 }
 const size=760;
 function draw(){
  raf=0;
  const scale=Math.min(2,devicePixelRatio||1),w=canvas.width=Math.ceil(root.clientWidth*scale),h=canvas.height=Math.ceil(root.clientHeight*scale);
  if(!w||!h)return;
  const {color,height,level}=field, frame=ctx.createImageData(w,h),dst=frame.data;
  const cosA=Math.cos(angle),sinA=Math.sin(angle),pitch=overhead?1:.63;
  const k=8.6/Math.max(w,h/pitch)*size/16,depth=h*(overhead?0:.22)/level;
  const alt=i=>color[i]<100&&color[i+1]>color[i]?0:Math.max(0,height[i]-34);
  const point=(size*(size/2)+size/2)*4,adj=alt(point)*depth,cy=h*.48;
  // A column at a time. Paint the visible side of each sample to the next row.
  for(let x=0;x<w;x++){
   let prev=0;
   const ax=(x-w/2)*k,cx=size/2+ax*cosA,cz=size/2+ax*sinA;
   for(let j=Math.floor(-adj-2);j<h+h*.23;j++){
    const az=(j-cy)*k/pitch,i=(Math.floor(cx-az*sinA)+Math.floor(cz+az*cosA)*size)*4;
    const y=Math.min(h,Math.round(j+adj-alt(i)*depth));
    if(y>prev){
     const light=overhead?1:Math.max(.64,Math.min(1.18,1+(height[i-4]-height[i+4]+height[i-4*size]-height[i+4*size])*.048));
     for(let yy=Math.max(0,prev);yy<y;yy++){
      let o=(yy*w+x)*4;dst[o]=color[i]*light;dst[o+1]=color[i+1]*light;dst[o+2]=color[i+2]*light;dst[o+3]=255
     }
    }
    prev=y
   }
  }
  ctx.putImageData(frame,0,0);
  ctx.scale(scale,scale);
  const x=w/(2*scale),y=cy/scale;
  ctx.lineWidth=2;ctx.strokeStyle='#fff9ea';ctx.fillStyle='#982e20';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y-17);ctx.arc(x,y-21,9,Math.PI*.84,Math.PI*2.16);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.arc(x,y-21,3,0,Math.PI*2);ctx.fillStyle='#fff9ea';ctx.fill();
  ctx.save();ctx.translate(34,37);ctx.rotate(-angle);ctx.fillStyle='#192d27';ctx.strokeStyle='#fff9ea';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(0,-11*pitch);ctx.lineTo(-6,9);ctx.lineTo(0,5);ctx.lineTo(6,9);ctx.closePath();ctx.stroke();ctx.fill();
  ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.strokeText('N',0,-15);ctx.fillText('N',0,-15);ctx.restore();
  const l=size/16/k*100/111.2/scale,yb=h/scale-23;
  ctx.fillStyle='#fcf7e9';ctx.fillRect(12,yb-22,l+20,33);ctx.fillStyle='#182a24';ctx.font='12px sans-serif';ctx.fillText('100 km',20,yb-6);ctx.fillRect(21,yb,l,2)
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x0=e.clientX};
 canvas.onpointermove=e=>{if(x0===null)return;angle+=(e.clientX-x0)/125;x0=e.clientX;schedule()};
 canvas.onlostpointercapture=()=>x0=null;
 canvas.tabIndex=0;
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){angle+=e.key==='ArrowLeft'?-.2:.2;e.preventDefault();schedule()}};
 const load=src=>new Promise((done,fail)=>{const img=new Image;img.onload=()=>done(img);img.onerror=fail;img.src=src});
 Promise.all([load('assets/globe.webp'),load('assets/height.png')]).then(([a,b])=>{
  if(!active)return;
  const color=crop(a,size),height=crop(b,size);let level=25;
  for(let i=0;i<height.length;i+=4)level=Math.max(level,height[i]-34);
  field={color,height,level};
  status.textContent=en?'Regional relief with exaggerated elevation. Drag sideways to rotate. Open the street map below for local detail.':'區域地形示意，垂直比例已放大。左右拖曳可旋轉，下方街道地圖可查看酒廠周邊。';
  observer.observe(root);schedule()
 }).catch(()=>{if(active){root.hidden=true;status.textContent=en?'See street map below.':'請查看下方街道地圖。'}});
 return ()=>{active=false;observer.disconnect();cancelAnimationFrame(raf)}
}
