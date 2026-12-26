// 给 Nina 的礼物弹窗：甜品店、水晶球、小鹿、许愿树、永不凋谢的花；月亮上的祝福卡片
{
const $ = id => document.getElementById(id), N = X.nina, S = { to: 'Nina' };
const R = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
const keep = N.keep, save = () => N.save(), toast = s => X.toast(s), jingle = () => X.sound.jingle(), hangWishes = f => N.hangWishes(f);
let petS = null;
const SPR = {};
function spr(col){if(SPR[col])return SPR[col];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,col);r.addColorStop(.45,col+'55');r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return SPR[col]=c}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return `${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`};
const DESSERTS=[['cake','草莓奶油蛋糕','一层奶油一层草莓'],['cocoa','热可可','加三颗棉花糖'],['ginger','姜饼人饼干','刚出炉，还是热的'],['log','圣诞树桩蛋糕','巧克力做的树皮'],['flan','焦糖布丁','晃一晃会抖'],['mac','马卡龙三连','草莓、开心果、薰衣草']];
const mac=(y,c)=>`<ellipse cx="50" cy="${y-5}" rx="22" ry="8" fill="${c}"/><rect x="30" y="${y-6}" width="40" height="6" fill="#fff6e6"/><ellipse cx="50" cy="${y+3}" rx="22" ry="8" fill="${c}"/>`;
const DSVG={
 cake:'<ellipse cx="50" cy="82" rx="40" ry="8" fill="#e9e4f2"/><rect x="20" y="46" width="60" height="34" rx="6" fill="#fff1f4"/><rect x="20" y="58" width="60" height="7" fill="#ff8fb1"/><rect x="20" y="70" width="60" height="5" fill="#ffd1dc"/><path d="M20 50q7 9 15 0q8 9 15 0q8 9 15 0q8 9 15 0v-6h-60z" fill="#fff"/><path d="M50 28c-11 0-13 15 0 19c13-4 11-19 0-19z" fill="#e63946"/><path d="M43 29l7-7l7 7z" fill="#2a9d8f"/>',
 cocoa:'<ellipse cx="48" cy="86" rx="34" ry="6" fill="#e9e4f2"/><path d="M22 40h52v34a12 12 0 0 1-12 12h-28a12 12 0 0 1-12-12z" fill="#e63946"/><path d="M74 48a10 10 0 0 1 0 20" stroke="#e63946" stroke-width="6" fill="none"/><ellipse cx="48" cy="40" rx="26" ry="5" fill="#6b3a1f"/><rect x="34" y="32" width="9" height="9" rx="2" fill="#fff"/><rect x="46" y="30" width="9" height="9" rx="2" fill="#fff"/><rect x="57" y="34" width="8" height="8" rx="2" fill="#fff"/><path d="M38 24q-4-6 0-12M50 22q-4-6 0-12M62 24q-4-6 0-12" stroke="#cfd6ea" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
 ginger:'<g fill="#b5652b"><circle cx="50" cy="26" r="13"/><rect x="34" y="36" width="32" height="30" rx="12"/><rect x="16" y="40" width="68" height="12" rx="6"/><rect x="34" y="58" width="12" height="28" rx="6"/><rect x="54" y="58" width="12" height="28" rx="6"/></g><g fill="#fff"><circle cx="45" cy="24" r="2"/><circle cx="55" cy="24" r="2"/><circle cx="50" cy="46" r="2.2"/><circle cx="50" cy="55" r="2.2"/></g><path d="M44 31q6 5 12 0M19 46h6M75 46h6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
 log:'<ellipse cx="50" cy="82" rx="42" ry="7" fill="#e9e4f2"/><rect x="14" y="46" width="66" height="32" rx="4" fill="#5a3420"/><path d="M18 54q20-4 40 2M20 66q24 4 50-2" stroke="#8a5a32" stroke-width="2.5" fill="none"/><ellipse cx="80" cy="62" rx="9" ry="16" fill="#7a4a2a"/><path d="M80 52a6 8 0 1 1-1 14a3 4 0 1 1 1-7" stroke="#f1d9b8" stroke-width="2" fill="none"/><path d="M30 46l-6-10l10 4l4-8l4 10z" fill="#2a9d8f"/><circle cx="38" cy="44" r="3.5" fill="#e63946"/><circle cx="44" cy="42" r="3.5" fill="#e63946"/>',
 flan:'<ellipse cx="50" cy="80" rx="40" ry="8" fill="#e9e4f2"/><path d="M26 76l8-38h32l8 38z" fill="#ffd479"/><path d="M34 38h32l2 8q-18 6-36 0z" fill="#8a4a12"/><ellipse cx="50" cy="38" rx="16" ry="3" fill="#a0581c"/><path d="M40 52q2 10 0 18" stroke="#fff3c0" stroke-width="3" fill="none" stroke-linecap="round"/>',
 mac:mac(80,'#7dffcf')+mac(58,'#ff8fb1')+mac(36,'#b48cff')
};
const dsvg=id=>`<svg viewBox="0 0 100 100" aria-hidden="true">${DSVG[id]}</svg>`;
const FORTUNES=['明年的好运会像光一样，用最快的速度抵达你。','好运守恒：今年你给出去的每一份温柔，明年都会等量地回到你身边。','你的快乐将以指数增长，而且没有半衰期。','有一颗星星正朝你的方向发光，它的光明年就到。','明年遇到的烦恼都会是弹性碰撞：碰一下就弹开，你不损失一点能量。','在某个很普通的周二，你会收到一个一点也不普通的好消息。','宇宙的熵总在增加，但你的日子会越过越有条理。','你的好运处于叠加态，明年一观测，就会坍缩成你最想要的那一种。','有人正在用你教过的方法，解开属于他自己的难题。','明年你的每一次出发，都恰好赶上顺风。','生活的摩擦系数会变小，想做的事都会滑得很顺。','一场等了很久的旅行，明年终于成行。','所有绕远的路，最后都会在你需要的地方汇合。','明年的你，会比今年更喜欢自己一点。','身体会像恒星一样稳定，能量源源不断。','一个久未联系的人会突然想起你，并且带来好消息。','你播下的种子正在发芽，速度比你预料的快。','明年会有很多个值得抬头看星星的夜晚。','你会遇到一个让你笑出声的意外。','无论走多远，总有人记得给你留一盏灯。','你会在冬天收到一束不合季节的花。','明年的你会被很多人记住，就像学生总记得第一次听懂牛顿定律的那一刻。'];
const FAWN=`<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="#8f5f36"><rect x="72" y="140" width="12" height="42" rx="6"/><rect x="94" y="146" width="12" height="40" rx="6"/><rect x="118" y="146" width="12" height="40" rx="6"/><rect x="138" y="140" width="12" height="42" rx="6"/></g><ellipse cx="112" cy="134" rx="50" ry="30" fill="#c48a56"/><ellipse cx="112" cy="148" rx="34" ry="13" fill="#f1d9b8"/><g fill="#fff3e0"><circle cx="100" cy="120" r="4"/><circle cx="120" cy="116" r="3.5"/><circle cx="138" cy="124" r="4"/><circle cx="110" cy="130" r="3"/><circle cx="130" cy="134" r="3"/></g><ellipse cx="162" cy="120" rx="8" ry="6" fill="#f1d9b8"/><path d="M58 52q-4-14-12-18M54 44q-8-2-10 2M86 52q4-14 12-18M90 44q8-2 10 2" stroke="#e9d3a6" stroke-width="5" stroke-linecap="round" fill="none"/><ellipse cx="42" cy="66" rx="16" ry="8" transform="rotate(-30 42 66)" fill="#c48a56"/><ellipse cx="42" cy="66" rx="9" ry="4" transform="rotate(-30 42 66)" fill="#ffb3c8"/><ellipse cx="102" cy="66" rx="16" ry="8" transform="rotate(30 102 66)" fill="#c48a56"/><ellipse cx="102" cy="66" rx="9" ry="4" transform="rotate(30 102 66)" fill="#ffb3c8"/><ellipse cx="72" cy="82" rx="32" ry="29" fill="#c48a56"/><ellipse cx="72" cy="98" rx="16" ry="11" fill="#f1d9b8"/><ellipse cx="72" cy="92" rx="6" ry="4" fill="#3b2412"/><circle cx="58" cy="78" r="6.5" fill="#2a1608"/><circle cx="86" cy="78" r="6.5" fill="#2a1608"/><circle cx="60" cy="76" r="2.2" fill="#fff"/><circle cx="88" cy="76" r="2.2" fill="#fff"/><ellipse cx="50" cy="90" rx="6" ry="3.5" fill="#ff8fb1" opacity=".6"/><ellipse cx="94" cy="90" rx="6" ry="3.5" fill="#ff8fb1" opacity=".6"/><path d="M67 103q5 4 10 0" stroke="#3b2412" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M50 108q22 14 46 0l4 10q-27 17-54 0z" fill="#e63946"/><path d="M88 116l8 26l-13-3z" fill="#e63946"/><path d="M53 112q19 10 42 0" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" fill="none"/></svg>`;
const modal=$('modal'),mBody=$('mBody');
let mLoop=0;function closeModal(){if(modal.open)modal.close()}
modal.addEventListener('close',()=>{mBody.innerHTML='';cancelAnimationFrame(mLoop);modal.firstElementChild.classList.remove('wide')});
function runLoop(fn){cancelAnimationFrame(mLoop);const step=now=>{if(!modal.open)return;fn(now);mLoop=requestAnimationFrame(step)};mLoop=requestAnimationFrame(step)}
function mcanvas(el,h){const r=Math.min(2,devicePixelRatio||1),w=el.clientWidth||480;el.width=w*r;el.height=h*r;el.style.height=h+'px';const c=el.getContext('2d');c.setTransform(r,0,0,r,0,0);return{c,w,h}}
$('mClose').onclick=closeModal;modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
function renderPlanets(){}
function renderGift(kind){(({dessert:renderDessert,crystal:renderCrystal,pet:renderPet,wish:renderWish,flower:renderFlower,planets:renderPlanets})[kind]||renderDessert)()}
function renderDessert(){
  if(keep.dessert){const it=DESSERTS.find(x=>x[0]===keep.dessert);
    mBody.innerHTML=`<div class="reveal"><h2>电子甜品店</h2><p class="lead">你的投喂券已经开好了。</p><div class="coupon"><div class="cl">${dsvg(it[0])}</div><div class="cr"><b>投喂兑换券</b><h3>${it[1]} × 1</h3><p>持券人：${esc(S.to||'你')}</p><p class="no">No. ${keep.no} · 开券于 ${keep.dAt} · 永久有效</p></div></div><p class="note">截图发给送你礼物的人，就能兑换一份现实中的投喂。</p><div class="actions"><button id="reDessert">换一份</button><button class="gold" id="okDessert">收下了</button></div></div>`;
    $('reDessert').onclick=()=>{delete keep.dessert;save();renderDessert()};$('okDessert').onclick=closeModal;return}
  mBody.innerHTML=`<div class="reveal"><h2>电子甜品店</h2><p class="lead">任选一份甜品，兑换现实中的投喂。</p><div class="menu">${DESSERTS.map(([id,n,dd])=>`<button class="dish" data-id="${id}">${dsvg(id)}<span>${n}</span><small>${dd}</small></button>`).join('')}</div></div>`;
  mBody.querySelectorAll('.dish').forEach(b=>b.onclick=()=>{keep.dessert=b.dataset.id;keep.no=keep.no||('1225-'+String(Math.floor(1000+Math.random()*9000)));keep.dAt=today();save();renderDessert()})}
