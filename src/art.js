// Графика: пиксель 2×2, тёмная обводка, всё рисуется кодом
const rngOf=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mk=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tex=new Map(),memo=(k,f)=>{let c=tex.get(k);if(!c)tex.set(k,c=f());return c};
const pen=(q,z=2)=>(c,x,y,a=1,b=1)=>{q.fillStyle=c;q.fillRect(x*z,y*z,a*z,b*z)};
const shade=(h,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(h.slice(i,i+2),16)*k|0)).toString(16).padStart(2,'0')).join('');
const hash=(x,y)=>((x*73856093^y*19349663)>>>3)%4;
function tile(t,m,v){return memo(t*64+m*4+v,()=>{const c=mk(16),q=c.getContext('2d'),P=pen(q),d=T[t],r=rngOf(t*977+v*31+5);
 if(d.clear){q.globalAlpha=.25;P('#bfeaf5',0,0,8,8);q.globalAlpha=.8;P('#e8fbff',1,2,1,2);P('#e8fbff',2,1,2,1);P('#e8fbff',5,6,2,1);q.globalAlpha=1}
 else{P(d.c[0],0,0,8,8);for(let i=0;i<13;i++)P(d.c[1+(r()*3|0)],r()*8|0,r()*8|0,1+(r()*1.6|0),1);
 if(d.plank)for(let y=0;y<8;y+=4){P(shade(d.c[2],.72),0,y+3,8,1);P(d.c[3],0,y,8,1);P(shade(d.c[2],.72),y?2:6,y,1,3)}
 if(d.brick)for(let y=0;y<8;y+=4){P(shade(d.c[2],.6),0,y+3,8,1);P(d.c[3],0,y,8,1);P(shade(d.c[2],.6),y?2:6,y,1,3)}
 if(d.ore)for(let i=0;i<4;i++){const x=(i%2)*4+(r()*2|0),y=(i>>1)*4+(r()*2|0);P(d.ore[2],x,y+1,2,1);P(d.ore[0],x+(r()*2|0),y,2,2);P(d.ore[1],x+1,y)}}
 const e=d.clear?'#cfeefa':shade(d.c[2],.42),lip=d.clear?'#ffffff':d.c[3];
 if(m&1){P(e,0,0,8,1);if(!d.top)P(lip,0,1,8,1)}if(m&2)P(e,7,0,1,8);if(m&4)P(e,0,7,8,1);if(m&8)P(e,0,0,1,8);
 if(d.top){const[a,b,h]=d.top,k=shade(b,.55);if(m&1)for(let i=0;i<8;i++){const l=2+(r()*2|0);P(k,i,l+1);P(b,i,l);P(a,i,1,1,l-1);P(h,i,0)}
  if(m&2)for(let i=0;i<8;i++){P(a,7,i);if(r()<.6)P(b,6,i)}if(m&8)for(let i=0;i<8;i++){P(a,0,i);if(r()<.6)P(b,1,i)}if(m&4)for(let i=0;i<8;i++)if(r()<.7)P(b,i,7)}
 for(const[a,x,y,X,Y]of[[9,0,0,1,1],[3,7,0,6,1],[12,0,7,1,6],[6,7,7,6,6]])if((m&a)==a){q.clearRect(x*2,y*2,2,2);P(d.top?d.top[1]:e,X,Y)}
 return c})}
function wallTex(k,v){return memo('w'+k+v,()=>{const c=mk(16),q=c.getContext('2d'),P=pen(q),r=rngOf(k*71+v),d=WL[k];P(d.c[0],0,0,8,8);for(let i=0;i<9;i++)P(d.c[1+(r()*2|0)],r()*8|0,r()*8|0,1+(r()*2|0),1);
 if(d.plank)for(let x=0;x<8;x+=4){P(shade(d.c[2],.7),x+3,0,1,8);P(shade(d.c[1],1.12),x,0,1,8)}if(d.brick)for(let y=0;y<8;y+=4){P(shade(d.c[2],.7),0,y+3,8,1);P(shade(d.c[2],.7),y?2:6,y,1,3)}return c})}
