const mic='https://www.themacallan.com/en-us/';
const mouton='https://www.chateau-mouton-rothschild.com/';
const free='https://freerangebrooklyn.com/wp-content/uploads/Macallan-';
export const photos=[
[
 ['macallan-front.jpg',680,2380,63,1034,551,934],['macallan-back.jpg',680,2380,104,1088,476,850],
 ['dc12.jpg',1238,1650,443,721,358,612],['dc12b.jpg',1238,1650,453,749,328,577],
 ['dc15.jpg',1238,1650,444,722,358,615],['dc15b.jpg',1238,1650,455,761,322,574],
 ['dc18.jpg',1238,1650,436,749,364,612],['dc18b.jpg',1238,1650,461,747,324,573]
],
[['mouton-label.jpg',464,675,0,0,464,675],['mouton-back.jpg',1080,1080,439,492,210,370],
['2015.jpg',464,681,0,0,464,681],null,['2017.jpg',464,671,0,0,464,671],null,['2018.jpg',464,685,0,0,464,685],null]
];
export const labels=[
[
 ['Sherry Oak 12','12',['雪莉潤桶，以歐洲橡木為主','Mainly European oak, sherry seasoned'],['葡萄乾、薑、肉桂','Raisin, ginger, cinnamon']],
 ['Double Cask 12','12',['美國與歐洲橡木，均以雪莉酒潤桶','Sherry-seasoned American & European oak'],['香草、柑橘、奶油糖','Vanilla, citrus, butterscotch']],
 ['Double Cask 15','15',['美國與歐洲橡木，均以雪莉酒潤桶','Sherry-seasoned American & European oak'],['蜂蜜、朱古力、奶油糖','Honey, chocolate, butterscotch']],
 ['Double Cask 18','18',['美國與歐洲橡木，均以雪莉酒潤桶','Sherry-seasoned American & European oak'],['香草、橙、太妃糖','Vanilla, orange, toffee']]
],
[
 ['Mouton 2016','William Kentridge',['人物剪影','A procession of silhouettes'],[83,15,1,1],['黑加侖子、胡椒、可可','Cassis, pepper, cocoa']],
 ['Mouton 2015','Gerhard Richter',['流動的紅與綠','Flowing red and green'],[82,16,2,0],['黑莓、烘烤、甘草','Blackberry, toast, liquorice']],
 ['Mouton 2017','Annette Messager',['手寫的 Hallelujah','Handwritten Hallelujah'],[90,9,0,1],['野莓、胡椒、乾花','Wild berries, pepper, dried flowers']],
 ['Mouton 2018','Xu Bing · 徐冰',['英文方塊字','Square Word Calligraphy'],[86,12,2,0],['櫻桃、肉豆蔻、薄荷','Cherry, nutmeg, mint']]
]];
const swa='https://www.scotch-whisky.org.uk/discover-scotch/';
export const sources=[[
 ['Scotch Whisky Association · Production',swa+'how-its-made/'],
 ['SWA · Five categories',swa+'enjoying-scotch/scotch-whisky-categories/'],
 ['SWA · Regions',swa+'enjoying-scotch/scotch-whisky-regions/'],
 ['SWA · Labelling','https://www.scotch-whisky.org.uk/media/2387/guidance-for-bottlers-and-producers_2025.pdf'],
 ['The Macallan · Sherry Oak 12',mic+'single-malt-scotch-whisky/sherry-oak-12-years-old'],
 ...[12,15,18].map(n=>['The Macallan · Double Cask '+n,mic+(n===18?'double-cask-18-years-old-2022-release':'single-malt-scotch-whisky/double-cask-'+n+'-years-old-2018-2024')]),
 ...['12-Sherry-Oak-Cask','12-double','15-double','18-double'].flatMap((slug,i)=>['','-back'].map(b=>['Free Range · '+labels[0][i][0]+(b?' · Back':' · Front'),free+slug+'-bottle'+b+(i?'':'-scaled')+'.jpg'])),
 ['Edrington · Bottle','https://brand-assets.edrington.com/transform/93823c53-8c7d-4fdf-b1e9-47276053109a/MAC2018SherryOak12YOBottle700ml-5000px-300dpi-initial']
],[
 ['Bordeaux · Winemaking','https://www.bordeaux.com/en/know-how/winemaking-steps/'],
 ['Bordeaux · Cabernet Sauvignon','https://www.bordeaux.com/en/grape-varieties/cabernet-sauvignon/'],
 ['WSET · Wine','https://www.wsetglobal.com/news-insights/insight-opinion/what-is-wine/'],
 ['WSET · Acidity','https://www.wsetglobal.com/news-insights/insight-opinion/understanding-acidity-in-wine'],
 ...[2016,2015,2017,2018].flatMap((year,i)=>[['Mouton Rothschild · '+year,mouton+'chateau-mouton-rothschild/chateau-mouton-rothschild-'+year],[labels[1][i][1],mouton+'label-art/discover-the-artwork/'+['william-kentridge','gerhard-richterchateau-mouton-rothschild-2015-label','annette-messager','xu-bing'][i]]]),
 ['La Crypte du Vin · 2016 Back','https://lacrypteduvin.fr/cdn/shop/files/Chateau-Mouton-Rothschild-2016-Vin-de-Pauillac-contre-etiquette.png?v=1767365187&width=1946']
]];