function renderCrystal(){
  const sp=Array.from({length:14},()=>`<i style="left:${R(15,85)}%;top:${R(15,85)}%;animation-delay:${R(0,2).toFixed(2)}s"></i>`).join('');
  mBody.innerHTML=`<div class="reveal"><h2>好运水晶球</h2><p class="lead">点击水晶球，抽取一条好运预言。</p><div class="orbwrap"><button class="orb" id="orb" aria-label="摇一摇水晶球"><span class="mist"></span><span class="mist m2"></span>${sp}</button><div class="stand"></div></div><p class="fort" id="fort">${keep.lastF!=null?esc(FORTUNES[keep.lastF])+`<small>上一次的预言 · 已经占卜 ${keep.fc||0} 次</small>`:'水晶球里的星云在慢慢旋转……'}</p></div>`;
  const orb=$('orb');let busy=false;
  orb.onclick=()=>{if(busy)return;busy=true;orb.classList.remove('shake');void orb.offsetWidth;orb.classList.add('shake');$('fort').style.opacity=.25;
    setTimeout(()=>{let i;do{i=Math.floor(Math.random()*FORTUNES.length)}while(i===keep.lastF&&FORTUNES.length>1);keep.lastF=i;keep.fc=(keep.fc||0)+1;save();
      $('fort').innerHTML=esc(FORTUNES[i])+`<small>第 ${keep.fc} 次占卜 · 再点一次可以重新抽</small>`;$('fort').style.opacity=1;busy=false},950)}}
