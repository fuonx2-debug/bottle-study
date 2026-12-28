import {atlas} from './atlas.js';
import {courses} from './courses.js';
import {photos,labels,sources} from './labels.js';
const $=id=>document.getElementById(id);
const T=(zh,en)=>english?en:zh, L=a=>a[+english];
let active=0,english=false,unit=0,step=0,expanded=false,returnToLesson=false;
let saved={done:[[],[]],last:[0,0]};
try {const data=JSON.parse(localStorage.getItem('bottle.course')); if(data?.done?.length===2)saved=data; active=saved.active||0;english=!!saved.en}catch{}
function save(){try{localStorage.setItem('bottle.course',JSON.stringify({...saved,active,en:english}))}catch{}}
const pair=[[0,1],[0,3]];
let detail=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio: 9/10), (max-width:760px) and (min-height:580px)');
const put=(id,str)=>$(id).textContent=str;
function btn(str,fn,cls=''){const b=document.createElement('button');b.className=cls;b.textContent=str;b.onclick=fn;return b}
const title=()=>active?T('紅酒','Red wine'):T('威士忌','Whisky');
const pad=n=>String(n).padStart(2,'0');
const chapter=i=>courses[active][i];
const model=$('model'),canvas=$('bottle');
let renderer,angle=0,spin=0,last=-9999,animation,position=0;
const tau=Math.PI*2;
const models=import('./bottle.js').then(({makeBottle})=>[makeBottle(false),makeBottle(true)]).catch(()=>null);
function draw(){
 const v=angle+spin;
 if(Math.abs(last-v)<.002)return;
 last=v;
 if(renderer)renderer.draw(v);
 canvas.setAttribute('aria-valuenow',Math.round((v/tau%1+1)*360)%360);
}
function place(){
 const w=$('hero').clientWidth,h=$('hero').clientHeight,small=portrait.matches;
 let f=Math.min(1,Math.max(0,scrollY/h));
 position=f;
 const p=f*f*(3-2*f);
 const rot=motion.matches?0:1;
 const H=small?Math.min(h*.536,w*1.34):Math.min(h*.737,w*.714);
 const h2=small?Math.min(h*.209,w*.54):Math.min(h*.82,w*.78);
 const height=H+(h2-H)*p;
 const x=w*(.5-(small?.255:.27)*p);
 const y=(small?.535:.465)*h*(1-p)+(small?Math.max(134,.203*h):.528*h)*p;
 const tilt=rot*((small?10:12)*(1-p)-Math.sin(p*Math.PI)*14-6*p);
 model.style.cssText='width:'+height*.28+'px;height:'+height+'px;transform:translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+tilt+'deg)';
 spin=p*tau*rot;
 draw();
 const plan=f>.54;
 document.body.classList.toggle('past',plan);
 document.body.classList.toggle('inatlas',$('atlas').getBoundingClientRect().top<48);
 document.body.classList.toggle('inlab',$('lab').getBoundingClientRect().top<48);
}
function layout(){
 put('outline',portrait.matches?T('目錄','Guide'):T('課程目錄','Lessons'));
 const word=$('word');
 word.style.transform='none';
 const w=$('hero').clientWidth,h=$('hero').clientHeight;
 word.style.transform='scale('+((w-2*w*(portrait.matches?.042:.025))/word.offsetWidth)+','+((portrait.matches?Math.min(.125*h,.25*w):.187*h)/(.755*word.offsetHeight))+')';
 if(renderer){renderer.resize(Math.min(h*1.25,w*(portrait.matches?1.85:.98)));last=-9999}
 place();
}
async function bottle(){
 const key=active;
 angle=0;last=-9999;cancelAnimationFrame(animation);
 renderer=null;canvas.style.opacity=0;
 $('still').src=active?'assets/mouton.jpg':'assets/glass.png';$('still').hidden=false;
 const arr=await models, r=await arr?.[key]?.catch(()=>null);
 if(active!==key||!r)return;
 renderer=r;layout();canvas.style.opacity=1;$('still').hidden=true;
 if(!motion.matches)canvas.animate([{transform:'translateY(5%) rotate(6deg)'},{transform:'none'}],{duration:760,easing:'cubic-bezier(.17,.74,.16,1)'});
}
function move(target){
 cancelAnimationFrame(animation);const from=angle,now=performance.now();
 function play(time){
  let p=motion.matches?1:Math.min(1,(time-now)/540);
  angle=from+(target-from)*(1-(1-p)**3);draw();if(p<1)animation=requestAnimationFrame(play);
 }
 animation=requestAnimationFrame(play);
}
let drag=null;
canvas.onpointerdown=e=>{cancelAnimationFrame(animation);canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle}};
canvas.onpointermove=e=>{if(!drag)return;angle=drag.a+(e.clientX-drag.x)*Math.PI/canvas.clientWidth;draw()};
canvas.onpointerup=e=>{if(!drag)return;
 const d=Math.hypot(drag.x-e.clientX,drag.y-e.clientY);drag=null;
 if(d<6)photo(0,Math.cos(angle+spin)<0);
 else {let target=Math.round(angle/Math.PI)*Math.PI;if(Math.abs(angle-target)<.55)move(target)}
};
canvas.onlostpointercapture=()=>drag=null;
canvas.onkeydown=e=>{
 if(e.key==='Enter')photo(0,Math.cos(angle+spin)<0);
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();move(e.key==='Home'?0:e.key==='End'?Math.PI:angle+(e.key==='ArrowLeft'?-1:1)*Math.PI/4);
};
$('drag').onclick=()=>move((Math.round(angle/Math.PI)+1)*Math.PI);
const go=id=>$(id).scrollIntoView({behavior:motion.matches?'instant':'smooth'});
function contents(){
 const done=saved.done[active];
 const open=saved.last[active];
 const next=done.includes(open)?courses[active].findIndex((_,i)=>!done.includes(i)):open;
 put('start',next===-1?T('重溫課程','Review lessons'):next===0&&!done.length?T('開始第一課','Start lesson one'):T('繼續第 '+(next+1)+' 課','Resume lesson '+(next+1)));
 $('start').onclick=()=>next<0?go('plan'):learn(next);
 put('track',active?'RED WINE / 01–08':'WHISKY / 01–08');
 put('planTitle',T('學習路線','Course guide'));
 put('progress',T('已完成 '+done.length+' / 8 課',done.length+' of 8 lessons complete'));
 $('chapters').replaceChildren(...courses[active].map((item,i)=>{
   const el=btn('',()=>learn(i));
   el.innerHTML='<small>'+pad(i+1)+'</small><b>'+L(item.name)+'</b><span>'+item.name[+!english]+'</span><em>'+(done.includes(i)?'✓':'')+'</em>';
   if(done.includes(i))el.setAttribute('aria-label',L(item.name)+T(' 已完成',' complete'));
   return el;
 }));
}
function update(){
 document.documentElement.lang=english?'en':'zh-Hant';
 document.body.classList.toggle('wine',!!active);
 put('lang',T('EN','繁中'));put('whisky',T('威士忌','Whisky'));put('wine',T('紅酒','Red wine'));
 $('whisky').setAttribute('aria-pressed',!active);$('wine').setAttribute('aria-pressed',!!active);
 put('outline',portrait.matches?T('目錄','Guide'):T('課程目錄','Lessons'));$('compare').lastElementChild.textContent=T('世界酒庫','Library');
 $('toMap').lastElementChild.textContent=T('立體地圖','Globe');put('compareOld',T('產地對比','Compare'));
 put('enterAtlas',T('探索世界產地','Explore the globe'));
 $('moreStudy').replaceChildren(...[['map','立體產地地圖','World map'],['library','全部酒款','All bottles'],['pairs','酒款對照題','Guided pairs'],['mixes','雞尾酒與基酒','Cocktails']].map(([v,z,e])=>{const a=document.createElement('a');a.href='?view='+v;a.textContent=T(z,e);return a}));
 $('drag').lastElementChild.textContent=T('拖動旋轉','Drag to rotate');
 canvas.setAttribute('aria-label',T('拖動旋轉酒瓶，輕觸放大酒標','Drag to rotate. Tap to enlarge the label.'));
 $('word').innerHTML=active?'RED WINE':'WHISK<span>Y</span>';
 put('title',active?T('紅酒入門','RED WINE BASICS'):T('威士忌入門','WHISKY BASICS'));
 put('deck',active?T('從波爾多出發，對照十個產地的葡萄、風土與混釀。','Start in Bordeaux and compare grapes, place and blending across ten regions.'):T('從一粒大麥到一杯酒，走訪八個產地，找出你喜歡的風味。','From barley to barrel, explore eight regions and find the flavours you like.'));
 const facts=active?[['8',T('個國家','Countries'),'regions'],['10',T('代表酒款','Wines'),'shelf']]:[['8',T('產地對比','Regions'),'regions'],['25',T('代表酒款','Whiskies'),'shelf']];
 $('facts').replaceChildren(...facts.map(([a,b,i])=>{const el=btn('',()=>world(i));el.innerHTML='<strong>'+a+'</strong>'+b;return el}));
 put('refs',T('資料與圖片來源','Sources & credits'));put('closePhoto','×');
 for(const id of ['closePhoto','closeRefs'])$(id).ariaLabel=T('關閉','Close');
 put('backWorld',T('回到世界酒款','World comparison'));put('planAtlas',T('跨產地練習','Regional quiz'));
 contents();atlas(active,english);compare();layout();save();
}
function choose(i){
 const section=$('lab').getBoundingClientRect().top<100?'lab':$('atlas').getBoundingClientRect().top<100?'atlas':position>.65?'plan':'hero';
 if(active!==i){active=i;detail=false;returnToLesson=false;update();bottle();
  go(section);
 }else go('hero');
}
$('whisky').onclick=()=>choose(0);$('wine').onclick=()=>choose(1);
$('lang').onclick=()=>{english=!english;update()};
$('brand').onclick=()=>go('hero');$('outline').onclick=()=>go('plan');
function world(mode='regions'){returnToLesson=false;atlas(active,english,mode);go('atlas')}
$('compareOld').onclick=$('backWorld').onclick=()=>world();
$('planAtlas').onclick=()=>world('quiz');
addEventListener('resize',layout);addEventListener('scroll',place,{passive:true});
document.fonts.ready.then(layout);

