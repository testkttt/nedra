// Мир: генерация, объекты, жидкости, дома, сохранение блоков
let w,bw,lq,ex,surf,ob,cz,seed,homeP,home0,sandQ=[];
const at=(x,y)=>x<0||x>=W||y>=H?BED:y<0?A:w[y*W+x],put=(x,y,v)=>{if(x>=0&&x<W&&y>=0&&y<H){w[y*W+x]=v;if(live)redo(x,y)}};
// Готовые картинки кусков 16×16 клеток; изменённый кусок перерисовывается один раз
const chunks=new Map();let live=false;
function redo(x,y){for(const i of(x&15)==0?[x-1,x]:(x&15)==15?[x,x+1]:[x])for(const j of(y&15)==0?[y-1,y]:(y&15)==15?[y,y+1]:[y]){const c=chunks.get((j>>4)*64+(i>>4));if(c)c.d=1}}
const wallAt=(x,y)=>x<0||x>=W||y<0||y>=H?0:bw[y*W+x],liq=(x,y)=>x<0||x>=W||y<0||y>=H?0:lq[y*W+x];
const LAVA=16,amt=v=>v&15;
const solid=(x,y,mob)=>{const t=at(x,y);return !!T[t].s||(mob&&t==DOOR)};
const depth=(x,y)=>y-surf[Math.max(0,Math.min(W-1,x))];
const inCor=x=>x>=cz[0]&&x<=cz[1];
function noise(r){const q=new Float32Array(65536).map(()=>r());return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,h=y-Y,u=f*f*(3-2*f),v=h*h*(3-2*h),a=(i,j)=>q[(i&255)+(j&255)*256];
 return(a(X,Y)*(1-u)+a(X+1,Y)*u)*(1-v)+(a(X,Y+1)*(1-u)+a(X+1,Y+1)*u)*v}}
// объекты
const obj=(x,y)=>ob.get(y*W+x);
function canObj(t,x,y){const[a,b]=OB[t];for(let j=0;j<b;j++)for(let i=0;i<a;i++)if(at(x+i,y+j)!=A||y+j<1||x+i<1||x+i>=W-1)return false;
 for(let i=0;i<a;i++){const u=at(x+i,y+b);if(!T[u].s&&u!=PLAT&&!(t==ALCH&&(u==TABLE||u==BENCH)))return false}return t!=DOOR||!!T[at(x,y-1)].s}
function putObj(t,x,y,it){const[a,b]=OB[t],o={t,x,y};if(t==CHEST)o.it=it||Array(20).fill(null);for(let j=0;j<b;j++)for(let i=0;i<a;i++){put(x+i,y+j,t);lq[(y+j)*W+x+i]=0;ob.set((y+j)*W+x+i,o)}return o}
function delObj(o){const[a,b]=OB[o.t];for(let j=0;j<b;j++)for(let i=0;i<a;i++){put(o.x+i,o.y+j,A);ob.delete((o.y+j)*W+o.x+i)}}
const objects=()=>[...new Set(ob.values())];

function tree(x,y,h){for(let i=0;i<h;i++)if(at(x,y-i)==A||at(x,y-i)==SAP)put(x,y-i,TRUNK);else break}
function chestLoot(d,r){const q=(a,b)=>a+Math.floor(r()*(b-a+1)),L=[],pick=a=>a[Math.floor(r()*a.length)];
 L.push([d<0?pick(['shoe','boots']):d<45?pick(['spd','boom','band','bow']):pick(['mirror','boots','band','hook','lamp','shoe']),1]);
 L.push([d<35?'copB':d<75?'ironB':'goldB',q(3,9)],['torch',q(6,16)],['potion',q(1,3)]);if(r()<.5)L.push([pick(['ironP','swiftP','regenP','shineP']),q(1,2)]);if(r()<.5)L.push(['bomb',q(2,6)]);if(r()<.6)L.push(['arrow',q(20,45)]);if(d<0)L.push(['star',q(3,6)],['cloud',20]);L.push(['coin',q(20,90)*(d>45?100:30)]);
 const it=Array(20).fill(null);L.forEach(([k,n],i)=>it[i]={k,n});return it}
