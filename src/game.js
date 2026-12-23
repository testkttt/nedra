// Игра: физика, бой, существа, отрисовка
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d'),wc=mk(1),q=wc.getContext('2d'),mc=mk(1),mg=mc.getContext('2d');
const clamp=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),STEP=1/60;
let p,inv,eq,sel=0,time,tick=0,mobs=[],drops=[],parts=[],shots=[],npcs=[],boss=null,mode='menu',goalN=0,killed={},blood=false,rain=0,sleep=false,dirty=true,mine=null,st={},hand=null,chestO=null,smart=false,ambient=[1,1,1],zoomK=1;
const aim={x:0,y:0,pri:false,sec:false,on:false},keys={};

/* ---------- Инвентарь ---------- */
const count=k=>inv.reduce((a,s)=>a+(s&&s.k==k?s.n:0),0),has=k=>eq.some(s=>s&&s.k==k);
function addTo(a,k,n){for(const s of a)if(s&&s.k==k&&s.n<I[k].max){const d=Math.min(n,I[k].max-s.n);s.n+=d;n-=d;if(!n)break}while(n>0){const i=a.indexOf(null);if(i<0)break;const d=Math.min(n,I[k].max);a[i]={k,n:d};n-=d}dirty=true;return n}
function add(k,n=1){if(k=='coin'){p.money+=n;dirty=true;return 0}return addTo(inv,k,n)}
function take(k,n=1){const cut=i=>{const s=inv[i];if(n&&s&&s.k==k){const d=Math.min(n,s.n);s.n-=d;n-=d;if(!s.n)inv[i]=null}};if(inv[sel]&&inv[sel].k==k)cut(sel);for(let i=inv.length-1;i>=0;i--)cut(i);dirty=true}
const best=()=>inv.reduce((a,s)=>s&&I[s.k].pick&&(!a||I[s.k].pick>I[a].pick)?s.k:a,null);
function stats(){st={def:0,dmg:1,spd:1};for(const s of eq)if(s)st.def+=I[s.k].def||0;const m=eq[0]&&I[eq[0].k].mat;st.set=null;if(m&&eq[1]&&eq[2]&&I[eq[1].k].mat==m&&I[eq[2].k].mat==m){st.set=m;st.def+={cop:1,iron:2,gold:3}[m]||0;if(m=='shadow'){st.spd=1.15;st.dmg=1.1}if(m=='hell')st.dmg=1.2}
 if(p.buffs.iron)st.def+=8;if(p.buffs.swift)st.spd*=1.25}
const near=t=>{const cx=(p.x+10)/S|0,cy=(p.y+21)/S|0;for(let y=cy-4;y<=cy+4;y++)for(let x=cx-5;x<=cx+5;x++)if(at(x,y)==t)return true;return false};

