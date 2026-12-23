// Загрузочный экран: герой прокапывает туннель, его длина — это ход загрузки
const LT=30,loadS={shown:0,goal:0,on:false,t:0};
const LTIPS=['Умный курсор (клавиша C) сам выбирает, какой блок копать.','Факелы не дают тварям появляться рядом.','Упавшие звёзды ищи ночью: три звезды — кристалл маны.','Перед боем с боссом построй два ряда помостов.','Вода и лава вместе дают обсидиан.','Кровать переносит точку возрождения и сокращает ночь.','Подкова спасает от любого падения.','Горшки в пещерах почти всегда стоит разбить.','Красные сердца в пещерах увеличивают здоровье навсегда.','Не копай прямо вниз: внизу может быть лава.'];
const nextFrame=()=>new Promise(r=>requestAnimationFrame(r));
function loadDraw(){if(!loadS.on)return;requestAnimationFrame(loadDraw);loadS.t++;loadS.shown+=Math.max(-1,Math.min(.02,loadS.goal-loadS.shown));
 const c=document.getElementById('loadC'),z=Math.min(innerWidth,innerHeight)<600?1:2,vw=Math.ceil(innerWidth/z),vh=Math.ceil(innerHeight/z);if(c.width!=vw||c.height!=vh){c.width=vw;c.height=vh}const q=c.getContext('2d');q.imageSmoothingEnabled=false;const t=loadS.t,P=(k,x,y,a,b)=>{q.fillStyle=k;q.fillRect(x|0,y|0,a|0,b|0)};
 const gr=q.createLinearGradient(0,0,0,vh*.6);gr.addColorStop(0,'#3878e8');gr.addColorStop(1,'#a8d8fa');q.fillStyle=gr;q.fillRect(0,0,vw,vh);
 const gy=Math.round(vh*.5/16)*16;for(let i=0;i<5;i++){const x=((i*197+t*.15)%(vw+200))-120&~1,y=20+i*43%(gy*.5)&~1;P('#ffffffd0',x,y+8,96,10);P('#ffffffd0',x+16,y,44,12);P('#ffffffd0',x+46,y+4,34,10)}
 for(const[k,h,f,s]of[['#7096ce',90,.011,1],['#4a808e',46,.017,5],['#2c684a',24,.03,9]])for(let x=0;x<vw;x+=4){const H2=(Math.abs(Math.sin(x*f+s))*h+Math.sin(x*f*2.3+s)*h*.2+14)&~1;P(k,x,gy-H2,4,H2)}
 const nx=Math.ceil(vw/16)+1,ny=Math.ceil((vh-gy)/16)+1,len=Math.min(LT,Math.floor(vw/16)-4),ox=Math.floor((vw/16-len)/2),ty=3,front=ox+loadS.shown*len;
 for(const x of[2,7,nx-9,nx-4]){const h=5+hash(x,3);for(let i=1;i<=h;i++){P('#3c2416',x*16+1,gy-i*16,14,16);P('#7a5436',x*16+3,gy-i*16,10,16);P('#976b4b',x*16+4,gy-i*16,5,16)}q.drawImage(crown(x%4),x*16-48,gy-h*16-76)}
 const open=(x,y)=>y>=ty&&y<ty+3&&x>=ox-1&&x<Math.floor(front);
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const X=x*16,Y=gy+y*16;if(open(x,y)){q.drawImage(wallTex(1,hash(x,y)),X,Y);continue}const h=(x*2654435761^y*40503*(x+3))>>>7,ore=y>1&&h%23==0?[COP,IRON,GOLD,CRYS][h%4]:y>8+h%3?STONE:DIRT,k=(y==0||open(x,y-1)?1:0)|(open(x+1,y)?2:0)|(open(x,y+1)?4:0)|(open(x-1,y)?8:0);q.drawImage(tile(y==0?GRASS:ore,k,hash(x,y)),X,Y)}
 for(let x=ox+1;x<front-2;x+=6)q.drawImage(SPR[TORCH],x*16,gy+(ty+1)*16);
 // свет: темно вдали от туннеля
 for(let y=1;y<ny;y++)for(let x=0;x<nx;x++){let d=Math.max(0,y-2)*.16;const dx=x<ox?ox-x:x>front?x-front:0,dy=y<ty?ty-y:y>ty+2?y-ty-2:0;d=Math.min(d,Math.hypot(dx,dy)*.2);if(d>0)P(`rgba(8,4,14,${Math.min(.94,d)})`,x*16,gy+y*16,16,16)}
 const a=-Math.PI*.95+(t%18)/18*2.5,hx=Math.max(ox*16+4,front*16-14),run=loadS.goal-loadS.shown>.004;human(q,{skin:'#f0b896',hair:'#6b3a1c',shirt:'#3fa49c',sh2:'#2a7a78',pants:'#4a5aa8',shoe:'#6b4326',scarf:'#d8383c'},hx|0,gy+(ty+3)*16-42,1,{ph:t*.2,run,arm:a,it:icon('p3'),big:1});
 if(run)for(let i=0;i<5;i++)P(i%2?'#a87a57':'#80808a',front*16+((t*7+i*13)%14)-6,gy+ty*16+((t*5+i*17)%46),2,2);
 document.getElementById('loadN').textContent=Math.round(loadS.shown*100)+'%'}
async function loading(steps){const el=document.getElementById('load');el.hidden=false;loadS.shown=loadS.goal=0;document.getElementById('loadTip').textContent='Совет: '+LTIPS[Math.random()*LTIPS.length|0];if(!loadS.on){loadS.on=true;loadDraw()}
 for(let i=0;i<steps.length;i++){document.getElementById('loadT').textContent=steps[i][0];await nextFrame();await nextFrame();await steps[i][1]();loadS.goal=(i+1)/steps.length;while(loadS.shown<loadS.goal-.01)await nextFrame()}
 loadS.on=false;el.hidden=true}