// Старая карта 420×180: та же генерация высот, чтобы восстановить фон
function oldSurf(s){const n=noise(rngOf(s)),o=[];for(let x=0;x<420;x++){const m=Math.min(1,Math.abs(x-210)/60);o.push(Math.round(46+(n(x/38,3)-.5)*(12+22*m)+(n(x/11,9)-.5)*7))}return o}
const OX=90;
function generate(sd,old){live=false;seed=sd;const r=rngOf(sd),n=noise(r),n2=noise(r),n3=noise(r),flip=r()<.5,int=(a,b)=>a+Math.floor(r()*(b-a+1));
 w=new Uint8Array(W*H);bw=new Uint8Array(W*H);lq=new Uint8Array(W*H);ex=new Uint8Array(W*H);ob=new Map();surf=new Int16Array(W);sandQ=[];
 cz=old?[514,546]:flip?[172,222]:[378,428];const bio=x=>{const d=Math.min(x,W-1-x),X=flip?W-x:x,j=(n(x/7,1)-.5)*10;return d<52+j?'sea':x>=cz[0]&&x<=cz[1]?'cor':X>66+j&&X<150+j?'snow':X>452+j&&X<530+j?'sand':'for'};
 for(let x=0;x<W;x++){const m=.3+.7*Math.min(1,Math.abs(x-300)/70);let y=51+(n(x/40,3)-.5)*30*m+(n(x/11,9)-.5)*7*m;if(old){if(x<OX)y+=(old.surf[0]-51)*Math.max(0,(x-50)/40);if(x>=OX+420)y+=(old.surf[419]-51)*Math.max(0,(550-x)/40)}
  const d=Math.min(x,W-1-x);if(d<62){const t=SEA-2+Math.max(0,50-d)*.45,k=Math.min(1,(62-d)/14);y=y*(1-k)+t*k}surf[x]=Math.round(y)}
 if(old)for(let x=0;x<420;x++)surf[OX+x]=old.surf[x];
 for(let x=0;x<W;x++){const b=bio(x),dd=6+n(x/7,20)*6;
  for(let y=surf[x];y<H;y++){const d=y-surf[x],i=y*W+x;let t=d<dd?DIRT:n2(x/9,y/9)>.72?DIRT:STONE,wl=d<10?1:2;
   if(b=='sand'||b=='sea'){if(d<dd+8)t=SAND}else if(b=='snow'){if(d<dd)t=SNOW;else if(d<75&&t==STONE)t=ICE;if(d<75)wl=6}else if(b=='cor'){if(d==0)t=CGR;else if(d<85&&t==STONE)t=EBON;if(d<85)wl=5}else if(d==0)t=GRASS;
   const c=Math.abs(n2(x/19,y/12+50)-.5),c2=n3(x/13,y/9);if(b!='sea'&&((c<.042+Math.min(d,90)*.0004&&(d>5||n(x/16,70)>.62))||(d>16&&c2>.7)))t=A;
   const hh=HELLY+(n(x/9,40)-.5)*8;if(y>hh){t=ASH;wl=0;const hc=HELLY+5+n2(x/14,5)*7,hf=223+(n3(x/11,9)-.5)*18;if(y>hc&&y<hf)t=A;if(t==A&&y>=226)lq[i]=8|LAVA}
   if(y>=H-3-n(x/3,5)*2){t=BED;lq[i]=0}w[i]=t;if(d>0)bw[i]=wl}
  if(b=='sea')for(let y=SEA;y<surf[x];y++)lq[y*W+x]=8}
 const vein=(o,cnt,a,b,sz,on,X)=>{for(let i=0;i<cnt;i++){let x=X?int(...X):int(2,W-3),y=surf[x]+int(a,b),k=int(sz,sz*2);while(k--){const t=at(x,y);if(on?on.includes(t):(t==DIRT||t==STONE||t==ICE||t==EBON))put(x,y,o);r()<.5?x+=int(-1,1):y+=int(-1,1)}}};
 vein(COP,270,5,150,5);vein(IRON,210,18,155,5);vein(GOLD,150,45,158,4);vein(CRYS,110,80,160,3);vein(SHAD,80,14,84,3,[EBON],cz);
 for(let i=0;i<170;i++){let x=int(3,W-4),y=int(HELLY+4,H-6),k=int(4,9);while(k--){if(at(x,y)==ASH)put(x,y,HELL);r()<.5?x+=int(-1,1):y+=int(-1,1)}}
 const chasm=[];for(let k=0;k<(old?2:3);k++){let x=cz[0]+Math.round((cz[1]-cz[0])*(k+.5)/(old?2:3)),y=surf[x]-1,e=y+int(38,58),wd=2;for(;y<e;y++){if(r()<.3)x+=int(-1,1);wd=y>e-6?5:r()<.2?3:2;for(let i=-wd;i<=wd;i++)if(at(x+i,y)!=A)put(x+i,y,A)}for(let i=-5;i<=5;i++)put(x+i,y,EBON);chasm.push([x,y])}
 const floats=[];if(old){for(let y=0;y<175;y++)for(let x=0;x<420;x++){let t=old.w[y*420+x];const X=x+OX,i=y*W+X;lq[i]=0;if([BENCH,FURN,CHEST,DOOR].includes(t)){floats.push([t,X,y]);t=A}if(t==BED)t=STONE;w[i]=t;bw[i]=y>surf[X]?(y-surf[X]<10?1:2):0}
  for(const[t,x,y]of floats){const[a,b]=OB[t];let ok=0;if(t!=DOOR)for(let i=0;i<a&&!ok;i++)if(canObj(t,x-i,y-b+1)){putObj(t,x-i,y-b+1,t==CHEST?chestLoot(depth(x,y),r):0);ok=1}if(!ok)old.lost.push(T[t].d)}}
 const safe=(x,y)=>!old||x<OX||x>=OX+420||y>surf[x]+14;
 // озёра в пещерах
 for(let k=0;k<330;k++){const x=int(4,W-5),y=int(surf[x]+10,HELLY-8);if(at(x,y)!=A||at(x,y-1)!=A||lq[y*W+x]||!safe(x,y))continue;const lv=y>150?8|LAVA:8,q=[[x,y]],seen=new Set([y*W+x]);let bad=0;for(let h=0;h<q.length;h++){const[a,b]=q[h];if(q.length>150){bad=1;break}for(const[i,j]of[[1,0],[-1,0],[0,1]]){const X=a+i,Y=b+j,z=Y*W+X;if(at(X,Y)==A&&!seen.has(z)){seen.add(z);q.push([X,Y])}}}if(!bad&&q.length>5)for(const z of seen)lq[z]=lv}
 // заброшенные хижины
 for(let k=0,m=0;k<900&&m<13;k++){const x=int(60,W-75),y=int(surf[x]+18,HELLY-20),cw=int(11,16),ch=7;if(!safe(x,y)||(at(x+4,y+3)!=A&&r()<.8))continue;let bad=0;for(let i=0;i<=cw;i++)for(let j=0;j<=ch;j++)if(ob.has((y+j)*W+x+i)||at(x+i,y+j)==WOOD)bad=1;if(bad)continue;m++;
  for(let i=0;i<=cw;i++)for(let j=0;j<=ch;j++){const e=i==0||i==cw||j==0||j==ch,z=(y+j)*W+x+i;lq[z]=0;put(x+i,y+j,e?(r()<.07&&j&&j<ch?A:WOOD):A);if(!e&&r()<.93)bw[z]=3}
  for(const X of[x,x+cw])for(let j=ch-3;j<ch;j++)put(X,y+j,A);if(canObj(DOOR,x,y+ch-3))putObj(DOOR,x,y+ch-3);putObj(CHEST,x+int(3,5),y+ch-2,chestLoot(y-surf[x],r));if(r()<.6&&canObj(TABLE,x+7,y+ch-2))putObj(TABLE,x+7,y+ch-2);put(x+2,y+2,TORCH)}
 // небесные острова
 for(const X of[int(100,150),int(250,340),int(450,500)]){const y=int(13,18),rw=int(13,17);for(let i=-rw;i<=rw;i++){const h=Math.round((1-(i/rw)**2)*6);for(let j=0;j<=h+1;j++)if(at(X+i,y+j)==A)put(X+i,y+j,j>=h-1||Math.abs(i)>rw-3?CLOUD:j?DIRT:GRASS)}
  if(canObj(CHEST,X,y-2))putObj(CHEST,X,y-2,chestLoot(-1,r));tree(X-6,y-1,5);tree(X+7,y-1,6)}
 for(const[x,y]of chasm)if(canObj(ALTAR,x-1,y-2))putObj(ALTAR,x-1,y-2);
 // поверхность
 for(let x=5;x<W-5;x++){const y=surf[x],t=at(x,y);if(old&&x>=OX&&x<OX+420)continue;if(at(x,y-1)!=A||lq[(y-1)*W+x])continue;const free=at(x-1,y-1)!=TRUNK&&at(x-2,y-1)!=TRUNK&&at(x-3,y-1)!=TRUNK&&Math.abs(x-300)>4,b=bio(x);
  if((t==GRASS||t==SNOW||t==CGR)&&free&&r()<.2)tree(x,y-1,int(7,14));else if(t==SAND&&b=='sea'&&free&&r()<.12)tree(x,y-1,int(8,13));else if(t==SAND&&b=='sand'&&at(x-1,y-1)!=CACT&&at(x-2,y-1)!=CACT&&r()<.13)for(let i=int(2,5);i>0;i--)put(x,y-i,CACT);
  else if(t==GRASS&&r()<.06)put(x,y-1,r()<.6?HERB:SHROOM)}
 // убранство пещер
 let hearts=0,pots=0,ch=0;for(let i=0;i<60000;i++){const x=int(4,W-5),y=int(60,H-8);if(depth(x,y)<8||at(x,y)!=A||!T[at(x,y+1)].s||lq[y*W+x]||!safe(x,y))continue;const q=r();
  if(hearts<30&&y<HELLY&&q<.25){if(canObj(LIFE,x,y-1)){putObj(LIFE,x,y-1);hearts++}}else if(ch<34&&q<.4){if(canObj(CHEST,x,y-1)){putObj(CHEST,x,y-1,chestLoot(depth(x,y),r));ch++}}else if(pots<260&&q<.8){if(canObj(POT,x,y-1)){putObj(POT,x,y-1);pots++}}else if(q>.985)put(x,y,SHROOM)}
 let sx=old?OX+210:300;if(!old){for(let x=sx-4;x<=sx+4;x++){for(let y=surf[sx]-12;y<surf[sx]+4;y++)put(x,y,y<surf[sx]?A:y==surf[sx]?GRASS:DIRT);for(let y=Math.min(surf[x],surf[sx]);y<=surf[sx];y++)bw[y*W+x]=0;surf[x]=surf[sx]}}
 homeP=home0={x:sx*S-2,y:surf[sx]*S-42}}