/* ---------- Частицы, звук ---------- */
const spray=(x,y,c,n=6,v=1)=>{for(let i=0;i<n&&parts.length<320;i++)parts.push({x,y,vx:(R()-.5)*150*v,vy:-R()*130*v,c,s:2,l:.4+R()*.5})};
const text=(x,y,t,c,big)=>parts.push({x,y,vx:0,vy:-34,txt:String(t),c,big,l:.9});
const drop=(k,n,x,y,v=1)=>{if(n>0)drops.push({k,n,x:x+3,y:y,w:14,h:14,vx:(R()-.5)*90*v,vy:-110*v,l:400,wait:.35})};
const coins=(n,x,y)=>{for(const u of[10000,100,1]){const c=Math.floor(n/u);n%=u;if(c)drop('coin',c*u,x,y)}};
let ac=null,mute=false,music=true;
function snd(f,d=.08,type='square',v=.04,to=f*.6,when=0){if(mute||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
let mt=0;setInterval(()=>{if(mode!='play'||mute||!music||!ac)return;const under=depth((p.x/S)|0,(p.y/S)|0)>20,sc=boss?[0,1,3,5,7,8]:isNight()||under?[0,2,3,7,8,12]:[0,2,4,7,9,12],root=boss?110:under?131:isNight()?147:196,f=n=>root*2**(n/12);
 const b=mt%32;if(b%8==0)snd(f([0,-4,-7,-5][b/8]),boss?.3:1.3,'triangle',.05,f([0,-4,-7,-5][b/8])*.99);if(R()<(boss?.9:under?.35:.55)){const n=f(sc[(b*3+(mt>>5)*2+(R()*2|0))%6]+(R()<.3?12:0));snd(n,.45,boss?'square':'triangle',boss?.012:.022,n*.995)}mt++},210);

/* ---------- Время ---------- */
// 0–.62 день, остальное ночь
const isNight=()=>time>.63&&time<.97;
const light=()=>{const t=time;return clamp(t>.97?(t-.97)/.08:t<.05?.375+t*12.5:t<.57?1:1-(t-.57)/.08,0,1)};

/* ---------- Движение ---------- */
function hits(e,x,y,mob){for(let j=Math.floor(y/S);j<=Math.floor((y+e.h-.01)/S);j++)for(let i=Math.floor(x/S);i<=Math.floor((x+e.w-.01)/S);i++)if(solid(i,j,mob))return true;return false}
const topT=t=>t==PLAT||t==BENCH||t==TABLE||t==ANVIL;
function move(e,dt,mob){e.wall=false;const dx=e.vx*dt,nx=e.x+dx;
 if(dx&&hits(e,nx,e.y,mob)){const ny=Math.floor((e.y+e.h-1)/S)*S-e.h;if((e.ground||e.step)&&!hits(e,nx,ny,mob)&&!hits(e,e.x,ny,mob)){if(e.off!==undefined)e.off+=e.y-ny;e.y=ny;e.x=nx}else{const o=e.x;e.x=dx>0?Math.floor((nx+e.w)/S)*S-e.w:Math.ceil(nx/S)*S;if(hits(e,e.x,e.y,mob)||Math.abs(e.x-o)>Math.abs(dx)+1)e.x=o;e.wall=true;e.vx=0}}else e.x=nx;
 const dy=e.vy*dt,ny=e.y+dy,bot=e.y+e.h;e.ground=false;
 if(hits(e,e.x,ny,mob)){if(dy>0){const y=Math.floor((ny+e.h)/S)*S-e.h;if(y>=e.y-1)e.y=y;e.ground=true}else{const y=Math.ceil(ny/S)*S;if(y<=e.y+1)e.y=y}e.vy=0}
 else{if(dy>0&&!e.drop){const row=Math.floor((ny+e.h)/S);if(row*S>=bot-.5)for(let i=Math.floor(e.x/S);i<=Math.floor((e.x+e.w-.01)/S);i++){const t=at(i,row);if(topT(t)&&(t==PLAT||(obj(i,row)||{}).y==row)){e.y=row*S-e.h;e.vy=0;e.ground=true;return}}}e.y=ny}}
const wet=(e,f=.6)=>{const v=liq((e.x+e.w/2)/S|0,(e.y+e.h*f)/S|0);return(v&15)>2?(v&LAVA?2:1):0};
const ctr=e=>[e.x+e.w/2,e.y+e.h/2];

/* ---------- Прицел и копание ---------- */
function target(){const wx=aim.x/zoom+cam.x,wy=aim.y/zoom+cam.y,[cx,cy]=ctr(p);let x=Math.floor(wx/S),y=Math.floor(wy/S);const ok=Math.hypot(wx-cx,wy-cy)<S*6.6&&x>=0&&x<W&&y>=0&&y<H;return{x,y,wx,wy,ok}}
const locked=(x,y)=>{const u=at(x,y-1),t=at(x,y);if(t==TRUNK||t==CACT)return false;return u==TRUNK||u==CACT||u==LIFE||u==ALTAR||(u==CHEST&&t!=CHEST)};
const minable=(x,y)=>{const t=at(x,y);return t!=A&&t!=BED&&t!=ALTAR};
function digTarget(a,auto){if((a.ok&&minable(a.x,a.y))||!(smart||auto))return a;const[cx,cy]=ctr(p),n=Math.atan2(a.wy-cy,a.wx-cx),px=-Math.sin(n),py=Math.cos(n),L=Math.min(S*6.4,Math.hypot(a.wx-cx,a.wy-cy)+S);
 for(let d=6;d<L;d+=8)for(const o of[0,-15,15]){const x=Math.floor((cx+Math.cos(n)*d+px*o)/S),y=Math.floor((cy+Math.sin(n)*d+py*o)/S);if(T[at(x,y)].s&&minable(x,y)&&!locked(x,y))return{...a,x,y,ok:true}}return a}
function breakTile(x,y,boom){const t=at(x,y),d=T[t],X=x*S,Y=y*S;if(t==A)return;
 if(t==TRUNK||t==CACT){let j=y,n=0;while(at(x,j)==t){put(x,j,A);mapPx(x,j);drop('wood',t==CACT?1:ri(1,2),X,j*S);spray(X+8,j*S+8,'#976b4b',3);j--;n++}if(t==TRUNK){spray(X+8,j*S-20,'#2ca84a',26,1.6);if(R()<.75)drop('acorn',ri(1,3),X,j*S)}snd(120,.25,'triangle',.1,50);return}
 const o=obj(x,y);if(o){if(o.t==CHEST){if(o.it.some(Boolean)){if(!boom)text(X+8,Y,'Сначала опустоши сундук','#fff');return}if(chestO==o)closeBag()}delObj(o);const cx=o.x*S+OB[o.t][0]*8-8,cy=o.y*S;for(let i=0;i<OB[o.t][0];i++){for(let j=0;j<OB[o.t][1];j++)mapPx(o.x+i,o.y+j);touchT(o.x+i,o.y);const k=obj(o.x+i,o.y-1);if(k&&!canStay(k))breakTile(o.x+i,o.y-1,boom)}if(o.t==BEDO&&homeP.x==o.x*S+20){homeP=home0;say('Кровать сломана. Возрождение снова в начале мира',3)}
  if(o.t==POT){snd(700,.15,'square',.05,200);spray(cx+8,cy+16,'#b8785a',14);const r=R(),dp=depth(x,y);coins(ri(15,60)*(dp>50?3:1),cx,cy);if(r<.3)drop('torch',ri(2,6),cx,cy);else if(r<.5)drop('arrow',ri(8,18),cx,cy);else if(r<.65)drop('potion',1,cx,cy);else if(r<.75)drop('bomb',ri(1,3),cx,cy);else if(r<.85)drop('rope',ri(8,20),cx,cy);if(R()<.25&&p.hp<p.mhp)drop('heart',1,cx,cy)}
  else{drop(d.d,1,cx,cy);snd(o.t==LIFE?600:180,.25,'triangle',.1,o.t==LIFE?1200:80);spray(cx+8,cy+8,d.mc||'#b7865c',14)}}
 else{put(x,y,A);if(d.d)drop(d.d,1,X,Y);if(t==ICE&&y<surf[x]+3&&0)lq[y*W+x]=8;spray(X+8,Y+8,d.ore?d.ore[0]:d.c?d.c[1]:'#b7865c',7);snd(150+R()*30,.08,'triangle',.1,60)}
 touchT(x,y);const u=at(x,y-1);if(u!=A&&u!=t&&!T[u].s&&u!=PLAT&&u!=ROPE&&u!=TORCH&&u!=ALTAR){const k=obj(x,y-1);if(!k||!canStay(k))breakTile(x,y-1,boom)}}
function canStay(o){const[a,b]=OB[o.t];for(let i=0;i<a;i++){const u=at(o.x+i,o.y+b);if(!T[u].s&&u!=PLAT&&u!=TABLE&&u!=BENCH)return false}return true}
function dig(k,auto){const o=I[k],a=digTarget(target(),auto);swing(k,3.6);face(a.wx);if(!a.ok)return;const t=at(a.x,a.y);if(t==A)return;if(!mine||mine.x!=a.x||mine.y!=a.y)mine={x:a.x,y:a.y,v:0,h:T[t].h};mine.idle=0;
 const no=(T[t].t||0)>o.pick?(t==BED?'Не пробить':t==ALTAR?'Алтарь не поддаётся':'Нужна кирка получше'):locked(a.x,a.y)?'Мешает то, что стоит сверху':0;if(no){if(!mine.told){mine.told=1;text(a.x*S+8,a.y*S,no,'#ffe066')}return}
 mine.v+=STEP*o.sp;if(tick%12==0){spray(a.x*S+8,a.y*S+8,T[t].ore?T[t].ore[0]:T[t].c?T[t].c[1]:'#b7865c',2);snd(90+R()*40,.05,'triangle',.08,50)}if(mine.v>=mine.h){breakTile(a.x,a.y);mine=null}}
const face=wx=>{p.face=wx<p.x+10?-1:1};
function swing(k,sp){p.tool=k;if(p.swing<=0){p.swing=1;p.sp=sp;p.hitset=new Set()}}
function canPlace(x,y,b){const t=at(x,y);if(t!=A||y<1)return false;if((lq[y*W+x]&15)>3&&!T[b].s&&b!=PLAT&&b!=ROPE)return false;if(b==SAP){const u=at(x,y+1);return u==GRASS||u==SNOW||u==CGR||u==SAND}
 if(T[b].s)for(const e of[p,...mobs,...npcs])if(e.t!='worm'&&e.x<x*S+S&&e.x+e.w>x*S&&e.y<y*S+S&&e.y+e.h>y*S)return false;
 return !!wallAt(x,y)||[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>{const n=at(x+i,y+j);return T[n].s||n==PLAT||n==DOOR||(n==ROPE&&b==ROPE)||n==TABLE||n==BENCH})}

/* ---------- Применение ---------- */
function shoot(o){const a=target(),[cx,cy]=ctr(p),n=Math.atan2(a.wy-cy+4,a.wx-cx),v=o.v;shots.push({x:cx,y:cy-4,vx:Math.cos(n)*v,vy:Math.sin(n)*v,l:4,hit:new Set(),...o})}
function attack(k){const o=I[k],a=target();face(a.wx);if(p.cd>0)return;const D=(o.dmg||0)*st.dmg;
 if(o.sw){p.cd=o.big?.42:.32;p.swing=0;swing(k,o.big?2.5:3.2);snd(420,.08,'sine',.05,180)}
 else if(o.bow){const am=count('farrow')?'farrow':count('arrow')?'arrow':0;p.cd=.42;if(!am){text(p.x+10,p.y-8,'Нет стрел','#ffe066');return}take(am);const fire=am=='farrow'||o.bow==3;shoot({t:'arrow',v:560,d:D+I[am].am,gr:300,fire,k:am});p.gun=1;p.aimA=1;swing(k,2.4);snd(600,.1,'sine',.07,200)}
 else if(o.mag){if(p.mana<o.mc){if(!(tick%30))text(p.x+10,p.y-8,'Мало маны','#7aa4ff');return}p.mana-=o.mc;p.mcd=.9;p.cd=o.mag=='flame'?.38:.3;shoot(o.mag=='flame'?{t:'flame',v:380,d:D,gr:420,fire:1,pierce:3,bnc:4}:{t:'bolt',v:480,d:D,gr:0,pierce:2});p.gun=2;swing(k,2.6);snd(500,.18,'sine',.06,1100)}
 else if(o.thr){p.cd=.35;swing(k,3);if(o.thr=='boom'){if(shots.some(s=>s.t=='boom'))return;shoot({t:'boom',v:430,d:D,gr:0,pierce:99,back:.45,k})}else{take(k);shoot(o.thr=='knife'?{t:'knife',v:520,d:D,gr:500,pierce:1,k}:{t:o.thr,v:300,d:0,gr:700,fuse:o.thr=='dyn'?3:2.2,k})}snd(300,.1,'sine',.05,150)}}
const BD=240;
function drink(k){const o=I[k];if(p.dead)return;if(o.heal){if(p.hp>=p.mhp)return;if(k=='potion'){if(p.sick>0){text(p.x+10,p.y-8,'Рано: '+Math.ceil(p.sick)+' с','#ffe066');p.cd=.6;return}p.sick=45}p.hp=Math.min(p.mhp,p.hp+o.heal);text(p.x+10,p.y-6,'+'+o.heal,'#6cff6c')}else if(o.mana){if(p.mana>=p.mmana)return;p.mana=Math.min(p.mmana,p.mana+o.mana);text(p.x+10,p.y-6,'+'+o.mana,'#7aa4ff')}else p.buffs[o.buff]=BD;take(k);p.cd=.5;snd(400,.2,'sine',.08,800)}
function callBoss(k){const b=I[k].boss,no=boss?'Один уже здесь':b=='eye'&&!isNight()?'Только ночью':b=='worm'&&!inCor((p.x+10)/S)?'Только в скверне':0;p.cd=1;if(no){text(p.x+10,p.y-10,no,'#ffe066');return}
 take(k);boss=spawnMob(b,clamp(p.x+p.face*(b=='king'?260:420),60,W*S-200),b=='worm'?p.y+500:Math.max(10,p.y-(b=='king'?240:320)));if(b=='king')place(boss,boss.x,boss.y);if(b=='worm')boss.seg=Array.from({length:22},()=>({x:boss.x,y:boss.y}));say(MN[b]+(b=='eye'?' пробудилось!':' пробудился!'),4,'#c878ff');snd(70,1.2,'sawtooth',.12,40)}
function useItem(){const s=inv[sel];if(!s||p.cd>0)return;const k=s.k,o=I[k],a=target();
 if(o.heal||o.mana||o.buff)return drink(k);if(o.boss)return callBoss(k);
 if(k=='lifeC'){if(p.mhp<400){p.mhp+=20;p.hp+=20;take(k);text(p.x+10,p.y-6,'+20 здоровья','#ff6a78');snd(500,.5,'triangle',.12,1000)}else text(p.x+10,p.y-6,'Уже максимум','#ffe066');p.cd=.7;return}
 if(k=='manaC'){if(p.mmana<200){p.mmana+=20;p.mana+=20;take(k);text(p.x+10,p.y-6,'+20 маны','#7aa4ff');snd(500,.5,'triangle',.12,1000)}p.cd=.7;return}
 if(k=='mirror'){p.cd=1.5;spray(p.x+10,p.y+20,'#c8e8ff',40);goHome();spray(p.x+10,p.y+20,'#c8e8ff',40);snd(300,.6,'sine',.1,1200);return}
 if(o.arm!==undefined||o.acc){equip(sel);p.cd=.4;return}
 if(k.startsWith('bucket')&&a.ok){const i=a.y*W+a.x;if(k=='bucket'){if((lq[i]&15)>3){const l=lq[i]&LAVA;lq[i]=0;take(k);add(l?'bucketL':'bucketW');p.cd=.3}}else if(!T[at(a.x,a.y)].s){lq[i]=8|(k=='bucketL'?LAVA:0);take(k);add('bucket');p.cd=.3}return}
 if(o.wl&&a.ok){const i=a.y*W+a.x;if(bw[i]!=o.wl&&(bw[i]||[[1,0],[-1,0],[0,1],[0,-1],[0,0]].some(([x,y])=>wallAt(a.x+x,a.y+y)||T[at(a.x+x,a.y+y)].s||at(a.x+x,a.y+y)==PLAT||at(a.x+x,a.y+y)==DOOR))){if(bw[i]&&WL[bw[i]].d)drop(WL[bw[i]].d,1,a.x*S,a.y*S);bw[i]=o.wl;mapPx(a.x,a.y);take(k);p.cd=.05;swing(k,4);snd(200,.05,'triangle',.08,120)}return}
 if(o.b&&a.ok&&canPlace(a.x,a.y,o.b)){put(a.x,a.y,o.b);if(T[o.b].s)lq[a.y*W+a.x]=0;touchT(a.x,a.y);take(k);p.cd=.08;p.gun=0;swing(k,4);snd(200,.06,'triangle',.1,120);if(o.b==ROPE){let y=a.y+1;while(count('rope')&&at(a.x,y)==A&&y<a.y+40&&keys.down){put(a.x,y++,ROPE);take('rope')}}return}
 if(o.o&&a.ok){const[bwid,h]=OB[o.o];for(const dx of[0,-1])for(const dy of[h-1,0,1])if(canObj(o.o,a.x+dx,a.y-dy)&&(o.o!=DOOR||T[at(a.x+dx,a.y-dy+h)].s)){putObj(o.o,a.x+dx,a.y-dy);for(let i=0;i<bwid;i++)for(let j=0;j<h;j++)mapPx(a.x+dx+i,a.y-dy+j);take(k);p.cd=.3;swing(k,4);snd(160,.12,'triangle',.12,90);return}}}
function interact(){const a=target();for(const n of npcs)if(a.wx>n.x-6&&a.wx<n.x+n.w+6&&a.wy>n.y-6&&a.wy<n.y+n.h+4&&Math.hypot(n.x-p.x,n.y-p.y)<130){talk(n);return true}
 const o=a.ok&&obj(a.x,a.y);if(!o)return false;if(o.t==CHEST){openChest(o);return true}
 if(o.t==BEDO){homeP={x:o.x*S+20,y:(o.y+2)*S-42};if(isNight()&&!boss&&!blood){sleep=true;say('Точка возрождения здесь. Спим до утра…',3)}else say('Точка возрождения теперь здесь',3);return true}
 if([BENCH,FURN,ANVIL,ALCH,ALTAR].includes(o.t)){toggleBag(true);return true}return false}
function goHome(){p.x=homeP.x;p.y=homeP.y;let n=0;while(hits(p,p.x,p.y)&&n++<200)p.y-=S;p.vx=p.vy=0;p.fall=0;p.hook=null;camera(1)}
function hookFire(){if(p.dead)return;if(p.hook){p.hook=null;return}if(!count('hook')){return}const a=target(),[cx,cy]=ctr(p),n=Math.atan2(a.wy-cy,a.wx-cx);p.hook={x:cx,y:cy,vx:Math.cos(n)*820,vy:Math.sin(n)*820,l:.42};snd(700,.1,'square',.04,300)}
function boomAt(x,y,r){spray(x,y,'#ffb040',50,3);spray(x,y,'#6e6e78',30,2);snd(70,.6,'sawtooth',.2,25);shake=10;const cx=Math.floor(x/S),cy=Math.floor(y/S);for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+1){const t=at(cx+i,cy+j);if(t!=A&&(T[t].t||0)<4&&!locked(cx+i,cy+j))breakTile(cx+i,cy+j,1)}
 for(const m of mobs)if(Math.hypot(ctr(m)[0]-x,ctr(m)[1]-y)<r*S+30)hitMob(m,r>5?160:90,Math.sign(m.x-x)||1);if(Math.hypot(ctr(p)[0]-x,ctr(p)[1]-y)<r*S+14)hurt(r>5?120:60,Math.sign(p.x-x)||1)}

/* ---------- Бой ---------- */
let mid=0,shake=0;
function spawnMob(t,x,y){const[a,b,hp,dmg,def,money]=MOB[t],k=blood?1.3:1,m={t,x,y,w:a,h:b,hp:hp*k,max:hp*k,dmg,def,money,vx:0,vy:0,id:mid++,cd:R()*2,flash:0,stun:0,face:1,ground:false};mobs.push(m);return m}
// ближайшее свободное место для крупного существа
function place(m,x,y){for(let r=0;r<14;r++)for(const i of r?[-r,0,r]:[0])for(const j of r?[-r,0,r]:[0])if(!hits(m,x+i*S,y+j*S,1)){m.x=x+i*S;m.y=y+j*S;return}m.x=x;m.y=y}
const isBoss=m=>MN[m.t],SLM={green:1,blue:1,red:1,lava:1,king:1};
function hitMob(m,d,dir,fire,kb=1){if(m.dead)return;const crit=R()<.05;d=Math.max(1,Math.round((d*(.88+R()*.24)-m.def/2)*(crit?2:1)));m.hp-=d;m.flash=.12;if(fire)m.burn=4;if(!isBoss(m)){m.vx=dir*170*kb;m.vy=-150*kb;m.stun=.25}text(ctr(m)[0],m.y-4,d,crit?'#ff6a24':'#ffb050',crit);snd(220,.08,'square',.05,90);if(m.hp<=0)die(m)}
function die(m){m.dead=1;const[x,y]=ctr(m);spray(x,y,SLM[m.t]?SLC[m.t][1]:m.t=='skel'?'#e0d8c0':'#b02828',isBoss(m)?90:16,isBoss(m)?2.5:1);snd(140,.25,'sawtooth',.06,50);coins(Math.round(m.money*(.8+R()*.4)),x,y);if(R()<.12&&p.hp<p.mhp)drop('heart',1,x,y);
 if(SLM[m.t]&&m.t!='king'){drop('gel',ri(1,3),x,y)}if(m.t=='zombie'&&R()<.08)drop('band',1,x,y);if(m.t=='deye'&&R()<.55)drop('lens',1,x,y);if(m.t=='eater'&&R()<.75)drop('rot',ri(1,2),x,y);if(m.t=='skel'){if(R()<.5)drop('bone',ri(1,3),x,y);if(R()<.04)drop('hook',1,x,y)}
 if(isBoss(m)){killed[m.t]=1;boss=null;say(MN[m.t]+(m.t=='eye'?' повержено!':' повержен!'),6,'#c878ff');[0,4,7,12].forEach((n,i)=>snd(330*2**(n/12),.5,'triangle',.12,330*2**(n/12),i*.13));for(let i=0;i<4;i++)drop('potion',2,x,y,2);
  if(m.t=='king'){drop('s6',1,x,y);drop('gel',40,x,y);if(!count('hook'))drop('hook',1,x,y)}if(m.t=='eye'){drop('shad',45,x,y,2);drop('shoe',1,x,y)}if(m.t=='worm'){drop('shad',60,x,y,2);drop('wings',1,x,y);drop('hell',20,x,y,2)}save()}}
function hurt(d,dir,raw){if(p.inv>0||p.dead)return;d=Math.max(1,Math.round(raw?d:d*(.85+R()*.3)-st.def/2));p.hp-=d;p.inv=.7;p.regen=-4;p.flash=.4;sleep=false;if(dir){p.vx=dir*230;p.vy=-190;p.hook=null}text(p.x+10,p.y-4,d,'#ff4a4a');snd(180,.2,'sawtooth',.06,60);if(p.hp<=0)kill()}
function kill(){p.hp=0;p.dead=4;p.hook=null;spray(p.x+10,p.y+20,'#c02828',50,1.5);const l=Math.floor(p.money/2);p.money-=l;coins(l,p.x,p.y);say('Ты погиб'+(l>=1?'. Потеряно: '+money(l):''),4,'#ff4a4a');if(boss){boss.dead=1;boss=null}closeBag()}
const money=n=>{const a=[[Math.floor(n/10000),'з'],[Math.floor(n/100)%100,'с'],[n%100,'м']].filter(v=>v[0]);return a.length?a.map(v=>v.join(' ')).join(' '):'0 м'};

/* ---------- Появление существ ---------- */
function trySpawn(){const px=(p.x+10)/S|0,py=(p.y+21)/S|0,dp=depth(px,py),hell=py>HELLY-4,cor=inCor(px)&&!hell,n=mobs.filter(m=>m.t!='bunny'&&m.t!='worm').length;if(boss||n>=(blood?14:isNight()||dp>12?8:5))return;
 const x=px+(R()<.5?-1:1)*Math.floor(VW/2/S+2+R()*10);if(x<3||x>W-4)return;const pick=a=>a[R()*a.length|0];
 for(let k=0;k<30;k++){const y=py+ri(-16,16);if(y<3||y>H-5||at(x,y)!=A||at(x,y-1)!=A||at(x,y-2)!=A||(lq[y*W+x]&15)>3||[3,4].includes(wallAt(x,y)))continue;for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++)if(at(x+i,y+j)==TORCH)return;
  const d=depth(x,y),fl=T[at(x,y+1)].s;let t;if(y>HELLY-4)t=pick(['imp','hbat','lava','hbat']);else if(inCor(x)&&d<90)t=pick(['eater','eater','blue']);else if(d>6)t=pick(d<40?['bat','blue','red']:['bat','red','skel','skel']);else if(isNight())t=blood?pick(['zombie','zombie','deye']):pick(['zombie','deye','zombie','blue']);else t=pick(['green','green','blue','bunny']);
  if(!fl&&!['bat','hbat','deye','eater'].includes(t))continue;const m=spawnMob(t,x*S,0);m.y=(y+1)*S-m.h-1;if(hits(m,m.x,m.y,1)){mobs.pop();continue}return}}

