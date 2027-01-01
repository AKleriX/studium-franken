'use strict';
// The cover: three prints, the light behind them, their backs and the note with today's date.
const cover=(()=>{
const cards=$$('.print'),hot=$('.photo-next'),dots=$$('[data-photo]'),jump=$('#city-go'),status=$('#photo-status');
const g=$('.gallery'),deck=$('#pile'),tools=$('.photo-tools'),seal=$('.seal'),tape=$('.tape'),light=$('#light'),flip=$('#turn');
const poses=['rotate(4.7deg)','translate(-5.3%,-1.7%) rotate(-7.8deg) scale(.972)','translate(5.5%,.6%) rotate(9.4deg) scale(.947)'];
const cityOf=i=>cards[i].dataset.place,front=()=>cards[which];
let which=0,down=null,suppress=false,held='',turned=false,turning=false;
// The living photos by city, the one on top of the pile and the rest that stands still under it.
const alive={},photo=()=>alive[cityOf(which)];
const rest=()=>{const away=turned||dialog.open&&!dialog.classList.contains('departing');for(const c in alive)alive[c].pause(away||c!==cityOf(which))};
new MutationObserver(rest).observe(dialog,{attributes:true,attributeFilter:['open','class']});

// ---------- The pile ----------
const layer=(i,n)=>(i+cards.length-n)%cards.length;
function paint(n){
  which=n;
  cards.forEach((card,i)=>{
    card.className='print '+['front','mid','rear'][layer(i,n)];
    card.setAttribute('aria-hidden',String(i!==n));
    dots[i].setAttribute('aria-pressed',String(i===n));
    card.style.transform='';
  });
  jump.title='Смотреть направления '+cityIn[cityOf(n)];
  jump.setAttribute('aria-label',jump.title);
  rest();if(Object.keys(alive).length)wake(cityOf(n));
  nowHere();mark();say();
}
function show(n,drag=0){
  n=(n+cards.length)%cards.length;
  hold('');if(turned)faceUp();
  const prev=which,dir=drag?Math.sign(drag):((prev+1)%3===n?-1:1);
  const snapshots=cards.map(c=>getComputedStyle(c).transform);
  cards.forEach(stop);[seal,tape,tools].forEach(stop);
  paint(n);
  if(prev!==n)$('#current-place').textContent=places[cityOf(n)];
  if(reduce())return;
  if(prev===n){
    cards.forEach((c,i)=>tween(c,[{transform:snapshots[i]},{transform:poses[layer(i,n)]}],380,{easing:spring}));
    return;
  }
  const duration=drag?530:680,stretch=Math.max(42,Math.abs(drag)+10);
  cards.forEach((c,i)=>{
    const start={transform:snapshots[i]},end={transform:poses[layer(i,n)]};
    if(i===prev){
      const lift=`translate(${dir*stretch}%,-8%) rotate(${dir*16+3}deg) scale(1.035)`;
      // Put the outgoing print under the next one at the apex of the sweep.
      tween(c,[{...start,zIndex:5,easing:'cubic-bezier(.25,.36,.25,1)'},
        {transform:lift,zIndex:5,offset:.409},
        {transform:lift,zIndex:1,offset:.41,easing:soft},
        {...end,zIndex:1}],duration,{easing:'linear'});
    }else if(i===n){
      tween(c,[{...start,zIndex:4,easing:soft},
        {transform:`translate(${-dir*9}%,-2.5%) rotate(${-dir*2+4}deg) scale(1.02)`,zIndex:4,offset:.41,easing:spring},
        {...end,zIndex:4}],duration,{easing:'linear'});
    }else tween(c,[{...start,zIndex:2},{...end,zIndex:2}],duration);
  });
  tween(tools,[{opacity:0},{opacity:0,offset:.55},{opacity:1}],duration,{easing:'linear'});
  tween(seal,[{translate:'0px 0px',rotate:'0deg'},{translate:'6px -9px',rotate:dir*26+'deg',offset:.28},{translate:'0px 0px',rotate:'0deg'}],duration,{easing:'ease-in-out'});
  tween(tape,[{rotate:'0deg'},{rotate:dir*5+'deg',offset:.38},{rotate:'0deg'}],duration,{easing:'ease-in-out'});
}
// Position inside the photograph, 0 to 1. The button above the pile is turned together with the print.
function spot(e){
  const v=front().querySelector('.view');
  return [(e.offsetX-v.offsetLeft)/v.offsetWidth,(e.offsetY-v.offsetTop)/v.offsetHeight].map(x=>Math.max(0,Math.min(1,x)));
}
let press=0,lastDrop=0;
const drop=(e,every)=>{if(performance.now()-lastDrop>every&&photo()?.touch(...spot(e)))lastDrop=performance.now()};
hot.onclick=e=>{if(!suppress||!e.detail)show(which+1);suppress=false};
hot.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();show(which+(e.key==='ArrowRight'?1:-1));
};
hot.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  down={x:e.clientX,y:e.clientY,w:deck.offsetWidth,id:e.pointerId,dx:0};
  suppress=false;drop(e,0);
  const at=spot(e);
  clearTimeout(press);press=setTimeout(()=>{if(down&&!down.active&&!held){suppress=true;hold('finger',at)}},350);
  hot.setPointerCapture?.(e.pointerId);
};
hot.onpointermove=e=>{
  drop(e,190);
  if(!down||e.pointerId!==down.id||held==='finger')return;
  const dx=e.clientX-down.x,far=Math.hypot(dx,e.clientY-down.y);
  if(far>9)clearTimeout(press);
  if(!down.active){
    if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-down.y))return;
    down.active=true;hold('');cards.forEach(stop);stop(tools);deck.classList.add('grabbing');
  }
  down.dx=Math.tanh(dx/down.w*1.35)*46;
  if(reduce())return;
  const k=down.dx;
  front().style.transform=`translate(${k}%,-${Math.abs(k)*.11}%) rotate(${4.7+k*.27}deg)`;
  cards[(which+1)%3].style.transform=`translate(-5%,-1.7%) rotate(${-7.8+Math.abs(k)*.2}deg) scale(.98)`;
};
function release(e,cancel){
  clearTimeout(press);
  if(!down||e.pointerId!==down.id)return;
  const old=down;down=null;deck.classList.remove('grabbing');
  if(held==='finger')hold('');
  if(!old.active)return;
  suppress=true;
  const dx=e.clientX-old.x;
  const advance=!cancel&&Math.abs(dx)>=Math.min(52,old.w*.105);
  show(which+(advance?(dx<0?1:-1):0),old.dx);
}
hot.onpointercancel=e=>release(e,true);
hot.onlostpointercapture=e=>release(e,true);
hot.onpointerup=e=>release(e,false);
hot.oncontextmenu=e=>{if(held==='finger'||e.pointerType==='touch')e.preventDefault()};
g.addEventListener('pointermove',ev=>{
  if(down||turned||held||ev.pointerType!=='mouse'||reduce())return;
  const r=g.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;
  deck.style.transform=`perspective(1050px) rotateY(${x*10}deg) rotateX(${-y*9}deg)`;
  g.style.setProperty('--shift-x',x*14+'px');g.style.setProperty('--shift-y',y*14+'px');
  g.style.setProperty('--light',45+x*75+'%');
});
const level=()=>{deck.style.transform='';g.style.removeProperty('--shift-x');g.style.removeProperty('--shift-y')};
g.addEventListener('pointerleave',level);
dots.forEach((b,i)=>b.onclick=()=>{if(which!==i)show(i)});
jump.onclick=()=>filterTopics('all',cityOf(which));