// жидкости: клеточный автомат вокруг игрока
function flow(cx,cy){const x0=Math.max(1,cx-62),x1=Math.min(W-2,cx+62),y0=Math.max(1,cy-45),y1=Math.min(H-2,cy+45),dir=tick&4;
 for(let y=y1;y>=y0;y--)for(let k=0;k<=x1-x0;k++){const x=dir?x0+k:x1-k,i=y*W+x,v=lq[i];if(!v)continue;const ty=v&LAVA,a=v&15;if(!a||T[w[i]].s){lq[i]=0;continue}if(ty&&tick%12)continue;
  const mixs=j=>{const u=lq[j];if((u&15)&&(u&LAVA)!=ty){const k=ty?i:j;lq[i]=0;lq[j]=0;if(w[k]==A){w[k]=OBS;mapPx(k%W,k/W|0)}snd(90,.3,'sawtooth',.05,40);return true}return false};
  const d=i+W;if(!T[w[d]].s){if(mixs(d))continue;const b=lq[d]&15;if(b<8){const m=Math.min(a,8-b);lq[d]=(b+m)|ty;lq[i]=a-m?(a-m)|ty:0;continue}}
  if(!T[w[i-1]].s&&mixs(i-1))continue;if(!T[w[i+1]].s&&mixs(i+1))continue;
  let c=a;for(const j of dir?[i-1,i+1]:[i+1,i-1]){if(T[w[j]].s)continue;const b=lq[j]&15;if(b<c-1||(b<c&&c>1&&Math.random()<.25)){const m=Math.max(1,(c-b)>>1);lq[j]=(b+m)|ty;c-=m}}
  if(c==1&&a==1&&T[w[d]].s&&Math.random()<.002)c=0;lq[i]=c?c|ty:0}}
