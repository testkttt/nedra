// Данные: блоки, объекты, предметы, рецепты, существа
const S=16,W=600,H=240,HELLY=206,SEA=56;
const A=0,DIRT=1,GRASS=2,STONE=3,WOOD=4,TRUNK=5,COP=6,IRON=7,GOLD=8,CRYS=9,TORCH=10,SAND=11,BENCH=12,FURN=13,SAP=14,PLAT=15,BRICK=16,BED=17,GLASS=18,SHROOM=19,CHEST=20,SNOW=21,DOOR=22,
ASH=23,EBON=24,CGR=25,SHAD=26,HELL=27,OBS=28,ROPE=29,CACT=30,HERB=31,ANVIL=32,TABLE=33,CHAIR=34,BEDO=35,LIFE=36,POT=37,ALTAR=38,ALCH=39,ICE=40,CLOUD=41;
const T=[];
const DC=['#976b4b','#a87a57','#805a3f','#b98a64'],ST=['#80808a','#91919c','#6e6e78','#a2a2ac'];
// s твёрдый, h прочность, t нужная кирка, d добыча, c палитра, ore вкрапления, l свет [r,g,b], mc цвет карты
T[A]={};
T[DIRT]={s:1,h:.3,d:'dirt',c:DC};
T[GRASS]={s:1,h:.3,d:'dirt',c:DC,top:['#1cb84a','#148a3a','#4fe06f'],mc:'#1cd85e'};
T[SNOW]={s:1,h:.3,d:'dirt',c:['#c9d9ea','#dfeaf6','#b0c4dc','#eef6ff'],top:['#f2f8ff','#cddcee','#ffffff'],mc:'#e6f0fa'};
T[CGR]={s:1,h:.3,d:'dirt',c:DC,top:['#8d7fd8','#6152a8','#b8acf5'],mc:'#8d7fd8'};
T[STONE]={s:1,h:.7,d:'stone',c:ST};
T[EBON]={s:1,h:1.1,t:3,d:'ebon',c:['#6d5a96','#7d69a8','#594a7c','#9080ba']};
T[ICE]={s:1,h:.7,d:'ice',c:['#90c3ea','#a6d4f4','#78aede','#c8e8fc']};
T[CLOUD]={s:1,h:.4,d:'cloud',c:['#dfe9f8','#eef4fd','#c6d5ec','#ffffff']};
T[ASH]={s:1,h:.5,d:'ash',c:['#48414f','#554c5c','#3b3441','#645a6b']};
T[WOOD]={s:1,h:.4,d:'wood',c:['#a9784f','#b7865c','#96683f','#c4946a'],plank:1};
T[TRUNK]={h:.45,d:'wood',mc:'#976b4b'};T[CACT]={h:.35,d:'wood',mc:'#497811'};
T[COP]={s:1,h:.9,t:1,d:'cop',c:ST,ore:['#d06b28','#f5a064','#8f4115']};
T[IRON]={s:1,h:1.2,t:2,d:'iron',c:ST,ore:['#c4a58c','#f0dcc8','#87705d']};
T[GOLD]={s:1,h:1.5,t:3,d:'gold',c:ST,ore:['#e8c21e','#fff08a','#9c7a10']};
T[CRYS]={s:1,h:2,t:4,d:'crys',c:ST,ore:['#3fc8f0','#d2f8ff','#1c7cb4'],l:[.1,.3,.42]};
T[SHAD]={s:1,h:2,t:4,d:'shad',c:['#5f5080','#6d5d90','#4f4270','#7b6aa0'],ore:['#7a5cff','#c0b0ff','#3a2a90']};
T[HELL]={s:1,h:2.6,t:5,d:'hell',c:['#5a3038','#6a3840','#48262e','#7a444a'],ore:['#ff6a24','#ffd070','#b02c14'],l:[.6,.25,.08]};
T[OBS]={s:1,h:2.6,t:5,d:'obs',c:['#33285a','#40336c','#271e48','#5c4c90']};
T[TORCH]={h:.05,d:'torch',l:[1,.87,.62],mc:'#fff06a'};
T[SAND]={s:1,h:.25,d:'sand',c:['#d8c07a','#e6d092','#c4aa62','#f2e2ac']};
T[SAP]={h:.05,d:'acorn'};T[PLAT]={h:.15,d:'plat',mc:'#a9784f'};T[ROPE]={h:.05,d:'rope',mc:'#b79a68'};
T[BRICK]={s:1,h:.8,d:'brick',c:['#8e8e98','#9c9ca6','#7c7c86','#b0b0ba'],brick:1};
T[BED]={s:1,h:1e9,t:99,c:['#241c2c','#2c2236','#1c1522','#362a40']};
T[GLASS]={s:1,h:.15,d:'glass',clear:1,mc:'#c8f0fa'};
T[SHROOM]={h:.05,d:'shroom',l:[.12,.3,.5]};T[HERB]={h:.05,d:'herb'};
// Объекты из нескольких клеток: w,h в клетках
const OB={[BENCH]:[2,1],[FURN]:[3,2],[ANVIL]:[2,1],[TABLE]:[3,2],[CHAIR]:[1,2],[BEDO]:[4,2],[CHEST]:[2,2],[DOOR]:[1,3],[LIFE]:[2,2],[POT]:[2,2],[ALTAR]:[3,2],[ALCH]:[1,1]};
for(const k in OB)T[k]={h:.35,mc:'#b7865c'};
T[BENCH].d='bench';T[FURN].d='furn';T[FURN].l=[.9,.5,.2];T[ANVIL].d='anvil';T[TABLE].d='table';T[CHAIR].d='chair';T[BEDO].d='bed';T[CHEST].d='chest';T[DOOR].d='door';T[ALCH].d='alch';
T[LIFE].d='lifeC';T[LIFE].h=1;T[LIFE].l=[.55,.12,.2];T[LIFE].mc='#ff3050';T[POT].h=.1;T[ALTAR].h=1e9;T[ALTAR].t=99;T[ALTAR].l=[.4,.2,.6];
const STN={[BENCH]:'верстака',[FURN]:'печи',[ANVIL]:'наковальни',[ALTAR]:'алтаря скверны',[ALCH]:'алхимической колбы'};
// Задние стены
const WL=[0,{c:['#4c3426','#57402f','#40291d']},{c:['#3c3c46','#464650','#32323a']},{c:['#5d4029','#684a32','#4c3320'],plank:1,d:'wwall'},{c:['#4a4a54','#565660','#3e3e48'],brick:1,d:'swall'},{c:['#352b4c','#40355a','#2a213e']},{c:['#3c5a7a','#486a8c','#304a66']}];