const PETLINES={feed:['咔嚓咔嚓，胡萝卜是甜的！','{n}吃饱了，肚子圆滚滚的。','还想要一根……就一根。'],pat:['{n}眯起了眼睛。','耳朵抖了抖，很开心。','{n}蹭了蹭你的手心。'],play:['{n}在雪地里打了个滚。','踩出了一串小小的蹄印。','鼻尖上落了一片雪花，{n}打了个喷嚏。']};
function renderPet(){
  if(!keep.pet){mBody.innerHTML=`<div class="reveal pet"><h2>领养电子宠物</h2><p class="lead">一只圣诞小鹿刚从雪地里钻出来，正在等一个名字。</p>${FAWN}<form class="namefield" id="adopt"><input id="petName" maxlength="10" placeholder="给它取个名字" aria-label="小鹿的名字" autocomplete="off"><button class="gold" type="submit">领养</button></form></div>`;
    $('adopt').onsubmit=e=>{e.preventDefault();const n=$('petName').value.trim().slice(0,10);if(!n){$('petName').focus();return}keep.pet={name:n,mood:3,at:today()};save();petS=null;renderPet();toast(`${n} 住进了圣诞树下`)};setTimeout(()=>$('petName').focus(),50);return}
  const P=keep.pet,n=P.name;
  mBody.innerHTML=`<div class="reveal pet"><h2>领养电子宠物</h2><p class="petname">${esc(n)}</p><p class="petmeta">圣诞小鹿 · 领养于 ${P.at} · 它会一直待在圣诞树下</p>${FAWN}<div class="hearts" aria-label="心情 ${P.mood} / 5">${'♥'.repeat(P.mood)}<span>${'♥'.repeat(5-P.mood)}</span></div><div class="bubble" id="bub">${esc(n)}正歪着头看你。</div><div class="actions"><button data-a="feed">喂胡萝卜</button><button data-a="pat">摸摸头</button><button data-a="play">一起玩雪</button><button data-a="rename" class="ghost">改名</button></div></div>`;
  const svg=mBody.querySelector('svg');
  mBody.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
    if(a==='rename'){delete keep.pet;save();renderPet();return}
    P.mood=Math.min(5,P.mood+1);save();const L=PETLINES[a];$('bub').textContent=L[Math.floor(Math.random()*L.length)].replaceAll('{n}',n);
    mBody.querySelector('.hearts').innerHTML=`${'♥'.repeat(P.mood)}<span>${'♥'.repeat(5-P.mood)}</span>`;svg.classList.remove('hop');void svg.offsetWidth;svg.classList.add('hop');if(petS)petS.hop=performance.now()})}