// ---------- Light in the windows ----------
// A finger that rests on the photo lights its windows. Without WebGL, and there for the button too, a night picture appears
// inside the growing circle, without a connection the same photo in the dark.
function nightOf(card){
  let night=card.querySelector('.night');
  if(night)return night;
  night=document.createElement('div');night.className='night';
  night.innerHTML=`<img src="art/night-${card.dataset.place}.webp" alt="" draggable="false"><div class="halo"></div>`;
  night.firstChild.onerror=e=>{const i=e.target;i.onerror=null;i.className='dim';i.src=card.querySelector('.view>img').src};
  card.querySelector('.view').append(night);night.offsetWidth;
  return night;
}
function hold(by,at=[.5,.46]){
  if(!by===!held)return;
  held=by;const card=front(),live=photo();
  if(by){level();if(live)live.hold(true,at);else{const n=nightOf(card);n.style.setProperty('--x',at[0]*100+'%');n.style.setProperty('--y',at[1]*100+'%')}}
  else live?.hold(false);
  card.classList.toggle('held',!!by&&!live);card.classList.toggle('glowing',!!by&&!!live);
  mark();say();
}
// Day or night by one press, on all three photos at once.
let dark=false;
light.onclick=async()=>{
  if(photo()){hold('');setPhoto({hour:dark?13:23.5});return}
  while(turning)await new Promise(requestAnimationFrame);
  if(turned)await turn(false);
  const on=held!=='lamp';hold('');if(on)hold('lamp');
};
// The button shows whether it is night on the photo, however that came about.
function mark(){
  const one=photo(),was=dark;
  dark=one?one.elevation(scene.hour)<-1:held==='lamp';
  light.classList.toggle('on',dark);light.setAttribute('aria-pressed',String(dark));
  if(was!==dark)say();
}
// One line under the buttons: what the light shows, or that there are words on the back.
function say(){
  const city=cityOf(which),n=countFor(state.id);
  // Not under a resting finger: a text that comes and goes would push the page down and up.
  status.innerHTML=held==='lamp'||dark&&dialMoved?city!=='nue'||!photo()?({erl:'Свет в окнах, подсветка оранжереи и фонари дорисованы поверх дневного снимка.',bam:'Свет в окнах, подсветка ратуши и фонари у реки дорисованы поверх дневного снимка.',nue:'Свет в окнах и на мосту дорисован поверх дневного снимка.'})[city]:
    n===8?'Горят все восемь фонарей на крытом мосту и окна Weinstadel.':n?`На крытом мосту ${n===1?'горит':'горят'} ${n} из 8 фонарей, по одному за каждый выполненный шаг плана.`:'На крытом мосту пока темно. Каждый выполненный шаг плана зажигает там один фонарь.'
    :signed&&!turned?signed.city===city?'На обороте этого снимка есть подпись.':`На обороте снимка «${places[signed.city]}» есть подпись.`:'';
}