const I={
dirt:{n:'Земля',b:DIRT},stone:{n:'Камень',b:STONE},wood:{n:'Древесина',b:WOOD},sand:{n:'Песок',b:SAND,i:'Падает без опоры'},brick:{n:'Каменный кирпич',b:BRICK},glass:{n:'Стекло',b:GLASS},ebon:{n:'Темнокамень',b:EBON},ice:{n:'Лёд',b:ICE},ash:{n:'Пепел',b:ASH},obs:{n:'Обсидиан',b:OBS,v:60},cloud:{n:'Облако',b:CLOUD,i:'Падать на него не больно'},
torch:{n:'Факел',b:TORCH,v:10,i:'Рядом с факелом твари не появляются'},plat:{n:'Деревянный помост',b:PLAT,i:'Сквозь него можно прыгать'},rope:{n:'Верёвка',b:ROPE,v:2,i:'По ней можно лазать: W и S'},
wwall:{n:'Деревянная стена',wl:3,i:'Задняя стена, нужна для дома'},swall:{n:'Каменная стена',wl:4,i:'Задняя стена, нужна для дома'},
door:{n:'Деревянная дверь',o:DOOR,i:'Тебя пропускает, тварей — нет'},bench:{n:'Верстак',o:BENCH},furn:{n:'Печь',o:FURN},anvil:{n:'Наковальня',o:ANVIL},alch:{n:'Алхимическая колба',o:ALCH},table:{n:'Стол',o:TABLE},chair:{n:'Стул',o:CHAIR},chest:{n:'Сундук',o:CHEST},bed:{n:'Кровать',o:BEDO,i:'ПКМ: точка возрождения и сон до утра'},
acorn:{n:'Жёлудь',b:SAP,i:'Посади на траву'},
gel:{n:'Слизь',v:1},cop:{n:'Медная руда',v:8},iron:{n:'Железная руда',v:15},gold:{n:'Золотая руда',v:40},shad:{n:'Сумрачная руда',v:90},hell:{n:'Адский камень',v:120},crys:{n:'Кристалл',v:80},
copB:{n:'Медный слиток',v:30},ironB:{n:'Железный слиток',v:60},goldB:{n:'Золотой слиток',v:180},shadB:{n:'Сумрачный слиток',v:320},hellB:{n:'Адский слиток',v:450},
star:{n:'Упавшая звезда',v:100},lens:{n:'Линза',v:100},bone:{n:'Кость',v:20},rot:{n:'Гниль',v:10},shroom:{n:'Светогриб',heal:15,v:12,i:'Лечит 15'},herb:{n:'Солнцецвет',v:20,i:'Для зелий'},
potion:{n:'Зелье лечения',heal:100,v:60,i:'Лечит 100, потом 45 с нельзя пить'},manaP:{n:'Зелье маны',mana:100,v:40,i:'Восстанавливает 100 маны'},
ironP:{n:'Зелье железной кожи',buff:'iron',v:200,i:'+8 защиты на 4 минуты'},swiftP:{n:'Зелье скорости',buff:'swift',v:200,i:'+25% скорости на 4 минуты'},regenP:{n:'Зелье регенерации',buff:'regen',v:200,i:'Быстрое восстановление на 4 минуты'},shineP:{n:'Зелье сияния',buff:'shine',v:200,i:'Ты светишься 4 минуты'},
lifeC:{n:'Кристалл жизни',v:1500,i:'Навсегда +20 к здоровью'},manaC:{n:'Кристалл маны',v:300,i:'Навсегда +20 к мане'},
p1:{n:'Деревянная кирка',pick:1,sp:1.2,dmg:4},p2:{n:'Медная кирка',pick:2,sp:1.7,dmg:6},p3:{n:'Железная кирка',pick:3,sp:2.3,dmg:8},p4:{n:'Золотая кирка',pick:4,sp:3.1,dmg:10},p5:{n:'Кристальная кирка',pick:5,sp:4.3,dmg:14},p6:{n:'Адская кирка',pick:6,sp:6,dmg:18},
ham:{n:'Молот',ham:1,dmg:9,v:300,i:'Ломает задние стены'},
s1:{n:'Деревянный меч',sw:1,dmg:8},s2:{n:'Медный меч',sw:2,dmg:12},s3:{n:'Железный меч',sw:3,dmg:16},s4:{n:'Золотой меч',sw:4,dmg:21},s5:{n:'Кристальный меч',sw:5,dmg:30},s6:{n:'Клинок владыки',sw:6,dmg:34,v:5000},s7:{n:'Сумрачный клинок',sw:7,dmg:42,big:1},s8:{n:'Огненный меч',sw:8,dmg:58,big:1,fire:1,i:'Поджигает врагов'},
bow:{n:'Деревянный лук',bow:1,dmg:9},bow2:{n:'Золотой лук',bow:2,dmg:17},bow3:{n:'Адский лук',bow:3,dmg:34,i:'Поджигает стрелы'},arrow:{n:'Деревянная стрела',am:6,v:1,i:'Нужен лук'},farrow:{n:'Огненная стрела',am:9,v:2,i:'Поджигает, нужен лук'},
knife:{n:'Метательный нож',thr:'knife',dmg:13,v:8},boom:{n:'Бумеранг',thr:'boom',dmg:18,v:2000,max:1,i:'Возвращается в руку'},bomb:{n:'Бомба',thr:'bomb',v:60,i:'Взрывает блоки'},dyn:{n:'Динамит',thr:'dyn',v:400,i:'Большой взрыв'},
staff:{n:'Кристальный посох',mag:'bolt',dmg:19,mc:5},fstaff:{n:'Цветок пламени',mag:'flame',dmg:42,mc:9,i:'Шар прыгает и поджигает'},
boots:{n:'Облачные сапоги',acc:1,v:2000,i:'Двойной прыжок'},spd:{n:'Сапоги бегуна',acc:1,v:2500,i:'Быстрый разбег'},shoe:{n:'Счастливая подкова',acc:1,v:2500,i:'Нет урона от падения'},band:{n:'Кольцо восстановления',acc:1,v:2500,i:'Ускоряет лечение'},lamp:{n:'Шахтёрская лампа',acc:1,v:4000,i:'Освещает путь'},wings:{n:'Крылья',acc:1,v:9000,i:'Держи прыжок, чтобы лететь'},
hook:{n:'Крюк-кошка',v:1500,max:1,i:'Клавиша F: выстрелить в сторону курсора'},mirror:{n:'Волшебное зеркало',v:3000,max:1,i:'Возвращает домой'},
bucket:{n:'Пустое ведро',v:30,i:'Черпает воду и лаву'},bucketW:{n:'Ведро воды',v:30},bucketL:{n:'Ведро лавы',v:30},
bait:{n:'Слизневая корона',boss:'king',i:'Призывает Владыку слизи'},eyeB:{n:'Тревожный глаз',boss:'eye',i:'Ночью призывает Око ночи'},wormB:{n:'Гнилая наживка',boss:'worm',i:'В скверне призывает Землеглота'},
coin:{n:'Монеты'}};
const MATS=[['cop','Медный',[1,2,1],1],['iron','Железный',[2,3,2],2],['gold','Золотой',[4,5,3],3],['shadow','Сумрачный',[6,7,6],3],['hell','Адский',[8,9,8],4]];
const SETI={cop:'+1 защиты',iron:'+2 защиты',gold:'+3 защиты',shadow:'+15% скорости и +10% урона',hell:'+20% урона'};
for(const[m,n,d]of MATS)[['H','шлем'],['C','нагрудник'],['L','поножи']].forEach(([s,t],i)=>I[m+s]={n:(i==2?n.replace('ый','ые').replace('ой','ые').replace('ий','ие'):n)+' '+t,arm:i,mat:m,def:d[i],v:d[i]*120,i:'Защита '+d[i]+'. Полный комплект: '+SETI[m]});
if(matchMedia('(pointer:coarse)').matches){I.bed.i='Коснись: точка возрождения и сон до утра';I.hook.i='Кнопка «Крюк»: направь правый джойстик и нажми'}
for(const k in I){const o=I[k];o.max=o.max||(o.pick||o.sw||o.bow||o.arm!==undefined||o.acc||o.mag||o.ham?1:999);
 if(o.pick)o.i=`Кирка ${o.pick}-го уровня, урон ${o.dmg}`;else if(o.dmg)o.i=`Урон ${o.dmg}`+(o.mc?`, мана ${o.mc}`:'')+(o.i?'. '+o.i:'');if(!o.v)o.v=o.pick||o.sw?(o.pick||o.sw)*150:o.bow?o.bow*200:1}