function sandStep(){const q=sandQ;sandQ=[];for(const[x,y]of q){if(at(x,y)!=SAND)continue;const u=at(x,y-1);if(OB[u]||u==TRUNK||u==CACT)continue;const b=at(x,y+1);if(b==A||b==TORCH||b==SAP){put(x,y,A);put(x,y+1,SAND);lq[(y+1)*W+x]=0;mapPx(x,y);mapPx(x,y+1);sandQ.push([x,y+1]);if(at(x,y-1)==SAND)sandQ.push([x,y-1])}}}
function touchT(x,y){mapPx(x,y);for(const[i,j]of[[0,0],[0,-1]])if(at(x+i,y+j)==SAND)sandQ.push([x+i,y+j])}

// Проверка дома. Возвращает {ok,why,x,y}
function house(px,py){if(at(px,py)!=A&&T[at(px,py)].s)return{why:'Встань внутрь комнаты.'};const q=[[px,py]],seen=new Set([py*W+px]);let door=0,torch=0,tab=0,chair=0,floor=null;
 for(let h=0;h<q.length;h++){const[x,y]=q[h];if(q.length>700||y<2)return{why:'Комната не закрыта: где-то дыра в стене или потолке.'};if(!wallAt(x,y))return{why:'Не хватает задних стен. Сделай их у верстака и поставь по всему фону.',x,y};
  const t=at(x,y);if(t==TORCH||t==FURN)torch=1;if(t==TABLE||t==BENCH)tab=1;if(t==CHAIR)chair=1;if(t==A&&T[at(x,y+1)].s&&(!floor||Math.abs(x-px)<Math.abs(floor[0]-px)))floor=[x,y];
  for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i,Y=y+j,u=at(X,Y),z=Y*W+X;if(u==DOOR||u==PLAT){door=1;continue}if(T[u].s||seen.has(z))continue;seen.add(z);q.push([X,Y])}}
 const no=[];if(q.length<30)no.push('больше места');if(!door)no.push('дверь или помост');if(!torch)no.push('факел');if(!tab)no.push('стол или верстак');if(!chair)no.push('стул');
 return no.length?{why:'Дому нужно: '+no.join(', ')+'.'}:{ok:1,x:floor?floor[0]:px,y:floor?floor[1]:py,set:seen}}