// ---------- The back of a print ----------
const noteKey='franken-postkarte.v1.note',maxNote=280,cityMark=['nue','erl','bam'];
let signed=null;
const packNote=(city,text)=>city+'.'+btoa(String.fromCharCode(...new TextEncoder().encode(text))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
function unpackNote(code){
  const [,city,data]=code.match(/^(nue|erl|bam)\.([\w-]+)$/)||[];
  if(!data)return null;
  try{
    const text=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(data.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))).trim();
    return text?{city,text:[...text].slice(0,maxNote).join('')}:null;
  }catch{return null}
}
function keepNote(note){
  signed=note;
  try{if(note)localStorage.setItem(noteKey,JSON.stringify(note));else localStorage.removeItem(noteKey)}catch{}
}
function fillBack(card){
  const city=card.dataset.place,own=signed?.city===city,b=guide.backs[city],place=placeById({nue:'steg',erl:'orangerie',bam:'rathaus'}[city]);
  let back=card.querySelector('.rvs');
  if(!back){back=document.createElement('div');back.className='rvs';card.append(back)}
  back.innerHTML=`<div class="rvs-stamp">${stampSvg(place,{nue:2,erl:3,bam:6}[city],{date:shortDate(today())})}</div><p${own?' class="own-words"':''}></p>
    <div class="rvs-foot">${own?'<button type="button" data-note="drop">Убрать подпись</button>':linkTo(b.key,b.label)}<button type="button" data-open="sign">Подписать снимок</button></div>`;
  const p=back.querySelector('p');p.textContent=own?signed.text:knit(b.text);
  return back;
}
// Long texts get smaller letters until they fit above the bottom line.
function fitBack(back,least=12){
  const p=back.querySelector('p'),limit=()=>back.querySelector('.rvs-foot').offsetTop-4;
  p.style.fontSize='';
  for(let s=parseFloat(getComputedStyle(p).fontSize);s>least&&p.offsetTop+p.offsetHeight>limit();s-=.75)p.style.fontSize=s+'px';
  // Still too much for a small print: the breaks of short lines go, then the letters get smaller than 12 px.
  if(least>10&&p.offsetTop+p.offsetHeight>limit()){p.textContent=p.textContent.replace(/\s*\n\s*/g,' ');fitBack(back,9.5)}
}
function faceUp(){
  turned=false;g.classList.remove('flipped');front().classList.remove('turned');
  flip.classList.remove('on');flip.querySelector('span').textContent='Перевернуть';
}
async function turn(to){
  if(turning||to===turned)return;
  turning=true;hold('');level();
  const card=front(),d=to?1:-1,a=to?poses[0]:'rotate(1.4deg)',b=to?'rotate(1.4deg)':poses[0],v='perspective(1400px) ';
  g.classList.add('flipped');
  const back=to?fillBack(card):null;
  const go=(frames,ms,easing)=>{const m=tween(card,frames,ms,{easing});return m?m.finished.catch(()=>{}):null};
  await go([{transform:`${v}${a} rotateY(0deg)`},{transform:`${v}${a} rotateY(${90*d}deg)`}],250,'cubic-bezier(.5,0,.9,.6)');
  if(to){turned=true;card.classList.add('turned');flip.classList.add('on');flip.querySelector('span').textContent='Показать фото';fitBack(back)}
  else{turned=false;card.classList.remove('turned');flip.classList.remove('on');flip.querySelector('span').textContent='Перевернуть'}
  rest();say();
  await go([{transform:`${v}${b} rotateY(${-90*d}deg)`},{transform:`${v}${b} rotateY(${7*d}deg)`,offset:.68},{transform:`${v}${b} rotateY(0deg)`}],520,'cubic-bezier(.2,.7,.4,1)');
  if(!to)g.classList.remove('flipped');
  turning=false;
}
flip.onclick=()=>turn(!turned);
g.addEventListener('click',e=>{
  if(!e.target.closest('[data-note=drop]'))return;
  keepNote(null);fitBack(fillBack(front()));flip.focus({preventScroll:true});notice('Подпись убрана');
});
addEventListener('resize',()=>{if(turned)fitBack(front().querySelector('.rvs'))});
panels.sign={name:'Подписать снимок',caption:'Обложка',
  html:()=>`<h2 id="panel-title">Подписать снимок</h2><p class="panel-lead">Твой текст увидит на обороте фотографии тот, кто откроет ссылку.</p>
    <form id="sign-form" class="own-form"><label for="sign-city">Снимок</label><select id="sign-city">${cityMark.map(c=>`<option value="${c}" ${c===cityOf(which)?'selected':''}>${places[c]}</option>`).join('')}</select>
    <label for="sign-text">Текст, до ${maxNote} знаков</label><textarea id="sign-text" rows="5" maxlength="${maxNote}"></textarea><p class="sidenote" id="sign-left" aria-live="polite"></p>
    <div class="row-actions"><button class="primary" id="sign-copy">${icon('copy')}Скопировать ссылку</button><button type="button" class="plain" id="sign-look">${icon('flip')}Показать на снимке</button></div>
    <p role="status" id="sign-status"></p></form>
    <p class="sidenote">Текст записан в самой ссылке после знака #. На сервер он не отправляется, но прочитать его сможет каждый, у кого есть эта ссылка.${web?'':' Сейчас гид открыт с диска. Для отправки открой его по адресу сайта и сделай ссылку там.'}</p>`,
  mount(root){
    const text=root.querySelector('#sign-text'),city=root.querySelector('#sign-city'),left=root.querySelector('#sign-left'),status=root.querySelector('#sign-status');
    if(signed){text.value=signed.text;city.value=signed.city}
    const count=()=>{const n=maxNote-text.value.length;left.textContent=`${plural(n,'Остался','Осталось','Осталось')} ${n} ${plural(n,'знак','знака','знаков')}`};
    // The message stands right under the field, where a keyboard does not cover it.
    const ready=()=>{if(text.value.trim())return true;left.innerHTML='<b>Сначала напиши текст.</b>';if(!byFinger)text.focus();return false};
    text.oninput=()=>{count();status.textContent=''};count();
    root.querySelector('#sign-form').onsubmit=async e=>{
      e.preventDefault();if(!ready())return;
      const link=location.href.split('#')[0]+'#note='+packNote(city.value,text.value.trim());
      if(await writeClipboard(link)){status.textContent='Ссылка скопирована.';return}
      status.innerHTML='Браузер не дал скопировать. Выдели ссылку и скопируй её: <input readonly aria-label="Ссылка с подписью">';
      const field=status.querySelector('input');field.value=link;field.focus();field.select();
    };
    root.querySelector('#sign-look').onclick=()=>{
      if(!ready())return;
      keepNote({city:city.value,text:text.value.trim()});returnFocus=null;
      dialog.addEventListener('close',()=>setTimeout(()=>{
        const r=deck.getBoundingClientRect();
        if(r.top<$('#mast').offsetHeight||r.bottom>innerHeight)deck.scrollIntoView({block:'center'});
        reveal(city.value,true);
      },80),{once:true});dismiss();
    };
  }};
