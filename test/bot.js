(cls,maxT,resume)=>{const c=__c,G=c.G;if(G.mode!=='title')location.reload();c.play(cls,resume?c.load(cls):null);const log=[];let deaths=0,pm='play',lastA=0,stuck=0,px=0,pz=0,t=0,bt=0;const inp=c.inp;
while(t<maxT){const P=c.P;if(!P)break;const dlg=document.getElementById('dlg');if(!dlg.hidden){const h=document.getElementById('dh').textContent;log.push(Math.round(t)+' '+h+' L'+P.lvl+' hp'+Math.round(P.hp));if(h==='Compline is over')return {log,deaths,t:Math.round(t),bt,kills:G.kills,lvl:P.lvl};c.G.dlgAt=0;const o=document.querySelectorAll('#opts button');o[Math.random()*o.length|0].click();c.tick(1/30);t+=1/30;continue;}
if(G.mode==='dead'&&pm!=='dead'){deaths++;log.push(Math.round(t)+' DEATH z'+Math.round(P.z)+(G.boss?' boss '+Math.round(G.boss.hp):''));}pm=G.mode;if(G.boss)bt+=1/30;
let es=G.ents.filter(e=>e.side&&!e.dead&&e.awake),b=null,bd=1e9;for(const e of es){const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd){bd=d;b=e;}}
let tx,tz,atk=false;const u=c.usable();if(u&&u.f&&bd>9){u.f();}
if(b&&bd<16){const w=P.ranged?8:2;const s=bd>w?1:(P.ranged&&bd<5?-1:0);tx=(b.x-P.x)*s;tz=(b.z-P.z)*s;atk=bd<(P.ranged?12:3.2);if(P.hp/P.max<.35&&bd<5&&!P.ranged){tx=-(b.x-P.x);tz=-(b.z-P.z)}
 if(bd<6||P.ranged&&bd<12){if(Math.random()<.05)c.rite(0);if(Math.random()<.05)c.rite(1);} if(b.atk>.25&&b.atk<.45&&bd<4&&Math.random()<.10)c.dash();}
else{const o=!c.W.doorOpen?[0,17]:!c.W.sealOpen?(P.z>-36&&Math.abs(P.x)<13?[0,-41.5]:c.W.altars[1].on?[-25,-42]:[25,-42]):(Math.abs(P.x)>4&&P.z>-49?[0,-42]:[0,-66]);tx=o[0]-P.x;tz=o[1]-P.z;}
const l=Math.hypot(tx,tz)||1;let x=tx/l,z=tz/l;if(tx===0&&tz===0)x=z=0;if(Math.hypot(P.x-px,P.z-pz)<.02&&l>1)stuck++;else stuck=Math.max(0,stuck-1);if(stuck>8){const a=(Math.floor(t)%2?1:-1)*1.3;[x,z]=[x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)];if(stuck>25)stuck=0}px=P.x;pz=P.z;
inp.jx=x;inp.jy=z;inp.atkB=atk;c.tick(1/30);t+=1/30;}
const P=c.P;return {log,deaths,t:'TIMEOUT',at:[P.x,P.z,P.hp],mode:G.mode,ents:G.ents.filter(e=>e.side&&!e.dead).map(e=>[e.type,Math.round(e.x),Math.round(e.z),e.awake,e.altar])};}