function labelImage(index,rear=false){
 const [file,width,height,x,y,w,h]=photos[active][index*2+Number(rear)];
 const crop=document.createElement('span');crop.className='crop';
 crop.style.aspectRatio=w+'/'+h;
 const img=new Image();img.src='assets/'+file;img.alt=labels[active][index][0]+T(rear?' 背標':' 正標',rear?' back':' front');
 img.draggable=false;
 img.style.cssText='width:'+width/w*100+'%;left:'+-x/w*100+'%;top:'+-y/h*100+'%';
 crop.append(img);
 return crop;
}
function labelBtn(i){
 const el=btn('',()=>photo(i),'label');el.append(labelImage(i));el.ariaLabel=T('放大 ','Enlarge ')+labels[active][i][0];return el;
}
const viewer=$('viewer');
let which=0,rear=false,zoom=false;
function photo(i,b=false){
 which=i;rear=b;zoom=false;
 if(!viewer.open)viewer.showModal();
 displayPhoto();
}
function displayPhoto(){
 const lab=labels[active][which],p=photos[active][which*2+Number(rear)];
 put('viewname',lab[0]+T(rear?' · 背標':' · 正標',rear?' · Back':' · Front'));
 $('reverse').hidden=!photos[active][which*2+1];put('reverse',rear?T('看正標','Front'):T('看背標','Back'));
 put('magnify',zoom?T('還原','Fit'):T('放大 2×','Zoom 2×'));
 const view=$('viewarea'),pic=labelImage(which,rear);
 view.replaceChildren(pic);
 const w=Math.min(view.clientWidth-6,(view.clientHeight-6)*p[5]/p[6]);
 pic.style.width=w*(zoom?2:1)+'px';pic.style.cursor=zoom?'zoom-out':'zoom-in';
 pic.onclick=()=>{zoom=!zoom;displayPhoto()};
 view.scrollTo((view.scrollWidth-view.clientWidth)/2,(view.scrollHeight-view.clientHeight)/2);
}
$('closePhoto').onclick=()=>viewer.close();
$('reverse').onclick=()=>photo(which,!rear);
$('magnify').onclick=()=>{zoom=!zoom;displayPhoto()};
addEventListener('resize',()=>{if(viewer.open)displayPhoto()});
function compare(){
 const ids=pair[active],items=labels[active];
 put('detail',detail?T('完整酒標','Full label'):active?T('放大畫作','See artwork'):T('放大桶名','See casks'));
 $('pair').classList.toggle('detail',detail);
 put('labTitle',T('酒標對比','Compare labels'));
 const presets=active?[[0,3,T('看畫作','Artwork')],[1,2,T('看混釀','Blends')]]:[[0,1,T('同齡比桶','Same age')],[2,3,T('同系列比酒齡','Same range')]];
 $('presets').replaceChildren(...presets.map(([a,b,text])=>{const control=btn(text,()=>{pair[active]=[a,b];refreshPair()});control.setAttribute('aria-pressed',ids[0]===a&&ids[1]===b);return control}));
 $('pair').replaceChildren(...ids.map((n,j)=>{
  const entry=items[n],side=document.createElement('div');
  const select=document.createElement('select');
  select.ariaLabel=j?T('右邊酒款','Right bottle'):T('左邊酒款','Left bottle');
  items.forEach(([name],i)=>select.add(new Option(name,i,false,n===i)));
  select.onchange=()=>{const v=+select.value;if(v===ids[1-j])ids[1-j]=n;ids[j]=v;refreshPair();$('pair').children[j].querySelector('select').focus({preventScroll:true})};
  const wrap=document.createElement('div');wrap.className='choice';wrap.append(select);
  side.append(wrap,labelBtn(n));
  const info=active?[[T('畫作','Artwork'),entry[1]+' · '+L(entry[2])],[T('酒莊混釀資料','Estate blend'),entry[3].map((v,i)=>v?v+'% '+L([['赤霞珠','Cabernet Sauvignon'],['梅洛','Merlot'],['品麗珠','Cabernet Franc'],['小維多','Petit Verdot']][i]):'').filter(Boolean).join(' · ')],[T('風味','Notes'),L(entry[4])]]:[[T('標示酒齡','Stated age'),entry[1]+T(' 年',' years')+(n===3?T(' · 2022 年發行',' · 2022 release'):'')],[T('酒廠用桶資料','Cask details'),L(entry[2])],[T('風味','Notes'),L(entry[3])]];
  info.forEach(([k,v])=>{const row=document.createElement('div');row.innerHTML='<small>'+k+'</small>'+v;side.append(row)});
  return side;
 }));
 const a=items[ids[0]],b=items[ids[1]];
 put('comment',active?T('同樣是波雅克的木桐，赤霞珠比例相差 '+Math.abs(a[3][0]-b[3][0])+' 個百分點。正標可以核對年份，比例則來自酒莊。','Both are Mouton from Pauillac. Cabernet differs by '+Math.abs(a[3][0]-b[3][0])+' percentage points. The labels show vintage. The estate provides blend details.'):a[1]===b[1]?T('兩瓶都熟成至少 12 年，也都用雪莉酒潤桶。Double Cask 指美國與歐洲兩種橡木的組合。','Both aged for at least 12 years in sherry-seasoned oak. Double Cask combines American and European oak.'):ids.includes(0)?T('兩瓶的系列和酒齡都不同，不能把風味差別只歸因於時間。','Both age and range differ, so time alone cannot explain the flavours.'):T('同為雙桶，標示酒齡相差 '+Math.abs(a[1]-b[1])+' 年。風味描述來自不同版本，無法只憑年數判斷優劣。','Two Double Casks, '+Math.abs(a[1]-b[1])+' years apart in stated age. Different releases have different notes. Age alone cannot rank them.'));
 put('backlesson',returnToLesson?T('返回第八課','Resume lesson 8'):T('做對比練習','Try the exercise'));
}
function refreshPair(){
 compare();
 $('lab').scrollIntoView({behavior:'instant'});
 if(!motion.matches) $('pair').animate([{opacity:.4,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:360});
}
$('detail').onclick=()=>{detail=!detail;refreshPair()};
$('backlesson').onclick=()=>{returnToLesson=false;compare();learn(7)};
$('refs').onclick=()=>{
 $('sources').innerHTML='<h2>'+T('參考資料','Sources')+'</h2><p>'+T('正背標取自實物照片和酒莊圖庫。風味詞是品飲描述，會因版本而異。課程插畫為示意圖。','Label images come from photographs and the estate archive. Tasting notes vary by edition. Lesson illustrations are illustrative.')+'</p>';
 for(const [name,url] of sources[active]){const a=document.createElement('a');a.href=url;a.textContent=name;a.target='_blank';a.rel='noopener';$('sources').append(a)}
 $('resources').showModal();
};
$('closeRefs').onclick=()=>$('resources').close();
const lesson=$('lesson');
let choice=-1;
function learn(i){
 unit=i;step=0;choice=-1;expanded=false;
 saved.last[active]=unit;save();contents();
 if(!lesson.open)lesson.showModal();renderLesson();
}
$('leave').onclick=()=>{lesson.close();go('plan')};
$('toggle').onclick=()=>{english=!english;update();renderLesson()};
function renderLesson(){
 const item=chapter(unit),art=$('art'),story=$('story');
 put('leave',T('課程目錄','Course guide'));put('toggle',T('EN','繁中'));
 art.replaceChildren();
 if(item.art<9){
  const print=document.createElement('div');print.className='print';
  print.style.backgroundPosition=item.art%3*50+'% '+Math.floor(item.art/3)*50+'%';art.append(print);
 }else if(unit===6){
  art.append(labelBtn(0),btn(T('看背標','View back'),()=>photo(0,true),'link'));
 }else{
  const duo=document.createElement('div');duo.className='duo';
  duo.append(...pair[active].map(labelBtn));
  art.append(duo,btn(T('打開酒標對比','Compare labels'),()=>{returnToLesson=true;compare();lesson.close();go('lab')},'link'));
 }
 story.innerHTML='<div class="kicker">'+pad(unit+1)+' / 08　'+L(item.name)+'　'+item.name[+!english]+'</div><h2 id="question">'+L(item.title)+'</h2><p>'+L(item.intro)+'</p><div id="concepts"></div><p id="bodytext"></p><div id="test"></div>';
 const show=k=>{
   step=k;put('bodytext',L(item.tabs[k][1]));
   [...$('concepts').children].forEach((el,j)=>el.setAttribute('aria-pressed',j===k));
   if(!motion.matches)$('bodytext').animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:310});
 };
 $('concepts').append(...item.tabs.map(([n],i)=>btn(L(n),()=>show(i))));
 show(step);
 if([2,4,5,7].includes(unit)){
   const mode=unit===2?'regions':unit===5?'shelf':'duo';
   const action=btn(unit===2?T('比較世界產地','Compare regions'):unit===5?T('按風味探索','Explore by aroma'):T('不同品牌對比','Compare producers'),()=>{lesson.close();world(mode)},'textbutton');
   $('art').append(action);
 }
 if((active===0&&unit===6)||(active===1&&unit===3)){
   const demo=document.createElement('div');demo.className='sim';
   demo.innerHTML='<label for="dial"></label><input type="range" id="dial"><output for="dial"></output>';
   $('test').before(demo);
   const slider=$('dial');
   slider.min=active?2015:0;slider.max=active?2018:25;slider.value=active?2016:10;
   slider.oninput=()=>{
    const n=+slider.value;
    demo.firstChild.textContent=active?T('採收年份 ','Vintage ')+n:T('裝瓶後再存放 '+n+' 年','Years since bottling · '+n);
    if(active){
      const info=labels[1].find(r=>r[0].endsWith(n))[3];
      demo.lastChild.textContent=info[0]+T('% 赤霞珠','% Cabernet Sauvignon')+' · '+info[1]+T('% 梅洛','% Merlot')+' · '+(info[2]+info[3])+T('% 其他','% other');
      art.replaceChildren(labelBtn([2016,2015,2017,2018].indexOf(n)));
    }else{
      demo.lastChild.textContent=T('酒標仍然是 12 年。','The age statement stays at 12.');
    }
   };
   slider.oninput();
 }
 function test(){
   const area=$('test');
   if(!expanded){area.replaceChildren(btn(T('試一題','Quick check'),()=>{expanded=true;test();area.scrollIntoView({block:'nearest'})},'link'));return}
   const answered=choice===item.correct;
   area.innerHTML='<strong>'+L(item.q)+'</strong><div id="options"></div><div id="result" aria-live="polite"></div>';
   $('options').append(...L(item.opts).map((str,i)=>{
     const el=btn(str,()=>{choice=i;if(i===item.correct){
       if(!saved.done[active].includes(unit))saved.done[active].push(unit);
       save();contents();
     }test();area.scrollIntoView({block:'nearest'})});
     el.ariaLabel=str;el.setAttribute('aria-pressed',choice===i);el.disabled=answered;return el;
   }));
   if(choice!==-1){
    put('result',(answered?T('答對了。','Correct. '):T('再試一次。','Try again. '))+L(item.why));
    if(answered){
     const remaining=courses[active].findIndex((_,i)=>!saved.done[active].includes(i));
     if(unit<7)area.append(btn(T('下一課 · ','Next · ')+L(chapter(unit+1).name),()=>learn(unit+1),'link'));
     else if(remaining!==-1)area.append(btn(T('繼續未完成的課程','Continue unfinished lessons'),()=>learn(remaining),'link'));
     else area.append(btn(T('八課完成 · 回到目錄','All eight complete · Course guide'),()=>$('leave').click(),'link'));
    }
   }
 }
 test();lesson.scrollTop=0;
}
update();bottle();

const paper=document.createElement('canvas');
paper.width=paper.height=180;
const ctx=paper.getContext('2d'),data=ctx.createImageData(180,180);
for(let i=0;i<data.data.length;i+=4){
 data.data.fill(Math.random()*255,i,i+3);data.data[i+3]=255;
}
ctx.putImageData(data,0,0);
$('paper').style.setProperty('--noise','url('+paper.toDataURL()+')');
const entry=new URLSearchParams(location.search);
if(['whisky','wine'].includes(entry.get('track'))){
 active=Number(entry.get('track')==='wine');
 update();bottle();
 const num=Number(entry.get('lesson'));
 if(['regions','shelf','duo','quiz'].includes(entry.get('view'))){
   history.scrollRestoration='manual';atlas(active,english,entry.get('view'),entry.get('pair'));
   $('atlas').scrollIntoView({behavior:'instant'});place();
 }else if(entry.get('view')==='compare'){
   history.scrollRestoration='manual';
   $('lab').scrollIntoView({behavior:'instant'});
   place();
 }else if(Number.isInteger(num)&&num>=1&&num<=8)learn(num-1);
}