function reveal(city,over){
  const n=cards.findIndex(c=>c.dataset.place===city);
  if(n!==which)show(n);
  if(over&&turned){fitBack(fillBack(front()));say();flip.focus({preventScroll:true});return}
  if(over)setTimeout(()=>turn(true).then(()=>flip.focus({preventScroll:true})),n===which?120:760);
}
// Words that came with the link: #note=nue.…
function readNote(){
  const code=location.hash.match(/^#note=(.+)$/)?.[1],fresh=code&&unpackNote(code);
  if(fresh){
    keepNote(fresh);
    if(web)history.replaceState(null,'',cleanUrl());
  }else try{const old=JSON.parse(localStorage.getItem(noteKey));if(old&&cityMark.includes(old.city)&&typeof old.text==='string'&&old.text)signed={city:old.city,text:old.text.slice(0,maxNote*2)}}catch{}
  if(fresh&&fresh.city!=='nue')paint(cards.findIndex(c=>c.dataset.place===fresh.city));
  // Whoever opens such a link should see the words, so the photo turns over once it is in view.
  if(fresh)whenSeen(deck,()=>setTimeout(()=>turn(true),900),'0px 0px -30% 0px');
}

// ---------- The photographs that live ----------
const seasons={winter:'Зима',spring:'Весна',summer:'Лето',autumn:'Осень'};
// How each photo is cut, where its moon stands, where rings run over its water, and its own leaves:
// amt how much of them changes colour, a the dark ones, b the bright ones.
const looks={
  nue:{focusX:.47,focusY:.5,moon:[.33,.15],rings:[.22,.5,.74,.2]},
  erl:{town:1,horizon:'.4',snowy:'.5',lawn:'.2',water:[2,2,2,2],seasons:{winter:{},spring:{amt:.85,a:[.44,.22,.30],b:[1,.84,.91]},summer:{amt:.75,a:[.05,.11,.02],b:[.52,.68,.22]},autumn:{amt:.95,a:[.26,.09,.02],b:[1,.62,.16]}}},
  bam:{town:1,river:1,horizon:'.40',moon:[.4225,.052],water:[.64,.46,.90,.76],rings:[.70,.14,.57,.11],seasons:{winter:{},spring:{amt:.9,a:[.20,.17,.10],b:[.86,.90,.52]},summer:{amt:1,a:[.05,.09,.03],b:[.46,.56,.24]},autumn:{amt:.88,a:[.24,.10,.04],b:[.93,.63,.24]}}}
};
// The hour, the season and the rest are the same on all three.
const scene={},tray=$('.photo-acts');
let dialMoved=false;
const setAll=o=>{Object.assign(scene,o);for(const c in alive)alive[c].set(o);mark()};
function berlin(){
  const now=new Date(),f=o=>+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hourCycle:'h23',...o}).format(now);
  const h=f({hour:'numeric'})%24,month=f({month:'numeric'}),offset=(h-now.getUTCHours()+24)%24;
  const day=(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())-Date.UTC(now.getUTCFullYear(),0,0))/864e5;
  return {hour:h+now.getUTCMinutes()/60,season:['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][month-1],
    live:{decl:-23.44*Math.cos(2*Math.PI*(day+10)/365),noon:12+offset-11.08/15}};
}
const picture=src=>new Promise((ok,bad)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=bad;i.src=src});
const waking={};
const wake=city=>waking[city]??=bringUp(city).catch(()=>{delete waking[city]});
async function bringUp(city){
  const view=cards.find(c=>c.dataset.place===city).querySelector('.view'),still=view.querySelector('img');
  // A page opened from the disk may not read its own pictures, so there they come as text.
  if(!web)await need('art/photo-data');
  const [shot,map]=await Promise.all([web?(still.complete&&still.naturalWidth?still:picture(still.src)):picture(PHOTO_DATA[city][0]),picture(web?`art/mask-${city}.webp`:PHOTO_DATA[city][1]),need('living')]);
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');view.append(canvas);
  const one=await livingPhoto(canvas,shot,map,looks[city]).catch(()=>null);
  if(!one){canvas.remove();return false}
  canvas.addEventListener('webglcontextlost',()=>{canvas.remove();delete alive[city];if(!Object.keys(alive).length){$('#dial-open').hidden=dial.hidden=true;tray.classList.add('flat')}mark()},{once:true});
  alive[city]=one;rest();one.set({...scene});one.draw();
  requestAnimationFrame(()=>requestAnimationFrame(()=>canvas.classList.add('on')));
  $('#dial-open').hidden=false;tray.classList.remove('flat');
  if(held&&one===photo()){const by=held;hold('');if(by==='lamp'){dialMoved=true;setAll({live:null,hour:23.5});say()}else hold(by)}
  mark();
  return true;
}
const idle=()=>new Promise(go=>whenIdle(go));
// A new WebGL picture holds up everything that moves for a moment, so the first one comes after the opening.
// The pile goes on floating, that is too slow to show it.
const opened=()=>Promise.race([new Promise(go=>setTimeout(go,document.getAnimations?5000:3200)),
  ...(document.getAnimations?[Promise.all(document.getAnimations().filter(a=>a.animationName!=='float-in').map(a=>a.finished.catch(()=>{})))]:[])]);