/* ---------- wish tree: three handwritten wishes become glowing ornaments ---------- */
const WCOL=['#ffd479','#ff8fb1','#9fe6ff'],WNUM=['一','二','三'],WPH=['比如：明年想去看一次极光','比如：每天都能睡够八小时','比如：教过的孩子都过得很好'];
function renderWish(){modal.firstElementChild.classList.add('wide');
  if(keep.wishes&&!renderWish.edit){mBody.innerHTML=`<div class="reveal"><h2>圣诞许愿树</h2><p class="lead">三个新年愿望已经变成发光的挂饰，挂在树上了。点树上的挂饰，可以再读一遍。</p><div class="wcards">${keep.wishes.map((w,i)=>`<div class="wcard"><div class="wdot" style="color:${WCOL[i]}"></div><div><small>愿望${WNUM[i]}</small><p>${esc(w)}</p></div></div>`).join('')}</div><div class="actions"><button id="wEdit">修改愿望</button><button class="gold" id="wSee">去树上看看</button></div></div>`;
    $('wEdit').onclick=()=>{renderWish.edit=true;renderWish()};$('wSee').onclick=closeModal;return}
  renderWish.edit=false;const cur=keep.wishes||['','',''];
  mBody.innerHTML=`<div class="reveal"><h2>圣诞许愿树</h2><p class="lead">亲手写下三个新年愿望，它们会变成发光的挂饰，挂到树上。</p><form class="wishform" id="wf">${[0,1,2].map(i=>`<div class="wrow"><div class="wdot" style="color:${WCOL[i]}"></div><div><label for="w${i}">愿望${WNUM[i]}</label><input id="w${i}" maxlength="40" autocomplete="off" placeholder="${WPH[i]}" value="${esc(cur[i])}"></div></div>`).join('')}<p class="wmsg" id="wmsg"></p><div class="actions" style="margin-top:0"><button class="gold" type="submit">挂到树上</button></div></form></div>`;
  setTimeout(()=>$('w0')?.focus(),60);
  $('wf').oninput=()=>{$('wmsg').textContent=''};
  $('wf').onsubmit=e=>{e.preventDefault();const ws=[0,1,2].map(i=>$('w'+i).value.trim());const miss=ws.findIndex(w=>!w);
    if(miss>=0){$('wmsg').textContent=`还差愿望${WNUM[miss]}，写完三个才能挂上去`;$('w'+miss).focus();return}
    keep.wishes=ws;save();closeModal();if(S.burst)setBurst(false);hangWishes(true);jingle();setTimeout(()=>toast('三个愿望挂上了树，点它们可以再读一遍'),1900)}}