/* ---------- Поведение ---------- */
function mobStep(m,dt){m.flash-=dt;m.cd-=dt;m.stun-=dt;if(m.burn>0){m.burn-=dt;if(tick%30==m.id%30){m.hp-=4;text(ctr(m)[0],m.y,4,'#ff8a2a');if(m.hp<=0)return die(m)}if(tick%6==0)spray(ctr(m)[0],m.y+m.h/2,'#ff8a2a',1)}
 const[px,py]=ctr(p),[mx,my]=ctr(m),dx=px-mx,dy=py-my,dir=dx<0?-1:1,far=Math.hypot(dx,dy)||1;m.face=dir;
 if(far>(isBoss(m)?2600:VW/2+560)||(isBoss(m)&&p.dead)){m.dead=1;if(m==boss){boss=null;say(MN[m.t]+(m.t=='eye'?' ушло':' ушёл'),3)}return}
 const lv=wet(m,.5);if(lv==2&&!['imp','lava','hbat'].includes(m.t)&&!isBoss(m)&&tick%20==0){m.hp-=15;m.burn=3;if(m.hp<=0)return die(m)}
 if(SLM[m.t]){const b=m.t=='king';m.vy=Math.min(m.vy+(lv?300:1000)*dt,lv?120:560);if(lv&&!b)m.vy=Math.max(m.vy-900*dt,-90);if(m.ground&&m.stun<=0){m.vx*=.8;const calm=m.t=='green'&&!isNight()&&m.hp>=m.max&&far>120;if(m.cd<=0){const rage=b?1.9-m.hp/m.max:1;m.vx=(calm?(R()<.5?-1:1):dir)*(b?190*rage:100);m.vy=b?(R()<.25?-640:-470):-330-R()*80;m.y-=1;m.cd=b?1/rage:1.2+R()*1.5;if(b&&R()<.4&&mobs.length<9){const s=spawnMob('blue',mx,my);s.vy=-300;s.vx=-dir*120}}}
  if(b&&(far>700||(m.stuck=far>150&&Math.abs(mx-(m.lx||0))<40?(m.stuck||0)+dt:0)>3)){spray(mx,my,'#4c84f0',50,2);place(m,px-m.w/2,py+20-m.h);m.vy=0;m.stuck=0;spray(...ctr(m),'#4c84f0',50,2)}if(tick%90==0)m.lx=mx;const was=m.ground;if(b&&hits(m,m.x,m.y,1)){m.x+=clamp(dx,-1,1)*120*dt;m.y+=clamp(dy,-1,1)*150*dt;m.ground=false}else move(m,dt,1);if(b&&m.ground&&!was){snd(60,.2,'triangle',.15,35);shake=5}
  if(b){const k=.55+.45*m.hp/m.max,W2=112*k|0,H2=80*k|0;if(m.w-W2>3){m.x+=(m.w-W2)/2;m.y+=m.h-H2;m.w=W2;m.h=H2}}}
 else if(m.t=='bat'||m.t=='hbat'){if(m.stun<=0){m.vx+=(dx/far*130-m.vx)*dt*2;m.vy+=(dy/far*110+Math.sin(tick*.09+m.id)*110-m.vy)*dt*3}move(m,dt,1)}
 else if(m.t=='deye'||m.t=='eater'){if(m.stun<=0){const v=m.t=='eater'?150:170,day=m.t=='deye'&&!isNight();m.vx+=((day?-dir:dx/far)*v-m.vx)*dt*1.3;m.vy+=((day?-1:dy/far)*v-m.vy)*dt*1.3}const vx=m.vx,vy=m.vy;move(m,dt,1);if(m.wall)m.vx=-vx*.8;if(m.vy==0&&Math.abs(vy)>10)m.vy=-vy*.8}
 else if(m.t=='eye'){const p2=m.hp<m.max/2;if(!isNight()){m.vy-=400*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;return}if(p2&&!m.p2){m.p2=1;m.dmg=34;m.def=0;m.ch=0;m.st=0;snd(90,.8,'sawtooth',.12,200);spray(mx,my,'#c02828',60,2)}m.st=(m.st||0)-dt;
  if(m.dash>0){m.dash-=dt}else if((m.ch||0)>0){m.ch--;const v=p2?620:480;m.vx=dx/far*v;m.vy=dy/far*v;m.dash=p2?.55:.75;snd(120,.3,'sawtooth',.06,60)}else{const tx=px-dir*(p2?120:40)-mx,ty=py-210-my;m.vx+=(clamp(tx*2,-260,260)-m.vx)*dt*2.5;m.vy+=(clamp(ty*2,-260,260)-m.vy)*dt*2.5;if(!p2&&m.cd<=0&&mobs.length<8){m.cd=1.3;const s=spawnMob('deye',mx,my);s.hp=s.max=18;s.money=0;s.vx=dx/far*200;s.vy=dy/far*200}if(m.st<=0){m.st=p2?2.2:4.5;m.ch=p2?4:3}}m.x+=m.vx*dt;m.y+=m.vy*dt;m.ang=m.dash>0?Math.atan2(m.vy,m.vx):Math.atan2(dy,dx)}
 else if(m.t=='worm'){const inT=T[at(mx/S|0,my/S|0)].s||wallAt(mx/S|0,my/S|0),v=400+130*(1-m.hp/m.max),a=Math.atan2(m.vy,m.vx),want=Math.atan2(dy,dx);if(inT||far>500){let d=((want-a+Math.PI*3)%(Math.PI*2))-Math.PI;const n=a+clamp(d,-3*dt,3*dt);m.vx=Math.cos(n)*v;m.vy=Math.sin(n)*v;if(tick%9==0&&inT)snd(60,.08,'sawtooth',.02,45)}else m.vy+=420*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;let q=ctr(m);for(const s of m.seg){const ax=q[0]-s.x,ay=q[1]-s.y,l=Math.hypot(ax,ay)||1;if(l>24){s.x+=ax/l*(l-24);s.y+=ay/l*(l-24)}s.a=Math.atan2(ay,ax);q=[s.x,s.y]}m.ang=Math.atan2(m.vy,m.vx)}
 else{m.vy=Math.min(m.vy+(lv?400:1000)*dt,lv?120:560);if(m.stun<=0){if(m.t=='bunny'){if(m.cd<=0){m.cd=1+R()*3;m.go=R()<.6?(R()<.5?-1:1):0}m.vx=(m.go||0)*60;if(m.go)m.face=m.go}
   else if(m.t=='imp'){m.vx*=.9;if(m.cd<=0&&far<460){m.cd=2.4;const n=Math.atan2(dy,dx);for(const o of[0]){shots.push({t:'fire',foe:1,x:mx,y:my-6,vx:Math.cos(n+o)*230,vy:Math.sin(n+o)*230,l:4,d:m.dmg,gr:0,hit:new Set()})}snd(200,.2,'sawtooth',.05,90)}}
   else{const day=m.t=='zombie'&&!isNight()&&!blood;m.vx+=((day?-dir:dir)*(m.t=='skel'?95:blood?95:65)-m.vx)*dt*5}}
  move(m,dt,1);if(m.wall&&m.ground&&m.t!='imp')m.vy=-400;if(m.wall&&!m.ground)m.vx=dir*65}
 // касание и удары
 if(m.dmg&&!p.dead){const hit=(x,y,a,b)=>p.x+2<x+a&&p.x+18>x&&p.y+2<y+b&&p.y+40>y;if(hit(m.x+3,m.y+3,m.w-6,m.h-4)||(m.seg&&m.seg.some(s=>hit(s.x-13,s.y-13,26,26))))hurt(m.dmg,dir)}
 if(p.swing>0&&p.tool&&p.hitset&&!p.hitset.has(m)&&!p.dead){const o=I[p.tool],r=o.sw?(o.big?66:50):o.pick||o.ham?34:0;if(r){const x=p.face>0?p.x+2:p.x+18-r,y=p.y-r*.55,h=42+r*.75,t=(a,b,c,d)=>x<a+c&&x+r>a&&y<b+d&&y+h>b;if(t(m.x,m.y,m.w,m.h)||(m.seg&&m.seg.some(s=>t(s.x-15,s.y-15,30,30)))){p.hitset.add(m);hitMob(m,o.dmg*st.dmg,p.face,o.fire)}}}}
