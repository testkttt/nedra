// Только для проверки в симуляторе: сама запускает игру, проверяет основное и отдаёт отчёт через мостик сохранений.
{
const errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const box=e=>{const r=e.getBoundingClientRect();return{x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)}};
(async()=>{
 const old=window.NEDRA_SAVE||'';let r={};
 while(!(mode==='menu'&&$('load').hidden&&!$('menu').hidden))await wait(100);
 await wait(4000);
 r.loaded=old?!!(JSON.parse(old).p):null;r.money=p.money;
 $('play').click();await wait(800);
 r.mode=mode;r.audio=ac?ac.state:'нет';r.coarse=coarse;r.screen=[innerWidth,innerHeight,devicePixelRatio];r.zoom=zoom;
 const cs=getComputedStyle(document.documentElement);const d=document.createElement('div');d.style.cssText='position:fixed;padding:var(--st) var(--sr) var(--sb) var(--sl)';document.body.append(d);const q=getComputedStyle(d);r.safe=[q.paddingTop,q.paddingRight,q.paddingBottom,q.paddingLeft];d.remove();
 r.font=document.fonts.check('700 16px "Balsamiq Sans"','Яя')&&[...document.fonts].filter(f=>f.status==='loaded').length;
 for(const i of['bar','right','moveS','aimS','bagB','pauseB'])(r.box=r.box||{})[i]=box($(i));
 let n=0,on=true;const t0=performance.now();(function f(){if(on){n++;requestAnimationFrame(f)}})();
 const x0=p.x;keys.right=true;await wait(1500);keys.right=false;r.moved=Math.round(p.x-x0);
 const cx=(p.x+10)/S|0,cy=Math.round((p.y+42)/S);let before=0;const c0=count('dirt')+count('stone')+count('sand');stick.x=0;stick.y=1;stick.on=true;await wait(1800);stick.on=false;await wait(700);r.dug=count('dirt')+count('stone')+count('sand')-c0;
 on=false;r.fps=Math.round(n/((performance.now()-t0)/1000));
 p.money+=777;add('bow');add('potion',3);ui();save();await wait(5000);
 toggleBag(true);await wait(4000);closeBag();
 // мир пишется отдельно от отчёта: сначала он, затем отчёт в поле selftest
 r.errors=errors;const w2=JSON.parse(pack());w2.selftest=r;const send=window.nedraSave;window.nedraSave=()=>Promise.resolve();await send(JSON.stringify(w2)); // дальше автосохранение отчёт не затирает
})().catch(e=>window.nedraSave(JSON.stringify({selftest:{crash:String(e&&e.stack||e)}})));
}