// Карта
const mapC=mk(W,H),mapQ=mapC.getContext('2d');
function mapCol(x,y){const l=liq(x,y),t=at(x,y),d=T[t];if(t!=A&&t!=SAP&&t!=HERB)return d.mc||(d.ore?d.ore[0]:d.c?d.c[0]:'#b7865c');if(l)return l&LAVA?'#fd3c0a':'#1c52d8';const k=wallAt(x,y);return k?WL[k].c[1]:y>surf[x]+12?'#2c1c22':'#6a9cf0'}
function mapPx(x,y){redo(x,y);paintPx(x,y)}
function paintPx(x,y){if(x<0||y<0||x>=W||y>=H||!ex[y*W+x])return;mapQ.fillStyle=mapCol(x,y);mapQ.fillRect(x,y,1,1)}
function mapAll(){chunks.clear();live=true;mapQ.clearRect(0,0,W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ex[y*W+x])paintPx(x,y)}
const rle=a=>{let b='';for(let i=0;i<a.length;){let n=1;while(n<255&&i+n<a.length&&a[i+n]===a[i])n++;b+=String.fromCharCode(a[i],n);i+=n}return btoa(b)},unrle=(s,a)=>{const b=atob(s);let i=0;for(let k=0;k<b.length;k+=2)a.fill(b.charCodeAt(k),i,i+=b.charCodeAt(k+1));return a};