function shotStep(s,dt){s.l-=dt;s.vy+=(s.gr||0)*dt;s.a=(s.a||0)+dt*14;if(s.t=='boom'&&(s.back-=dt)<0){const[cx,cy]=ctr(p),d=Math.hypot(cx-s.x,cy-s.y)||1;s.vx=(cx-s.x)/d*520;s.vy=(cy-s.y)/d*520;if(d<20)s.l=0;if(s.back+dt>=0)s.hit.clear()}
 const nx=s.x+s.vx*dt,ny=s.y+s.vy*dt,b=T[at(nx/S|0,ny/S|0)].s&&s.t!='star'||(s.t=='star'&&s.vy>0&&T[at(nx/S|0,ny/S|0)].s);
 if(s.fuse){if((s.fuse-=dt)<=0){s.l=0;return boomAt(s.x,s.y,s.t=='dyn'?7:4)}if(tick%5==0)spray(s.x,s.y-6,'#ffd94a',1);if(T[at(s.x/S|0,ny/S|0)].s){s.vy*=-.35;s.vx*=.75}else s.y=ny;if(T[at(nx/S|0,s.y/S|0)].s)s.vx*=-.5;else s.x=nx;return}
 if(b){if(s.t=='boom'){if(s.back>0)s.back=0;s.x=nx;s.y=ny;return}if(s.bnc>0){s.bnc--;if(T[at(s.x/S|0,ny/S|0)].s)s.vy*=-.8;else s.vx*=-1;return}if(s.t=='star'){drop('star',1,s.x-8,s.y-18,.3);spray(s.x,s.y,'#fff6b8',12)}else if(s.k&&s.t!='knife'&&R()<.4)drop(s.k,1,s.x-8-s.vx*dt,s.y-8-s.vy*dt,.3);else if(s.k&&R()<.5)drop(s.k,1,s.x-8,s.y-12,.3);spray(s.x,s.y,s.t=='bolt'?'#c0f4ff':'#d8c8a8',4);s.l=0;return}
 s.x=nx;s.y=ny;if(s.t=='bolt'||s.fire||s.t=='fire'||s.t=='star'){if(tick%2==0)parts.push({x:s.x,y:s.y,vx:0,vy:0,c:s.t=='bolt'?'#7ad8ff':s.t=='star'?'#fff08a':'#ff8a2a',s:2,l:.3})}
 if(s.foe){if(nx>p.x&&nx<p.x+20&&ny>p.y&&ny<p.y+42){hurt(s.d,Math.sign(s.vx));s.l=0}return}if(s.t=='star')return;
 for(const m of mobs)if(!m.dead&&!s.hit.has(m)){const h=(x,y,a,b)=>s.x>x-6&&s.x<x+a+6&&s.y>y-6&&s.y<y+b+6;if(h(m.x,m.y,m.w,m.h)||(m.seg&&m.seg.some(e=>h(e.x-14,e.y-14,28,28)))){s.hit.add(m);hitMob(m,s.d,Math.sign(s.vx)||1,s.fire,.6);if(s.t!='boom'&&(s.pierce=(s.pierce||0)-1)<0){s.l=0;break}}}}

/* ---------- Жильцы ---------- */
function mkNpc(k,x,y,home){npcs.push({k,x,y,w:20,h:42,vx:0,vy:0,face:1,home:home||null,cd:1,ph:0,ground:false})}
function npcStep(n,dt){if(hits(n,n.x,n.y)){n.y-=S;n.vy=0;return}n.cd-=dt;const lv=wet(n);n.vy=Math.min(n.vy+(lv?300:1000)*dt,560);if(lv)n.vy=-60;const hx=(n.home?n.home[0]*S:homeP.x),far=Math.abs(n.x-hx),night=isNight()||blood||rain>0;
 if(n.cd<=0){n.cd=1+R()*3;n.go=far>S*(night&&n.home?2:12)?Math.sign(hx-n.x):R()<.5?0:R()<.5?-1:1}if(Math.hypot(n.x-p.x,n.y-p.y)<60)n.go=0,n.face=p.x<n.x?-1:1;n.vx=(n.go||0)*55;if(n.go)n.face=n.go;if(n.vx)n.ph+=.16;move(n,dt,0);if(n.wall&&n.ground)n.vy=-380;
 if(n.home&&(far>S*40||Math.abs(n.y-n.home[1]*S)>S*20||n.y>H*S)&&Math.hypot(n.x-p.x,n.y-p.y)>VW){n.x=n.home[0]*S-2;n.y=(n.home[1]+1)*S-42;n.vy=0}if(n.y>H*S){n.x=homeP.x;n.y=homeP.y}}
function settle(){const homes=npcs.filter(n=>n.home);for(const n of homes){const r=house(n.home[0],n.home[1]);if(!r.ok)n.home=null}
 const need=[['guide',1],['merch',p.money>=5000],['nurse',p.mhp>100&&npcs.some(n=>n.k=='merch')],['demo',count('bomb')||killed.king]].filter(([k,c])=>c&&!npcs.some(n=>n.k==k&&n.home)).map(v=>v[0]);if(!need.length)return;
 for(const o of objects()){if(o.t!=TABLE&&o.t!=BENCH)continue;const r=house(o.x,o.y);if(!r.ok)continue;if(npcs.some(n=>n.home&&r.set.has(n.home[1]*W+n.home[0])))continue;const k=need[0],n=npcs.find(n=>n.k==k);if(n)n.home=[r.x,r.y];else{mkNpc(k,r.x*S-2,(r.y+1)*S-42,[r.x,r.y]);say(NPC[k].n+(k=='nurse'?' поселилась':' поселился')+' у тебя!',5,'#7ad8ff')}return}}

/* ---------- Шаг игры ---------- */
function step(dt){tick++;const was=time;time=(time+dt/(sleep?25:900))%1;if(sleep&&!isNight()){sleep=false;say('Доброе утро',2)}
 if(was<=.63&&time>.63){blood=p.mhp>=120&&R()<.12;if(blood)say('Восходит кровавая луна…',5,'#ff4a4a')}if(blood&&!isNight()&&time<.6)blood=false;if(rain>0)rain-=dt;else if(R()<dt/700)rain=60+R()*90;
 if(p.dead){p.dead-=dt;if(p.dead<=0){p.dead=0;p.hp=Math.max(100,p.mhp/2);p.mana=p.mmana;p.air=1;p.inv=3;p.buffs={};p.burn=0;mobs=[];goHome()}}else heroStep(dt);
 for(const m of mobs)if(!m.dead)mobStep(m,dt);mobs=mobs.filter(m=>!m.dead);for(const n of npcs)npcStep(n,dt);for(const s of shots)shotStep(s,dt);shots=shots.filter(s=>s.l>0);
 for(const d of drops){d.l-=dt;d.wait-=dt;const[cx,cy]=ctr(p),dx=cx-7-d.x,dy=cy-7-d.y,r=Math.hypot(dx,dy);if(d.wait<0&&r<62&&!p.dead&&!d.full){d.x+=dx/r*260*dt;d.y+=dy/r*260*dt;if(r<18){if(d.k=='heart'){p.hp=Math.min(p.mhp,p.hp+20);text(cx,p.y,'+20','#6cff6c');d.l=0;continue}const left=add(d.k,d.n);if(left<d.n){snd(d.k=='coin'?1400:700,.05,'sine',.05,d.k=='coin'?1800:1000);if(d.k!='coin')note(d.k,d.n-left)}if(left){d.n=left;d.full=1}else d.l=0}}else{if(d.full&&r>90)d.full=0;const l=wet(d,.5);d.vy=Math.min(d.vy+800*dt,l?40:400);d.vx*=.96;if(l==2&&d.k!='obs'&&d.k!='hell'&&d.k!='hellB')d.l=0;move(d,dt)}}drops=drops.filter(d=>d.l>0);if(drops.length>220)drops.splice(0,30);
 for(const e of parts){e.l-=dt;if(!e.txt&&(e.vx||e.vy))e.vy+=420*dt;e.x+=e.vx*dt;e.y+=e.vy*dt}parts=parts.filter(e=>e.l>0);
 const cx=(p.x+10)/S|0,cy=(p.y+21)/S|0;if(tick%(blood?35:75)==0)trySpawn();if(tick%4==0)flow(cx,cy);if(tick%3==0&&sandQ.length)sandStep();
 if(isNight()&&R()<dt/9&&depth(cx,cy)<30)shots.push({t:'star',x:p.x+(R()-.5)*VW*1.6,y:Math.max(0,p.y-600),vx:(R()-.5)*300,vy:420,l:6,gr:0,hit:new Set()});
 for(let i=0;i<4;i++){const x=ri(2,W-3),y=ri(1,surf[x]+3),t=at(x,y);if(t==DIRT&&!T[at(x,y-1)].s)for(const[a,b]of[[-1,0],[1,0],[-1,1],[1,1],[-1,-1],[1,-1]]){const n=at(x+a,y+b);if(n==GRASS||n==CGR){put(x,y,n);mapPx(x,y);break}}else if((t==GRASS||t==CGR)&&T[at(x,y-1)].s){put(x,y,DIRT);mapPx(x,y)}else if(t==GRASS&&at(x,y-1)==A&&!liq(x,y-1)&&R()<.02)put(x,y-1,R()<.6?HERB:SHROOM)}
 if(tick%60==0)for(let x=cx-60;x<cx+60;x++)for(let y=Math.max(2,cy-60);y<cy+60;y++)if(at(x,y)==SAP&&R()<.02)tree(x,y,ri(7,14));
 if(tick%600==0)settle();if(tick%1200==0)save();if(tick%30==0)goals();camera(.18)}
