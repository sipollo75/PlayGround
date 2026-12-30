const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,ground,scale,time=60,running=false,last=0,shake=0;
const keys={},particles=[],stars=[];
const player={x:0,y:0,vx:0,vy:0,w:30,h:82,hp:100,facing:1,attacking:false,blocking:false,attackT:0,hitT:0,color:'#58d8ff'};
const enemy={x:0,y:0,vx:0,vy:0,w:31,h:84,hp:100,facing:-1,attacking:false,blocking:false,attackT:0,hitT:0,ai:0,color:'#ff7b55'};
function resize(){const dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);ground=H*.74;scale=Math.min(W/1200,1.05);player.x=W*.32;enemy.x=W*.68;if(!player.y)player.y=ground;if(!enemy.y)enemy.y=ground;}
addEventListener('resize',resize);resize();
for(let i=0;i<90;i++)stars.push({x:Math.random(),y:Math.random()*0.55,s:Math.random()*1.4+.3,a:Math.random()*.7+.15});
function reset(){player.x=W*.32;enemy.x=W*.68;player.y=enemy.y=ground;player.vx=player.vy=enemy.vx=enemy.vy=0;player.hp=enemy.hp=100;time=60;player.facing=1;enemy.facing=-1;updateHUD();running=true;document.getElementById('overlay').classList.remove('visible');roundBadge();}
function roundBadge(){const b=document.getElementById('roundBadge');b.textContent='ROUND 1';b.classList.add('show');setTimeout(()=>b.classList.remove('show'),1400)}
function updateHUD(){document.getElementById('playerHealth').style.width=player.hp+'%';document.getElementById('enemyHealth').style.width=enemy.hp+'%';document.getElementById('timer').textContent=Math.max(0,Math.ceil(time));}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowleft','arrowright','arrowup'].includes(e.key.toLower?.()) )e.preventDefault()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function bind(id,key){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.prevent();keys[key]=true});el.addEventListener('pointerup',()=>keys[key]=false);el.addEventListener('pointercancel',()=>keys[key]=false)}bind('leftBtn','a');bind('rightBtn','d');bind('jumpBtn','w');bind('attackBtn','j');bind('blockBtn','k');
document.getElementById('startBtn').onclick=reset;
function attack(a){if(a.attacking)return;a.attacking=true;a.attackT=.28;}
function block(a,active){a.blocking=active&&!a.attacking}
function sparkle(x,y,c,n=12){for(let i=0;i<n;i++){let ang=Math.random()*Math.PI*2,sp=40+Math.random()*180;particles.push({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-40,life:.3+Math.random()*.35,c,max:0.65})}}
function update(dt){if(running){time-=dt;if(time<=0){time=0;end(player.hp>=enemy.hp?'MAESTRO ARIN VINCE':'DARTH VEX VINCE')}}
 // player
 let move=(keys.d?1:0)-(keys.a?1:0);player.vx+=move*900*dt;player.vx*=Math.pow(.002,dt);player.x+=player.vx*dt;
 if(keys.w&&player.y>=ground-1){player.vy=-620*scale;player.y-=1}player.vy+=(1900*scale)*dt;player.y+=player.vy*dt;if(player.y>ground){player.y=ground;player.vy=0}
 if(keys.j)attack(player);block(player,keys.k);
 // enemy ai
 enemy.ai-=dt;if(enemy.ai<0){enemy.ai=.18+Math.random()*.28;let dx=player.x-enemy.x;enemy.vx+=(dx>0?1:-1)*((Math.abs(dx)>95?480:220))*dt;enemy.facing=dx>0?1:-1;if(Math.abs(dx)<115&&Math.random()<.38)attack(enemy);else block(enemy,Math.random()<.18)}enemy.vx*=Math.pow(.004,dt);enemy.x+=enemy.vx*dt;
 player.facing=enemy.x>player.x?1:-1;enemy.facing=player.x>enemy.x?1:-1;
 player.x=Math.max(W*.12,Math.min(W*.88,player.x));enemy.x=Math.max(W*.12,Math.min(W*.88,enemy.x));
 [player,enemy].forEach(a=>{if(a.attacking){a.attackT-=dt;if(a.attackT<=0)a.attacking=false}else a.attackT=0});
 checkHit(player,enemy);checkHit(enemy,player);
 particles.forEach(p=>{p.life-=dt;p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt});for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);
}
function checkHit(a,b){if(!a.attacking||a.attackT>.18)return;let dist=Math.abs(a.x-b.x),dir=Math.sign(b.x-a.x);if(dist<105*scale&&dir===a.facing){b.hp-=b.blocking?2:9;b.hitT=.18;shake=5;sparkle(b.x,b.y-55,b.blocking?'#9defff':a.color,14);a.attackT=.05;b.blocking?null:a.attacking=false;if(b.hp<=0)end(a===player?'MAESTRO ARIN VINCE':'DARTH VEX VINCE')}}
function end(text){running=false;document.getElementById('roundBadge').textContent=text;document.getElementById('roundBadge').classList.add('show');setTimeout(()=>{document.getElementById('overlay').classList.add('visible');document.querySelector('#startBtn span').textContent='COMBATTI ANCORA';},1300)}
function line(x1,y1,x2,y2,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function drawBackground(){let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#07131b');sky.addColorStop(.55,'#17262b');sky.addColorStop(.72,'#506067');sky.addColorStop(1,'#18252b');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);stars.forEach(s=>{ctx.globalAlpha=s.a*(.5+.5*Math.sin(performance.now()/900+s.x*20));ctx.fillStyle='#d9fbff';ctx.fillRect(s.x*W,s.y*H,s.s,s.s)});ctx.globalAlpha=1;
 // far temple
 ctx.fillStyle='rgba(5,12,16,.7)';ctx.beginPath();ctx.moveTo(0,ground);ctx.lineTo(0,H*.50);ctx.lineTo(W*.09,H*.50);ctx.lineTo(W*.09,H*.43);ctx.lineTo(W*.18,H*.43);ctx.lineTo(W*.18,ground);ctx.fill();ctx.beginPath();ctx.moveTo(W,ground);ctx.lineTo(W,H*.48);ctx.lineTo(W*.91,H*.48);ctx.lineTo(W*.91,H*.41);ctx.lineTo(W*.82,H*.41);ctx.lineTo(W*.82,ground);ctx.fill();
 // planets and mountains
 ctx.fillStyle='rgba(190,221,215,.12)';ctx.beginPath();ctx.arc(W*.72,H*.16,Math.min(W,H)*.065,0,7);ctx.fill();ctx.fillStyle='rgba(8,19,22,.75)';ctx.beginPath();ctx.moveTo(0,H*.66);ctx.lineTo(W*.18,H*.48);ctx.lineTo(W*.33,H*.66);ctx.lineTo(W*.52,H*.52);ctx.lineTo(W*.67,H*.66);ctx.lineTo(W*.84,H*.49);ctx.lineTo(W,H*.63);ctx.lineTo(W,ground);ctx.lineTo(0,ground);ctx.fill();
 // floor
 let fog=ctx.createLinearGradient(0,ground-20,0,H);fog.addColorStop(0,'#526269');fog.addColorStop(.14,'#26383d');fog.addColorStop(1,'#071014');ctx.fillStyle=fog;ctx.fillRect(0,ground,W,H-ground);ctx.strokeStyle='rgba(156,183,185,.18)';ctx.lineWidth=1;for(let i=-10;i<20;i++){line(W/2+i*90,ground,W/2+i*230,H,'rgba(150,185,188,.12)',1)}for(let y=0;y<5;y++){let py=ground+20+y*y*11;line(0,py,W,py,'rgba(150,185,188,.1)',1)}
 // side architecture
 ctx.fillStyle='rgba(7,13,16,.75)';ctx.fillRect(0,ground,W*.11,18);ctx.fillRect(W*.89,ground,W*.11,18);ctx.fillStyle='rgba(119,155,159,.18)';for(let i=0;i<7;i++){ctx.fillRect(W*.03+i*11,ground-30-i%3*7,3,30+i%3*7)}
}
function drawFighter(a){let sx=a.x,base=a.y,dir=a.facing,step=Math.sin(performance.now()/75+a.x)*Math.min(Math.abs(a.vx)/600,1)*7;if(a.hitT>0)a.hitT-=.016;
 ctx.save();ctx.translate(sx+(shake?((Math.random()-.5)*shake):0),base);ctx.scale(dir,1);
 // shadow
 ctx.save();ctx.scale(dir,1);ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(0,5,42,9,0,0,7);ctx.fill();ctx.restore();
 // cloak/back leg
 ctx.fillStyle=a===player?'#172a31':'#2d2020';ctx.beginPath();ctx.moveTo(-20,-68);ctx.quadraticCurveTo(-35,-35,-24,-6);ctx.lineTo(18,-6);ctx.quadraticCurveTo(28,-38,18,-68);ctx.fill();
 // legs
 ctx.strokeStyle=a===player?'#26363a':'#33201f';ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-10,-55);ctx.lineTo(-16,-step,-20);ctx.stroke();ctx.beginPath();ctx.moveTo(10,-55);ctx.lineTo(14,-step,-20);ctx.stroke();
 // boots
 ctx.fillStyle='#080d0f';ctx.fillRect(-28,-13,22,8);ctx.fillRect(5,-13,24,8);
 // torso
 ctx.fillStyle=a===player?'#9aa4a2':'#24282a';ctx.beginPath();ctx.moveTo(-22,-70);ctx.quadraticCurveTo(-20,-58,-23,-18);ctx.lineTo(23,-18);ctx.quadraticCurveTo(19,-58,22,-70);ctx.quadraticCurveTo(0,-80,-22,-70);ctx.fill();ctx.strokeStyle=a===player?'#c7dad9':'#6d5a50';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-20,-66);ctx.lineTo(17,-22);ctx.stroke();ctx.beginPath();ctx.moveTo(20,-66);ctx.lineTo(-17,-22);ctx.stroke();
 // belt
 ctx.fillStyle='#11191a';ctx.fillRect(-23,-35,46,7);
 // head
 ctx.fillStyle='#0b1214';ctx.beginPath();ctx.ellipse(0,-82,16,20,0,0,7);ctx.fill();ctx.fillStyle=a===player?'#9b7e63':'#88705e';ctx.beginPath();ctx.ellipse(3,-83,10,15,0,0,7);ctx.fill();ctx.fillStyle='#111';ctx.fillRect(-11,-78,22,6);
 // hood/cowl
 ctx.strokeStyle=a===player?'#b6d1d0':'#4a3d38';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,-82,20,-2.7,-.4);ctx.stroke();
 // arms and saber
 let attack=a.attacking?1:0;let baseAngle=-.55+attack*1.15;if(a.blocking)baseAngle=-1.9;
 ctx.save();ctx.translate(18,-64);ctx.rotate(baseAngle);ctx.strokeStyle=a===player?'#b0bdba':'#806c62';ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(38,0);ctx.stroke();ctx.fillStyle='#9eaaA7';ctx.fillRect(38,-4,16,8);
 let bladeLen=attack?150:120;ctx.shadowBlur=18;ctx.shadowColor=a.color;ctx.strokeStyle=a.color;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(53,0);ctx.lineTo(53+bladeLen,0);ctx.stroke();ctx.shadowBlur=5;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.restore();
 ctx.restore();
}
function render(){ctx.save();if(shake>0){shake*=.88;if(shake<.2)shake=0}drawBackground();drawFighter(enemy);drawFighter(player);particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.shadowBlur=10;ctx.shadowColor=p.c;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,2+Math.random()*3,2+Math.random()*3)});ctx.globalAlpha=1;ctx.restore();}
let lastTime=performance.now();function loop(t){let dt=Math.min(.033,(t-lastTime)/1000);lastTime=t;update(dt);render();requestAnimationFrame(loop)}requestAnimationFrame(loop);