const isWeapon=o=>!!(o&&(o.sw||o.bow||o.thr||o.mag));

// [что, сколько, из чего, станция]
const REC=[['torch',4,{wood:1,gel:1}],['bench',1,{wood:10}],['plat',2,{wood:1}],['wwall',4,{wood:1},BENCH],['furn',1,{stone:20,wood:4,torch:3},BENCH],['door',1,{wood:6},BENCH],['table',1,{wood:8},BENCH],['chair',1,{wood:4},BENCH],['chest',1,{wood:8,ironB:2},BENCH],['bed',1,{wood:15,gel:15},BENCH],['ham',1,{wood:12,stone:5},BENCH],
['copB',1,{cop:3},FURN],['ironB',1,{iron:3},FURN],['goldB',1,{gold:4},FURN],['shadB',1,{shad:3},FURN],['hellB',1,{hell:3,obs:1},FURN],['brick',2,{stone:2},FURN],['swall',4,{stone:1},BENCH],['glass',1,{sand:2},FURN],
['anvil',1,{ironB:5},BENCH],['alch',1,{glass:3},FURN],['bucket',1,{ironB:3},ANVIL],['rope',10,{wood:2},BENCH],
['s1',1,{wood:7},BENCH],['p2',1,{copB:6,wood:3},BENCH],['s2',1,{copB:5,wood:2},BENCH],['p3',1,{ironB:7,wood:3},ANVIL],['s3',1,{ironB:6,wood:2},ANVIL],['p4',1,{goldB:7,wood:3},ANVIL],['s4',1,{goldB:6,wood:2},ANVIL],['p5',1,{crys:10,goldB:4},ANVIL],['s5',1,{crys:9,goldB:3},ANVIL],['s7',1,{shadB:12},ANVIL],['p6',1,{hellB:14},ANVIL],['s8',1,{hellB:14},ANVIL],
...[['cop','copB',BENCH],['iron','ironB',ANVIL],['gold','goldB',ANVIL],['shadow','shadB',ANVIL],['hell','hellB',ANVIL]].flatMap(([m,b,s])=>[[m+'H',1,{[b]:7},s],[m+'C',1,{[b]:11},s],[m+'L',1,{[b]:9},s]]),
['bow',1,{wood:10},BENCH],['bow2',1,{goldB:7},ANVIL],['bow3',1,{hellB:12},ANVIL],['arrow',10,{wood:1,stone:1},BENCH],['farrow',10,{arrow:10,torch:1}],['staff',1,{crys:8,goldB:5,star:3},ANVIL],['fstaff',1,{hellB:10,star:8},ANVIL],['hook',1,{ironB:4,rope:15},ANVIL],['bomb',2,{ironB:1,gel:6,crys:1},ANVIL],
['potion',1,{shroom:2,gel:2,glass:1},ALCH],['manaP',1,{star:1,gel:2,glass:1},ALCH],['ironP',1,{herb:1,iron:1,glass:1},ALCH],['swiftP',1,{herb:1,shroom:1,glass:1},ALCH],['regenP',1,{herb:2,shroom:1,glass:1},ALCH],['shineP',1,{shroom:3,glass:1},ALCH],
['manaC',1,{star:3}],['boots',1,{crys:4,goldB:4,gel:20},ANVIL],['wings',1,{shadB:8,star:12,cloud:15},ANVIL],
['bait',1,{gel:20,goldB:4},ALTAR],['bait',1,{gel:30,goldB:5},ANVIL],['eyeB',1,{lens:5},ALTAR],['eyeB',1,{lens:6},ANVIL],['wormB',1,{rot:12,shroom:5},ALTAR]];