function heroStep(dt){stickAim();const inW=wet(p,.55),head=wet(p,.12),b=p.buffs;for(const k in b)if((b[k]-=dt)<=0)delete b[k];if(tick%20==0)stats();p.sick=Math.max(0,p.sick-dt);
 const d=(keys.right?1:0)-(keys.left?1:0);if(d)sleep=false;if(d&&p.ground&&has('spd')&&d==p.rd)p.run=Math.min(1,(p.run||0)+dt*.8);else if(!d||d!=p.rd)p.run=0;p.rd=d;const V=175*st.spd*(1+(p.run||0)*.7)*(inW?.55:1);p.vx+=(d*V-p.vx)*Math.min(1,dt*(p.ground?11:6));if(d&&p.swing<=0)p.face=d;p.ph+=Math.abs(p.vx)*dt*.075;
 const tx=(p.x+10)/S|0,rope=at(tx,(p.y+30)/S|0)==ROPE||at(tx,(p.y+8)/S|0)==ROPE;if(rope&&(keys.jump||keys.down)&&!p.onRope&&!keys.jumpHit)p.onRope=true;if(!rope||keys.jumpHit)p.onRope=false;
 if(p.ground){p.jumps=0;p.coy=.09;p.fly=1.6}else p.coy-=dt;p.buf=keys.jumpHit?.12:(p.buf||0)-dt;
 if(p.buf>0){if(p.hook&&p.hook.on){p.hook=null;p.vy=-360;p.buf=0;p.fall=0}else if(p.coy>0||inW){p.vy=inW?-260:-445;p.coy=0;p.buf=0;p.y-=.1;if(!inW)snd(260,.08,'sine',.04,380)}else if(keys.jumpHit&&!p.jumps&&has('boots')){p.jumps=1;p.vy=-400;p.fall=0;p.buf=0;spray(p.x+10,p.y+42,'#ffffff',12);snd(330,.1,'sine',.06,520)}}
 const hit=keys.jumpHit;keys.jumpHit=false;if(!keys.jump&&p.vy<-160&&!inW)p.vy=-160;p.flap=0;
 if(p.onRope){p.vy=(keys.down?1:0)*150-(keys.jump?1:0)*150;p.fall=0;p.vx*=.8}else{p.vy=Math.min(p.vy+(inW?320:1000)*dt,inW?130:620);if(has('wings')&&keys.jump&&!hit&&!p.ground&&p.vy>-150&&!inW){if(p.fly>0){p.fly-=dt;p.vy=Math.max(p.vy-1750*dt,-290);p.flap=Math.sin(tick*.5)*3}else{p.vy=Math.min(p.vy,110)}p.fall=0}}
 if(p.hook){const h=p.hook;if(!h.on){for(let i=0;i<3;i++){h.x+=h.vx*dt/3;h.y+=h.vy*dt/3;if(T[at(h.x/S|0,h.y/S|0)].s||at(h.x/S|0,h.y/S|0)==PLAT){h.on=1;snd(200,.08,'square',.05,100);break}}if(!h.on&&(h.l-=dt)<0)p.hook=null}else{const[cx,cy]=ctr(p),dx=h.x-cx,dy=h.y-cy,l=Math.hypot(dx,dy);if(!T[at(h.x/S|0,h.y/S|0)].s&&at(h.x/S|0,h.y/S|0)!=PLAT)p.hook=null;else if(l>20){p.vx=dx/l*480;p.vy=dy/l*480}else p.vx=p.vy=0;p.fall=0}}
 if(hits(p,p.x,p.y)&&tick%10==0)for(const[i,j]of[[0,-1],[-1,0],[1,0],[0,-2],[-2,0],[2,0],[0,-3],[-1,-1],[1,-1],[0,1]])if(!hits(p,p.x+i*S,p.y+j*S)){p.x+=i*S;p.y+=j*S;p.vx=p.vy=0;break}p.drop=keys.down||!!(p.hook&&p.hook.on);const g0=p.ground;p.fall=p.vy>0&&!inW?p.fall+p.vy*dt:0;const fell=p.fall/S;move(p,dt);if(p.ground){if(!g0&&fell>24&&!has('shoe')&&at(tx,(p.y+44)/S|0)!=CLOUD){p.inv=0;hurt((fell-24)*10,0,1)}p.fall=0}
 p.x=clamp(p.x,S,W*S-S-20);p.off*=.72;p.inv-=dt;p.cd-=dt;p.swing-=dt*(p.sp||3.5);p.flash=Math.max(0,(p.flash||0)-dt);
 // дыхание, лава, огонь
 if(head==1){p.air-=dt/14;if(p.air<=0){p.air=0;if(tick%30==0){p.hp-=6;text(p.x+10,p.y,6,'#7aa4ff');if(p.hp<=0)return kill()}}}else p.air=Math.min(1,p.air+dt);
 if(inW==2){if(tick%3==0)spray(p.x+10,p.y+30,'#ff8a2a',2);p.burn=4;hurt(70,0,1);if(p.dead)return}else if(inW)p.burn=0;if(p.burn>0){p.burn-=dt;if(tick%30==0){p.hp-=3;text(p.x+10,p.y,3,'#ff8a2a');if(p.hp<=0)return kill()}if(tick%5==0)spray(p.x+10,p.y+30,'#ff8a2a',1)}
 p.regen+=dt*(p.vx*p.vx<9?1.5:1)*(has('band')?1.8:1)*(b.regen?2.5:1)*(sleep?4:1);if(p.regen>1){p.regen-=1;p.hp=Math.min(p.mhp,p.hp+1+p.mhp/200)}p.mcd-=dt;if(p.mcd<=0)p.mana=Math.min(p.mmana,p.mana+dt*(6+p.mmana*.18));
 // действия
 const s=inv[sel],o=s&&I[s.k];if(aim.pri){if(isWeapon(o))attack(s.k);else if(o&&o.ham){const a=target();swing(s.k,3.4);face(a.wx);if(a.ok&&p.cd<=0&&!T[at(a.x,a.y)].s&&wallAt(a.x,a.y)){const i=a.y*W+a.x,k=bw[i];p.cd=.18;bw[i]=0;mapPx(a.x,a.y);if(WL[k].d)drop(WL[k].d,1,a.x*S,a.y*S);spray(a.x*S+8,a.y*S+8,WL[k].c[1],5);snd(110,.1,'triangle',.1,60)}}else{const k=o&&o.pick?s.k:best();p.gun=0;if(k)dig(k,aim.auto);else if(tick%60==0)text(p.x+10,p.y-8,'Нет кирки','#ffe066')}}else if(aim.sec)useItem();
 if(o&&o.sw)p.gun=0;if(mine&&(mine.idle+=dt)>.6)mine=null;if(p.swing<=0)p.tool=null}
const GOALS=[['Сруби дерево и собери 10 древесины',()=>count('wood')>=10||near(BENCH)],['Открой рюкзак и сделай верстак',()=>count('bench')||near(BENCH)],['Поставь верстак: возьми в руку и '+(matchMedia('(pointer:coarse)').matches?'коснись места рядом':'нажми ПКМ'),()=>near(BENCH)],['Накопай камня и поставь печь',()=>near(FURN)],['Построй дом и поговори с Проводником',()=>npcs.some(n=>n.home)],['Найди медь, выплави слитки, сделай медную кирку',()=>pickN()>1],['Добудь железо: наковальня и железная кирка',()=>pickN()>2],['Найди в пещере кристалл жизни',()=>p.mhp>100],['Сделай золотую кирку',()=>pickN()>3],['Собери Слизневую корону и победи Владыку слизи',()=>killed.king],['Ночью призови и победи Око ночи',()=>killed.eye],['Сделай кристальную кирку',()=>pickN()>4],['Спустись в преисподнюю за адским камнем',()=>count('hell')||count('hellB')||pickN()>5],['В скверне победи Землеглота',()=>killed.worm],['Мир твой. Строй что хочешь',()=>0]],pickN=()=>{const b=best();return b?I[b].pick:0};
function goals(){let n=0;while(goalN<GOALS.length-1&&GOALS[goalN][1]()){goalN++;n=1}if(n)snd(600,.15,'triangle',.08,900)}