/* ---------- a bouquet that never wilts ---------- */
const FLW=[{a:-.04,l:.6,c:['#ff8fb1','#ffd1dc'],n:8,r:1},{a:-.34,l:.5,c:['#fff3e0','#ffd479'],n:6,r:.85},{a:.3,l:.52,c:['#b48cff','#e6d9ff'],n:7,r:.9},{a:-.58,l:.38,c:['#ffb36b','#ffe2c4'],n:6,r:.75},{a:.56,l:.4,c:['#7fd8ff','#d8f3ff'],n:6,r:.75},{a:.14,l:.7,c:['#ff5a8a','#ffc2d4'],n:9,r:.95},{a:-.2,l:.72,c:['#ffffff','#ffe9f0'],n:6,r:.8}];
function bloom(c,x,y,R0,o,col,n,rot){if(o<=0)return;const e=ease(o);
  c.globalCompositeOperation='lighter';c.globalAlpha=.45*e;c.drawImage(spr(col[0]),x-R0*1.6,y-R0*1.6,R0*3.2,R0*3.2);c.globalCompositeOperation='source-over';c.globalAlpha=1;
  for(const[layer,sc,off] of[[0,1,0],[1,.62,Math.PI/n]]){for(let k=0;k<n;k++){const a=k/n*TAU+rot+off,pl=R0*sc*(.35+.65*e),px=x+Math.cos(a)*pl*.55,py=y+Math.sin(a)*pl*.55;
    const g=c.createRadialGradient(x,y,0,x,y,pl);g.addColorStop(0,layer?col[0]:col[1]);g.addColorStop(1,layer?col[1]:col[0]);c.fillStyle=g;c.beginPath();c.ellipse(px,py,pl*.55,pl*.32*(.4+.6*e),a,0,TAU);c.fill()}}
  c.fillStyle='#ffd479';c.beginPath();c.arc(x,y,R0*.17*e,0,TAU);c.fill();c.fillStyle='#b5651d';for(let k=0;k<6;k++){const a=k/6*TAU;c.beginPath();c.arc(x+Math.cos(a)*R0*.09,y+Math.sin(a)*R0*.09,1.1,0,TAU);c.fill()}}
