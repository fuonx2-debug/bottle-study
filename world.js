import {cellar} from './cellar.js';
import {photos,sources} from './labels.js';
import {globe} from './globe.js?v=8';
import {answers} from './answers.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const fold=s=>String(s).normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[’'\-·.,]/g,' ').replace(/\s+/g,' ').trim();
const match=(s,q)=>fold(q).replace(/([\u3400-\u9fff])(?=\d)|(\d)(?=[\u3400-\u9fff])/g,'$& ').split(' ').every(k=>s.includes(k));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const param=k=>new URLSearchParams(location.search).get(k);
const unique=a=>[...new Set(a)],index=(a,k='id')=>Object.assign(Object.create(null),Object.fromEntries(a.map(x=>[x[k],x])));
const list=(a,fn)=>a.map(fn).join('');
const T=(z,e)=>en?e:z,L=(x,k='name')=>x[k+(en?'_en':'_zh')]||'';
const alt=p=>en?p.name_zh:p.name_en;
const link=(url,txt)=>/^https?:\/\//.test(url)?`<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(txt)}</a>`:'';
const homeLang=read('bottle.course',{})||{};
let en=!!homeLang.en,db,P,R,C,F,items,mode,logo,map,cam;
let fav=new Set(read('bs.favs',[])),done=new Set(read('bs.reviewed',[])),first='';
let kw='',family='',country='',starred=false,withPic=false,limit=24;
let region='',nation='',site='',mq='',mf='',group=[],current=[],mixQuery='';
const TABS=[['map','產地地圖','Map'],['library','世界酒庫','Bottles'],['pairs','酒款對照','Compare'],['mixes','雞尾酒','Cocktails']];
const paths={pin:'<path d="M12 22C8 17 4.5 13.6 4.5 9a7.5 7.5 0 1 1 15 0C19.5 13.6 16 17 12 22z"/><circle cx="12" cy="9" r="2.5"/>',x:'<path d="m5 5 14 14M5 19 19 5"/>',plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',book:'<path d="M12 6Q7 3 2 5v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14"/>',bookmark:'<path d="M5 21V4q0-2 2-2h10q2 0 2 2v17l-7-5z"/>',reset:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.8" ry="10"/><path d="M2 12h20M4 6.3Q12 10 20 6.3M4 17.7Q12 14 20 17.7"/>',photo:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 16 6-6 5 5 3-3 6 6"/><circle cx="16.5" cy="8.5" r="1"/>'};
const icon=(k,n=20)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[k]}</svg>`;
const count=n=>T(n+' 款',n===1?'1 bottle':n+' bottles');
const input=(id,val,txt)=>`<label class="find">${icon('search')}<input type="search" id="${id}" aria-label="${txt}" placeholder="${txt}" value="${esc(val)}" autocomplete="off"></label>`;
const select=(id,arr,value,all)=>`<select id="${id}" aria-label="${all}"><option value="">${all}</option>${list(arr,a=>`<option value="${a.code}" ${a.code===value?'selected':''}>${esc(L(a))}</option>`)}</select>`;
const url=(v,props={})=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('view',v);for(const [k,val] of Object.entries(props))if(val)u.searchParams.set(k,val);return u.href};
function prepare(){
 P=index(db.products);R=index(db.origins);F=index(db.families,'code');C=index(db.countries,'code');
 const old=index(cellar.flat()),order=['mac','mt','yamazaki','kavalan','us','ardbeg10','wood','nz','glenfiddich12','nova','redbreast12','club'];
 const top=[0,20,14,21,10,7,23,1,28,4,30,26,25,165,19,15,24,89,112];
 for(const p of db.products){
  p.pic=old[p.legacy_id]||db.pictures[p.id];
  p.site=db.sites.find(s=>s.ids.includes(p.id));
  if(p.legacy_id==='mac'||p.legacy_id==='mt')p.label=[+(p.legacy_id==='mt'),0];
  if(p.brand==='The Macallan'&&p.name_en.includes('Double Cask')){
   const age=[12,15,18].find(a=>p.name_en.includes(a+' Years'));
   const i=[12,15,18].indexOf(age)+1;
   if(i){p.label=[0,i];const [file,w,h]=photos[0][2*i];p.pic??={file:'assets/'+file,size:[w,h],box:[300,10,640,1610],image:sources[0].find(a=>a[0].includes('Double Cask '+age+' · Front'))?.[1]}}
  }
  const alias={'The Macallan':'麦卡伦 麥卡侖 mcl '+(p.name_en.includes('Double Cask')?'双桶':'雪莉桶'),'Château Lafite Rothschild':p.name_en.includes('Carruades')?'小拉菲':'大拉菲','Château Mouton Rothschild':'武當 木桐','Opus One':'作品一号','Kavalan':'噶玛兰'};
  p.words=fold([...Object.entries(p).filter(([k])=>/_(zh|en)$/.test(k)).map(a=>a[1]),p.brand,p.family_code,p.country_code,p.site?.name,p.site?.zh,alias[p.brand],p.family_code==='RED'?'紅酒 红酒':p.family_code==='WHISKY'?'威士忌 whisky whiskey':''].join(' '));
  p.rank=(p.pic?1000:0)+(order.includes(p.legacy_id)?900-order.indexOf(p.legacy_id)*10:p.brand==='Château Lafite Rothschild'?885:p.label?750:p.family_code==='RED'?500:p.family_code==='WHISKY'?450:0)
 }
 items=db.products.slice().sort((a,b)=>b.rank-a.rank||a.name_en.localeCompare(b.name_en,'en'));
 for(const o of db.origins){o.rank=top.includes(o.num)?3000-top.indexOf(o.num):1200-o.num;o.bottles=items.filter(p=>p.origin_id===o.id)}
 for(const m of db.cocktails)m.words=fold([m.name_zh,m.name_en,m.components_zh,m.components_en,...m.example_product_ids.map(id=>P[id].brand)].join(' '));
 db.countries.sort((a,b)=>a.name_en.localeCompare(b.name_en,'en'));
 first=P[read('bs.first','')]?.id||'';
}
function picture(p,eager=false){
 if(!p.pic)return '';
 const {file,size:[w,h],box:[x,y,a,b]}=p.pic;
 return `<span class="sample"><span style="--ratio:${a/b}"><img alt="${esc(p.name_en)}" loading="${eager?'eager':'lazy'}" decoding="async" src="${esc(file)}" draggable="false" style="width:${100*w/a}%;left:${-100*x/a}%;top:${-100*y/b}%"></span></span>`
}
const pickButton=p=>{const on=first===p.id,txt=on?T('取消選取','Deselect'):first?T('與它比較','Pair now'):T('加入比較','Compare');return `<button class="pick" data-pick="${p.id}" aria-pressed="${on}" aria-label="${txt} · ${esc(L(p))}">${icon(on?'minus':'plus',16)}<span>${txt}</span></button>`};
const starButton=p=>`<button class="save" data-save="${p.id}" aria-pressed="${fav.has(p.id)}" aria-label="${fav.has(p.id)?T('取消收藏','Unsave'):T('收藏','Save')} · ${esc(L(p))}">${icon('bookmark',19)}</button>`;
const record=(p,kind='mini')=>`<div class="record ${kind}"><button data-bottle="${p.id}" class="inspect">${picture(p)}<span class="recName"><small>${esc(L(p,'family')+' · '+L(p,'origin'))}</small><b>${esc(L(p))}</b><span>${esc(alt(p))}</span></span></button><div class="options">${pickButton(p)}${starButton(p)}</div></div>`;
const closeBtn=id=>`<button class="shut" data-close="${id}" aria-label="${T('關閉','Close')}">${icon('x',24)}</button>`;
function tray(){
 const t=$('#tray');t.hidden=!first||mode==='pairs';if(t.hidden)return;
 t.innerHTML=`<span>${T('已選','Selected')} 1 / 2</span><button data-pick="${first}">${esc(L(P[first]))}${icon('x',16)}</button><button class="under" data-go="library">${T('選另一款','Pick another')}</button>`
}
function fromUrl(){
 region=R[param('region')]?.id||'';nation=region?R[region].country_code:C[param('country')]?.code||'';
 site=P[param('place')]?.origin_id===region&&P[param('place')]?.site?param('place'):'';
 group=[];mq=region?'':(param('q')||'').slice(0,80);mf=F[param('family')]?.code||'';cam=null
}
function go(v,props={}){
 history.pushState({},'',url(v,props));fromUrl();render()
}
function render(){
 $$('dialog[open]').forEach(d=>d.close());
 if(map){map.destroy();map=null}
 mode=param('view');if(!TABS.some(x=>x[0]===mode)){location.reload();return}
 document.documentElement.lang=en?'en':'zh-Hant';
 document.title=T(...TABS.find(x=>x[0]===mode).slice(1))+' · Bottle Study';
 $('#shell').innerHTML=`<div class="mast"><a class="logo" href="./" aria-label="Bottle Study">${logo}</a><nav>${list(TABS,([k,z,e])=>`<a href="?view=${k}" data-go="${k}" ${mode===k?'aria-current="page"':''}>${T(z,e)}</a>`)}</nav><div><button id="language">${T('EN','繁中')}</button><a href="./">${icon('book')}${T('入門課程','Lessons')}</a></div></div><main id="view"></main>`;
 $('#language').onclick=()=>{cam=map?.view();en=!en;save('bottle.course',{done:[[],[]],last:[0,0],...read('bottle.course',homeLang),en});render()};
 ({map:atlas,library:library,pairs:compare,mixes:cocktails})[mode]();tray();scrollTo(0,0);
 if(P[param('bottle')])detail(param('bottle'))
}
export async function boot(mark){
 logo=mark;const r=await fetch('world.json');if(!r.ok)throw Error('Bottle data');db=await r.json();prepare();
 document.body.innerHTML='<div id="shell"></div><div id="tray" hidden></div><output id="notice" role="status" hidden></output><dialog id="item" aria-labelledby="itemtitle"></dialog><dialog id="photo"></dialog><dialog id="credits"></dialog>';
 document.addEventListener('click',action);
 for(const d of $$('dialog'))d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()};
 addEventListener('popstate',()=>{fromUrl();render()});fromUrl();render()
}
function flash(msg){const n=$('#notice');n.textContent=msg;n.hidden=false;clearTimeout(n.timer);n.timer=setTimeout(()=>n.hidden=true,2200)}
function action(e){
 const b=e.target.closest('button,a');if(!b)return;const x=b.dataset;
 if(x.go){if(e.ctrlKey||e.shiftKey||e.metaKey)return;e.preventDefault();go(x.go);return}
 if(x.bottle)detail(x.bottle);
 else if(x.close)$('#'+x.close).close();
 else if(x.photo)zoomPhoto(P[x.photo]);
 else if(x.pick){
  const id=x.pick;
  if(first&&first!==id){const pair=first+'.'+id;first='';save('bs.first','');go('pairs',{pair});return}
  first=first?'':id;save('bs.first',first);if($('#item').open)$('#item').close();
  $$('.pick').forEach(n=>n.outerHTML=pickButton(P[n.dataset.pick]));tray();
 }
 else if(x.save){
  const id=x.save;fav.has(id)?fav.delete(id):fav.add(id);
  if(!save('bs.favs',[...fav]))flash(T('收藏只在本頁保留','Bookmarks are temporary'));
  $$('[data-save="'+id+'"]').forEach(n=>n.outerHTML=starButton(P[id]));
  if(mode==='library'){if(starred)results();$('#favCount').textContent=fav.size}
 }
 else if(x.map){const p=P[x.map];go('map',{region:p.origin_id,place:p.site?p.id:''})}
 else if(x.guide)go('pairs',{guide:x.guide});
 else if(x.mix){mixQuery='';go('mixes',{mix:x.mix})}
 else if(x.reset==='lib'){family=country=kw='';starred=withPic=false;limit=24;library()}
 else if(x.region||x.nation||x.place||x.reset==='map')focusMap(x);
 else if(x.credit)credits()
}
function credits(){
 const d=$('#credits');
 d.innerHTML=closeBtn('credits')+`<h2>${T('資料與地圖','Sources and map')}</h2>
 <p>${T('標籤以酒庫收錄的酒類和酒款為例。點選產地可查看詳情，部分產地另附當地特色介紹。地圖標記代表酒款相關地區，可能是產區、熟成地、品牌發源地或其中一個工序所在地。酒廠與酒莊的座標另附來源。','Labels show examples from this library. Select an origin for bottle details and regional notes where available. Map points represent approximate regions, which may mark maturation, a historic origin or a production step. Producer coordinates have separate sources.')}</p>
 <p>${T('酒名譯法與風味摘要供學習使用。實物圖用於辨認系列，市場版本、年份及包裝可能有別。每款酒的詳情列有資料與圖片來源，圖像及商標屬原權利人。','Names and tasting notes are study aids. Photos identify ranges. Vintages and markets may differ. Open a bottle for source links. Images and marks belong to their owners.')}</p>
 <p>${link('https://www.naturalearthdata.com/','Natural Earth')} · ${link('https://github.com/vasturiano/three-globe/blob/master/example/img/earth-topology.png','Three Globe')} · ${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}</p>`;d.showModal()
}


const placeName=s=>en?s.name:s.zh;
const short=o=>L(o).split(en?',':' · ').at(en?0:-1).split(en?' (':'（')[0];
const steps={136:[['皮卡第','Picardy'],['干邑','Cognac']],139:[['鹿兒島','Kagoshima'],['大阪','Osaka']],166:[['余市','Yoichi'],['宮城峽','Miyagikyo']]};
// Describe examples in the current catalogue and active filters.
const scotch='https://www.scotch-whisky.org.uk/discover-scotch/enjoying-scotch/scotch-whisky-regions/';
const leftBank='https://www.bordeaux.com/en/grape-varieties/cabernet-sauvignon/';
const burgundy='https://www.bourgogne-wines.com/wine-and-terroir/our-grape-varietals-our-colors/pinot-noir-and-chardonnay-the-bourgogne-region-s-two-noble-grape-varietals%2C2475%2C9265.html';
const placeNotes={
 0:['斯佩塞酒廠密集，許多單一麥芽帶蘋果、梨或蜂蜜香。試着對照格蘭菲迪和麥卡倫的果香。','Speyside has a dense cluster of distilleries. Look for apple, pear or honey in the malts from Glenfiddich and The Macallan.',scotch],
 1:['艾雷島以泥煤煙燻威士忌聞名，島上也有金酒。可以對照阿貝的泥煤麥芽與植物學家的草本原料。','Islay is famous for peaty whisky and also produces gin. Compare Ardbeg’s peated malt with the botanicals in The Botanist.',scotch],
 7:['肯塔基州以波本威士忌聞名。釀製波本的穀物配方中，玉米最少佔 51%。','Kentucky is known for bourbon. Corn makes up at least 51% of a bourbon mash bill.','https://kybourbon.com/industry/faq/'],
 19:['墨爾本的 Starward 把澳洲葡萄酒產區的酒桶用於熟成威士忌。Nova 全程在澳洲紅酒桶中熟成。','Melbourne’s Starward ages whisky in Australian wine barrels. Its Nova single malt spends its entire maturation in red wine barrels.','https://starward.com.au/products/nova'],
 124:['希爾斯維爾位於雅拉谷。這裏有 Four Pillars 金酒廠，周邊葡萄園則以黑皮諾紅酒聞名。','Healesville is home to Four Pillars Gin. In the surrounding Yarra Valley vineyards, Pinot Noir is a signature red grape.','https://wineyarravalley.com.au/yarra-valley-wine-region/','https://fourpillarsgin.com/pages/visit-us'],
 20:['波雅克位於波爾多左岸，赤霞珠是當地混釀的主角。拉菲與木桐的正牌酒都可以用來認識這個風格。','Cabernet Sauvignon leads many blends in Pauillac on Bordeaux’s Left Bank. Explore the style through Lafite and Mouton.',leftBank],
 190:['瑪歌是波爾多左岸的產區，赤霞珠在當地很重要。比較瑪歌酒莊的正副牌，看看梅洛的比例如何變化。','Cabernet Sauvignon is central to Margaux on the Left Bank. Compare Château Margaux with Pavillon Rouge to see how the Merlot share changes.',leftBank],
 21:['納帕谷的代表紅葡萄是赤霞珠。以作品一號為例，酒莊會把它與梅洛、品麗珠等品種混釀。','Cabernet Sauvignon is a signature grape of Napa Valley. Opus One blends it with varieties such as Merlot and Cabernet Franc.','https://wine.napavintners.com/wine/cabernet-sauvignon'],
 22:['黑皮諾是布爾岡地的代表紅葡萄。酒標常以產區或村莊命名，讀酒標時可先找地名。','Pinot Noir is a hallmark of red Burgundy. Look for a regional or village name on the label.',burgundy],
 191:['熱夫雷香貝丹是布爾岡地的村莊產區。這裏的紅酒以黑皮諾釀造。','Gevrey-Chambertin is a village appellation in Burgundy. Its reds are made from Pinot Noir.',burgundy],
 25:['南澳的紅酒風格隨產區而變。可從奔富的西拉和赤霞珠開始，再比較兩者混釀的 Bin 389。','Explore South Australia through Penfolds Shiraz and Cabernet Sauvignon, then compare them with the blend in Bin 389.','https://www.wineaustralia.com/market-insights/regions-and-varieties/south-australia-wines/coonawarra'],
 27:['里奧哈種植最廣的葡萄是丹魄。當地酒莊也會用歌海娜和格拉西亞諾來混釀。','Tempranillo is the most widely planted grape in Rioja. Local blends can also include Garnacha and Graciano.','https://riojawine.com/en-us/the-designation/grape-varieties/'],
 28:['馬爾貝克是門多薩的代表紅葡萄之一。酒庫選了卡帝娜的兩款馬爾貝克來比較。','Malbec is one of Mendoza’s signature grapes. Compare the two Catena bottlings in this library.','https://winesofargentina.org/es/argentina/regiones/cuyo/mendoza/'],
 89:['赫雷斯以雪莉酒聞名。菲諾用帕洛米諾葡萄釀造，在一層稱為 flor 的酵母膜下熟成。','Jerez is the home of sherry. Fino is made from Palomino and aged beneath a layer of yeast called flor.','https://cdn.sherry.wine/sherry-wine/dry-sherry-wines/fino'],
 90:['杜羅河谷以波特酒聞名。釀酒師在發酵期間加入葡萄蒸餾酒，讓酒保留部分天然糖分。','The Douro Valley is known for Port. Winemakers add grape spirit during fermentation to retain some natural sweetness.','https://ivdp.pt/en/wines/port-wines/introduction'],
 112:['干邑是葡萄酒蒸餾而成的白蘭地，採用兩次蒸餾。可從 VS、VSOP 和 XO 認識不同熟成級別。','Cognac is a brandy made by distilling wine twice. Explore its ageing categories through VS, VSOP and XO.','https://www.cognac.fr/en/discover/expertise/production/']
};
function featureText(o){
 const p=placeNotes[o.num];
 if(!p)return '';
 return `<p class="storyNote">${esc(p[+en])} <span>${p.slice(2).map((ref,i)=>link(ref,i?T('酒廠資料','Distillery'):T('資料來源','Source'))).join(' · ')}</span></p>`
}
const familyLabel={
 WHISKY:['威士忌','Whisky','#a04d0d'],RED:['紅酒','Red wine','#922544'],BRANDY:['白蘭地','Brandy','#96502c'],
 GIN:['金酒','Gin','#006b65'],RUM:['朗姆酒','Rum','#754523'],VODKA:['伏特加','Vodka','#315a91'],
 AGAVE:['龍舌蘭','Agave','#49652e'],LIQUEUR:['利口酒','Liqueur','#774876'],AQUAVIT:['北歐香料酒','Aquavit','#285d76'],
 ANISE:['茴香酒','Anise','#3e704d'],ABSINTHE:['苦艾酒','Absinthe','#416833'],FORTIFIED:['加強酒','Fortified','#763044'],
 AROMATIC:['加香葡萄酒','Aromatised wine','#8b495b'],BITTER:['苦味酒','Bitters','#953720'],DASH:['調酒苦精','Bitters','#63364c']
};
const styles={
 0:['單一麥芽','Single malt'],6:['泥煤單一麥芽','Peated malt'],7:['波本','Bourbon'],8:['黑麥','Rye'],9:['田納西','Tennessee'],
 19:['Starward','Starward'],20:['赤霞珠混釀','Cabernet blend'],21:['赤霞珠混釀','Cabernet blend'],22:['黑皮諾','Pinot Noir'],
 23:['黑皮諾','Pinot Noir'],24:['西拉混釀','Syrah blend'],25:['西拉、赤霞珠','Shiraz & Cabernet'],26:['桑嬌維塞','Sangiovese'],
 27:['丹魄','Tempranillo'],28:['馬爾貝克','Malbec'],29:['赤霞珠','Cabernet'],37:['黑麥','Rye'],
 89:['雪莉酒','Sherry'],90:['波特酒','Port'],91:['馬德拉酒','Madeira'],100:['皮諾塔吉','Pinotage'],101:['阿瑪羅尼','Amarone'],
 102:['赤霞珠','Cabernet'],103:['赤霞珠混釀','Cabernet blend'],104:['赤霞珠','Cabernet'],105:['赤霞珠混釀','Cabernet blend'],
 109:['酸黑','Xinomavro'],110:['聖喬治','Agiorgitiko'],111:['拉拉內格拉','Rară Neagră'],
 114:['蘋果','Calvados'],124:['Four Pillars','Four Pillars'],190:['赤霞珠混釀','Cabernet blend'],191:['黑皮諾','Pinot Noir']
};
function markerInfo(o,ps){
 const codes=unique(ps.map(p=>p.family_code));
 const kinds=codes.map(k=>{
  let [z,e,color]=familyLabel[k];const n=o.num;
  if(k==='BRANDY'&&[115,116].includes(n)){z='格拉帕';e='Grappa'}
  if(k==='BRANDY'&&n===118){z='皮斯可';e='Pisco'}
  if(k==='RUM'&&n===130){z='卡莎薩';e='Cachaça'}
  if(k==='AGAVE'&&n===134){z='梅斯卡爾';e='Mezcal'}
  return {code:k,type:T(z,e),color}
 });
 const brands=unique(ps.map(p=>p.brand));
 let note=styles[o.num]?.[+en]||'';
 if(!note&&kinds.length===1&&ps.every(p=>p.style_zh==='單一麥芽'))note=T('單一麥芽','Single malt');
 if(!note&&kinds.length===1&&brands.length===1&&brands[0].length<=16)note=brands[0];
 if(o.num===25){
  const source=ps.map(p=>p.ingredients_zh).join(' ');
  note=[source.includes('西拉')&&T('西拉','Shiraz'),source.includes('赤霞珠')&&T('赤霞珠','Cabernet')].filter(Boolean).join(' / ')
 }
 if(o.num===107&&codes.includes('RED'))note=T('赤霞珠、神索、佳麗釀','Cabernet, Cinsault & Carignan');
 return {kinds,note,brands,color:kinds[0].color,category:kinds.map(k=>k.type).join(' / ')}
}
const mapKey=m=>m.kinds.map(k=>`<span class="wineKey" style="--swatch:${k.color}">${esc(k.type)}</span>`).join('');
const synopsis=m=>unique([m.note,...m.brands].filter(Boolean)).join(' · ');
const empty=v=>`<p class="empty">${T('沒有符合條件的酒款。','No bottles match.')} <button class="under" data-reset="${v}">${T('清除篩選','Reset filters')}</button></p>`;
function atlas(){
 const hint=T('點選地標看代表酒款','Select a pin for bottles');
 $('#view').innerHTML=`<div class="mapLayout"><div class="mapStage">
 <canvas class="mapBase" aria-hidden="true"></canvas><canvas class="pins" tabindex="0" aria-label="${hint}"></canvas>
 <div class="controls"><div><button class="round">${icon('globe',18)}${T('立體','Globe')}</button><button class="flat">${T('平面','Flat')}</button></div><span class="coords"></span></div>
 <div class="magnify">${list([['plus','plus','放大','Zoom in'],['minus','minus','縮小','Zoom out'],['resetView','reset','返回世界','Reset']],([k,i,z,e])=>`<button class="${k}" aria-label="${T(z,e)}" title="${T(z,e)}">${icon(i)}</button>`)}</div>
 <div class="mapCaption"><span>${hint}</span><button data-credit="map">${T('地圖來源','Credits')}</button></div></div>
 <section class="directory"><div id="maphead"></div><div id="locs"></div></section></div>`;
 map=globe($('.mapStage'),{en,choose:clickPin,initial:cam});
 directory();if(!cam&&(region||nation||mq||mf))moveTo(true)
}
function syncFilterURL(){
 const next=url('map',{country:nation,q:mq,family:mf});
 if(next!==location.href)history.replaceState({},'',next)
}
function directory(){
 const o=R[region],c=C[nation],s=P[site]?.site;
 const path=`<div class="path"><button data-reset="map">${T('世界','World')}</button>${c?` / <button data-nation="${nation}">${L(c)}</button>`:''}${o&&s?` / <button data-region="${region}">${short(o)}</button>`:''}</div>`;
 $('#maphead').innerHTML=o?`${path}<h1>${esc(s?placeName(s):L(o))}</h1><p class="sub">${esc(s?(en?s.zh:s.name):alt(o))}</p>`:`${c?path:'<div class="eyebrow">BOTTLE ATLAS</div>'}<h1>${c?L(c):T('探索產地','Explore origins')}</h1>
 ${input('areaSearch',mq,T('搜尋產地、酒廠或酒名','Search regions, makers or bottles'))}
 <div class="filters">${select('mapFamily',db.families,mf,T('所有酒類','All types'))}${select('mapCountry',db.countries,nation,T('所有國家及地區','All countries & regions'))}</div>`;
 if(!o){
  $('#areaSearch').oninput=e=>{mq=e.target.value.slice(0,80);group=[];syncFilterURL();locations();if(current.length&&current.length<8)moveTo();else if(!mq&&!nation)map.home()};
  $('#mapFamily').onchange=e=>{mf=e.target.value;group=[];syncFilterURL();locations();moveTo()};
  $('#mapCountry').onchange=e=>focusMap({nation:e.target.value});
 }
 locations()
}
function coords(s){
 const point=(x,a,b)=>Math.abs(x).toFixed(4)+'° '+(x<0?b:a);
 return `<div class="geo"><span>${point(s.lat,'N','S')} · ${point(s.lon,'E','W')}</span>${link(s.src,T('座標來源','Coordinates'))}${link(s.ref,T('產地資料','Reference'))}${link('https://www.openstreetmap.org/?mlat='+s.lat+'&mlon='+s.lon+'#map=16/'+s.lat+'/'+s.lon,T('街道地圖','Street map'))}</div>`
}
function locations(){
 const o=R[region],s=P[site]?.site,body=$('#locs');
 body.scrollTop=0;
 const locs=items.filter(p=>(!nation||p.country_code===nation)&&(!mf||mf===p.family_code)&&match(R[p.origin_id].num===124?p.words+' 雅拉谷 yarra valley':p.words,mq)&&(!group.length||group.includes(p.origin_id)));
 current=unique(locs.map(p=>R[p.origin_id])).sort((a,b)=>b.rank-a.rank);
 const toPin=o=>{
  const ps=locs.filter(p=>p.origin_id===o.id);
  return {id:o.id,rank:o.rank,title:steps[o.num]?.[0][+en]||short(o),lon:o.lon,lat:o.lat,...markerInfo(o,ps.length?ps:o.bottles)}
 };
 if(!o){
  map.set(current.flatMap(r=>{const a=toPin(r);return r.extra?[a,{...a,title:steps[r.num][1][+en],lat:r.extra[0],lon:r.extra[1]}]:[a]}),current.length===1?current[0].id:'');
  const filtered=!!(mq||mf||nation||group.length);
  body.innerHTML=`<div class="sectionLine"><span role="status">${T(current.length+' 個產地',current.length+' origins')} · ${count(locs.length)}</span>${filtered?`<button data-reset="map" class="under">${T('重設','Reset')}</button>`:`<span>${T(db.countries.length+' 個國家及地區',db.countries.length+' countries & regions')}</span>`}</div>`+(current.length?list(current,r=>{
   const a=locs.filter(p=>p.origin_id===r.id),p=a[0];
   const m=markerInfo(r,a),nearby=r.num===124?`<em class="nearby">${T('周邊 · 雅拉谷黑皮諾紅酒','Nearby · Yarra Valley Pinot Noir')}</em>`:'';
   return `<button class="region" data-region="${r.id}"><span class="miniShot">${picture(p)||icon('pin')}</span><span><small>${L(p,'country')}${mapKey(m)}</small><b>${esc(L(r))}</b><em>${esc(synopsis(m))}</em>${nearby}</span><span>${count(a.length)}</span></button>`
  }):empty('map'));
  return
 }
 const all=o.bottles.filter(p=>!s||p.site===s),bottles=all.some(p=>mf===p.family_code)?all.filter(p=>mf===p.family_code):all;
 const sites=unique(o.bottles.filter(p=>!mf||mf===p.family_code||s).map(p=>p.site).filter(Boolean));
 const pins=!s&&sites.length>1?[]:sites.map((a,i)=>({id:a.ids[0],lat:a.lat,lon:a.lon,title:s?placeName(a):short(o),rank:4000-i,place:true,...markerInfo(o,o.bottles.filter(p=>p.site===a))}));
 const others=db.origins.filter(r=>r.country_code===o.country_code&&r!==o&&(!mf||r.bottles.some(p=>p.family_code===mf))).map(toPin);
 map.set([...pins.length?pins:[toPin(o)],...others],s?s.ids[0]:pins[0]?.id||o.id);
 const related=db.comparisons.find(q=>bottles.some(p=>p.id===q.left_id)&&bottles.some(p=>p.id===q.right_id))||db.comparisons.find(q=>bottles.some(p=>p.id===q.left_id||p.id===q.right_id));
 let h='';
 if(s)h=`<p class="areaNote">${esc(L(s,'note'))}</p>${coords(s)}`;
 else if(sites.length)h=`<div class="sectionLine"><b>${T('酒莊與酒廠','Producer sites')}</b><span>${sites.length}</span></div><div class="makers">${list(sites,a=>`<button data-place="${a.ids[0]}">${icon('pin',18)}${esc(placeName(a))}</button>`)}</div><p class="areaNote">${esc(L(sites[0],'note'))} ${link(sites[0].ref,T('來源','Source'))}</p>`;
 else h=`<p class="areaNote">${unique(bottles.map(p=>L(p,'scope'))).join(' · ')} · ${T('地圖顯示區域示意位置，請查閱各酒款的產地說明。','Approximate location. Open each bottle for its connection to this place.')}</p>`;
 if(sites.length)h+=`<button id="terrain" class="under">${T('探索區域地形','Explore regional terrain')}</button>`;
 if(related)h+=`<button class="challenge" data-guide="${related.id}"><span>${T('試試對照','Guided comparison')}</span>${esc(L(related,'prompt'))}</button>`;
 const highlights=markerInfo(o,bottles);
 const intro=`<div class="regionSummary"><div>${mapKey(highlights)}</div><span>${esc(synopsis(highlights))}</span></div>`;
 body.innerHTML=intro+(!s?featureText(o):'')+h+`<div class="sectionLine"><b>${T('相關酒款','Bottles')}</b><span>${count(bottles.length)}</span></div>`+list(bottles,p=>record(p))+(mf?`<button id="allTypes" class="under">${T('顯示此地全部酒類','Show all types here')}</button>`:'');
 if($('#allTypes'))$('#allTypes').onclick=()=>{mf='';history.replaceState({},'',url('map',{region,country:nation,place:site}));locations()};
 if($('#terrain'))$('#terrain').onclick=()=>localTerrain(s||sites[0],sites);
}
function moveTo(instant=false){
 const s=P[site]?.site,o=R[region],a=o?[s||o]:current;
 if(!a.length)return;
 if(!o&&!group.length&&!mq&&!nation&&!mf){map.home();return}
 const lat=a.map(x=>x.lat),lon=a.map(x=>x.lon);
 const center=x=>(Math.min(...x)+Math.max(...x))/2,span=x=>Math.max(...x)-Math.min(...x);
 if(span(lon)>176){map.home();return}
 const z=a.length===1?s?25:([19,124].includes(a[0].num)?32:14):Math.max(1,Math.min(34,78/Math.max(span(lon)*Math.cos(center(lat)*Math.PI/180),span(lat)*1.25)));
 map.fly(center(lon),center(lat),Math.min(map.view().flat?115:36,z*(map.view().flat?2.5:1)),instant)
}
function focusMap(x){
 site=x.place||'';region=P[site]?.origin_id||x.region||'';nation=R[region]?.country_code||x.nation||'';
 group=x.group||[];mq='';if(x.reset)mf='';
 const next=url('map',{region,country:nation,place:site,family:mf});if(location.href!==next)history.pushState({},'',next);
 directory();moveTo();scrollTo(0,0)
}
function clickPin(a){
 if(!a.length)return focusMap({reset:true});
 if(a[0].place)return focusMap({place:a[0].id});
 const ids=unique(a.filter(p=>!p.place).map(p=>p.id));
 if(ids.length===1)return focusMap({region:ids[0]});
 focusMap({group:ids})
}
async function localTerrain(s,sites){
 const modal=$('#credits');
 modal.className='terrainBox';
 modal.innerHTML=closeBtn('credits')+`<h2>${esc(placeName(s))}</h2><div id="land"></div><p id="landStatus" role="status">${T('正在讀取地形資料…','Loading terrain…')}</p>${coords(s)}<p>${link('https://github.com/vasturiano/three-globe/blob/master/example/img/earth-topology.png','Three Globe')} · ${link('https://www.naturalearthdata.com/','Natural Earth')} · ${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}</p>`;
 let stop;modal.onclose=()=>{stop?.();modal.className='';modal.onclose=null};modal.showModal();
 try{const mod=await import('./land.js');if(modal.open&&$('#land'))stop=mod.landscape($('#land'),s,sites,en)}
 catch{if($('#landStatus'))$('#landStatus').textContent=T('地形暫未能載入，可查閱下方街道地圖。','Terrain unavailable. Use the street map below.')}
}


function library(){
 $('#view').innerHTML=`<section class="bookPage"><div class="bookTitle"><div><div class="eyebrow">BOTTLE LIBRARY</div><h1>${T('世界酒庫','Bottle library')}</h1></div><p>${T('從 '+items.length+' 款酒裡選兩瓶，對照產地、原料與風味。','Select two of '+items.length+' bottles to compare origins, ingredients and tasting notes.')}</p></div>
 <div class="toolsLine">${input('seek',kw,T('搜尋中英文酒名、品牌或風味','Bottle, maker or flavour'))}${select('family',db.families,family,T('所有酒類','All types'))}${select('country',db.countries,country,T('所有國家及地區','Countries and regions'))}<button id="photos" aria-pressed="${withPic}">${icon('photo',18)}${T('有瓶圖','Photos')}</button><button id="favs" aria-pressed="${starred}">${icon('bookmark',18)}${T('收藏','Saved')} <span id="favCount">${fav.size}</span></button></div>
 <div class="quick"></div><div id="libraryList"></div><div class="foot"><button class="under" data-credit="source">${T('圖片與資料說明','Sources and credits')}</button><span>${T('收藏與筆記儲存在此瀏覽器','Bookmarks and notes stay in this browser')}</span></div></section>`;
 const refresh=()=>{limit=24;results()};
 $('#seek').oninput=e=>{kw=e.target.value;refresh()};
 $('#family').onchange=e=>{family=e.target.value;refresh()};
 $('#country').onchange=e=>{country=e.target.value;refresh()};
 $('#photos').onclick=e=>{withPic=!withPic;e.currentTarget.setAttribute('aria-pressed',withPic);refresh()};
 $('#favs').onclick=e=>{starred=!starred;e.currentTarget.setAttribute('aria-pressed',starred);refresh()};
 results()
}
function results(){
 const rows=items.filter(p=>(!family||family===p.family_code)&&(!country||p.country_code===country)&&(!withPic||p.pic)&&(!starred||fav.has(p.id))&&match(p.words,kw));
 const tags=[['','全部','All'],['WHISKY','威士忌','Whisky'],['RED','紅酒','Red wine'],['BRANDY','白蘭地','Brandy'],['GIN','金酒','Gin'],['RUM','朗姆酒','Rum'],['VODKA','伏特加','Vodka'],['AGAVE','龍舌蘭','Agave']];
 $('.quick').innerHTML=`<div>${list(tags,([k,z,e])=>`<button data-type="${k}" aria-pressed="${family===k}">${T(z,e)}</button>`)}</div><span aria-live="polite">${count(rows.length)}${kw||family||country||withPic||starred?` · <button class="under" data-reset="lib">${T('重設','Reset')}</button>`:''}</span>`;
 $$('[data-type]').forEach(b=>b.onclick=()=>{family=b.dataset.type;$('#family').value=family;limit=24;results()});
 const track=$('.quick>div'),on=track.querySelector('[aria-pressed=true]');
 const fade=()=>{const left=track.scrollLeft>1,right=track.scrollWidth-track.clientWidth-track.scrollLeft>1;
 track.style.maskImage='linear-gradient(to right,'+(left?'transparent,black 38px':'black')+','+(right?'black calc(100% - 42px),transparent':'black')+')'};
 if(on)track.scrollLeft=on.getBoundingClientRect().left-track.getBoundingClientRect().left-(track.clientWidth-on.offsetWidth)/2;
 track.onscroll=fade;fade();
 const shown=rows.slice(0,limit),more=rows.length>limit;
 $('#libraryList').innerHTML=(family?`<p class="focusText">${esc(L(F[family],'focus'))}</p>`:'')+(rows.length?`<div class="shelfGrid">${list(shown.filter(p=>p.pic),p=>record(p,'tile'))}</div>${list(shown.filter(p=>!p.pic),p=>record(p,'plain'))}${more?`<div class="more"><button id="loadMore" class="solid">${T('顯示更多','Load more')} · ${limit} / ${rows.length}</button></div>`:''}`:empty('lib'));
 if(more)$('#loadMore').onclick=()=>{limit+=24;results()}
}
const dl=rows=>`<dl>${list(rows,([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)}</dl>`;
const facts=()=>[['產地','Origin',p=>L(p,'country')+' · '+L(p,'origin')],['風格','Style',p=>L(p,'style')],['主要原料','Ingredients',p=>L(p,'ingredients')],['製程與熟成','Production',p=>L(p,'craft')],['風味','Notes',p=>L(p,'notes')]];
function detail(id){
 const p=P[id],s=p.site,d=$('#item'),pairs=db.comparisons.filter(q=>q.left_id===id||q.right_id===id),mix=db.cocktails.filter(t=>t.example_product_ids.includes(id));
 const info=facts().map(([z,e,f])=>[T(z,e),f(p)]);
 info.splice(1,0,[T('地點性質','Location'),L(p,'scope')]);
 if(p.vintage)info.splice(3,0,[T('採收年','Vintage'),p.vintage]);
 const img=p.pic?`<div class="itemPic"><button class="zoomable" data-photo="${id}">${picture(p,true)}</button><button class="under" data-photo="${id}">${p.label?T('查看正背標','Labels & bottle'):T('放大瓶圖','Enlarge photo')}</button></div>`:'';
 d.innerHTML=closeBtn('item')+`<div class="detailBody ${img?'hasImage':''}">${img}<article><div class="eyebrow">${esc(L(p,'family'))}</div><h2 id="itemtitle">${esc(L(p))}</h2><p class="sub">${esc(alt(p))}</p><div class="itemActions">${pickButton(p)}${starButton(p)}<button data-map="${id}">${icon('pin',18)}${T('看地圖','Map')}</button></div>
 ${dl(info)}
 ${p.pic?.lesson?`<p class="reading">${esc(p.pic.lesson[+en])}</p>`:''}
 ${s?`<div class="detailSection"><b>${esc(placeName(s))}</b><p>${esc(L(s,'note'))}</p>${coords(s)}</div>`:''}
 ${pairs.length?`<div class="detailSection"><b>${T('對照練習','Guided comparisons')}</b>${list(pairs,t=>`<button class="under" data-guide="${t.id}">${esc(L(t,'prompt'))}</button>`)}</div>`:''}
 ${mix.length?`<div class="detailSection"><b>${T('相關雞尾酒','Related cocktails')}</b>${list(mix,t=>`<button class="under" data-mix="${t.id}">${esc(L(t))}</button>`)}</div>`:''}
 <div class="creditsLine">${list(unique(p.source_urls||[p.source]),(u,i)=>link(u,i?T('延伸閱讀 ','Reference ')+i:T('酒款來源','Bottle source')))}${p.pic?.image?link(p.pic.image,T('瓶圖來源','Photo source')):''}${p.label?`<a href="?track=${p.label[0]?'wine':'whisky'}&amp;view=compare">${T('酒標對比與來源','Labels and credits')}</a>`:''}</div>
 <p class="disclaimer">${p.pic?T('實物圖供辨識系列，年份與包裝可能因版本而異。','Photos identify the range. Vintage and packaging may vary.'):T('此版本的瓶圖仍待核對。','An image for this edition awaits verification.')}</p></article></div>`;
 if(!d.open)d.showModal();d.scrollTop=0
}
function zoomPhoto(p){
 const d=$('#photo');let scale=1,side=p.label?1:0;
 const faces=p.label?photos[p.label[0]].slice(p.label[1]*2,p.label[1]*2+2):[];
 const show=()=>{
  const [file,w,h,x,y,bw,bh]=faces[side-1]||[];
  const pic=side?{box:[x,y,bw,bh],size:[w,h],file:'assets/'+file}:p.pic;
  const names=[T('瓶身','Bottle'),T('正標','Front'),T('背標','Back')];
  d.innerHTML=closeBtn('photo')+`<b class="picName">${esc(p.name_en)}</b><div class="pan"><button id="scalePhoto" aria-label="${T('縮放','Zoom')}">${picture({...p,pic},true)}</button></div><div class="picControls">${list([0,1,2].filter(i=>!i||faces[i-1]),i=>`<button data-face="${i}" aria-pressed="${side===i}">${names[i]}</button>`)}<button id="magnifyPic">${scale===3?T('還原','Fit'):T('放大 ','Zoom ')+(scale+1)+'×'}</button></div>`;
  if(!d.open)d.showModal();
  const area=$('.pan'),btn=$('#scalePhoto');
  const height=Math.min(area.clientHeight-10,(area.clientWidth-10)*pic.box[3]/pic.box[2])*scale;
  btn.style.setProperty('--ph',height+'px');btn.style.width=height*pic.box[2]/pic.box[3]+'px';
  area.scrollTo((area.scrollWidth-area.clientWidth)/2,(area.scrollHeight-area.clientHeight)*(side?.5:.68));
  btn.onclick=$('#magnifyPic').onclick=()=>{scale=scale%3+1;show()};
  $$('[data-face]').forEach(b=>b.onclick=()=>{side=+b.dataset.face;scale=1;show()})
 };show()
}
function compare(){
 const qs=db.comparisons,req=param('pair')?.split('.')||[],custom=req.length===2&&req[0]!==req[1]&&req.every(id=>P[id]);
 const i=custom?qs.findIndex(q=>req.includes(q.left_id)&&req.includes(q.right_id)):Math.max(0,qs.findIndex(q=>q.id===param('guide')));
 const q=qs[i],ps=(custom?req:[q.left_id,q.right_id]).map(id=>P[id]);
 const key='bs.pair.'+ps.map(p=>p.id).sort().join('.');
 const choose=(p,j)=>`<select data-side="${j}" aria-label="${T('更換酒款','Change bottle')} ${j+1}">${list(db.families,f=>`<optgroup label="${esc(L(f))}">${list(items.filter(v=>v.family_code===f.code),v=>`<option value="${v.id}" ${v===p?'selected':''}>${esc(L(v))}</option>`)}</optgroup>`)}</select>`;
 const reviewed=()=>T('已溫習 ','Reviewed ')+qs.filter(x=>done.has(x.id)).length+' / '+qs.length;
 const next=qs[(i+1)%qs.length];
 $('#view').innerHTML=`<section class="comparePage"><div class="bookTitle"><div><div class="eyebrow">SIDE BY SIDE</div><h1>${T('酒款對照','Compare bottles')}</h1></div>
 <div class="pairChoice"><span id="reviewed">${reviewed()}</span><select id="guided" aria-label="${T('選擇題目','Select topic')}">${q?'':`<option selected>${T('自由配對','Custom pair')}</option>`}${list(qs,(v,j)=>`<option value="${v.id}" ${q===v?'selected':''}>${j+1} · ${esc(L(v,'prompt'))}</option>`)}</select></div></div>
 <h2 class="prompt">${q?esc(L(q,'prompt')):T('先找一個共同點，再看哪個製程最不同。','What do they share? Which production step differs most?')}</h2>
 <div class="compareGrid">${list(ps,(p,j)=>`<div class="side">${choose(p,j)}<button data-bottle="${p.id}">${picture(p)||`<span class="noImage">${esc(p.brand)}</span>`}<b>${esc(alt(p))}</b></button></div>`)}
 ${list(facts(),([z,e,get])=>`<div class="difference"><span>${T(z,e)}</span>${list(ps,p=>`<p>${esc(get(p))}</p>`)}</div>`)}</div>
 ${q?`<div class="solve"><button id="explain" class="solid" aria-expanded="false">${T('查看解說','See explanation')}</button><p id="explanation" hidden>${esc(answers[q.id][+en])}</p></div>`:''}
 <div class="notebook"><label for="pairNote">${T('我的比較筆記','My notes')}</label><textarea id="pairNote" rows="3" maxlength="1800" placeholder="${T('哪一點最值得記住？','Which detail stood out?')}">${esc(read(key,''))}</textarea><small id="noteState">${T('只儲存在這個瀏覽器','Stored in this browser only')}</small></div>
 <div class="bottom"><button class="under" id="sharePair">${T('複製這組連結','Copy pair link')}</button><button data-go="library" class="under">${T('從酒庫選酒','Pick from library')}</button><button class="solid" data-guide="${next.id}">${T('下一組','Next pair')} · ${qs.indexOf(next)+1} / ${qs.length}</button></div></section>`;
 $('#pairNote').oninput=e=>$('#noteState').textContent=save(key,e.target.value)?T('已儲存在此瀏覽器','Saved in this browser'):T('儲存失敗，請複製筆記。','Could not save. Copy your notes.');
 $('#sharePair').onclick=async()=>{const href=url('pairs',{pair:ps.map(p=>p.id).join('.')});try{await navigator.clipboard.writeText(href);flash(T('已複製連結','Copied'))}catch{prompt(T('複製連結','Copy link'),href)}};
 $('#guided').onchange=e=>go('pairs',{guide:e.target.value});
 if(q)$('#explain').onclick=e=>{
  const a=$('#explanation');a.hidden=!a.hidden;e.target.setAttribute('aria-expanded',!a.hidden);e.target.textContent=a.hidden?T('查看解說','See explanation'):T('收起解說','Hide explanation');
  if(!a.hidden){done.add(q.id);save('bs.reviewed',[...done]);$('#reviewed').textContent=reviewed();a.scrollIntoView({block:'nearest'})}
 };
 $$('[data-side]').forEach(s=>s.onchange=()=>{const j=+s.dataset.side,ids=ps.map(p=>p.id);if(ids[1-j]===s.value)ids.reverse();else ids[j]=s.value;go('pairs',{pair:ids.join('.')})})
}
function cocktails(){
 const all=db.cocktails;
 let chosen=all.find(c=>c.id===param('mix'))||all[0];
 $('#view').innerHTML=`<section class="mixPage"><div class="mixNav"><div class="eyebrow">COCKTAIL INDEX</div><h1>${T('雞尾酒與基酒','Cocktails')}</h1>${input('mixSearch',mixQuery,T('搜尋酒名或配方原料','Search cocktails or ingredients'))}<div id="menu"></div></div><article id="recipe"></article></section>`;
 function update(){
  const a=all.filter(c=>match(c.words,mixQuery));
  if(!a.includes(chosen))chosen=a[0];
  $('#menu').innerHTML=list(a,t=>`<button data-recipe="${t.id}" aria-pressed="${t===chosen}"><b>${esc(L(t))}</b><span>${esc(alt(t))}</span></button>`);
  if(!chosen){$('#recipe').innerHTML=`<p>${T('沒有符合的配方，試試「威士忌」或「檸檬」。','No match. Try whisky or lemon.')}</p>`;return}
  const ps=chosen.example_product_ids.map(id=>P[id]),p=ps.find(x=>x.pic);
  $('#recipe').innerHTML=`<div class="recipeTop"><div><p class="eyebrow">${esc(alt(chosen))}</p><h2>${esc(L(chosen))}</h2>${dl([[T('主要材料','Ingredients'),L(chosen,'components')],[T('調製方法','Method'),L(chosen,'method')]])}${link(chosen.iba_url,T('查閱 IBA 完整配方','Read full IBA recipe'))}</div>${p?`<button data-bottle="${p.id}">${picture(p)}</button>`:''}</div><h3>${T('認識配方裡的酒','Bottles to explore')}</h3><p class="sub">${T('以下酒款只作基酒和配料的風格示例。','The bottles illustrate the styles of spirits and mixers used.')}</p>${list(ps,p=>record(p))}`;
  $$('[data-recipe]').forEach(b=>b.onclick=()=>{chosen=all.find(c=>c.id===b.dataset.recipe);history.replaceState({},'',url('mixes',{mix:chosen.id}));const m=$('#menu'),x=m.scrollLeft,y=m.scrollTop;update();m.scrollLeft=x;m.scrollTop=y;scrollTo(0,0)})
 }
 $('#mixSearch').oninput=e=>{mixQuery=e.target.value;update()};update()
}