/* ---------- Экран ---------- */
let zoom=2,VW=400,VH=300,lw=0,lh=0,Lr,Lg,Lb,Dc,lim,LX=0,LY=0;const cam={x:0,y:0};
function size(){const a=innerWidth,b=innerHeight;const T3=matchMedia('(pointer:coarse)').matches,k=T3?4:2;zoom=clamp(Math.round(Math.sqrt(a*b)/(T3?470:620)*zoomK*k)/k,1,4);VW=Math.ceil(a/zoom);VH=Math.ceil(b/zoom);for(const c of[cv,wc,mc]){c.width=VW;c.height=VH;c.getContext('2d').imageSmoothingEnabled=false}}
addEventListener('resize',()=>{size();if(p)camera(1)});size();
function camera(k){const tx=clamp(p.x+10-VW/2,0,W*S-VW),ty=clamp(p.y+21-VH*.5,-300,H*S-VH);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=a=>`rgb(${a.map(Math.round)})`,stars=Array.from({length:120},()=>[R(),R()*.75,R()]);
function sky(){const d=light(),t=time,k=clamp(t>.52&&t<.68?1-Math.abs(t-.6)/.08:t>.95?(t-.95)/.05:t<.07?1-t/.07:0,0,1),cy=(p.y/S),cor=inCor((p.x+10)/S);
 if(cy>HELLY-14){const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#1c0a10');gr.addColorStop(1,'#7c2410');g.fillStyle=gr;g.fillRect(0,0,VW,VH);for(let l=0;l<2;l++){g.fillStyle=['#4a1614','#2c0e12'][l];g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW+8;x+=8){const z=x+cam.x*(.15+l*.2);g.lineTo(x,VH*(.55+l*.15)-Math.abs(Math.sin(z*.012+l)*40+Math.sin(z*.041)*22))}g.lineTo(VW,VH);g.fill()}return}
 let a=mix([10,12,38],[56,120,232],d),b=mix([36,36,82],[158,208,250],d);if(blood)a=mix(a,[80,8,14],.8),b=mix(b,[130,30,30],.7);if(rain>0)a=mix(a,mix([14,16,30],[100,116,140],d),.7),b=mix(b,mix([28,30,50],[150,162,180],d),.7);a=mix(a,[80,60,140],k*.6);b=mix(b,[255,150,90],k*.8);if(cor)a=mix(a,[70,50,110],.45*d+.1),b=mix(b,[130,110,160],.5*d);
 const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,rgb(a));gr.addColorStop(1,rgb(b));g.fillStyle=gr;g.fillRect(0,0,VW,VH);
 if(d<.7){g.fillStyle='#fff';for(const s of stars){g.globalAlpha=(1-d)*(.35+.65*Math.abs(Math.sin(tick*.012+s[2]*9)));const z=s[2]>.85?3:s[2]>.5?2:1;g.fillRect(s[0]*VW|0,s[1]*VH|0,z,z)}g.globalAlpha=1}
 const day=t<.65,f=day?t/.65:(t-.65)/.35,sx=f*(VW+80)-40|0,sy=VH*.55-Math.sin(f*Math.PI)*VH*.44|0,disc=(r,c)=>{g.fillStyle=c;for(let y=-r;y<r;y+=2){const h=Math.sqrt(r*r-y*y)&~1;g.fillRect(sx-h,sy+y,h*2,2)}};if(day){disc(34,'#fff0a028');disc(26,'#fff0a048');disc(20,'#ffe45c');disc(15,'#fff6b0')}else{const c=blood?['#e03030','#b01c1c']:['#e4e8f4','#b8bed4'];disc(26,blood?'#ff404022':'#dfe6ff1c');disc(18,c[1]);sx;disc(16,c[0]);g.fillStyle=c[1];for(const[x,y,z]of[[-8,-6,6],[4,2,8],[-4,8,4],[6,-10,4]])g.fillRect(sx+x,sy+y,z,z)}
 for(let i=0;i<9;i++){const x=((i*211+tick*.07*(1+i%3*.5)-cam.x*.06)%(VW+260)+VW+260)%(VW+260)-130&~1,y=(16+i*53%(VH*.4)-(cam.y-surf[300]*S+300)*.06)&~1,c=mix(mix([52,52,96],rain>0?[150,158,172]:[255,255,255],d),[255,190,160],k*.6);g.globalAlpha=.85;g.fillStyle=rgb(mix(c,[120,140,190],.25));g.fillRect(x+2,y+12,100,10);g.fillStyle=rgb(c);g.fillRect(x,y+8,96,10);g.fillRect(x+14,y,40,12);g.fillRect(x+44,y+4,38,10);g.fillRect(x+22,y-6,20,8);g.globalAlpha=1}
 const far=cor?[[96,86,128],[74,62,104],[56,46,80]]:[[112,150,206],[74,128,142],[44,104,74]];[[.1,110,.5],[.22,70,.52],[.38,50,.63]].forEach(([s,h,o],i)=>{const ox=cam.x*s,base=VH*o-(cam.y-surf[300]*S+VH*.55)*s*.7;let c=mix([18,20,46],far[i],.12+.88*d);if(blood)c=mix(c,[60,12,20],.5);c=mix(c,[180,90,100],k*(.4-i*.1));
  g.fillStyle=rgb(c);const top=[];for(let x=0;x<=VW+4;x+=4){const z=x+ox+i*900;top.push(Math.round((base-(i==0?Math.abs(Math.sin(z*.008)+Math.sin(z*.019+1)*.6)*h:Math.sin(z*.009+i)*h*.5+Math.sin(z*.023+i)*h*.25))/2)*2)}top.forEach((y,j)=>g.fillRect(j*4,y,4,Math.max(0,VH-y)));
  if(i==0){g.fillStyle=rgb(mix(c,[240,246,255],.45*d+.1));top.forEach((y,j)=>{const m=base-h*.95;if(y<m)g.fillRect(j*4,y,4,Math.min(12,m-y))})}else{g.fillStyle=rgb(mix(c,i==1?[90,170,140]:[70,150,90],.35*d));for(let j=0;j<top.length;j++){const z=Math.floor((j*4+ox)/4),r=(z*7919>>>2)%9;if(r<4){const hh=[10,16,8,20][r]*(i==2?1.3:.8)&~1;g.fillRect(j*4,top[j]-hh,4,hh+2);g.fillRect(j*4-4,top[j]-hh*.6,12,hh*.6)}}}})
 }
function lighting(x0,y0,x1,y1){const M=13,X=x0-M,Y=y0-M,ww=x1-x0+M*2,hh=y1-y0+M*2,n=ww*hh;if(ww!=lw||hh!=lh){lw=ww;lh=hh;Lr=new Float32Array(n);Lg=new Float32Array(n);Lb=new Float32Array(n);Dc=new Float32Array(n);lc.width=ww;lc.height=hh;lim=lqx.createImageData(ww,hh)}LX=X;LY=Y;
 const d=light()*(rain>0?.8:1),k=clamp(1-Math.abs(time-.6)/.08,0,1);ambient=mix(blood?[.34,.14,.16]:[.17,.19,.34],[1,1,1],d);ambient=mix(ambient,[1,.72,.55],k*.4);const[ar,ag,ab]=ambient;
 for(let j=0,i=0;j<hh;j++)for(let c=0;c<ww;c++,i++){const x=X+c,y=Y+j,t=at(x,y),D=T[t],op=D.s&&!D.clear;let r=0,G=0,b=0;const l=D.l;if(l){const f=t==TORCH||t==FURN?.95+.05*Math.sin(tick*.23+x*3+y):1;r=l[0]*f;G=l[1]*f;b=l[2]*f}const v=liq(x,y);if((v&15)&&(v&LAVA)){r=Math.max(r,.95);G=Math.max(G,.45);b=Math.max(b,.12)}
  if(!op&&!wallAt(x,y)&&(x<0||x>=W||y<=surf[x]+10)){r=Math.max(r,ar);G=Math.max(G,ag);b=Math.max(b,ab)}else if(y>HELLY&&!op){r=Math.max(r,.34);G=Math.max(G,.14);b=Math.max(b,.1)}Lr[i]=r;Lg[i]=G;Lb[i]=b;Dc[i]=op?.62:(v&15)?.84:.92}
 const glow=(x,y,r,G,b)=>{const i=Math.floor(x/S)-X,j=Math.floor(y/S)-Y;if(i>=0&&j>=0&&i<ww&&j<hh){const o=j*ww+i;Lr[o]=Math.max(Lr[o],r);Lg[o]=Math.max(Lg[o],G);Lb[o]=Math.max(Lb[o],b)}};
 const s=inv[sel];if(!p.dead){if(s&&s.k=='torch'&&!wet(p,.3))glow(p.x+10,p.y+12,1,.87,.62);else if(p.buffs.shine||has('lamp'))glow(p.x+10,p.y+12,.95,.92,.75);else glow(p.x+10,p.y+12,.32,.32,.34)}for(const e of shots)if(e.t!='arrow'||e.fire)e.t=='bolt'?glow(e.x,e.y,.4,.8,1):e.t=='star'?glow(e.x,e.y,1,.95,.6):(e.fire||e.t=='fire')&&glow(e.x,e.y,1,.6,.25);for(const e of drops)if(e.k=='star')glow(e.x,e.y,.8,.75,.45);
 for(const L of[Lr,Lg,Lb])for(let n=0;n<2;n++){for(let j=1;j<hh;j++)for(let i=j*ww+1,e=i+ww-1;i<e;i++){let v=L[i],a=L[i-1]*Dc[i-1];if(a>v)v=a;a=L[i-ww]*Dc[i-ww];if(a>v)v=a;L[i]=v}for(let j=hh-2;j>=0;j--)for(let i=j*ww+ww-2,e=j*ww;i>=e;i--){let v=L[i],a=L[i+1]*Dc[i+1];if(a>v)v=a;a=L[i+ww]*Dc[i+ww];if(a>v)v=a;L[i]=v}for(let j=1;j<hh;j++)for(let i=j*ww+ww-2,e=j*ww;i>=e;i--){let v=L[i],a=L[i+1]*Dc[i+1];if(a>v)v=a;a=L[i-ww]*Dc[i-ww];if(a>v)v=a;L[i]=v}}
 const u=lim.data;for(let i=0,o=0;i<n;i++,o+=4){u[o]=Lr[i]*285;u[o+1]=Lg[i]*285;u[o+2]=Lb[i]*285;u[o+3]=255}lqx.putImageData(lim,0,0);
 if(tick-seenT>=12||tick<seenT||mode!='play'){seenT=tick;for(let j=M;j<hh-M;j++)for(let c=M;c<ww-M;c++){const x=X+c,y=Y+j,i=j*ww+c;if(x<0||y<0||x>=W||y>=H||ex[y*W+x])continue;if(Lr[i]+Lg[i]>.35){ex[y*W+x]=1;mapPx(x,y)}}}}
let seenT=0;const lc=mk(1),lqx=lc.getContext('2d');
// Стены и неподвижные блоки рисуются кусками и запоминаются
function chunk(c,r){const k=r*64+c;let o=chunks.get(k);if(o&&!o.d){o.u=tick;return o}
 if(!o){if(chunks.size>90)for(const[i,v]of chunks)if(v.u<tick-240||chunks.size>140)chunks.delete(i);o={wall:mk(256),block:mk(256)};chunks.set(k,o)}o.d=0;o.u=tick;const x0=c*16,y0=r*16;let z=o.wall.getContext('2d');z.setTransform(1,0,0,1,0,0);z.clearRect(0,0,256,256);z.translate(-x0*S,-y0*S);
 for(let y=y0;y<y0+16;y++)for(let x=x0;x<x0+16;x++){if(x<0||x>=W||y<0||y>=H)continue;const t=w[y*W+x];if(T[t].s&&!T[t].clear&&T[at(x,y-1)].s&&T[at(x+1,y)].s&&T[at(x-1,y)].s&&T[at(x,y+1)].s)continue;const k=bw[y*W+x];if(k){z.drawImage(wallTex(k,hash(x,y)),x*S,y*S);const e='#0000006a';if(!wallAt(x,y-1)&&!T[at(x,y-1)].s){z.fillStyle=e;z.fillRect(x*S,y*S,16,2)}if(!wallAt(x+1,y)&&!T[at(x+1,y)].s){z.fillStyle=e;z.fillRect(x*S+14,y*S,2,16)}if(!wallAt(x-1,y)&&!T[at(x-1,y)].s){z.fillStyle=e;z.fillRect(x*S,y*S,2,16)}}else if(y>surf[x]+10&&y<HELLY-10){z.fillStyle='#17101a';z.fillRect(x*S,y*S,16,16)}}
 z=o.block.getContext('2d');z.setTransform(1,0,0,1,0,0);z.clearRect(0,0,256,256);z.translate(-x0*S,-y0*S);
 for(let y=y0;y<y0+16;y++)for(let x=x0;x<x0+16;x++){if(x>=W||y>=H)continue;const t=w[y*W+x],X=x*S,Y=y*S,d=T[t];if(!t||t==TRUNK||t==TORCH||OB[t])continue;
  if(d.s){const e=(a,b)=>{const n=T[at(a,b)];return!n.s||(n.clear&&!d.clear)};z.drawImage(tile(t,e(x,y-1)|e(x+1,y)<<1|e(x,y+1)<<2|e(x-1,y)<<3,hash(x,y)),X,Y);}
  else if(t==CACT){z.fillStyle='#24420c';z.fillRect(X+2,Y,12,S);z.fillStyle='#4f8a1c';z.fillRect(X+4,Y,8,S);z.fillStyle='#86c03a';z.fillRect(X+4,Y,2,S);z.fillRect(X+8,Y+4,2,4)}
  else z.drawImage(SPR[t],X,Y)}
 return o}
function draw(){sky();const sh=shake>.5?(shake*=.88,(R()-.5)*shake):0,cx=Math.round(cam.x+sh),cy=Math.round(cam.y+sh),x0=Math.floor(cx/S),y0=Math.floor(cy/S),x1=Math.ceil((cx+VW)/S)+1,y1=Math.ceil((cy+VH)/S)+1;
 q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,VW,VH);q.translate(-cx,-cy);
 const c0=Math.max(0,x0>>4),c1=Math.min((W-1)>>4,(x1-1)>>4),r0=Math.max(0,y0>>4),r1=Math.min((H-1)>>4,(y1-1)>>4);for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)q.drawImage(chunk(c,r).wall,c*256,r*256);
 for(const m of mobs)if(m.t=='worm')drawMob(m);
 // деревья за блоками
 for(let y=y0-2;y<y1+8;y++)for(let x=x0-4;x<x1+4;x++){if(at(x,y)!=TRUNK)continue;const X=x*S,Y=y*S,u=at(x,y-1)!=TRUNK,b=at(x,y+1)!=TRUNK;const h=hash(x,y);q.fillStyle='#3c2416';q.fillRect(X+1,Y,14,S);q.fillStyle='#7a5436';q.fillRect(X+3,Y,10,S);q.fillStyle='#976b4b';q.fillRect(X+4,Y,5,S);q.fillStyle='#5c3e28';q.fillRect(X+4+h*2,Y+h*3,2,6);q.fillRect(X+10,Y+8-h,2,4);
  if(b){q.fillStyle='#3c2416';q.fillRect(X-5,Y+8,26,8);q.fillStyle='#7a5436';q.fillRect(X-3,Y+10,22,6)}else if(!u&&h==1&&y%3==0){let B=y;while(at(x,B)==TRUNK)B++;const g0=at(x,B),l=(x+y)&1?1:-1;if(g0==GRASS||g0==CGR){q.drawImage(branch(g0==CGR?1:0,l),l>0?X+13:X-29,Y-12)}}
  if(u){let B=y;while(at(x,B)==TRUNK)B++;const f=at(x,B),v=f==SNOW?4:f==CGR?5:f==SAND?6:x%4,sw=Math.round(Math.sin(tick*.014+x)*1.2);q.drawImage(crown(v),X-48+sw,Y-(v==6?56:v==4?74:76))}}
 // блоки и объекты
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)q.drawImage(chunk(c,r).block,c*256,r*256);
 const seen=new Set();for(let y=y0-3;y<y1+1;y++)for(let x=x0-4;x<x1+1;x++){if(x<0||y<0||x>=W||y>=H)continue;const t=w[y*W+x];if(!t||t==TRUNK)continue;const X=x*S,Y=y*S,d=T[t];
  if(OB[t]){const o=obj(x,y);if(!o||seen.has(o))continue;seen.add(o);if(t==DOOR){const near=[p,...npcs].find(e=>Math.abs(e.x+10-o.x*S-8)<22&&e.y+42>o.y*S&&e.y<o.y*S+48);if(near)q.drawImage(doorOpen(),o.x*S+(near.x+10<o.x*S+8?0:-16),o.y*S);else q.drawImage(objSpr(t),o.x*S,o.y*S)}else q.drawImage(objSpr(t),o.x*S,o.y*S+(t==LIFE?Math.round(Math.sin(tick*.05)):0));continue}
  if(t==GRASS||t==CGR){if(at(x,y-1)==A){const h=(x*31+y*17)%7,c=t==CGR?['#8d7fd8','#6152a8']:['#2fd45c','#1a9c40'],sw=Math.sin(tick*.03+x*.7)>0?2:0;if(h<5){q.fillStyle=c[1];q.fillRect(X+2,Y-4,2,4);q.fillRect(X+10,Y-6,2,6);q.fillStyle=c[0];q.fillRect(X+4+sw,Y-8,2,4);q.fillRect(X+4,Y-4,2,4);q.fillRect(X+12+sw,Y-4,2,4)}if(h==1&&t==GRASS){q.fillStyle='#1a9c40';q.fillRect(X+8,Y-10,2,10);q.fillStyle=['#ff5a78','#ffe04a','#7aa4ff','#ffffff'][x%4];q.fillRect(X+6,Y-14,6,2);q.fillRect(X+6,Y-10,6,2);q.fillRect(X+4,Y-12,10,2);q.fillStyle='#ffd94a';q.fillRect(X+8,Y-12,2,2)}}}
  else if(t==TORCH){const side=T[at(x,y+1)].s?0:T[at(x-1,y)].s?-1:T[at(x+1,y)].s?1:0;q.save();q.translate(X+8+side*4,Y+8);if(side)q.rotate(-side*.35);q.drawImage(SPR[TORCH],-8,-8);q.fillStyle=tick%14<7?'#fff6b8':'#ffd94a';q.fillRect(-2,-8,2,2);q.restore()}}
 if(mode!='menu')for(const n of npcs){human(q,NPC[n.k].c,Math.round(n.x+10),Math.round(n.y),n.face,{ph:n.ph,run:!!n.vx,air:!n.ground});}
 mobs.forEach(m=>m.t!='worm'&&drawMob(m));for(const d of drops){const y=Math.round(d.y+Math.sin(tick*.07+d.x));if(d.k=='heart')q.drawImage(objSpr(LIFE),d.x-1,y-1,16,16);else if(d.k=='coin'){const c=d.n>=10000?['#ffe05a','#b8881a']:d.n>=100?['#e6ecf2','#8a94a4']:['#f0955c','#9a4a1c'],W2=[10,6,2,6][(tick>>3)%4],cx=Math.round(d.x+7);q.fillStyle='#1c1418';q.fillRect(cx-W2/2-1,y+2,W2+2,12);q.fillStyle=c[1];q.fillRect(cx-W2/2,y+3,W2,10);q.fillStyle=c[0];q.fillRect(cx-W2/2,y+3,Math.max(2,W2-3),8)}else q.drawImage(icon(d.k),Math.round(d.x)-1,y-1,18,18)}
 if(p.hook){const[a,b]=ctr(p),h=p.hook,l=Math.hypot(h.x-a,h.y-b);for(let i=0;i<l;i+=6){q.fillStyle=i%12?'#80808a':'#c4c4ce';q.fillRect(a+(h.x-a)*i/l-1|0,b+(h.y-b)*i/l-1|0,4,4)}q.fillStyle='#e0e0ea';q.fillRect(h.x-5,h.y-5,10,10);q.fillStyle='#4a4a54';q.fillRect(h.x-2,h.y-2,5,5)}
 if(!p.dead&&mode!='menu')drawHero();
 for(const s of shots){q.save();q.translate(Math.round(s.x),Math.round(s.y));if(s.t=='arrow'||s.t=='knife'){q.rotate(Math.atan2(s.vy,s.vx)+Math.PI/4);q.drawImage(icon(s.t=='knife'?'knife':s.fire?'farrow':'arrow'),-18,-8,26,26)}else if(s.t=='boom'){q.rotate(s.a);q.drawImage(icon('boom'),-13,-13,26,26)}else if(s.t=='star'){q.rotate(s.a);q.drawImage(icon('star'),-12,-12,24,24)}else if(s.fuse!==undefined&&s.t!='arrow'){q.rotate(s.a*.3);q.drawImage(icon(s.t),-12,-14,24,24)}else{const c=s.t=='bolt'?['#2f9cd4','#c0f4ff']:['#ff5a1c','#ffe070'];q.fillStyle=c[0];q.fillRect(-6,-4,12,8);q.fillRect(-4,-6,8,12);q.fillStyle=c[1];q.fillRect(-4,-2,8,4);q.fillRect(-2,-4,4,8)}q.restore()}
 for(const e of parts)if(!e.txt){q.fillStyle=e.c;q.fillRect(e.x&~1,e.y&~1,e.s,e.s)}
 // жидкости
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const v=liq(x,y);if(!(v&15))continue;const lav=v&LAVA,up=liq(x,y-1)&15,h=up?16:Math.max(2,(v&15)*2),X=x*S,Y=y*S+16-h;q.fillStyle=lav?'#f0480ce8':'#1c54dc98';q.fillRect(X,Y,16,h);if(!up){q.fillStyle=lav?'#ffd050':'#9cc8ffc0';q.fillRect(X,Y+(Math.sin(tick*.06+x)>0?0:0),16,2)}else if(lav&&hash(x+(tick>>5),y)==0){q.fillStyle='#ff9a30';q.fillRect(X+4,Y+4,6,2)}}
 if(mine&&mine.v>0){const X=mine.x*S,Y=mine.y*S,f=mine.v/mine.h;q.fillStyle='#000000b0';for(const[a,b,c,d]of[[3,3,1,2],[4,2,2,1],[2,4,1,2],[5,4,1,2],[1,1,2,1],[6,1,1,2],[1,6,2,1],[5,6,2,1]].slice(0,1+f*8|0))q.fillRect(X+a*2,Y+b*2,c*2,d*2)}
 lighting(x0,y0,x1,y1);mg.globalCompositeOperation='copy';mg.drawImage(wc,0,0);mg.globalCompositeOperation='multiply';mg.imageSmoothingEnabled=true;mg.drawImage(lc,LX*S-cx,LY*S-cy,lw*S,lh*S);mg.imageSmoothingEnabled=false;mg.globalCompositeOperation='destination-in';mg.drawImage(wc,0,0);mg.globalCompositeOperation='source-over';g.drawImage(mc,0,0);
 g.save();g.translate(-cx,-cy);
 if(rain>0&&p.y<(surf[clamp(p.x/S|0,0,W-1)]+14)*S){const snow=0;g.fillStyle='#a8c4f080';for(let i=0;i<110;i++){const x=cx+((i*97+tick*2)%VW),y=cy+((i*61+tick*13+i*i)%VH),tx=x/S|0,ty=y/S|0;if(!wallAt(tx,ty)&&ty<=surf[clamp(tx,0,W-1)]&&!T[at(tx,ty)].s)g.fillRect(x|0,y|0,1,9)}}
 g.textAlign='center';g.lineJoin='round';for(const e of parts)if(e.txt){g.font=`700 ${e.big?20:15}px "Balsamiq Sans",sans-serif`;g.globalAlpha=Math.min(1,e.l*3);g.lineWidth=4;g.strokeStyle='#000';g.strokeText(e.txt,e.x|0,e.y|0);g.fillStyle=e.c;g.fillText(e.txt,e.x|0,e.y|0);g.globalAlpha=1}
 for(const m of mobs)if(!isBoss(m)&&m.hp<m.max){const f=clamp(m.hp/m.max,0,1),x=ctr(m)[0]-15|0,y=m.y+m.h+4|0;g.fillStyle='#000';g.fillRect(x,y,30,6);g.fillStyle=f>.5?'#4cd84c':f>.25?'#e8c21e':'#e03030';g.fillRect(x+1,y+1,28*f,4)}
 if(p.air<1)for(let i=0;i<10;i++)if(p.air*10>i){g.strokeStyle='#c8e8ff';g.fillStyle='#7ab8ffa0';g.beginPath();g.arc(p.x-26+i*8,p.y-12,3,0,7);g.fill();g.stroke()}
 if(mode=='play'&&aim.on&&!p.dead){const s=inv[sel],o=s&&I[s.k];if(!isWeapon(o)){let a=target();if(o&&o.o){const[bw2,h]=OB[o.o],ok=a.ok&&canObj(o.o,a.x,a.y-h+1);g.globalAlpha=.55;g.drawImage(objSpr(o.o),a.x*S,(a.y-h+1)*S);g.fillStyle=ok?'#40ff4030':'#ff303060';g.fillRect(a.x*S,(a.y-h+1)*S,bw2*S,h*S);g.globalAlpha=1}else{if(!(o&&(o.b||o.wl)))a=digTarget(a);if(a.ok){g.strokeStyle='#ffe94a';g.globalAlpha=.8;g.lineWidth=2;g.strokeRect(a.x*S+1,a.y*S+1,14,14);g.globalAlpha=1}}}}
 g.restore();if(p.flash>0){g.fillStyle=`rgba(200,20,20,${p.flash*.5})`;g.fillRect(0,0,VW,VH)}if(sleep){g.fillStyle='#000000a0';g.fillRect(0,0,VW,VH)}}