async function wakeAll(){
  await opened();await idle();
  let calm=false;try{calm=localStorage.getItem(stillKey)==='1'}catch{}
  setAll({...berlin(),lit:countFor(state.id),still:calm});
  if(!await wake(cityOf(which))){tray.classList.add('flat');return}
  // The photos follow the clock until a season or an hour is chosen by hand.
  setInterval(()=>{if(!dialMoved&&!document.hidden)setAll(berlin())},60000);
  setInterval(()=>{
    const r=looks[cityOf(which)].rings;
    if(r&&!reduce()&&!document.hidden&&performance.now()-lastDrop>3500)photo()?.touch(r[0]+Math.random()*r[1],r[2]+Math.random()*r[3]);
  },3800);
  // The two below come one after the other. If the reader saves traffic, each one when it lies on top.
  if(!navigator.connection?.saveData)for(const c of cards){await idle();await wake(c.dataset.place)}
}
// Water, stars and snow can be stopped, the choice is remembered.
const stillKey='franken-postkarte.v1.still';
// The button under the hours names the city that lies on top.
const nowHere=()=>{const b=dial.querySelector('[data-now]');if(b)b.textContent='Как сейчас '+cityIn[cityOf(which)]};
const dial=$('#dial'),clockText=h=>`${Math.floor(h)%24}:${pad(Math.floor(h%1*60))}`;
let knob=0;
function drawDial(atOnce){
  const one=photo()||Object.values(alive)[0],hour=dial.querySelector('#dial-hour');if(!one||!hour)return;
  const s=one.state,from=+hour.value,begun=performance.now();
  dial.querySelectorAll('[data-season]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.season===s.season)));
  dial.querySelector('output').textContent=`${seasons[s.season]}, ${clockText(s.hour)}`;
  const still=dial.querySelector('[data-still]');if(still)still.textContent=s.still?'Включить движение':'Остановить движение';
  // The knob runs to a new hour as fast as the light changes. Under a finger it is there already.
  const run=now=>{
    const k=atOnce||reduce()||from===s.hour?1:Math.max(0,Math.min(1,(now-begun)/420));
    hour.value=from+(s.hour-from)*(1-(1-k)**3);if(k<1)knob=requestAnimationFrame(run);
  };
  cancelAnimationFrame(knob);run(begun);hour.setAttribute('aria-valuetext',clockText(s.hour));
  hour.style.setProperty('--sky',`linear-gradient(90deg,${Array.from({length:25},(_,i)=>one.skyAt(i)).join()})`);
}
async function setPhoto(o,moved=true){
  dialMoved=moved;hold('');
  setAll({live:null,...o});drawDial();say();
  while(turning)await new Promise(requestAnimationFrame);
  if(turned)await turn(false);
}
$('#dial-open').onclick=e=>{
  const open=dial.hidden;dial.hidden=!open;e.currentTarget.setAttribute('aria-expanded',String(open));
  if(!dial.firstChild)dial.innerHTML=`<div class="row"><div class="chips" role="group" aria-label="Время года">${Object.entries(seasons).map(([k,v])=>`<button type="button" data-season="${k}">${v}</button>`).join('')}</div><output></output></div>
    <input type="range" id="dial-hour" min="0" max="23.75" step="0.25" aria-label="Время суток"><div class="row"><button type="button" class="bare" data-now></button>${reduce()?'':'<button type="button" class="bare" data-still></button>'}</div>`;
  nowHere();if(open){drawDial(true);dial.scrollIntoView({block:'nearest',behavior:reduce()?'auto':'smooth'})}
};
dial.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.season)setPhoto({season:b.dataset.season});
  else if(b.dataset.still!==undefined){const still=!scene.still;try{localStorage.setItem(stillKey,still?'1':'')}catch{}setAll({still});drawDial()}
  else setPhoto(berlin(),false);
});
dial.addEventListener('input',e=>setPhoto({hour:+e.target.value}));

