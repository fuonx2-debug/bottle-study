// Each bilingual line is one concept. The last three lines are the application question, choices and explanation.
const malt=`
0|原料|Grain
為什麼大麥要先發芽？|Why let barley sprout?
葡萄汁裡已經有糖，大麥儲存的卻主要是澱粉。要讓酵母開始工作，得先把澱粉拆成糖。|Grape juice comes with sugar. Barley stores most of its energy as starch. First we need to turn that starch into sugar the yeast can use.
發麥|Malting
讓大麥吸水、發芽，啟動能分解澱粉的酵素。再用熱風烘乾麥芽，讓發芽停下來。如果用泥煤煙烘麥，煙燻味可能從這一步就進入酒中。|Soaking and germination activate enzymes that break down starch. Kilning stops growth. Smoke from burning peat during drying can give the finished whisky a smoky aroma.
糖化|Mashing
把乾麥芽磨碎，加熱水攪拌，讓酵素把澱粉拆成糖。濾去麥渣後，留下甜甜的麥汁（wort）。這時還沒加入酵母。|Mill the malt and mix it with hot water. Enzymes convert starch into sugars. Drain the sweet liquid, called wort. The yeast has yet to go in.
剛濾出的麥汁為什麼是甜的？|Why does fresh wort taste sweet?
酵母製造了糖/澱粉已轉成糖/木桶釋出甜味|Yeast made sugar/Starch became sugar/Oak added sweetness
1|糖化把澱粉拆成糖。下一步，酵母才會消耗糖來產生酒精。|Mashing makes sugars available. Fermentation comes next, when yeast consumes them to make alcohol.

2|發酵與蒸餾|Distillation
酒精是在哪一步出現的？|When does alcohol appear?
先發酵，再蒸餾。把一杯含酒精的發酵液加熱，收集蒸氣再冷凝，便能得到酒精濃度更高的液體。|Fermentation comes first. Heat the fermented liquid, collect vapour and condense it to obtain a more concentrated spirit.
發酵|Fermentation
酵母把麥汁裡的糖轉為酒精和二氧化碳，也會產生帶果香的酯類等物質。發酵完成後的液體叫 wash，酒精濃度接近啤酒。|Yeast turns wort sugars into alcohol and carbon dioxide. It also produces compounds such as fruity esters. The resulting liquid, called wash, is roughly as strong as beer.
蒸餾|Distillation
蘇格蘭單一麥芽使用銅製壺式蒸餾器，通常蒸餾兩次。酒廠從第二次流出的酒液中截取中段（heart）入桶，取酒時機會改變留下的香氣。|Single malt Scotch uses copper pot stills, usually in two runs. The middle fraction, or heart, of the spirit run goes into wood. Changing the cut points changes which aromas remain.
如果麥汁沒有發酵，直接蒸餾會怎樣？|What if you distil unfermented wort?
沒有發酵產生的酒精可濃縮/得到更高酒精度/立即出現木香|No fermentation alcohol to concentrate/Higher strength/Instant oak aroma
0|酵母在發酵時製造酒精，蒸餾負責分離和濃縮。|Yeast makes alcohol in fermentation. Distillation separates and concentrates it.

1|產地|Origin
產地能告訴你多少？|What can a region tell you?
先找國家，再看產區。Scotch Whisky 必須在蘇格蘭蒸餾、在當地橡木桶熟成至少三年，裝瓶時酒精濃度至少 40% vol。|Start with the country, then the region. Scotch is distilled in Scotland, matured there in oak for at least three years and bottled at a minimum of 40% alcohol by volume.
五大產區|Five regions
找出高地 Highland、低地 Lowland、斯佩塞 Speyside、艾雷島 Islay 和坎貝爾鎮 Campbeltown。艾雷島常見泥煤煙燻風格，斯佩塞常有果香。這些只是幫你提出猜想的線索。|Look for Highland, Lowland, Speyside, Islay and Campbeltown. Peaty smoke is common on Islay and fruit is often associated with Speyside. Use these tendencies as clues, never guarantees.
看實例|On the bottle
麥卡倫酒廠位於斯佩河畔，屬於斯佩塞。斯佩塞也在高地範圍內，當地酒廠可以選用 Highland 或 Speyside。這就解釋了瓶上為何印著 Highland。|The Macallan sits beside the River Spey in Speyside. Since Speyside is within the Highland region, a producer there may use either name. Look for Highland on this label.
看到 Islay 就能確定有濃烈煙燻味嗎？|Does Islay guarantee heavy smoke?
一定有/一定沒有/還要看烘麥等工藝|Always/Never/Check production choices too
2|產區交代來源。烘麥是否使用泥煤煙，才是判斷煙燻風格的重要線索。|The region tells us where. Whether peat smoke was used when drying malt is a stronger clue to smoke.

0|類別與調和|Categories
Single 指的是什麼？|What does “single” count?
把「來自幾家酒廠」和「來自幾個桶」分開看。蘇格蘭威士忌有五個法定類別，另有描述裝瓶方式的用語。|Count distilleries separately from casks. Scotch has five legal categories. Bottling terms give additional information.
單一酒廠|Single distillery
Single Malt 是一家酒廠只用發芽大麥作穀物原料，以壺式蒸餾器分批蒸餾。Single Grain 同樣來自一家酒廠，可以用其他穀物。Single Cask 則說明酒來自同一桶。|Single Malt uses only malted barley as its grain, batch-distilled in pot stills at one distillery. Single Grain comes from one distillery and may use other cereals. Single Cask describes one individual cask.
調和|Blending
多家酒廠的單一麥芽調配成 Blended Malt，多家酒廠的單一穀物調配成 Blended Grain。Blended Scotch 則同時用到單一麥芽和單一穀物威士忌。|Combining single malts from different distilleries gives Blended Malt. Combining their single grains gives Blended Grain. Blended Scotch combines both single malt and single grain whisky.
同一家酒廠把三桶自己的單一麥芽調在一起，還能叫什麼？|A distillery marries three casks of its own single malt. Which still fits?
Single Cask/Single Malt/Blended Grain|Single Cask/Single Malt/Blended Grain
1|酒廠只有一家，仍可稱 Single Malt。三桶一起裝瓶就不能說是單桶。|The distillery count is still one. Three casks rule out a single-cask bottling.

6|木桶與熟成|Oak
雪莉桶和雙桶，差在哪裡？|What makes the casks different?
讀木桶要分兩步。先問用哪種橡木，再問桶裡曾裝過什麼。這兩個答案可以同時出現在一句話裡。|Ask two questions. Which oak was used? What did the cask hold before the whisky? Both answers can appear in a single phrase.
桶材|Oak species
在麥卡倫的品飲描述裡，美國橡木常帶出香草與柑橘，歐洲橡木常讓人聯想到辛香和乾果。木種、烘烤、使用次數都會改變結果。|Macallan associates American oak with vanilla and citrus, European oak with spice and dried fruit. Oak species, heat treatment and previous fills all matter.
潤桶|Seasoning
麥卡倫 Sherry Oak 12 以雪莉酒潤過的歐洲橡木桶為主。Double Cask 12 結合美國與歐洲橡木桶，兩種都用雪莉酒潤桶。雙桶在這裡指兩種桶的組合。|Sherry Oak 12 relies mainly on sherry-seasoned European oak. Double Cask 12 combines sherry-seasoned American and European oak. Here, “double” refers to two oak traditions.
兩款麥卡倫 12 年都可以有什麼共同點？|What can both Macallan 12s share?
都用雪莉酒潤過的桶/只用一個桶/只用美國橡木|Sherry seasoning/Just one cask/Only American oak
0|兩款都接觸雪莉潤桶。比較同酒齡的酒，可以集中看桶材與風味描述。|Both use sherry-seasoned casks. Holding the age constant lets you focus on oak and tasting descriptions.

7|風味與品飲|Tasting
怎樣把「香」說清楚？|How do you describe an aroma?
先把感受分成聞香（nose）、入口（palate）和餘韻（finish）。即使手邊沒有酒，也可以用廚房裡的材料練習辨認。|Separate nose, palate and finish. Practise with familiar kitchen ingredients even without a glass of whisky.
聞香|Nose
把葡萄乾、橙皮和肉桂分開聞。先說是果香還是辛香，再分新鮮或乾燥、甜香或辛辣。酒評寫「葡萄乾」，說的是氣味相似。|Smell raisins, orange peel and cinnamon separately. Start with fruit or spice. Then distinguish fresh from dried, sweet-smelling from pungent. A raisin note is an analogy.
口感與餘韻|Palate & finish
入口時留意質感輕盈還是油潤，接著觀察哪一種味道留得最久。試著把「甜」拆開，分清鼻子聞到的香草香和舌頭感到的甜味。|Notice a light or oily texture and which flavour lasts longest. Separate the sweet smell of vanilla from sweetness perceived on the tongue.
「肉桂的辛香最後還留著」寫在哪一欄最合適？|Where would you record lingering cinnamon?
酒色/原料/餘韻|Colour/Ingredients/Finish
2|「最後還留著」描述餘韻。香氣相似也不能證明加入了肉桂。|The word “lingering” describes the finish. It does not establish cinnamon as an ingredient.

9|酒標判讀|Reading labels
12 年從哪一天算起？|When does the clock start?
按順序找酒廠、類別、酒齡和酒精度。放大這張正標，找到 Highland Single Malt Scotch Whisky，再找底部的 alc. 43% vol.。|Find producer, category, age and strength. Enlarge this label, read Highland Single Malt Scotch Whisky, then locate the alcohol percentage at its foot.
酒齡|Age statement
從入桶開始計，裝瓶即停止。同一瓶裡有不同酒齡的蘇格蘭威士忌時，標示的年數以最年輕的酒液為準。沒有標出酒齡，也要符合最低熟成要求。|Count time in oak until bottling. For Scotch containing whiskies of different ages, the youngest sets the age statement. Even a bottle without an age statement must meet the minimum maturation rule.
酒精度|ABV
43% vol 表示每 100 毫升酒中約有 43 毫升純酒精。這張照片是 750 毫升版本，其他市場的容量和酒精度可能不同，先核對你手上的版本。|43% ABV means about 43 ml of pure alcohol per 100 ml. This photograph shows a 750 ml release. Check the bottle in hand, as markets and editions may vary.
把 12、15、18 年的酒調在一起，裝瓶放十年，酒齡怎麼標？|A 12, 15 and 18 year mix sits bottled for ten years. What age applies?
22 年/12 年/18 年|22 years/12 years/18 years
1|取最年輕的 12 年。瓶中存放的十年不算入桶陳時間。|The youngest is 12. Ten years in the bottle add no cask age.

10|對比實習|Comparison
兩瓶酒，先固定一個條件|Change one thing at a time
先比較同酒齡的兩款 12 年，再把左邊換成雙桶 15 年，右邊換成雙桶 18 年。每次只挑一個問題，分清酒標能證實什麼、哪些要查酒廠。|Compare the two 12s first. Then try Double Cask 15 and 18. Ask one question per pair, separating label evidence from the producer’s extra information.
同酒齡|Same age
Sherry Oak 與 Double Cask 名稱不同，但酒廠、類別和酒齡相同。找到兩款的 Sherry 字樣，再核對酒廠如何描述木種。|Despite different range names, the two 12s share a distillery, category and age. Find the sherry wording, then check the producer’s description of each oak mix.
同系列|Same range
看 Double Cask 18 的 2022 Release。18 是最低熟成年數，2022 是發行年。只憑這兩個數字，無法推出所有酒液的蒸餾年份。|On Double Cask 18, “2022 Release” dates the edition. 18 states minimum maturation. Those numbers cannot tell you when every component was distilled.
要比較相同酒齡下兩種用桶方式，該選哪一對？|Which pairing compares cask approaches at the same age?
雪莉桶 12 與雙桶 12/雙桶 12 與雙桶 18/雙桶 15 與雙桶 18|Sherry Oak 12 and Double Cask 12/Double Cask 12 and 18/Double Cask 15 and 18
0|先固定酒齡和酒廠，再比較木桶。即使如此，選桶和批次也可能影響風味。|Hold age and distillery constant. Cask selection and batch variation can still influence flavour.
`;