function renderFlower(){modal.firstElementChild.classList.add('wide');
  mBody.innerHTML=`<div class="reveal"><h2>永不凋谢的花</h2><p class="lead">点击屏幕，让一束电子鲜花慢慢盛开。</p><canvas class="mcv" id="fcv" aria-label="一束会慢慢盛开的花，点击让下一朵开放"></canvas><p class="cap" id="fcap"></p></div>`;
  const{c,w,h}=mcanvas($('fcv'),Math.min(400,Math.max(320,innerHeight*.48))),bx=w/2,by=h-62,ps=[],stars=Array.from({length:50},()=>[Math.random()*w,Math.random()*h*.7,Math.random()]);
  let n=Math.min(FLW.length,keep.bloom||0);FLW.forEach((f,i)=>f.ts=i<n?-1e9:null);
  const cap=()=>{$('fcap').textContent=n===0?'点一下画面，第一朵花会慢慢打开':n<FLW.length?`已经开了 ${n} 朵，再点一下`:'七朵都开好了。它们不会凋谢，就像有些心意一样。'};cap();
  $('fcv').onclick=e=>{const r=e.target.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    for(let i=0;i<24;i++){const a=Math.random()*TAU,s=Math.random()*2.5;ps.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,l:1,c:FLW[Math.min(n,FLW.length-1)].c[0]})}
    if(n<FLW.length){FLW[n].ts=performance.now();n++;keep.bloom=n;save();cap()}};
  runLoop(now=>{const t=now/1000;const g=c.createRadialGradient(bx,h*.55,10,bx,h*.55,h);g.addColorStop(0,'#1c1238');g.addColorStop(1,'#06061a');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const[sx,sy,b] of stars){c.globalAlpha=.3+.5*(.5+.5*Math.sin(t*1.5+b*9));c.fillStyle='#fff';c.fillRect(sx,sy,1.2,1.2)}c.globalAlpha=1;
    const L=h-90;
    FLW.forEach((f,i)=>{if(f.ts==null)return;const gr=ease((now-f.ts)/1400),op=Math.max(0,Math.min(1,(now-f.ts-1100)/2600)),a=f.a+Math.sin(t*.8+i)*.025,tx=bx+Math.sin(a)*f.l*L*gr,ty=by-Math.cos(a)*f.l*L*gr;
      c.strokeStyle='#3f8f5a';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+Math.sin(a)*f.l*L*.3,by-f.l*L*.5*gr,tx,ty);c.stroke();
      if(gr>.5){const lx=bx+(tx-bx)*.45,ly=by+(ty-by)*.45;c.fillStyle='#4fae6e';c.beginPath();c.ellipse(lx+(i%2?8:-8),ly,9*gr,4*gr,i%2?-.6:.6,0,TAU);c.fill()}
      bloom(c,tx,ty,f.r*Math.min(w,h)*.1,op,f.c,f.n,i+t*.05)});
    c.fillStyle='#c9a27a';c.beginPath();c.moveTo(bx-74,by-44);c.lineTo(bx+74,by-44);c.lineTo(bx+16,h-8);c.lineTo(bx-16,h-8);c.closePath();c.fill();
    c.fillStyle='#b08a62';c.beginPath();c.moveTo(bx+74,by-44);c.lineTo(bx+30,by-30);c.lineTo(bx+16,h-8);c.closePath();c.fill();
    c.fillStyle='#e63946';c.beginPath();c.ellipse(bx-13,by+6,13,7,-.5,0,TAU);c.ellipse(bx+13,by+6,13,7,.5,0,TAU);c.fill();c.beginPath();c.arc(bx,by+6,5,0,TAU);c.fill();c.fillRect(bx-9,by+8,4,22);c.fillRect(bx+5,by+8,4,20);
    c.globalCompositeOperation='lighter';for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.04;p.l-=.018;if(p.l<=0){ps.splice(i,1);continue}c.globalAlpha=p.l;c.drawImage(spr(p.c),p.x-5,p.y-5,10,10)}
    if(n>=FLW.length&&Math.random()<.15)ps.push({x:bx+(Math.random()-.5)*w*.5,y:h*.2+Math.random()*h*.3,vx:(Math.random()-.5)*.3,vy:-.2,l:1,c:'#ffd479'});
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    if(n===0){c.fillStyle='rgba(246,231,208,.75)';c.font='16px "Noto Serif SC",serif';c.textAlign='center';c.fillText('轻轻点一下',bx,h*.4)}})}