// ---------- The note with the date ----------
function memo(){
  const now=today(),mine=eventList().filter(e=>e.memo&&forRoute(e)),near=mine.filter(e=>e.date>=now),first=near[0],box=$('#memo');
  // A payment that has begun and is not over yet must not make way for the next date.
  const open=mine.find(e=>e.during&&e.date<now&&now<=e.end);
  const same=first?near.filter(e=>e.date===first.date).slice(0,2):[],n=first?Math.round((Date.parse(first.date)-Date.parse(now))/864e5):0,step=firstPending();
  const due=drafts.filter(d=>letterDue(d.id)).sort((a,b)=>state.sent[a.id].localeCompare(state.sent[b.id]))[0];
  const left=n===1?'завтра':`через ${n} ${plural(n,'день','дня','дней')}`,when=first&&(n?`Дальше <b>${first.soft&&first.label?first.label.toLowerCase():dateText(first.date)}</b>, ${left}: `:'<b>Сегодня:</b> ');
  box.innerHTML=`<p class="memo-day">Сегодня ${dateText(now)}</p>${open?`<p>До <b>${dateText(open.end)}</b> ${open.during}.</p>`:''}<p>${first?when+same.map(e=>e.memo).join(' и ')+'.':'Дат впереди больше нет.'} <button data-go="calendar">Календарь</button></p>
    ${state.chosen&&step>=0?`<p>В плане шаг ${step+1} из 8: ${makeSteps(profile(state.id))[step].title.replace(/^./,c=>c.toLowerCase())}. <button data-go="plan">Открыть</button></p>`:''}${due?`<p>Письмо отправлено ${dateText(state.sent[due.id])}, ответа пока нет. <button data-open="follow">Спросить, дошло ли</button></p>`:''}`;
}