const red=`
3|葡萄與品種|Grapes
一粒葡萄裡有什麼？|Inside a grape
剝開一顆深色葡萄。果肉有水分、糖和酸，果皮則藏著大量色素、香氣物質和單寧。即使果肉很淺，也可以釀出深紅色的酒。|Peel a dark grape. The flesh supplies water, sugar and acids. Skins carry pigments, aroma compounds and tannins. Pale flesh can still yield a deep red wine.
赤霞珠|Cabernet Sauvignon
赤霞珠果皮較厚，通常有清楚的單寧結構，常見黑加侖子一類的黑色水果香。成熟程度會影響果香和草本氣息的平衡。|Thick-skinned Cabernet Sauvignon often brings firm tannins and blackcurrant aromas. Ripeness affects the balance between fruit and herbal notes.
梅洛|Merlot
梅洛通常較早成熟，常令人想到李子，口感也較圓潤。波爾多常用多個品種混釀，讓不同的質感互相補足。|Merlot generally ripens earlier. Think plums and a rounder texture. Bordeaux producers often blend varieties to combine complementary textures.
果肉很淺的紅葡萄，酒色主要從哪裡來？|Where does the red colour mainly come from?
果皮/木桶/酵母|Skins/Oak/Yeast
0|多數紅葡萄的色素集中在皮裡，浸皮能把色素帶進酒液。|Most red grapes store pigments in their skins. Maceration extracts them into the liquid.

4|產地與風土|Terroir
波雅克在波爾多哪裡？|Where is Pauillac?
從大到小讀一次。法國 France、波爾多 Bordeaux、梅多克 Médoc、波雅克 Pauillac，最後才是酒莊 Château Mouton Rothschild。|Read from broad to narrow. France, Bordeaux, Médoc, Pauillac, then the estate Château Mouton Rothschild.
左岸|Left Bank
沿吉倫特河口左岸找梅多克，波雅克就在這裡。礫石土排水快、能蓄熱，有利於晚熟的赤霞珠。這是理解當地選種的一個起點。|Pauillac lies in the Médoc on the left bank of the Gironde estuary. Gravel drains readily and retains heat, helping late-ripening Cabernet Sauvignon.
右岸|Right Bank
聖埃美隆 Saint-Émilion 和波美侯 Pomerol 常見梅洛。黏土較能保水，石灰岩和礫石也分佈其間。土壤、氣候與坡向一起影響成熟。|Merlot is common in Saint-Émilion and Pomerol. Clay retains water, with limestone and gravel also present. Soil, climate and exposure affect ripening together.
酒標上寫 Pauillac，能直接讀出什麼？|What does Pauillac identify?
葡萄品種/產區/酒莊名|Variety/Appellation/Estate
1|波雅克是產區。品種與比例要另查酒莊當年的技術資料。|Pauillac is the appellation. Look up the estate’s vintage sheet for the blend.

5|釀造工藝|Vinification
葡萄汁怎樣變成紅酒？|How does juice become red wine?
採收、分選、破皮後，讓葡萄汁和果皮接觸。浸皮和酒精發酵往往同時進行，卻負責不同的變化。|After picking, sorting and crushing, juice meets skins. Maceration and alcoholic fermentation often overlap, but each does a different job.
發酵|Fermentation
酵母把葡萄糖分轉成酒精和二氧化碳。氣泡會把果皮頂到液面，形成一層「酒帽」。釀酒師可以把下方的酒液抽上來淋回去，稱為淋皮。|Yeast turns grape sugars into alcohol and carbon dioxide. Bubbles lift skins into a cap. Pumping liquid from below over this cap is called a pump-over.
浸皮與壓榨|Maceration & pressing
酒液從皮和籽萃取色素及單寧。釀酒師決定何時排出自流酒，再壓榨剩下的皮渣。壓榨酒常有較多單寧，可以留待調配。|Liquid extracts pigment from skins and tannin from skins and seeds. Drain the free-run wine, then press the remaining solids. The firmer press wine can be reserved for blending.
淋皮讓酒液反覆接觸哪一部分？|What does a pump-over wet?
木桶/酒塞/浮在上面的果皮|Barrels/Corks/The cap of skins
2|果皮與酒液的接觸會影響萃取。增加酒精的主要工作則由酵母完成。|Skin contact affects extraction. Yeast is responsible for producing alcohol.

3|混釀與年份|Blending
同一個酒莊，配方會變嗎？|Does the blend change?
年份記錄葡萄的收穫年。溫度、降雨與採收時機都有差異，釀酒師每年要重新評估各個地塊和品種的表現。|A vintage marks the harvest year. Heat, rainfall and picking dates vary, so winemakers assess each plot and variety anew.
分開釀造|Separate lots
不同地塊或品種可以分批發酵。分開保存各批酒，能讓釀酒師試配不同比例，觀察果香、酸度和單寧如何改變。|Different plots and varieties can ferment separately. Keeping lots apart lets a winemaker trial proportions and assess fruit, acidity and tannins.
比例實例|Blend in practice
木桐 2016 用了 83% 赤霞珠、15% 梅洛、1% 品麗珠和 1% 小維多。2017 的赤霞珠升至 90%。這些數字來自酒莊資料，單看正標看不出來。|Mouton 2016 combined 83% Cabernet Sauvignon, 15% Merlot, 1% Cabernet Franc and 1% Petit Verdot. Cabernet Sauvignon rose to 90% in 2017. These figures come from the estate.
木桐 2016 的赤霞珠比例，可以直接套用到 2017 嗎？|Can we assume the same Cabernet share in 2017?
不能，每年會調整/可以，同一產區就相同/可以，同一酒莊就相同|No, blends vary/Yes, same appellation/Yes, same estate
0|同一酒莊兩個年份相差 7 個百分點。每次都要核對年份。|The two vintages differ by seven percentage points. Check the vintage every time.

6|橡木與陳年|Maturation
香草味從哪裡來？|Where does vanilla come from?
酒精發酵之後，紅酒可以在不鏽鋼槽、水泥槽或橡木桶裡繼續發展。容器選擇會影響氧氣接觸和香氣。|After fermentation wine can mature in stainless steel, concrete or oak. The choice influences oxygen exposure and aroma.
橡木桶|Barrel ageing
新橡木桶較容易帶來香草、烘烤和香料氣息。已使用多次的桶通常木味較弱。桶的大小、烘烤程度和時間也會改變結果。|New oak often gives more vanilla, toast and spice than repeatedly used wood. Barrel size, toast level and time in wood also influence the result.
瓶中發展|Bottle ageing
裝瓶後有些紅酒會從鮮果走向乾果、皮革和森林地表的氣味，單寧感可能變柔。發展速度取決於酒本身與儲存環境，並非每瓶都適合久放。|Some wines evolve from fresh fruit to dried fruit, leather or forest floor in bottle. Tannins may soften. Potential depends on the wine and storage.
若想少一點新木香，其他條件相近時可試什麼？|How might a producer reduce new-oak aromas?
換更多新桶/改用多次用過的桶/換上深色酒瓶|More new barrels/Previously used barrels/Darker bottles
1|多次使用後，木材容易釋出的香味物質已經減少。|After successive fills, fewer readily extractable oak aromas remain.

8|品飲與結構|Tasting
酸和澀，怎樣分辨？|Acidity or tannin?
先聞香，再分辨口腔的感覺。黑加侖子是香氣，酸度、單寧和酒體則幫助描述一口酒的結構。|Smell first, then consider sensations in the mouth. Blackcurrant describes aroma. Acidity, tannins and body describe structure.
酸度|Acidity
想像咬一口檸檬後兩頰生津。這種唾液增加的反應是判別酸度的線索。帶有成熟水果的甜香，也可以有高酸度。|Think of biting a lemon. The mouth-watering response is a clue to acidity. A ripe, sweet-smelling fruit aroma can coexist with high acidity.
單寧|Tannin
想像一杯泡得很濃的紅茶，牙齦和舌面有乾澀、收緊的感覺。再問自己是細緻、絲滑，還是粗糙？這是在描述單寧質地。|Think of strong black tea drying your gums and tongue. Is the grip silky, fine or coarse? That describes tannin texture.
哪一種感覺較能提示酸度？|Which sensation points to acidity?
牙齦乾澀/聞到花香/口腔生津|Dry gums/Floral scent/Salivation
2|生津是酸度的線索，牙齦收緊則多與單寧有關。|Salivation points to acidity. A drying grip suggests tannins.

9|酒標判讀|Reading labels
酒莊、年份、產區在哪裡？|Read the label in three stops
先看中間的 Château Mouton Rothschild，再往下找 2016 和 Pauillac。這三個位置分別回答誰釀、哪一年採收、來自哪裡。|Start with Château Mouton Rothschild in the centre, then find 2016 and Pauillac below. These tell you who, when and where.
採收年|Vintage
這批葡萄在 2016 年 9 月 26 日至 10 月 14 日採收。後續還要釀造、陳年和裝瓶。不能把 2016 當作裝瓶日期或酒齡。|These grapes were picked between 26 September and 14 October 2016. Vinification, ageing and bottling followed. The vintage records harvest.
藝術酒標|Artwork
最上方的人物剪影出自 William Kentridge。把它和徐冰為 2018 年設計的方塊字並排，先看圖案判斷版本，再核對年份數字。|William Kentridge created the silhouettes at the top. Compare them with Xu Bing’s square lettering for 2018, then confirm the year in print.
如果在 2018 年裝瓶，2016 指什麼？|If bottled in 2018, what does 2016 mean?
葡萄採收年/酒莊成立年/裝瓶年|Harvest year/Founding year/Bottling year
0|年份跟著採收走，木桶陳年和裝瓶不會改變這個年份。|The vintage stays with the harvest through maturation and bottling.

10|對比實習|Comparison
同一酒莊的四張面孔|One estate, four vintages
把木桐 2015 到 2018 的酒標兩兩並排。先遮住下方年份，只觀察畫作；再找出每一年都保留的文字。|Compare Mouton vintages from 2015 through 2018 in pairs. Cover the year and study the art. Then find the words that stay the same.
共同點|What stays
四張酒標都可以找到酒莊名和 Pauillac。酒莊身份和產區固定，正好用來練習分辨年份差異。|All four show the estate name and Pauillac. Keeping the producer and appellation fixed helps isolate vintage differences.
變化|What changes
先選 2016 和 2018。人物剪影換成兩個像漢字的方塊，裡面其實藏著 Mouton Rothschild。赤霞珠從 83% 到 86% 的變化，則要翻查兩年的酒莊資料。|Compare 2016 and 2018. Silhouettes give way to square characters spelling Mouton Rothschild. The shift from 83% to 86% Cabernet requires the estate’s records.
只看這兩張正標，哪一項還不能確定？|What remains unknown from these two front labels alone?
酒莊名/赤霞珠比例/年份|Estate/Cabernet percentage/Vintage
1|畫作幫助辨認版本，混釀比例要看對應年份的技術資料。|The artwork helps identify an edition. Consult the vintage sheet for percentages.
`;
export const courses=[malt,red].map(s=>s.trim().split(/\n\n/).map(block=>{
 const [[art,zh,en],title,intro,a,b,c,d,q,opts,[correct,...why]]=block.split('\n').map(row=>row.split('|'));
 return {art:+art,name:[zh,en],title,intro,tabs:[[a,b],[c,d]],q,opts:opts.map(o=>o.split('/')),correct:+correct,why};
}));