function drawHero(){if(p.inv>0&&tick%8<4)return;const ar=i=>eq[i]?AC[I[eq[i].k].mat]:null,s=inv[sel],k=p.swing>0?p.tool:null,o=k&&I[k],held=s&&I[s.k],show=o||(held&&(held.b||held.k=='torch')?held:null);let arm;
 if(o&&(o.bow||o.mag)){const a=target(),[x,y]=ctr(p);arm=Math.atan2(a.wy-y,(a.wx-x)*p.face)-Math.PI/2}else if(p.swing>0)arm=-Math.PI*.95+(1-p.swing)*2.5;else if(p.onRope)arm=-2.8;else if(held&&held.b==TORCH)arm=-1.5;else if(!p.ground&&p.vy)arm=-2.4;
 human(q,{skin:'#f0b896',hair:'#6b3a1c',shirt:'#3fa49c',sh2:'#2a7a78',pants:'#4a5aa8',shoe:'#6b4326',scarf:'#d8383c',head:ar(0),chest:ar(1),legs:ar(2),wings:has('wings')},Math.round(p.x+10),Math.round(p.y+p.off),p.face,{ph:p.ph,run:Math.abs(p.vx)>12&&p.ground,air:!p.ground&&!p.onRope,arm,flap:p.flap,it:o?icon(k):held&&(held.b==TORCH)?icon('torch'):null,big:o&&(o.sw||o.pick||o.ham)?(o.big?1.35:1):0,gun:o&&o.bow?1:o&&o.mag?2:0})}