// Существа: w,h,hp,урон,защита,деньги
const MOB={green:[24,18,14,7,0,5],blue:[24,18,26,9,1,20],red:[28,20,45,15,3,60],lava:[28,20,70,26,6,150],zombie:[20,42,45,14,3,70],deye:[24,18,50,17,2,80],bat:[20,14,18,13,1,60],skel:[20,42,65,20,6,130],eater:[26,22,45,22,4,110],imp:[20,34,75,28,10,250],hbat:[22,16,50,30,6,150],bunny:[16,14,5,0,0,0],
king:[112,80,1100,30,6,20000],eye:[80,80,2000,22,8,40000],worm:[34,34,3600,32,4,80000]};
const MN={king:'Владыка слизи',eye:'Око ночи',worm:'Землеглот'};
const NPC={guide:{n:'Проводник',c:{skin:'#f0b896',hair:'#6b4326',shirt:'#8a6a44',sh2:'#6f5334',pants:'#4a5a8a',shoe:'#4a3222'}},
merch:{n:'Торговец',c:{skin:'#eeb594',hair:'#d8d8dc',shirt:'#8c3a34',sh2:'#6c2a26',pants:'#5a4636',shoe:'#33261e',beard:1},shop:[['torch',50],['arrow',8],['rope',10],['potion',300],['manaP',150],['knife',25],['ham',800],['acorn',20],['bucket',500],['lamp',10000]]},
nurse:{n:'Медсестра',c:{skin:'#f4c6a6',hair:'#d8b04a',shirt:'#f4f4fa',sh2:'#d0d0e0',pants:'#f0f0f6',shoe:'#c04048',cap:1}},
demo:{n:'Подрывник',c:{skin:'#e0a27c',hair:'#a8542a',shirt:'#c08a30',sh2:'#9a6a20',pants:'#5c5c66',shoe:'#2a2a30',beard:1,helm:'#e8b830'},shop:[['bomb',300],['dyn',2000]]}};
const TIPS=['Факелы, верстак и помост делаются из дерева. Слизь падает со слизней.','Дом: закрытая комната от 6×6 клеток, задние стены, дверь, факел, стол и стул. Тогда придут жильцы.','Красные кристаллы в пещерах — это сердца. Каждый добавит 20 здоровья.','По ночам падают звёзды. Собери три — получится кристалл маны.','Разбивай горшки: там монеты, факелы и зелья.','Линзы падают с летающих глаз. Из них делают призыв Ока ночи.','Вода встречается с лавой — получается обсидиан.','Сумрачная руда лежит в скверне, а ещё её роняют Око ночи и Землеглот.','В самом низу — преисподняя. Адский камень берёт только кристальная кирка.','Скверна — фиолетовые земли. Алтарь ищи на дне расщелин.','Торговец приходит, когда у тебя есть 50 серебра и свободный дом.'];