N.show = id => { if (!modal.open) modal.showModal(); renderGift(id); };

// ---------- 月亮上的祝福卡片 ----------
const card = $('bless'), cbody = $('blessBody'); let cardT;
const hide = () => { card.hidden = true; document.body.classList.remove('blessing'); N.sel = null; clearTimeout(cardT); };
$('blessX').onclick = hide;
const chips = () => `<p class="found">${N.planets.map(p => `<span class="${p.seen ? 'on' : ''}" style="--pc:${p.c1}">${p.id}</span>`).join('')}</p>`;
N.card = o => {
  if (o.egg) cbody.innerHTML = `<div class="egg"><span class="tag">经济学彩蛋</span><p class="q">Not everything needs to be optimised. Some things are simply meant to be cherished.</p><p class="zh">不是所有事物都需要最优化，有些事物只需要好好珍惜。</p></div>`;
  else if (o.sun) cbody.innerHTML = `<p class="bl">这颗恒星是 Nina。</p><p class="sci">${o.n >= 3 ? '悄悄告诉你：平衡星旁边有一颗很小的月亮，点点看。' : `五颗星球都绕着它转。已经读了 ${o.seen} / 5 颗。`}</p>${chips()}`;
  else { const p = o.p; let tip = ''; if (o.seen === 5 && !keep.eggHint) { keep.eggHint = 1; save(); tip = '<p class="sci tip">五颗都读完了。平衡星旁边，好像还藏着一颗很小的月亮。</p>'; }
    cbody.innerHTML = `<p class="en" style="color:${p.c1}">${p.id}<span>${p.zh}</span></p><p class="bl">${p.bless}</p><p class="sci">${p.sci}</p>${tip}${chips()}`; }
  card.hidden = false; document.body.classList.add('blessing'); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); clearTimeout(cardT); cardT = setTimeout(hide, o.egg ? 16000 : 12000);
};
new MutationObserver(() => { if (document.body.dataset.world !== 'moon') hide(); }).observe(document.body, { attributes: true, attributeFilter: ['data-world'] });
}