function drawMob(m){const x=Math.round(m.x),y=Math.round(m.y);q.save();if(m.flash>0)q.globalAlpha=.45;
 if(SLM[m.t]){const f=m.ground?(tick+m.id*7>>4)%2:0;q.globalAlpha*=.86;if(m.t=='king'){q.drawImage(slimeSpr('king',f),x,y-m.h*.12,m.w,m.h*1.14);q.globalAlpha=1;const k=m.w/112;q.translate(x+m.w/2,y-m.h*.02+f*3);q.scale(k*3,k*3);const P=(c,X,Y,a,b)=>{q.fillStyle=c;q.fillRect(X,Y,a,b)};P('#3a2608',-9,-6,18,7);for(const X of[-9,-3,3,7])P('#3a2608',X-(X==7?1:0),-10,4,6);P('#e8b81e',-8,-5,16,5);P('#e8b81e',-8,-9,2,5);P('#e8b81e',-2,-9,2,5);P('#e8b81e',2,-9,2,5);P('#e8b81e',6,-9,2,5);P('#fff08a',-8,-5,16,1);P('#e03040',-1,-3,3,2);P('#3c78e8',-6,-3,2,2);P('#3c78e8',5,-3,2,2)}else{q.drawImage(slimeSpr(m.t,f),x-2+(m.w-24)/2,y-5+(m.h-18),28,24)}}
 else if(m.t=='zombie'||m.t=='skel'){const z=m.t=='zombie';human(q,z?{skin:'#6c9a58',hair:'#3a3a2a',shirt:'#5a6a8a',sh2:'#44506c',pants:'#4c4038',shoe:'#6c9a58',eye:'#d02020'}:{skin:'#dcd4b8',hair:0,shirt:'#c8c0a4',sh2:'#a49c80',pants:'#c8c0a4',shoe:'#dcd4b8',eye:'#a01010',ribs:1},x+10,y,m.vx<0?-1:1,{ph:tick*.11+m.id,run:m.ground&&Math.abs(m.vx)>8,air:!m.ground,arm:z?-1.5+Math.sin(tick*.07+m.id)*.15:Math.sin(tick*.1)*.5})}
 else{q.translate(...ctr(m).map(Math.round));const P=(c,X,Y,a,b)=>{q.fillStyle=c;q.fillRect(X*2,Y*2,a*2,b*2)};
  if(m.t=='bat'||m.t=='hbat'){const c=m.t=='bat'?['#5c4434','#7c5e48','#3a281e']:['#c03a14','#ff8a2a','#6a1a0a'],f=(tick>>2)%4;q.scale(m.face,1);for(const s of[-1,1]){P(c[2],s<0?-9:3,[-3,-1,1,-1][f],6,2);P(c[0],s<0?-8:3,[-4,-2,2,-2][f],5,2)}P(c[2],-3,-3,6,7);P(c[1],-2,-2,4,5);P(c[2],-3,-5,2,2);P(c[2],1,-5,2,2);P('#ff3030',0,-1,1,1);P('#ff3030',2,-1,1,1)}
  else if(m.t=='deye'){q.rotate(Math.atan2(m.vy,m.vx));eyeball(P,1)}else if(m.t=='eye'){q.rotate(m.ang||0);q.scale(2,2);eyeball(P,2,m.p2,(tick>>3)%2)}
  else if(m.t=='eater'){q.rotate(Math.atan2(m.vy,m.vx));const c=['#2c1c44','#6d5a96','#9a86c8'];P(c[0],-7,-5,12,10);P(c[1],-6,-4,10,8);P(c[2],-5,-4,6,3);P(c[0],4,-5+(tick>>3)%2,5,3);P(c[0],4,3-(tick>>3)%2,5,3);P('#f0e8d0',8,-3,1,2);P('#f0e8d0',8,2,1,2);P('#7ee840',1,-2,2,2);P(c[0],-10,-1,4,3)}
  else if(m.t=='imp'){q.scale(m.face,1);P('#4a0e0a',-4,-8,8,8);P('#d8401c',-3,-7,6,6);P('#ffb040',0,-5,1,2);P('#ffb040',2,-5,1,2);P('#4a0e0a',-4,-10,2,3);P('#4a0e0a',2,-10,2,3);P('#4a0e0a',-4,0,7,6);P('#b0301a',-3,0,5,5);P('#4a0e0a',-3,6,2,3);P('#4a0e0a',1,6,2,3);P('#d8401c',2,1+(m.cd>2?-3:0),4,2);if(m.cd<.6)P('#ffd94a',6,0,2,2)}
  else if(m.t=='bunny'){q.scale(m.face,1);const h=m.ground?0:-1;P('#6c5a4a',-4,-1+h,7,5);P('#d8c4ac',-3,0+h,5,3);P('#6c5a4a',1,-4+h,4,5);P('#d8c4ac',2,-3+h,2,3);P('#6c5a4a',1,-7+h,2,4);P('#d8c4ac',3,-7+h,1,3);P('#1c1418',4,-2+h,1,1);P('#fff',-5,0+h,2,2)}
  else if(m.t=='worm'){q.setTransform(q.getTransform());q.translate(...ctr(m).map(v=>-Math.round(v)));for(let i=m.seg.length-1;i>=0;i--){const s=m.seg[i];q.save();q.translate(s.x,s.y);q.rotate(s.a||0);const e=i==m.seg.length-1?.7:1;q.scale(e,e);P('#20142e',-7,-7,14,14);P('#54427c',-6,-6,12,12);P('#7a64a8',-6,-6,12,4);P('#a890d8',-3,-5,3,2);P('#20142e',5,-7,2,14);P('#c8b8e0',-2,-9,3,3);P('#c8b8e0',-2,6,3,3);q.restore()}
   q.translate(...ctr(m));q.rotate(m.ang||0);const o=(tick>>3)%2;P('#20142e',-8,-9,15,18);P('#5e4a8a',-7,-8,13,16);P('#8a74b8',-7,-8,13,5);P('#7ee840',-1,-5,3,3);P('#7ee840',-1,3,3,3);P('#1c1418',0,-4,1,1);P('#1c1418',0,4,1,1);P('#20142e',6,-7-o,7,4);P('#20142e',6,3+o,7,4);P('#f0e8d0',10,-4-o,2,3);P('#f0e8d0',10,2+o,2,3)}}
 q.restore()}
function eyeball(P,k,p2,o){P('#4a1418',-10,-5,4,2);P('#4a1418',-11,0,5,2);P('#4a1418',-10,4,4,2);for(const[y,x,l]of[[-9,-3,6],[-8,-5,10],[-7,-6,12],[-6,-7,14],[-5,-8,16],[-4,-8,16],[-3,-9,18],[-2,-9,18],[-1,-9,18],[0,-9,18],[1,-9,18],[2,-9,18],[3,-8,16],[4,-8,16],[5,-7,14],[6,-6,12],[7,-5,10],[8,-3,6]]){P('#2a1014',x-1,y,l+2,1);P(y>3?'#c8b8b4':'#efe6e2',x,y,l,1)}P('#b83a3a',-7,-3,5,1);P('#b83a3a',-6,2,6,1);P('#b83a3a',-3,-6,3,1);
 if(p2){P('#2a1014',2,-7,8,14);P('#6a0c14',3,-6,7,12);for(const y of[-6,-3,1,4]){P('#f4ecd8',3+(o?1:0),y,3,2);P('#f4ecd8',7,y+1,2,1)}}else{P('#1c3c8c',3,-4,5,8);P('#3c78e0',4,-3,4,6);P('#0a0c14',5,-2,3,4);P('#fff',5,-2,1,1)}}
