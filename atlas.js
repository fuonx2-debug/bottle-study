import {cellar} from './cellar.js';
import {regions as R,paths,families} from './origins.js';
const $=id=>document.getElementById(id);
const el=(tag,cls='',text='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=text;return e};
function btn(label,fn,on){
 const b=el('button','',label);b.onclick=fn;
 if(on!==undefined)b.setAttribute('aria-pressed',on);
 return b;
}
const byId=Object.fromEntries(cellar.flat().map(row=>[row.id,row]));
const config=cellar.map((items,t)=>({mode:'regions',batch:0,groups:t?[['bordeaux','napa','burgundy','marlborough'],['rhone','southaus','tuscany','rioja'],['mendoza','colchagua','napa','bordeaux']]:[['scotland','ireland','usa','japan'],['taiwan','india','canada','australia']],tag:'',origin:'',duo:paths[t][0].slice(0,2),quiz:0,answer:null,score:0}));
config.forEach(c=>c.defaults=c.groups.map(g=>g.slice()));
let t=0,english=false,s=config[0],items=cellar[0],places=[],L=v=>v[+english],T=(z,e)=>english?e:z;
const here=()=>$('atlas').scrollIntoView({behavior:'instant'});
function mode(key){
 s.mode=key;render();here();
}
function pair(a,b){
 s.first=null;s.duo=[a,b];mode('duo');
}
function shelf(tag='',origin=''){
 s.tag=tag;s.origin=origin;mode('shelf');
}
function select(label,opts,value,fn){
 const sel=el('select');sel.ariaLabel=label;
 for(const [k,text] of opts)sel.add(new Option(text,k,false,k===value));
 sel.onchange=()=>fn(sel.value);
 return sel;
}
function link(url,text){
 const a=el('a','',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function picture(b,large=false){
 const [x,y,w,h]=b.box;
 const box=el('span','specimen '+b.id);
 box.style.setProperty('--ratio',w/h);
 const frame=el('span','cutout');const img=new Image();
 img.src=b.file;img.alt=b.name;img.draggable=false;img.decoding='async';
 if(!large)img.loading='lazy';
 img.style.cssText='width:'+b.size[0]/w*100+'%;left:'+-x/w*100+'%;top:'+-y/h*100+'%';
 frame.append(img);box.append(frame);
 return box;
}
const columns=()=>[[T('類別','Style'),'kind'],[t?T('葡萄','Grapes'):T('穀物','Grain'),'grain'],[T('工藝','Craft'),'craft'],[T('木桶','Oak'),'oak'],[T('風味','Notes'),'notes']];
function detail(id){
 const b=byId[id],p=R[b.origin],dialog=$('spec'),info=$('specinfo');
 const title=el('h2','',b.name);
 info.replaceChildren(el('small','',L(p.name)),title);
 const dl=el('dl');for(const [k,v] of columns())dl.append(el('dt','',k),el('dd','',L(b[v])));
 const add=btn(s.mode==='duo'?T('回到對照','Back to pair'):T('加入對比','Compare this bottle'),()=>{
   dialog.close();
   if(s.mode==='duo'&&s.duo.includes(id))return;
   if(s.first && s.first!==id)pair(s.first,id);else pair(id,s.duo[0]===id?s.duo[1]:s.duo[0]);
 });add.className='link';
 const credit=el('div','credit');
 credit.append(link(b.source,T('酒款資料','Producer notes')),link(b.image,T('瓶圖來源','Bottle image')));
 const refs=[...(b.references||[]),b.extraSource,p.src].filter(u=>typeof u==='string'&&u.startsWith('https://'));
 refs.forEach((u,i)=>credit.append(link(u,T('延伸閱讀 ','Reference ')+(i+1))));
 info.append(dl,el('p','',L(b.lesson)),add,credit);
 const art=$('specpic');art.replaceChildren(picture(b,true));art.className='';
 art.setAttribute('aria-pressed',false);
 art.onclick=()=>{art.classList.toggle('big');art.setAttribute('aria-pressed',art.classList.contains('big'))};
 art.ariaLabel=T('放大或還原瓶圖','Zoom or fit bottle');
 $('closespec').ariaLabel=T('關閉','Close');$('closespec').onclick=()=>dialog.close();
 dialog.showModal();dialog.scrollTop=0;
}
function product(b){
 const pic=btn('',()=>detail(b.id));pic.ariaLabel=T('查看 ','Inspect ')+b.name;pic.className='product';pic.append(picture(b),el('b','',b.name));return pic;
}
function row(label,text){const r=el('div','attribute');r.append(el('small','',label),el('p','',text));return r}
function regionView(a){
 const sets=t?[T('赤霞珠與黑皮諾','Cabernet & Pinot'),T('歐洲與澳洲','Europe & Australia'),T('美洲產區','Americas & Bordeaux')]:[T('蘇格蘭、愛爾蘭、美國、日本','Scotland, Ireland, USA, Japan'),T('台灣、印度、加拿大、澳洲','Taiwan, India, Canada, Australia')];
 const group=s.groups[s.batch];
 const controls=el('div','filterline');
 sets.forEach((name,i)=>controls.append(btn(name,()=>{s.batch=i;s.groups[i]=s.defaults[i].slice();render()},i===s.batch)));
 a.append(controls,el('p','hint',T('可換下方產地，或點瓶身看酒款。風味是例子，同一產地也有不同風格。','Change a region or open a bottle. Each example shows one style among many.')));
 const grid=el('div','regions');
 group.forEach((k,i)=>{
   const p=R[k],b=byId[p.x],col=el('div','place');
   const sel=select(T('產地 ','Region ')+(i+1),places.map(r=>[r,L(R[r].name)]),k,v=>{
     const old=group.indexOf(v);if(old!==-1)group[old]=k;group[i]=v;render();
   });
   const foot=btn(t?T('跨區對比','Compare regions'):T('比較區內酒款','Explore this region'),()=>t?pair(p.x,p.y):shelf('',k));foot.className='textbutton';
   col.append(sel,product(b),el('h3','',L(p.sign)),row(T('製作線索','Production'),L(p.craft)),row(T('口味偏好','If you like'),L(p.like)),row(T('再想一步','Look closer'),L(p.edge)),foot);
   grid.append(col);
 });
 a.append(grid);
}
function shelfView(a){
 const options=[['',T('全部產地','All regions')],...places.map(k=>[k,L(R[k].name)])];
 const controls=el('div','filterline');
 controls.append(select(T('篩選產地','Filter region'),options,s.origin,v=>{s.origin=v;s.tag='';render()}));
 const all=items.filter(b=>!s.origin||s.origin===b.origin);
 const tags=Object.keys(families).filter(key=>all.some(b=>b.tags.includes(key)));
 controls.append(btn(T('全部風味','All notes'),()=>{s.tag='';render()},!s.tag));
 tags.forEach(k=>controls.append(btn(L(families[k]),()=>{s.tag=k;render()},s.tag===k)));
 const filtered=all.filter(b=>!s.tag||b.tags.includes(s.tag));
 const bar=el('div','shelfbar');
 bar.append(el('p','',T('找到 '+filtered.length+' 款。選一瓶作基準，再選另一瓶。',filtered.length+' results. Pick a reference, then a second bottle.')));
 if(s.first)bar.append(btn(byId[s.first].name+'   ×',()=>{s.first=null;render()}));
 a.append(controls,bar);
 const grid=el('div','shelves');grid.dataset.count=Math.min(filtered.length,5);
 for(const b of filtered){
   const tile=el('div','shelfbottle');
   const pick=btn(s.first===b.id?T('取消選取','Deselect'):s.first?T('與它比較','Compare now'):T('選為基準','Select'),()=>{
     if(s.first&&s.first!==b.id){const id=s.first;s.first=null;pair(id,b.id)}
     else {s.first=s.first?null:b.id;render()}
   },s.first===b.id);
   pick.className='textbutton';
   tile.append(el('small','',L(R[b.origin].name)),product(b),el('p','',L(b.notes)),pick);grid.append(tile);
 }
 a.append(grid);
}
function pairView(a){
 const idx=paths[t].findIndex(([x,y])=>s.duo.includes(x)&&s.duo.includes(y));
 const line=el('div','filterline');
 const options=paths[t].map((p,i)=>[String(i),p[2+Number(english)]]);
 line.append(el('small','',idx<0?T('對比主題','Guided pairs'):(idx+1)+' / '+paths[t].length),select(T('對比主題','Guided pairs'),[...idx<0?[['-1',T('自由配對','Custom pair')]]:[],...options],String(idx),v=>{const p=paths[t][+v];if(p)pair(p[0],p[1])}));
 const change=btn(T('從全部酒款挑選','Browse the full range'),()=>shelf());change.className='textbutton';line.append(change);
 const grid=el('div','twins');
 const data=s.duo.map(id=>byId[id]);
 data.forEach((b,i)=>{
   const col=el('div','twin');
   const reg=select(T('選產地 ','Change region ')+(i+1),places.map(k=>[k,L(R[k].name)]),b.origin,k=>{
     const next=items.find(v=>v.origin===k&&v.id!==s.duo[1-i]);
     if(!next){s.duo.reverse()}else s.duo[i]=next.id;
     render();
   });
   const opt=items.filter(v=>v.origin===b.origin).map(v=>[v.id,v.name]);
   const pick=select(T('選酒款 ','Change bottle ')+(i+1),opt,b.id,v=>{
     if(v===s.duo[1-i])s.duo.reverse();else s.duo[i]=v;render();
   });
   const image=btn('',()=>detail(b.id));image.className='product';image.append(picture(b));image.ariaLabel=T('放大 ','Inspect ')+b.name;
   const identity=el('div','identity');
   const changeBottle=el('label','replace',T('更換酒款','Change bottle'));
   changeBottle.append(pick);
   identity.append(reg);
   if(opt.length>1)identity.append(changeBottle);
   col.append(identity,image,el('h3','',b.name),...columns().map(([l,k])=>row(l,L(b[k]))),row(T('品讀重點','What to notice'),L(b.lesson)));
   grid.append(col);
 });
 const match=data[0].tags.filter(k=>data[1].tags.includes(k)).map(k=>L(families[k])).join(T('、',', '));
 const guide=idx>=0?paths[t][idx][4+Number(english)]:match?T('兩款都有'+match+'的線索。先找共同點，再比較原料和木桶，看看還有哪些條件也變了。','Both suggest '+match+'. Check what else changes across ingredients, production and wood.'):T('從「'+L(data[0].notes)+'」到「'+L(data[1].notes)+'」。先比較原料，再比較木桶，別把所有差異都歸於產地。','Compare “'+L(data[0].notes)+'” with “'+L(data[1].notes)+'”. Check ingredients and wood before attributing differences to place.');
 a.append(line,el('p','guide',guide),grid);
 const notes=el('div','reflection');
 const label=el('label','',T('比較筆記','Pair notes'));
 const input=el('textarea');input.rows=2;input.maxLength=1500;
 const key='pair.notes.'+s.duo.slice().sort().join('.');
 input.placeholder=T('哪一款更合你口味？寫下一個共同點和一個差別。','Which profile appeals to you? Write one similarity and one difference.');
 const saved=el('small','',T('只儲存在這部裝置的瀏覽器','Stored only in this browser'));
 const fail=()=>saved.textContent=T('目前無法儲存，離開前請複製筆記。','Storage unavailable. Copy your note before leaving.');
 try{input.value=localStorage.getItem(key)||''}catch{fail()}
 input.oninput=()=>{try{localStorage.setItem(key,input.value);saved.textContent=T('已儲存在這部裝置的瀏覽器','Saved in this browser')}catch{fail()}};
 label.append(input);notes.append(label,saved);
 const nav=el('div','follow');
 const share=btn(T('複製這組連結','Copy pair link'),async()=>{
   const url=new URL(location.href);url.search='';url.hash='';
   url.searchParams.set('track',t?'wine':'whisky');url.searchParams.set('view','duo');url.searchParams.set('pair',s.duo.join('.'));
   try{await navigator.clipboard.writeText(url.href);share.textContent=T('已複製連結','Copied')}catch{window.prompt(T('複製這組連結','Copy pair link'),url.href)}
 });share.className='textbutton';
 const n=(idx+1)%paths[t].length,np=paths[t][n];
 const next=btn((n?T('下一組','Next'):T('第一組','First pair'))+' · '+np[english?3:2],()=>pair(np[0],np[1]));next.className='link';
 nav.append(share,next);notes.append(nav);a.append(notes);
}
function quizView(a){
 const game=t?[
 ['mt','us','哪一款來自納帕谷，由木桐酒莊的菲利普男爵和 Robert Mondavi 共同創立？','Which Napa estate was founded by Baron Philippe and Robert Mondavi?',1],
 ['rh','au','哪款以 Syrah 搭配歌海娜、慕合懷特？','Which combines Syrah with Grenache and Mourvèdre?',0],
 ['bur','nz','哪款是部分整串發酵的馬爾堡黑皮諾？','Which is a Marlborough Pinot using some whole bunches?',1],
 ['es','it','哪款把丹魄和歌海娜分開熟成？','Which matures Tempranillo and Garnacha separately?',0]
 ]:[
 ['mac','redbreast12','兩款酒都熟成至少 12 年，哪款配方用了未發芽大麥？','Both are at least 12. Which uses unmalted barley?',1],
 ['connemara','ardbeg10','兩款都有泥煤煙，哪款來自愛爾蘭？','Both are peated. Which is Irish?',0],
 ['wood','bulleit','哪一款的黑麥佔穀物配方 95%？','Which has a mash bill of 95% rye?',1],
 ['yamazaki','hakushu','想找青蘋果、薄荷和輕煙，哪一款較接近？','Which suggests green apple, mint and light smoke?',1],
 ['nova','sherryoak','哪一款全程在澳洲紅酒桶中熟成？','Which matured entirely in Australian red wine barrels?',0],
 ['club','northern','哪一款用了 90% 黑麥原酒調和？','Which blend uses 90% rye whisky?',1],
 ['brilliance','kavalan','哪一款來自印度果阿？','Which comes from Goa in India?',0]
 ];
 if(s.quiz===game.length){
   a.append(el('h3','score',T('答對 '+s.score+' / '+game.length+' 題',s.score+' / '+game.length+' correct')));
   const again=btn(T('再練一次','Try again'),()=>{s.score=s.quiz=0;s.answer=null;render()});again.className='link';a.append(again);return;
 }
 const q=game[s.quiz],area=el('div','exercise');
 area.append(el('small','',(s.quiz+1)+' / '+game.length),el('h3','',q[english?3:2]));
 const section=el('div','testduo');
 [0,1].forEach(i=>{
   const b=byId[q[i]],answer=btn('',()=>{if(s.answer!==null)return;s.answer=i;if(i===q[4])s.score++;render()});
   answer.ariaLabel=b.name;answer.append(picture(b),el('b','',b.name));
   if(s.answer!==null){answer.disabled=true;answer.classList.toggle('dim',i!==q[4])}
   section.append(answer);
 });
 area.append(section);
 if(s.answer!==null){
   const b=byId[q[q[4]]];
   const fb=el('div','feedback');
   fb.setAttribute('role','status');fb.append(el('b','',(q[4]===s.answer?T('答對了 · ','Correct · '):T('答案是 ','Answer · '))+b.name),el('p','',L(R[b.origin].name)+' · '+L(b.craft)+' · '+L(b.notes)),el('p','',L(b.lesson)));
   const next=btn(s.quiz===game.length-1?T('查看成績','See results'):T('下一題','Next'),()=>{s.quiz++;s.answer=null;render();here()});next.className='link';
   const why=btn(T('對照這兩款','Compare these two'),()=>pair(q[0],q[1]));why.className='textbutton';fb.append(next,why);area.append(fb);
 }
 a.append(area);
}
function render(){
 const tabs=$('atlasnav'),a=$('workbench');
 tabs.replaceChildren();
 for(const [key,z,e] of [['regions','產地','Regions'],['shelf','風味','Flavours'],['duo','兩款對照','Pairs'],['quiz','練習','Quiz'],['lab','酒標','Labels']]){
   tabs.append(btn(T(z,e),()=>{if(key==='lab'){$('lab').scrollIntoView({behavior:'smooth'});return}if(key==='shelf'){s.tag='';s.origin=''}mode(key)},s.mode===key));
 }
 $('atitle').textContent=t?T('世界紅酒','World reds'):T('世界威士忌','World whisky');
 $('counts').textContent=T(places.length+' 個產地 · '+items.length+' 款酒',places.length+' regions · '+items.length+' bottles');
 a.replaceChildren();
 ({regions:regionView,shelf:shelfView,duo:pairView,quiz:quizView})[s.mode](a);
 $('editionNote').textContent=T('點瓶身可放大和查閱來源。瓶圖供辨認系列，年份與市場版本以文字標示為準。風味詞取自品飲描述。','Open a bottle for a closer look and sources. Images identify the range. Vintage and market details follow the text. Flavour tags reflect tasting descriptions.');
}
export function atlas(track,en,key,requested){
 t=track;english=en;s=config[t];items=cellar[t];places=[...new Set(items.map(b=>b.origin))];
 if(['regions','duo','shelf','quiz'].includes(key))s.mode=key;
 if(key==='shelf'){s.tag='';s.origin=''}
 if(key==='duo'&&requested){
   const ids=requested.split('.');
   if(ids.length===2&&ids[0]!==ids[1]&&ids.every(id=>items.some(b=>b.id===id)))s.duo=ids;
 }
 render();
}