// ---------- The paper plane ----------
// Points of the path and the angle of the plane, measured once: reading them from the SVG took a phone about 0.2 s.
const track=[[4,20,63],[12.3,24.6,61],[20.9,28.8,58],[29.6,32.6,55],[38.6,35.9,52],[47.7,38.6,48],[57,40.7,43],[66.5,41.9,37],[76,42,29],[85.3,40.4,16],[93.7,35.9,-10],[98,27.6,-49],[96.9,18.3,-76],[91.5,10.6,-119],[82.6,12,-183],[76.6,19.3,-209],[73.4,28.2,-225],[72.7,37.7,-240],[74.4,47,-255],[78.3,55.7,-268],[84,63.4,-279],[90.9,69.9,-288],[98.7,75.4,-295],[107,80,-301],[115.8,83.8,-306],[124.8,86.8,-311],[134.1,88.8,-319],[143.6,89.4,-328],[153.1,88.6,-336],[162.4,86.4,-344],[171.3,83.1,-351],[179.8,78.9,-356],[188,74,-360]];
let flying=null;
function launch(delay=0){
  if(reduce()||!$('.trail').getBoundingClientRect().width||flying?.playState==='running')return;
  const ease={easing:'cubic-bezier(.31,.03,.33,1)',delay};
  flying=tween($('.plane'),track.map(([x,y,a],i)=>({transform:`translate(${x}px,${y}px) rotate(${a}deg) scale(${.54+.46*i/32})`,opacity:Math.min(1,i/3)})),1470,ease);
  tween($('#route-ink'),[{strokeDashoffset:1},{strokeDashoffset:0}],1470,ease);
}

// ---------- Start ----------
readNote();paint(which);
// In a tab that already shows the guide such a link changes only the address.
if(web)addEventListener('hashchange',()=>{if(location.hash.startsWith('#note=')){scrollTo({top:0,behavior:'instant'});location.reload()}});
memo();
document.addEventListener('plan',()=>{setAll({lit:countFor(state.id)});if(held)say();memo()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)memo()});
whenSeen($('.trail'),()=>launch(300));
const start=$('.cover-actions .primary');
start.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')launch()});
start.addEventListener('focus',()=>launch());
// The living photos start after everything else has arrived.
if(document.readyState==='complete')wakeAll();else addEventListener('load',wakeAll,{once:true});
// The page for signing a photo exists only now, so its address is read again.
if(location.hash==='#open-sign')openFromUrl();
// Everything is in its place, the opening begins with the next free frame.
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('waiting')));
return {show,hold,turn,memo,get photo(){return photo()}};
})();