const PAL={o:'#1c1418',w:'#7a5230',W:'#b0824c',y:'#ffd94a',Y:'#fff6b8',r:'#e8453c',R:'#ff8a78',s:'#6e6e78',S:'#a2a2ac',d:'#4a4a54',g:'#2fae4c',G:'#7ee88a',c:'#3fc8f0',C:'#d2f8ff',m:'#e6f0fa',b:'#3a62c8',B:'#7aa4ff',p:'#8a4fd0',P:'#c8a0ff',k:'#a87a14',n:'#ff8a2a',e:'#f0dcc8'};
const art=(rows,pal={})=>{const c=mk(32),q=c.getContext('2d'),P=pen(q);rows.forEach((l,y)=>[...l].forEach((h,x)=>{if(h!='.'&&h!=' ')P(pal[h]||PAL[h],x,y)}));return c};
const outl=c=>{const o=mk(c.width,c.height),q=o.getContext('2d');for(const[x,y]of[[2,0],[-2,0],[0,2],[0,-2]])q.drawImage(c,x,y);q.globalCompositeOperation='source-in';q.fillStyle='#1c1418';q.fillRect(0,0,99,99);q.globalCompositeOperation='source-over';q.drawImage(c,0,0);return o};
const pad=(n,r)=>[...Array(n).fill(''),...r];
// объекты на 8 «пикселей» в клетке
const spr=(t,f)=>memo('o'+t,()=>{const[w,h]=OB[t]||[1,1],c=mk(w*16,h*16);f(pen(c.getContext('2d')));return c});
const K='#2a1a14';
const OSP={
[BENCH]:P=>{P(K,0,0,16,3);P('#b0824c',0,0,16,2);P('#c89a62',0,0,16,1);P(K,1,3,4,5);P('#8f6238',2,3,2,5);P(K,11,3,4,5);P('#8f6238',12,3,2,5);P('#6d4826',5,4,6,1)},
[FURN]:P=>{P('#33333c',1,0,22,16);P('#80808a',2,1,20,14);for(const[x,y]of[[3,2],[9,1],[16,3],[3,7],[18,8],[4,12],[15,12],[19,13]]){P('#a2a2ac',x,y,4,1);P('#5c5c66',x,y+2,4,1)}P('#1c1418',7,6,10,8);P('#b02c14',8,10,8,4);P('#ff8a2a',9,9,6,4);P('#ffd94a',10,11,4,2);P('#5c5c66',0,14,24,2)},
[ANVIL]:P=>{P('#26262e',1,1,14,3);P('#7c7c8a',2,1,13,2);P('#b0b0be',2,1,12,1);P('#26262e',5,4,6,2);P('#5c5c6a',6,4,4,2);P('#26262e',3,6,10,2);P('#6c6c7a',4,6,8,1)},
[TABLE]:P=>{P(K,0,2,24,4);P('#b0824c',1,3,22,2);P('#c89a62',1,3,22,1);for(const x of[2,19]){P(K,x,6,3,10);P('#8f6238',x+1,6,1,9)}P('#6d4826',5,10,14,1)},
[CHAIR]:P=>{P(K,1,0,2,16);P('#b0824c',1,1,1,14);P(K,1,8,6,3);P('#c89a62',2,8,5,1);P('#8f6238',2,9,4,1);P(K,6,10,1,6);P('#8f6238',2,3,1,3)},
[BEDO]:P=>{P(K,0,3,3,13);P('#a9784f',1,4,1,11);P(K,29,6,3,10);P('#a9784f',30,7,1,8);P(K,2,8,28,6);P('#c23c44',3,8,26,3);P('#e05a5c',10,8,19,1);P('#8c2830',3,11,26,2);P('#f0f0fa',3,6,7,4);P('#c8c8dc',3,9,7,1)},
[CHEST]:P=>{P(K,0,2,16,14);P('#a9784f',1,3,14,4);P('#c4946a',1,3,14,1);P('#96683f',1,9,14,6);P('#7a5230',1,12,14,1);P('#e8c21e',0,7,16,2);P('#9c7a10',0,8,16,1);P('#e8c21e',6,6,4,5);P('#1c1418',7,8,2,2);P('#e8c21e',2,3,1,12);P('#e8c21e',13,3,1,12)},
[LIFE]:P=>{const h=['..kkk....kkk..','.kRRRk..krrrk.','kRYRRrkkrrrrrk','kRRRrrrrrrrrdk','kRRrrrrrrrrrdk','kRrrrrrrrrrddk','.krrrrrrrrddk.','..krrrrrrddk..','...krrrrddk...','....krrddk....','.....krdk.....','......kk......'],p={k:'#4a0a1c',r:'#e8283c',R:'#ff6a78',Y:'#ffe0e4',d:'#a01430'};h.forEach((l,y)=>[...l].forEach((c,x)=>c!='.'&&P(p[c],x+1,y+2)));P('#5c5c66',4,14,8,2);P('#80808a',5,14,5,1)},
[POT]:P=>{P('#33201a',4,1,8,2);P('#a86a4a',5,1,6,1);P('#33201a',5,3,6,1);P('#33201a',2,4,12,10);P('#94583c',3,4,10,9);P('#b8785a',4,5,3,7);P('#d8b088',3,8,10,1);P('#6e3e2a',11,5,2,8);P('#33201a',4,14,8,2)},
[ALTAR]:P=>{P('#1e1430',1,5,22,4);P('#6d5a96',2,5,20,2);P('#9080ba',3,5,17,1);P('#1e1430',4,9,16,7);P('#4a3a70',5,9,14,6);P('#8a4fd0',9,10,6,4);P('#d8b0ff',11,11,2,2);for(const x of[3,11,19]){P('#1e1430',x-1,1,4,4);P('#c8a0ff',x,2,2,3);P('#fff0ff',x,2)}},
[ALCH]:P=>{P('#5a6a80',3,0,2,1);P('#cfe8f4',3,1,2,2);P('#cfe8f4',1,3,6,4);P('#e83c78',2,4,4,2);P('#ff9ac0',2,4,1,1);P('#5a6a80',1,7,6,1)}};
OSP[DOOR]=P=>{P(K,1,0,6,24);P('#a9784f',2,1,4,22);for(const y of[2,9,16]){P('#7a5230',2,y,4,5);P('#c4946a',3,y,2,4)}P('#e8c21e',5,13,1,2)};
const doorOpen=()=>memo('dopen',()=>{const c=mk(32,48),P=pen(c.getContext('2d'));P(K,0,0,2,24);P(K,2,0,12,24);P('#a9784f',3,1,10,22);for(const y of[2,9,16]){P('#7a5230',4,y,8,5);P('#c4946a',5,y,6,4)}P('#e8c21e',11,13,1,2);return c});
const objSpr=t=>spr(t,OSP[t]);
const small=(r,p)=>{const c=mk(16),P=pen(c.getContext('2d'));r.forEach((l,y)=>[...l].forEach((h,x)=>h!='.'&&P((p||PAL)[h]||PAL[h],x,y)));return c};
const SPR={[TORCH]:small(['...n....','..nyn...','..yYy...','...y....','...W....','...w....','...W....','...w....']),[SAP]:small(['...G....','..GgG...','.g.g.G..','..ggg...','...w....','...w....','...w....','..ww....']),[SHROOM]:small(['........','........','..ccc...','.cCccb..','.ccccb..','...m....','...mS...','...mS...']),
[HERB]:small(['...y....','..yny...','...y..g.','.g.g.g..','..ggg...','...g....','...g....','...g....']),[PLAT]:small(['oooooooo','WWWoWWWW','wwwowwww','oooooooo','........','........','........','........']),[ROPE]:small(['...Ww...','...wW...','...Ww...','...wW...','...Ww...','...wW...','...Ww...','...wW...'])};
const halo=()=>0;
const TC=[0,['#b0824c','#7a5230'],['#f0995c','#b4591f'],['#f0e6de','#a3968c'],['#fff08a','#d8a818'],['#d2f8ff','#2f9cd4'],['#9ab4ff','#4454d8'],['#c0a4ff','#5c3ab8'],['#ffd070','#e0461c']];
const PICK=['','...tttttt','..tTTTTTTT','..tT..wWTT','......wW.TT','.....wW..TT','....wW....T','...wW.....T','..wW......T','.wW.......','wW','w'].map(l=>'.'+l),SWORD=['............tt','...........ttT','..........ttT','.........ttT','........ttT','.......ttT','......ttT','.k...ttT','.kk.ttT','..kktT','...kk','..wWkk','.wW..k','wW'].map(l=>'.'+l);
const lump=(a,b,d)=>pad(4,['.....bbb','...bbaabbb','..baabbbbbd','.bbabbbdbbd','.bbbbdbbbdd','.dbbbbbbddd','..ddbbbddd','...dddddd']).map(l=>l.replace(/[abd]/g,c=>({a:'1',b:'2',d:'3'})[c])),ing=['....111111111','...1222222223','..12222222233','.111111111333','.222222222333','.222222222333','.22222222233','.3333333333'];
const c3=(a,b,d)=>({1:a,2:b,3:d});
const bottle=(a,b)=>art(pad(1,['......ww','......WW','.....mCCm','......CC','......CC','.....CbbC','....CbbbbC','...CbabbbbC','...CbabbbbC','...CbbbbbbC','...CbbbbbbC','....CbbbbC','.....CCCC']),{b,a});
const AC={cop:['#f0995c','#b4591f'],iron:['#d8ccc4','#93877e'],gold:['#ffe05a','#c0921a'],shadow:['#8a78d8','#4a3a90'],hell:['#ff8a48','#b0321c']};
const ICO={gel:()=>art(pad(5,['.....BBB','...BBbbbbb','..BBbbbbbbb','.BbbbbbbbbbB','.bbbbbbbbbbb','.bbbbbbbbbbb','..bbbbbbbbb'])),
star:()=>art(pad(1,['.......y','.......Y','......yYy','......yYy','.yyyyyYYYyyyyy','..yYYYYYYYYYy','...yYYYYYYYy','....yYYYYYy','....yYYYYYy','...yYYyyyYYy','...yYy...yYy','..yy.......yy'])),
lens:()=>art(pad(4,['....mmmm','..mmCCCCmm','..mCCbbCCm','.mCCboobCCm','.mCCboobCCm','..mCCbbCCm','..mmCCCCmm','....mmmm'])),bone:()=>art(pad(2,['..........ee','.........eeee','..........eee','.........ee','........ee','.......ee','......ee','.....ee','..eeee','..eeee','...ee'])),rot:()=>art(pad(4,['....gggg','..ggrrrgg','..grRrrrgg','.ggrrrrrrg','.grrrRrrgg','..ggrrrgg','....gggg']),{g:'#5a7a3a'}),
potion:()=>bottle('#ff9a9a','#e02838'),manaP:()=>bottle('#9ac0ff','#2c54e0'),ironP:()=>bottle('#fff0a0','#d8b02c'),swiftP:()=>bottle('#b8ffa0','#3cb838'),regenP:()=>bottle('#ffc0e0','#e04c98'),shineP:()=>bottle('#ffffd0','#ffe05a'),
lifeC:()=>{const c=mk(32);c.getContext('2d').drawImage(objSpr(LIFE),0,0);return c},manaC:()=>{const c=mk(32),q=c.getContext('2d');q.drawImage(icon('star'),0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=.7;q.fillStyle='#2c6cff';q.fillRect(0,0,32,32);return c},
bow:()=>bowA('#b0824c','#7a5230'),bow2:()=>bowA('#ffe05a','#b8881a'),bow3:()=>bowA('#ff9a48','#b0321c'),arrow:()=>art(ARR),farrow:()=>art(ARR,{S:'#ff8a2a',s:'#ffd94a'}),
knife:()=>art(pad(2,['.........SS','........SSs','.......SSs','......SSs','.....SSs','...k.Ss','....kk','...wWk','..wW','..w'])),boom:()=>art(pad(2,['..WWWWWWW','.WWWWWWWWW','.wwwwwWWWWb','.......wWWb','........WWW','........wWW','........wWW','........bWW','........bbw'])),
bomb:()=>art(pad(1,['..........y','.........wn','........w','.......ss','.....dddddd','....ddSSdddd','...ddSdddddd','...dddddddddd','...dddddddddd','...dddddddddd','....dddddddd','.....dddddd'])),dyn:()=>art(pad(1,['........y','.......wn','.......w','.....rrrrr','.....Rrrrr','.....Rrrrr','.....yyyyy','.....Rrrrr','.....Rrrrr','.....yyyyy','.....Rrrrr','.....rrrrr'])),
staff:()=>art(['...........CC','..........CccC','..........CccC','.........kWCC','........kWk','.......wWw','......wWw','.....wWw','....wWw','...wWw','..wWw','..ww']),fstaff:()=>art(['.........n.n','........nrnrn','.........nYn.n','........nrYYrn','.........gnrn','........gg','...gg..gg','....gggg','.....gg','....gg','...gg','..gg']),
boots:()=>boot('#e6f0fa','#7aa4ff'),spd:()=>boot('#4fae5c','#2a6c38'),shoe:()=>art(pad(2,['...yy....yy','..yYy....yYy','..yYk....kYy','..yYk....kYy','..yYk....kYy','..yYy....yYy','...yYy..yYy','....yYYYYy','.....yyyy'])),band:()=>art(pad(3,['......rR','.....krrk','....kk..kk','...kk....kk','...yk....ky','...yk....ky','....yk..ky','.....yyyy'])),lamp:()=>art(pad(2,['....nnnnnn','...nnnnnnnn','..nnnnkYYknn','..nnnnkYYknn','..nnnnnnnnnn','.kkkkkkkkkkkk'])),
wings:()=>art(pad(2,['.mm........mm','.mmm......mmm','.mSmm....mmSm','.mSSmm..mmSSm','..mSSmmmmSSm','..mmSSmmSSmm','...mmSmmSmm','....mm..mm'])),hook:()=>art(pad(1,['.........SS','.......SS..S','.......S..SS','........sSS','.......ss','......w','.....w','....w.','...w','..w..w','..www'])),
mirror:()=>art(pad(1,['.....kkkkk','....kCCCCCk','...kCmCCCbCk','...kmCCCbCCk','...kCCCbCCCk','...kCCCCCCCk','....kCCCCCk','.....kkkkk','.......k','......kk','......kk','......kk'])),
bucket:()=>buck('#4a4a54'),bucketW:()=>buck('#3a78e8'),bucketL:()=>buck('#ff7a24'),
bait:()=>art(pad(3,['..y...y...y','..yy.yYy.yy','..yYyYYYyYy','..yYYrYrYYy','..kyyyyyyyk','..BBbbbbbbb','.Bbbbbbbbbbb','.bbbbbbbbbbb'])),eyeB:()=>art(pad(3,['....mmmmm','...mmmrmmm','..mmmBBBmrm','..mrBboobmm','..mmBboobmm','..mmmBBBmmm','...rmmmmrm','....mmmmm'])),wormB:()=>art(pad(3,['....pPp','...pPrPp','..prP.pPp','..pPp..pPp','........pPp','..pPp...pPp','..pPPpppPp','...pppppp'])),
coin:()=>art(pad(4,['.....yyyy','....yYYYYk','...yYyyyyyk','...yYyYkyyk','...yYyYkyyk','...yyyyyyyk','....yyyyyk','.....kkkk']))};
const ARR=['','...........SS','..........SSS','.........wSS','........w','.......w','......w','.....w','....w','.m.w','.mw','..mmm'];
const bowA=(a,b)=>art(['','.....aaa','......aab','.....m..ab','.....m...ab','.....m...ab','.....m....a','.....m....a','.....m....a','.....m...ab','.....m...ab','.....m..ab','......aab','.....aaa'],{a,b});
const boot=(a,b)=>art(pad(3,['..aaaa','..abba','..aaaa','..aaaa','..aaaaaa','..aaaaaaaa','..aaaaaaaaa','..bbbbbbbbb']),{a,b});
const buck=c=>art(pad(3,['...SSSSSSSS','..SxxxxxxxxS','..SSSSSSSSSS','...SSssssdd','...SSssssdd','...SSssssdd','....SsssdD','....ssssdd']),{x:c,D:'#4a4a54'});
const ico={};
function icon(k){if(ico[k])return ico[k];const o=I[k];let c;
 const fit=s=>{const z=Math.min(1,30/Math.max(s.width,s.height)),c=mk(32),q=c.getContext('2d');q.imageSmoothingEnabled=false;const w=s.width*z,h=s.height*z,m=s.width<=16?1.5:1;q.drawImage(s,16-w*m/2,16-h*m/2,w*m,h*m);return c};
 if(o.b)c=fit(SPR[o.b]||tile(o.b,15,0));else if(o.o)c=fit(objSpr(o.o));else if(o.wl){c=fit(wallTex(o.wl,0))}
 else if(o.pick){const t=TC[[0,1,2,3,4,5,8][o.pick]];c=outl(art(PICK,{t:t[0],T:t[1]}))}else if(o.sw){const t=TC[o.sw];c=outl(art(SWORD,{t:t[0],T:t[1]}))}
 else if(k=='ham')c=outl(art(pad(1,['......SSSS','.....SSSSSS','.....SsssssS','......sssss','.....wW.sss','....wW...s','...wW','..wW','.wW','.w'])));
 else if(o.arm!==undefined){const[a,b]=AC[o.mat];c=outl(art([pad(4,['....aaaaaa','...aaaaaaaa','..aaaaaaaaab','..aabbbbbbab','..aab....bab','..aab....bab','..aabb..bbab','...bb....bb']),pad(2,['..aa.....aa','.aaaa...aaaa','.aaaaaaaaaab','.baaabbbaaab','..aaaaaaaab','..aabaaabab','...aaaaaab','...abaaabb','...aaaaaab','...bbbbbbb']),pad(3,['...aaaaaaa','...bbbybbb','...aaaaaab','...aab.aab','...aab.aab','...aab.aab','...aab.aab','..aaab.aaab','..bbbb.bbbb'])][o.arm],{a,b}))}
 else{const O={cop:['#f5a064','#d06b28','#8f4115'],iron:['#f0dcc8','#c4a58c','#87705d'],gold:['#fff08a','#e8c21e','#9c7a10'],shad:['#c0b0ff','#7a5cff','#3a2a90'],hell:['#ffd070','#ff6a24','#8c2414']};
  if(O[k])c=outl(art(lump('a','b','d'),c3(...O[k])));else if(k.endsWith('B')&&O[k.slice(0,-1)])c=outl(art(pad(4,ing),c3(...O[k.slice(0,-1)])));
  else if(k=='crys')c=outl(art(pad(1,['.......c','......cCc','......cCc','..c...cCcb','.cCc.ccCcb..c','.cCc.cCCcb.cC','.cCcbcCCcbccC','.cCcbcCCcbcCb','.ccCbcCCcbcCb','..cCbcCcbbcb','..bcCcCcbccb','...bbbbbbbb'])));
  else if(k=='shroom'||k=='herb')c=fit(SPR[k=='herb'?HERB:SHROOM]);else c=outl(ICO[k]())}
 return ico[k]=c}
const url={},iconUrl=k=>url[k]||(url[k]=`url(${icon(k).toDataURL()})`);
// кроны: 0-3 лес, 4 сосна, 5 скверна, 6 пальма
function crown(v){return memo('crown'+v,()=>{const c=mk(112,100),q=c.getContext('2d'),P=pen(q),r=rngOf(v*13+3);
 if(v==4){for(let i=0;i<6;i++){const y=4+i*7,w=5+i*3.4|0;for(let j=0;j<9;j++){const k=w*(j+2)/10|0;P('#16382c',27-k,y+j,k*2+2,1);P(j<3?'#eaf4ff':j%3?'#2c6a4c':'#3c8460',28-k,y+j,k*2,1)}}return c}
 if(v==6){for(const[dx,dy,n]of[[-1,-.35,20],[1,-.35,20],[-1,.1,18],[1,.1,18],[-.5,-.8,15],[.5,-.8,15]])for(let i=0;i<n;i++){const x=28+dx*i|0,y=26+dy*i+i*i*.035|0;P('#1c4a18',x-1,y,3,4);P(i%3?'#3f9a34':'#74c850',x,y,2,2)}P('#6b4326',25,27,3,3);P('#6b4326',29,28,3,3);return c}
 const p=v==5?['#2a1c44','#584690','#7a68b8','#a08edc']:[['#0e3a1c','#1c7a34','#2ca84a','#5cd86c'],['#12421a','#2a8430','#48ac3c','#86d850']][v%2];
 const blob=(cx,cy,R,col)=>{for(let y=-R;y<=R;y++){const h=Math.sqrt(R*R-y*y)+(r()*1.6-.8);P(col,Math.round(cx-h),cy+y|0,Math.round(h*2),1)}};
 const bs=[[15,32,8],[41,32,8],[28,34,9],[12,24,7],[44,25,7],[19,17,8],[37,16,8],[28,11,8],[28,24,13]].map(([x,y,R])=>[x+r()*4-2,y+r()*4-2,R+(r()*2|0)]);
 for(const[x,y,R]of bs)blob(x,y,R+1,p[0]);for(const[x,y,R]of bs)blob(x,y,R,p[1]);for(const[x,y,R]of bs)blob(x-1,y-2,R*.68|0,p[2]);for(const[x,y,R]of bs)if(y<32)blob(x-2,y-4,R*.32|0,p[3]);
 for(let i=0;i<60;i++){const a=r()*6.28,d=r()*17;P(p[r()<.5?0:3],28+Math.cos(a)*d|0,26+Math.sin(a)*d*.8|0,1+(r()*2|0),1)}return c})}

function branch(c,l){return memo('br'+c+l,()=>{const k=mk(32,26),q=k.getContext('2d'),P=pen(q),p=c?['#2a1c44','#584690','#8a78c8']:['#0e3a1c','#1c7a34','#48c464'];if(l<0){q.translate(32,0);q.scale(-1,1)}P('#3c2416',0,7,6,3);P('#7a5436',0,8,6,1);
 ['...kkkkk...','..kmmhhmkk.','.kmmhhmmmmk','kmmhmmmmmmk','kmmmmmhmmmk','.kmmmmmmmk.','..kkmmmkk..','....kkk....'].forEach((s,y)=>[...s].forEach((h,x)=>h!='.'&&P({k:p[0],m:p[1],h:p[2]}[h],x+4,y+2)));return k})}
// Человек 20×42: герой, жильцы, зомби, скелеты
function human(g,c,x,y,f,o){g.save();g.translate(x,y);g.scale(f*2,2);const P=(k,X,Y,a,b)=>{g.fillStyle=k;g.fillRect(X,Y,a,b)},D='#1c1418',ph=o.ph||0,s=o.run?Math.sin(ph):0,l=o.air?2:Math.round(s*3);
 const lg=c.legs||[c.pants,shade(c.pants,.7)],sh=c.shoe;
 P(D,-3-l,15,4,6);P(lg[1],-2-l,15,2,4);P(sh,-2-l,19-(s>0&&o.run?1:0),3,2);
 // дальняя рука
 P(D,1,10,3,5);P(c.sh2,2,10,1,3);
 P(D,-1+l,15,4,6);P(lg[0],l,15,2,4);P(sh,l,19-(s<0&&o.run?1:0),3,2);
 if(c.wings){const w=o.flap||0;P('#a8b4c8',-11,5+w,8,3);P('#e6f0fa',-12,3+w,8,3);P('#e6f0fa',-9,7+w,6,3)}
 const ch=c.chest||[c.shirt,c.sh2];P(D,-4,9,7,7);P(ch[1],-3,9,5,6);P(ch[0],-2,9,4,5);if(!c.chest)P(shade(c.pants,.55),-3,14,5,1);if(c.scarf){P(c.scarf,-3,9,6,1);P(c.scarf,-6-(o.run?1:0),9+(ph%2|0),3,1)}if(c.ribs)for(const i of[10,12,14]){P(D,-3,i,5,1)}
 P(D,-5,0,10,10);P(c.skin,-4,1,8,8);P(shade(c.skin,.8),-4,8,8,1);P('#ffffff',1,4,2,2);P(c.eye||D,2,4,1,2);if(c.eye)P(D,1,4,1,2);
 if(c.hair&&!c.head){P(D,-5,-1,9,2);P(c.hair,-5,0,9,3);P(c.hair,-5,2,4,5);P(shade(c.hair,1.35),-3,0,4,1);P(c.hair,3,1,2,1);P(c.hair,-6,3,1,2)}
 if(c.beard){P(c.hair,-1,7,5,3);P(c.hair,0,10,3,1)}if(c.cap){P('#fff',-3,-2,6,2);P('#e02838',-1,-2,2,2)}if(c.helm){P(D,-6,-2,12,4);P(c.helm,-5,-1,9,3);P('#fff6b8',2,-1,2,2)}
 if(c.head){const[a,b]=c.head;P(D,-6,-2,11,5);P(b,-5,-1,9,8);P(a,-5,-1,9,3);P(D,0,3,5,4);P(c.skin,0,4,4,2);P('#fff',1,4,2,2);P(D,2,4,1,2);P(a,-5,3,5,4)}
 // ближняя рука
 g.translate(-2,10);const a=o.arm!==undefined?o.arm:o.run?-s*.6:0;g.rotate(a);P(D,-2,-1,4,7);P(ch[1],-1,0,2,3);P(c.skin,-1,3,2,2);
 if(o.it){g.translate(0,4);if(o.gun){g.rotate(-Math.PI/2*0);g.rotate(1.57);g.translate(-3,-7);g.scale(.5,.5);if(o.gun==2){g.translate(8,2)}else{g.translate(6,14);g.rotate(-.78);g.translate(-3,-24)}g.drawImage(o.it,0,0)}
  else if(o.big){g.rotate(1.57-.78);g.drawImage(o.it,-1,-15*o.big,16*o.big,16*o.big)}else{g.rotate(-a);g.drawImage(o.it,-1,-5,8,8)}}
 g.restore()}
const SLC={green:['#1f8a3c','#48d068','#c0ffc8'],blue:['#2450c0','#4c84f0','#c0dcff'],red:['#a82424','#ec5444','#ffc8b8'],lava:['#8c2408','#ff7a24','#ffe890'],king:['#1c44b0','#3c78e8','#b8dcff']};
function slimeSpr(k,q){return memo('sl'+k+q,()=>{const[a,b,h]=SLC[k],c=mk(28,24),P=pen(c.getContext('2d')),D=shade(a,.45),y=q;
 P(D,3,2+y,8,1);P(D,2,3+y,10,2);P(D,1,5+y,12,3);P(D,0,8+y,14,4-y);P(a,3,3+y,8,2);P(a,2,5+y,10,3);P(a,1,8+y,12,3-y);P(b,3,4+y,7,3);P(b,2,6+y,9,3);P(h,4,4+y,2,1);P(h,3,5+y,1,2);P(D,4,7+y,1,2);P(D,9,7+y,1,2);return c})}
