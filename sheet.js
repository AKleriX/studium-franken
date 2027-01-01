// Two pages of the drawer: the sheet of 22 stamps with its table, and «Пришёл отказ».
(()=>{
'use strict';
const up=t=>t[0].toUpperCase()+t.slice(1);
// A number stays on one line with its unit or month, a paragraph with its sign and its law, a range of hours in one piece.
const ties=new RegExp(`(\\d) (?=€|\\d{3}\\b|абз|VwGO|AGVwGO|AufenthG|Bay|${monthNames.join('|')})|(§|Art\\.|абз\\.) `,'g');
const tie=t=>t.replace(ties,'$1$2&nbsp;').replace(/(\d)–(?=\d)/g,'$1–&#8288;');
// The second half of a double click or a double tap does nothing on these pages.
dialog.addEventListener('click',e=>{if(twice&&e.target.closest('.sheet-root,.sheet-no')){e.preventDefault();e.stopPropagation()}},true);

// ---------- The sheet of stamps ----------
// «DSH-2» carries an invisible sign that keeps it on one line.
const level=(...list)=>p=>list.includes(facts[p.id].level.replace('\u2060',''));
const onlyFee=p=>facts[p.id].per==='взнос за семестр';
const sieves=[
  {key:'money',name:'Деньги',list:[['job','Зарплата',p=>p.group==='job'],['fee','Только взнос',onlyFee],['tuition','Плата за учёбу',p=>p.group!=='job'&&!onlyFee(p)]]},
  {key:'german',name:'Немецкий',list:[['none','Не нужен',level('не нужен')],['b2','B2',level('B2')],['c1','C1 или DSH-2',level('C1','DSH-2')],['ask','Уточнить',level('уточнить')]]},
  {key:'due',name:'Подача',list:[['known','Дата известна',p=>!!facts[p.id].iso],['open','Дату уточнить',p=>!facts[p.id].iso]]},
  {key:'city',name:'Город',list:Object.entries(places).map(([id,name])=>[id,name,p=>p.cities.includes(id)])}
];
// The filters and the routes to compare are remembered until the site is closed, the stamp that is out until the drawer is closed.
let sieve={},unfolded=false,picks=[],out='',leftBy='',inTable=false,under=0;
const passes=p=>sieves.every(({key,list})=>!sieve[key]||list.find(x=>x[0]===sieve[key])[2](p));

const isMine=p=>state.chosen&&p.id===state.id;
const topicOf=p=>topics.find(t=>t.id===p.topic);
// The colour follows the place in the sheet, so routes with the same picture still look different.
const ink=p=>INKS[programs.indexOf(p)%8];
const picture=p=>topicOf(p)?`<img src="art/${topicOf(p).img}.webp" width="512" height="512" loading="lazy" decoding="async" alt="">`:placeSvg(placeById('schloss'));
// The stamp in small has the edge of the stamps in the album.
const mini=p=>`<svg class="sheet-mini" viewBox="0 0 76 92" aria-hidden="true"><path d="${EDGE}" fill="#5a233d" fill-opacity=".3" transform="translate(0 1.7)"/><path d="${EDGE}" fill="#fffefb" stroke="#331f2833" stroke-width=".8"/><rect x="7" y="7" width="62" height="78" rx="1" fill="${ink(p)}"/>${topicOf(p)?`<image href="art/${topicOf(p).img}.webp" x="9" y="17" width="58" height="58"/>`:placeSvg(placeById('schloss'),'x="11" y="17" width="54" height="58"')}</svg>`;
// No short word is left at the end of a line, and a long one that does not fit breaks where it should.
const label=t=>t.replace('TH ','TH&nbsp;').replace(/ (в|и) /g,' $1&nbsp;').replace(/Слухо|Медстрахо|Востоко|Профессио/,'$&&shy;');
const due=f=>!f.iso?'Срок уточни':(f.iso<today()?'Срок был ':'До ')+dateText(f.iso);
const choose=(p,look,text)=>isMine(p)?`<button type="button" class="${look}" data-go="plan">${icon('compass')}К моему плану</button>`:
  `<button type="button" class="${look}" data-go="plan" data-profile="${p.id}" aria-label="${text}. ${p.name}">${icon('compass')}${text}</button>`;
const checkedLine=`Данные от ${checkedOn}. Перед подачей сверь условия по ссылкам.`;
function notes(p){
  const n=countFor(p.id),list=[];
  if(isMine(p))list.push('<b class="sheet-here">Твой маршрут</b>');
  if(ownCount(p.id)||isMine(p)&&n)list.push(`<b>${n} из 8</b>`);
  if(state.no[p.id])list.push('<b>Отказ</b>');
  if(outcomes[state.end[p.id]])list.push(`<b>${outcomeText(state.end[p.id],p.id)}</b>`);
  return list.length?`<p class="sheet-notes">${list.join('')}</p>`:'';
}
function stamp(p){
  const f=facts[p.id],open=out===p.id;
  return `<li class="sheet-cell${isMine(p)?' sheet-mine':''}${open?' sheet-loose sheet-out':''}" data-stamp="${p.id}" ${passes(p)?'':'hidden'}><div class="sheet-face" style="--ground:${ink(p)}">
    <h4><button type="button" class="sheet-take" aria-expanded="${open}">${label(p.name)}</button></h4>
    <p class="sheet-sum">${f.sum==='?'?`<b class="wordy">${up(f.per)}</b>`:`<b>${f.sum}</b> ${f.per}`}</p>
    <div class="sheet-pic">${picture(p)}${notes(p)}</div>
    <p class="sheet-facts"><span>${p.cities.map(c=>places[c]).join(', ')}</span><span>${up(levelText(f))}</span><span${f.iso?' class="known"':''}>${/^Старт/.test(p.when)&&!f.iso?p.when.split(',')[0]:due(f)}</span></p>
    <label class="sheet-pick"><input type="checkbox" ${picks.includes(p.id)?'checked':''} aria-label="Сравнить. ${p.name}"><span aria-hidden="true">Сравнить</span></label>
  </div></li>${open?slip(p):''}`;
}
// What unfolds under the row of a stamp.
function slip(p){
  return tie(`<li class="sheet-open"><div><div class="sheet-slip" style="--ground:${ink(p)}"><h5>${label(p.name)}</h5>
    <div class="row-actions">${choose(p,'primary','Выбрать этот маршрут')}${topicOf(p)?`<button type="button" class="plain" data-open="${p.topic}">Подробнее о направлении</button>`:''}</div>
    ${factCard(p)}<button type="button" class="bare" data-home>Вернуть марку в лист</button></div></div></li>`);
}
function sheetPage(){
  const chip=(key,value,text)=>`<button type="button" data-sieve="${key}" data-value="${value}">${text}</button>`;
  return `<h2 id="panel-title">Лист марок: <em>22 маршрута</em></h2>
    <p class="panel-lead">На каждой марке плата или зарплата, город, уровень немецкого и последний день подачи или день старта. Нажми на марку, чтобы открыть условия.</p>
    <div class="sheet-root sheet-all">
      <div class="sheet-tools"><button type="button" class="plain" data-unfold aria-expanded="${unfolded}" aria-controls="sheet-sieves"><span></span>${icon('chevron')}</button>
        <div class="sheet-sieves" id="sheet-sieves">${sieves.map(({key,name,list})=>`<div role="group" aria-label="${name}"><b aria-hidden="true">${name}</b><div>${chip(key,'','Все')}${list.map(([value,text])=>chip(key,value,text)).join('')}</div></div>`).join('')}</div>
        <p class="sheet-count"><span role="status"></span><button type="button" class="bare" data-reset>Сбросить</button></p></div>
      <p class="sr" role="status" data-said></p>
      <div class="sheet-mat"><div class="sheet-paper">${Object.keys(routeGroups).map(k=>`<section><h3>${label(routeGroups[k])}</h3><ul>${programs.filter(p=>p.group===k).map(stamp).join('')}${'<li class="sheet-blank" aria-hidden="true"></li>'.repeat(3)}</ul></section>`).join('')}
        <div class="sheet-none" hidden><p>С такими условиями маршрутов нет.</p><button type="button" class="plain" data-reset>Сбросить</button></div>
        <p class="sheet-imprint">${checkedLine}</p></div></div>
      <div class="sheet-bar" hidden><p><b></b> <span></span></p><div class="sheet-tray"></div><button type="button" class="bare" data-clear>Очистить</button><button type="button" class="primary" data-compare>Сравнить</button></div>
    </div>`;
}
// The outline of a torn stamp, w by h, with half a hole every p pixels: exactly where the round background of the sheet puts them.
function outline(w,h,p){
  const r=p/3,bite=(x,y)=>`A${r} ${r} 0 0 0 ${x} ${y}`;
  const holes=side=>{const n=Math.round(side/p)+1,step=(side+p)/n;return Array.from({length:n-2},(_,k)=>(k+1.5)*step-p/2)};
  const x=holes(w),y=holes(h);
  return `M${r} 0${x.map(c=>`H${c-r}${bite(c+r,0)}`).join('')}H${w-r}${bite(w,r)}${y.map(c=>`V${c-r}${bite(w,c+r)}`).join('')}V${h-r}${bite(w-r,h)}`+
    `${x.reverse().map(c=>`H${c+r}${bite(c-r,h)}`).join('')}H${r}${bite(0,h-r)}${y.reverse().map(c=>`V${c+r}${bite(0,c-r)}`).join('')}V${r}${bite(r,0)}z`;
}
function mountSheet(root){
  const box=root.querySelector('.sheet-root'),$=s=>box.querySelector(s),$$=s=>Array.from(box.querySelectorAll(s));
  const paper=$('.sheet-paper'),bar=$('.sheet-bar'),tray=$('.sheet-tray'),cells=$$('.sheet-cell'),head=dialog.querySelector('.panel-top');
  const said=t=>{$('[data-said]').textContent=t};
  // The focus goes to the filters if a filter has hidden the stamp it belongs to.
  const land=el=>[el,$('[data-unfold]'),$('[data-sieve]')].find(x=>x?.offsetWidth).focus({preventScroll:true});

  // ---- Size: the places left over in a row are crossed out, as on old German sheets
  function fit(){
    const pane=$('.sheet-paper section:not([hidden]) ul'),across=pane?getComputedStyle(pane).gridTemplateColumns.split(' ').length:1;
    $$('.sheet-paper ul').forEach(ul=>{
      const rest=ul.querySelectorAll('.sheet-cell:not([hidden])').length%across;
      ul.querySelectorAll('.sheet-blank').forEach((b,i)=>{b.hidden=!rest||i>=across-rest});
    });
    box.style.setProperty('--sheet-bar',bar.offsetHeight+'px');
    if(out)cut($('.sheet-out'));
  }
  function cut(cell){
    const size=getComputedStyle(cell),pitch=parseFloat(getComputedStyle(document.documentElement).fontSize)/2;
    cell.firstElementChild.style.setProperty('--torn',`path("${outline(parseFloat(size.width),parseFloat(size.height),pitch)}")`);
  }

  // ---- Filters
  function drawSieves(){
    const n=cells.filter(c=>!c.hidden).length,used=Object.values(sieve).filter(Boolean).length;
    $$('[data-sieve]').forEach(b=>b.setAttribute('aria-pressed',String((sieve[b.dataset.sieve]||'')===b.dataset.value)));
    $$('.sheet-paper section').forEach(s=>{s.hidden=!s.querySelector('.sheet-cell:not([hidden])')});
    $('[data-unfold] span').textContent='Фильтры'+(used?': '+used:'');
    $('.sheet-count [role]').innerHTML=`<span class="sr">Показано </span><b>${n}</b> из ${programs.length}`;
    $('.sheet-count [data-reset]').style.visibility=used?'':'hidden';
    $('.sheet-none').hidden=n>0;
    fit();
  }
  function sift(change){
    const move=!reduce(),was=move?cells.map(c=>c.getBoundingClientRect()):[];
    cells.forEach(stop);
    if(out)putBack($('.sheet-out'));
    Object.assign(sieve,change);
    cells.forEach(c=>{c.hidden=!passes(profile(c.dataset.stamp))});
    drawSieves();
    if(!move)return;
    const now=cells.map(c=>c.getBoundingClientRect());
    cells.forEach((c,i)=>{
      const a=was[i],b=now[i];
      if(c.hidden||!visible(b)&&!visible(a))return;
      if(!a.width)tween(c,[{opacity:0,transform:'translateY(1rem) scale(.96)'},{opacity:1,transform:'none'}],340,{delay:60});
      else if(Math.abs(a.left-b.left)+Math.abs(a.top-b.top)>1)tween(c,[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],440);
    });
  }

  // ---- One stamp is taken out
  // gently: the slip folds up. Otherwise it is gone at once, because something else takes its place.
  function putBack(cell,gently=false){
    const face=cell.firstElementChild,sheet=cell.nextElementSibling,from=getComputedStyle(face).transform,tall=sheet.offsetHeight;
    out='';stop(face);stop(sheet);box.style.minHeight='';
    cell.classList.remove('sheet-out');cell.querySelector('.sheet-take').setAttribute('aria-expanded','false');
    whenDone(tween(face,[{transform:from},{transform:'none'}],340,{easing:spring}),()=>cell.classList.remove('sheet-loose'));
    vanish(sheet,gently?tween(sheet,[{height:tall+'px'},{height:'0px'}],280):null);
  }
  function take(cell){
    const old=$('.sheet-out');
    if(cell===old){putBack(cell,true);return}
    const p=profile(cell.dataset.stamp),face=cell.firstElementChild,y=cell.getBoundingClientRect().top,earlier=$$('.sheet-open');
    cell.insertAdjacentHTML('afterend',slip(p));
    if(old)putBack(old);
    earlier.forEach(x=>x.remove());
    // A slip above this row may have gone. The pressed stamp stays where it is on the screen.
    dialog.scrollTop+=cell.getBoundingClientRect().top-y;
    const sheet=cell.nextElementSibling,tall=sheet.offsetHeight;
    out=p.id;markWords(sheet);stop(face);cut(cell);
    cell.classList.add('sheet-loose','sheet-out');cell.querySelector('.sheet-take').setAttribute('aria-expanded','true');
    // The right side comes off first, then the stamp drops a little below its place.
    tween(face,[{transform:'perspective(50rem) translate3d(0,0,0) rotateY(0deg) rotate(0deg)'},
      {transform:'perspective(50rem) translate3d(-.2rem,-.1rem,1.6rem) rotateY(-19deg) rotate(2deg)',offset:.4,easing:'cubic-bezier(.45,.05,.3,1)'},
      {transform:'perspective(50rem) translate3d(0,2rem,0) rotateY(0deg) rotate(-4deg)'}],480,{easing:'cubic-bezier(.3,.6,.5,1)'});
    // The page already has its final height while the slip unfolds, so it can scroll at the same time.
    box.style.minHeight=box.offsetHeight+'px';
    whenDone(tween(sheet,[{height:'0px'},{height:tall+'px'}],440),()=>{box.style.minHeight=''});
    // A part of the slip has to show. If there is room, the stamp stays in view as well.
    const r=cell.getBoundingClientRect(),room=dialog.clientHeight-(bar.hidden?0:bar.offsetHeight),top=r.top-head.offsetHeight-12;
    const need=share=>r.bottom+Math.min(tall,room*share)-room;
    const way=Math.max(need(.34),Math.min(Math.max(need(.62),0),top));
    if(way)dialog.scrollBy({top:way,behavior:reduce()?'auto':'smooth'});
  }
  // The button at the end of the slip: the rows below stay where they are, the row of the stamp comes down to them.
  function takeHome(){
    const cell=$('.sheet-out');
    // The stamp is back already and its slip is folding up.
    if(!cell)return;
    const y=dialog.scrollTop-cell.nextElementSibling.offsetHeight;
    putBack(cell);
    dialog.scrollTop=y;
    // On a small screen the top of the stamp would end up under the head of the drawer.
    dialog.scrollTop-=Math.max(0,head.getBoundingClientRect().bottom+8-cell.getBoundingClientRect().top);
    cell.querySelector('.sheet-take').focus({preventScroll:true});
  }

  // ---- Up to three routes for the table
  const tick=id=>$(`[data-stamp="${id}"] input`);
  function drawBar(full=false){
    const away=picks.length<2;
    stop(bar);
    if(away&&!bar.hidden)tween(bar,[{visibility:'visible',transform:'none'},{visibility:'visible',transform:`translateY(${bar.offsetHeight}px)`}],220);
    bar.hidden=away;
    // The hint to choose one more is gone at once, it would lie on the bar.
    if(!bar.hidden){const n=document.getElementById('notice');n.classList.remove('visible');n.getAnimations?.().forEach(a=>a.finish())}
    bar.querySelector('b').textContent=full?'Больше трёх нельзя.':`Выбрано ${picks.length} из 3`;
    bar.querySelector('span').textContent=full?'Убери один маршрут.':'';
    // Only what has changed is drawn. The stamps that stay keep their pictures and move up.
    const old=[...tray.querySelectorAll('button')],stay=old.filter(b=>picks.includes(b.dataset.drop)),less=!away&&stay.length<old.length,was=less?stay.map(b=>b.offsetLeft):[];
    old.forEach(b=>{if(!stay.includes(b))b.remove()});
    tray.querySelectorAll('i').forEach(i=>i.remove());
    picks.map(profile).forEach(p=>{if(!tray.querySelector(`[data-drop="${p.id}"]`))tray.insertAdjacentHTML('beforeend',`<button type="button" data-drop="${p.id}" aria-label="Убрать из сравнения. ${p.name}"><span class="sheet-fly">${mini(p)}</span>${icon('close')}</button>`)});
    tray.insertAdjacentHTML('beforeend','<i></i>'.repeat(3-picks.length));
    was.map((x,i)=>x-stay[i].offsetLeft).forEach((by,i)=>{if(by)tween(stay[i],[{transform:`translateX(${by}px)`},{transform:'none'}],240)});
  }
  function pick(id,on){
    if(on&&picks.length===3){
      tick(id).checked=false;
      drawBar(true);said('');setTimeout(()=>said(bar.querySelector('p').textContent));
      return;
    }
    const late=bar.hidden;
    picks=on?[...picks,id]:picks.filter(x=>x!==id);
    tick(id).checked=on;
    drawBar();
    if(on&&picks.length===1)notice('Отметь ещё один маршрут, чтобы сравнить');
    else said(`Выбрано ${picks.length} из 3`);
    if(!on||bar.hidden)return;
    // The chosen stamp flies to its place in the bar. With the second one the bar itself comes up, but it must not carry the stamps along.
    const rise=late?bar.offsetHeight:0,lift=(el,y)=>tween(el,[{transform:`translateY(${y}px)`},{transform:'none'}],320);
    // Everything is measured first, then everything moves.
    (late?picks:[id]).map(x=>{
      const place=bar.querySelector(`[data-drop="${x}"]`);
      return {place,a:$(`[data-stamp="${x}"] .sheet-pic`).getBoundingClientRect(),b:place.firstElementChild.getBoundingClientRect()};
    }).filter(f=>visible(f.a)).forEach(({place,a,b},i)=>{
      const [goal,cross]=place.children,delay=i*90;
      const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2,big=a.height/b.height;
      tween(goal,[{transform:`translate(${dx}px,${dy}px) rotate(-6deg) scale(${big})`,easing:'ease-out'},{transform:`translate(${dx*.8}px,${dy-26}px) rotate(-12deg) scale(${big})`,offset:.3,easing:'cubic-bezier(.5,0,.25,1)'},{transform:'none'}],640,{easing:'linear',delay});
      tween(cross,[{opacity:0},{opacity:1}],160,{delay:delay+560});
      if(rise)lift(place,-rise);
    });
    if(rise)lift(bar,rise);
  }
  // The table is a step in the history of the drawer: the back gesture of a phone leads to the sheet, not out of the drawer.
  // A step added or taken while the drawer is closing would lead off the site later.
  function openTable(){
    if(closing||going)return;
    chain=[...chain,{id:'routes',pos:Math.round(dialog.scrollTop),compare:picks}];
    if(web)history.pushState({guide:'routes',chain},'','#open-routes');
    showPanel('routes');
  }

  box.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(b.classList.contains('sheet-take'))take(b.closest('li'));
    else if(d.home!==undefined)takeHome();
    else if(d.sieve)sift({[d.sieve]:d.value});
    else if(d.reset!==undefined){sift({money:'',german:'',due:'',city:''});land()}
    else if(d.unfold!==undefined){unfolded=!unfolded;b.setAttribute('aria-expanded',String(unfolded))}
    else if(d.drop){
      const i=picks.indexOf(d.drop);
      pick(d.drop,false);
      land(bar.hidden?tick(d.drop):bar.querySelectorAll('[data-drop]')[Math.min(i,1)]);
    }
    else if(d.clear!==undefined){
      const last=tick(picks[picks.length-1]);
      picks.forEach(id=>{tick(id).checked=false});picks=[];
      drawBar();said('Выбор очищен');land(last);
    }
    else if(d.compare!==undefined)openTable();
    else if(d.open)leftBy=d.open;
  });
  box.addEventListener('change',e=>{
    const t=e.target,li=t.closest('.sheet-pick')&&t.closest('li');
    if(!li)return;
    // The tick is painted at once, the bar and the flight start right after that frame.
    const go=()=>{if(box.isConnected)pick(li.dataset.stamp,t.checked)};
    if(t.checked&&picks.length<3)requestAnimationFrame(()=>setTimeout(go));else go();
  });
  drawBar();drawSieves();
  let width=0;
  if('ResizeObserver' in window)new ResizeObserver(([e])=>{
    if(e.contentRect.width===width)return;
    width=e.contentRect.width;requestAnimationFrame(()=>{if(paper.isConnected)fit()});
  }).observe(paper);
  // Back from the table or from a page that was opened here: the focus returns to the button that led away.
  const again=inTable?bar.querySelector('.primary'):leftBy&&$(`.sheet-open [data-open="${leftBy}"]`);
  inTable=false;leftBy='';
  if(again)setTimeout(()=>{if(visible(again.getBoundingClientRect()))again.focus({preventScroll:true})});
}

// ---------- The table ----------
const compared=()=>(chain[chain.length-1]?.compare||[]).map(profile).filter(Boolean);
const rows=[
  ['money','Деньги',f=>f.sum==='?'?'Зарплата':priceText(f)],['german','Немецкий',f=>f.level==='уточнить'?'':up(levelText(f))],['english','Английский'],['deadline','Подача',f=>f.iso?due(f):''],
  ['start','Начало'],['length','Длительность'],['where','Где'],['stop','Что может остановить'],['change','Что с этим сделать']
];
function tablePage(list){
  const cell=(p,key,short)=>{
    const f=facts[p.id],first=short?.(f)||'',mark=f.open.includes(key)?'<i class="unsure">уточнить</i>':'';
    const text=f[key];
    return `<td><b class="sheet-who" style="--ground:${ink(p)}">${p.name}</b>${first||mark?`<p class="sheet-short">${tie(first)} ${mark}</p>`:''}<p>${text?tie(up(text)):'Не указано'}</p></td>`;
  };
  return `<h2 id="panel-title">Сравнение маршрутов</h2>
    <div class="sheet-root"><table class="sheet-table"><thead><tr><td></td>${list.map(p=>`<th scope="col"><div>${mini(p)}<b>${label(p.name)}</b>${choose(p,'plain','Выбрать')}</div></th>`).join('')}</tr></thead>
      <tbody>${rows.filter(([key])=>list.some(p=>facts[p.id][key])).map(([key,name,short])=>`<tr><th scope="row">${name}</th>${list.map(p=>cell(p,key,short)).join('')}</tr>`).join('')}</tbody></table>
      <p class="sidenote">${checkedLine}</p>
      <button type="button" class="plain sheet-back" data-back>${icon('back')}Назад к листу</button></div>`;
}
panels.routes.html=()=>{const list=compared();return list.length>1?tablePage(list):sheetPage()};
panels.routes.mount=root=>{
  if(!root.querySelector('.sheet-table')){mountSheet(root);return}
  inTable=true;under=chain[chain.length-1].pos;picks=compared().map(p=>p.id);
  dialog.querySelector('.panel-caption').lastElementChild.textContent='Сравнение маршрутов';
  root.querySelector('[data-back]').onclick=()=>{if(!closing)back.click()};
};
// The core sees one page in two steps of the history and would leave it as it is.
if(web)addEventListener('popstate',()=>{
  if(current!=='routes'||!dialog.open||closing)return;
  const table=compared().length>1;
  if(table!==inTable)showPanel('routes',table?0:under,!table);
});
dialog.addEventListener('close',()=>{out='';leftBy='';inTable=false});

// ---------- «Пришёл отказ» ----------
// Plain on purpose: the deadline first, no stamps, nothing moves.
const unsaved={};
let about='';
// The same day of the next month, or its last day if that month is shorter.
function monthLater(iso){
  const [y,m,d]=iso.split('-').map(Number),end=new Date(Date.UTC(y,m+1,0)).getUTCDate();
  return new Date(Date.UTC(y,m,Math.min(d,end))).toISOString().slice(0,10);
}
const isUni=p=>p.cat==='uni';
// On the route «stay» the university refuses more time, not a place.
const reasonsFor=(p,why)=>Object.keys(reasons).filter(k=>p.id!=='stay'||k===why||!['language','full'].includes(k));
const opens=(id,text)=>`<button type="button" data-open="${id}">${text}</button>`;
const advice={
  language:()=>['Спроси, какого сертификата или результата не хватило. Даты экзаменов есть в календаре.',opens('german','Экзамены B2')+'<button type="button" data-go="calendar">Календарь</button>'],
  papers:p=>['Спроси, какой документ не приняли и можно ли его дослать.',p.group==='bam'?opens('apply','Как подать заявку в Бамберг'):isUni(p)?'':linkTo('beratung2','Оценка аттестата')],
  full:()=>['Спроси, есть ли список ожидания и когда следующий приём.',''],
  date:p=>[p.id==='stay'?'Спроси в Prüfungsamt, примут ли заявление после срока.':'Когда следующий приём, смотри в условиях маршрута.</p><p>'+facts[p.id].deadline,''],
  visa:()=>['Это отдельное решение ведомства со своим сроком. Иск сам по себе его не приостанавливает (§ 84 абз. 1 AufenthG), для этого в суд подают ещё и срочное заявление (§ 80 абз. 5 VwGO). Возьми консультацию до конца срока.',linkTo('law84','§ 84 AufenthG')+linkTo('vwgo80','§ 80 VwGO')+linkTo('beratung0','Юридическая консультация')+opens('visa','Смена программы и ВНЖ')],
  unknown:()=>['Попроси назвать причину письменно.','']
};
// While the year is being typed, the field already gives 0002, 0020 and 0202.
const earliest='2026-01-01',latest='2030-12-31',real=d=>d>=earliest&&d<=latest;
const dateField=(key,name,x,limit)=>`<div class="sheet-date"><label for="sheet-${key}">${name}</label><input type="date" id="sheet-${key}" min="${earliest}" max="${limit}" value="${x[key]||''}" aria-describedby="sheet-${key}-wrong"><p class="sheet-wrong" id="sheet-${key}-wrong" hidden></p></div>`;
function refusalForm(){
  const p=profile(about),x=unsaved[about]||state.no[about]||{},uni=isUni(p);
  const last=dateField('last','Последний день для обжалования',x,latest),hint='<div role="status" data-hint></div>';
  const marked=programs.filter(q=>q.id===about||q.id===state.id||ownCount(q.id)||state.no[q.id]||state.end[q.id]);
  const option=q=>`<option value="${q.id}" ${q.id===about?'selected':''}>${q.name}</option>`;
  const far=q=>q.topic===p.topic?1:q.group===p.group?2:3;
  const others=programs.filter(q=>q.id!==about&&!state.no[q.id]&&(ownCount(q.id)||far(q)<3)).sort((a,b)=>ownCount(b.id)-ownCount(a.id)||far(a)-far(b)).slice(0,3);
  return tie(`<p class="panel-lead">Маршрут «${p.name}». Сначала срок, потом причина и другие маршруты.</p>
    ${marked.length>1||!state.chosen?`<label class="route-label"><span>Маршрут</span><span class="route-box"><select id="sheet-route">${state.chosen?marked.map(option).join(''):Object.keys(routeGroups).map(k=>`<optgroup label="${routeGroups[k]}">${programs.filter(q=>q.group===k).map(option).join('')}</optgroup>`).join('')}</select>${icon('chevron')}</span></label>`:''}
    <form novalidate>
      <section><h3>Срок</h3>
        ${uni?`<p>В конце решения найди раздел <b lang="de">Rechtsbehelfsbelehrung</b>. Там написано, в какой срок и ${p.id==='stay'?'куда обращаться: сначала в вуз или сразу в суд':'в какой суд можно обратиться'}. Обычно это один месяц со дня, когда решение тебе сообщили (§ 74 VwGO).</p>
        <p>Если такого раздела нет или в нём ошибка, срок составляет один год (§ 58 VwGO).${p.id==='stay'?'':' В Баварии отказ в приёме обычно сразу оспаривают иском в административном суде, предварительной жалобы нет (Art. 12 AGVwGO).'}</p>
        ${references([['vwgo74','§ 74 VwGO'],['vwgo58','§ 58 VwGO'],...(p.id==='stay'?[]:[['agvwgo12','Art. 12 AGVwGO']])])}`:
        `<p>Работодатель или частная школа отказывает обычным письмом, без раздела об обжаловании. Спросить о причине и о следующем наборе можно в ответе на это письмо. Если отказало миграционное ведомство, выбери ниже причину «${reasons.visa}»: у его решения есть срок обжалования.</p>`}
        <div class="sheet-dates">${dateField('date','Когда пришло письмо или уведомление о решении',x,today())}${uni?last:''}</div>${uni?hint+`<p>Срок идёт, даже если ты ещё не открыла решение. Письмо считается полученным на четвёртый день после отправки (Art. 41 BayVwVfG), решение в портале вуза на ${p.id==='stay'?'':'третий или '}четвёртый день после уведомления о нём (${p.id==='stay'?'':'§ 20 BayHZV, '}Art. 24 BayDiG).</p>`:''}
        <p>Юридическая консультация Studierendenwerk бесплатная, онлайн и без записи: понедельник 9:00–10:30 и четверг 18:00–19:30.${today()<'2027-01-07'?' До 6 января 2027 года каникулы, первая консультация 7 января.':''}</p>${references([['beratung0','Войти в консультацию']])}
      </section>
      <fieldset><legend><h3>Причина</h3></legend>${reasonsFor(p,x.why).map(k=>{
        const [text,links]=advice[k](p);
        return `<div class="sheet-why"><label><input type="radio" name="sheet-why" value="${k}" ${x.why===k?'checked':''}>${reasons[k]}</label><div hidden><p>${text}</p>${links?`<div class="refs">${links}</div>`:''}${k==='visa'&&!uni?last+hint:''}</div></div>`;
      }).join('')}</fieldset>
      <div class="row-actions"><button class="primary">${icon('ok')}Сохранить</button><button type="button" class="plain" data-remove>Убрать отметку об отказе</button></div>
      <p role="status" class="sheet-saved"></p>
    </form>
    <section><h3>Две недели</h3><p>${p.id==='stay'?'Спроси в Prüfungsamt, что решение значит для твоего зачисления и с какого дня. Если':'Этот отказ не отменяет твоё зачисление в FAU. Если же'} учёба или Ausbildung, ради которой выдан ВНЖ, прекращается досрочно, сообщи об этом миграционному ведомству в течение двух недель с момента, когда ты об этом узнала (§ 82 абз. 6 AufenthG). Отдельной онлайн-формы для студентов у города нет, отправь письмо заказной почтой и сохрани квитанцию.</p>
      ${references([['law0','§ 82 абз. 6'],['nmz2','Контакты ведомства']])}</section>
    <section><h3>Другие маршруты</h3>${others.length?routeList(others):''}<div class="row-actions"><button type="button" class="plain" data-open="routes">${icon('sheet')}Все 22 маршрута</button></div></section>`);
}
panels.refusal.html=()=>{if(!profile(about))about=state.id;return `<h2 id="panel-title">Пришёл отказ</h2><div class="sheet-no no-words">${refusalForm()}</div>`};
panels.refusal.mount=root=>{
  const box=root.querySelector('.sheet-no'),$=s=>box.querySelector(s),field=k=>$('#sheet-'+k);
  const values=()=>({date:field('date').value,last:field('last').value,why:$('[name=sheet-why]:checked')?.value||''});
  let told='';
  // An employer sets no such day, so the second field counts only for a university or for the migration office.
  const asksLast=x=>isUni(profile(about))||x.why==='visa';
  function refresh(note=''){
    const x=values(),saved=state.no[about],line=$('.sheet-saved'),news=note||(unsaved[about]?'Ещё не сохранено.':'');
    let hint='';
    box.querySelectorAll('.sheet-why').forEach(w=>{w.lastElementChild.hidden=!w.querySelector('input').checked});
    $('[data-remove]').hidden=!saved;
    if(real(x.last)&&x.last<today()&&x.last>=x.date){
      const n=Math.round((Date.parse(today())-Date.parse(x.last))/864e5);
      hint=`<p><b>Срок прошёл ${n} ${plural(n,'день','дня','дней')} назад.</b></p>`;
    }else if(x.last===today()&&x.last>=x.date)hint='<p><b>Сегодня последний день.</b></p>';
    else if(x.last&&x.last>=x.date&&saved?.last===x.last)hint=`<a class="ics" download="no-${about}.ics">${icon('date')}В календарь: ${dateText(x.last)}</a>`;
    else if(!x.last&&real(x.date)&&x.date<=today())hint=`<p>Ориентир: месяц с этого дня ${monthLater(x.date)<today()?'закончился':'заканчивается'} <b>${dateText(monthLater(x.date),true)}</b>. В решении стоит сам срок, обычно «innerhalb eines Monats», поэтому последний день сверь на консультации.</p>`;
    // A line that has not changed is not read out again. The calendar file is made only with a new line.
    if(hint!==told){
      told=hint;$('[data-hint]').innerHTML=tie(hint);
      const file=$('.ics');
      if(file)file.href=icsHref(eventList().find(e=>e.id==='no-'+about));
    }
    if(note||line.textContent!==news)line.textContent=news;
  }
  function complain(k,text){
    const p=$(`#sheet-${k}-wrong`);
    p.textContent=text;p.hidden=!text;
    if(text)field(k).setAttribute('aria-invalid','true');else field(k).removeAttribute('aria-invalid');
    return text;
  }
  function wrong(x){
    const odd=k=>field(k).validity.badInput?'Дата введена не полностью.':x[k]&&!real(x[k])?'Проверь год.':'';
    const first=complain('date',odd('date')||(x.date>today()?'Этот день ещё не наступил.':''));
    const second=complain('last',!asksLast(x)?'':odd('last')||(x.last&&x.last<x.date?'Последний день не может быть раньше дня, когда пришло письмо или уведомление.':''));
    return first?'date':second?'last':'';
  }
  // drawJourney() builds the button that opened this page anew. Closing the drawer leads back to it.
  function redraw(){
    persist();drawJourney();renderDates();
    if(returnFocus&&!returnFocus.isConnected)returnFocus=document.querySelector('.refused-line button');
  }
  box.addEventListener('input',e=>{
    if(e.target.id==='sheet-route')return;
    const x=values(),old=state.no[about];
    if(old&&x.date===old.date&&x.why===old.why&&(asksLast(x)?x.last:'')===old.last)delete unsaved[about];else unsaved[about]=x;
    if(e.target.type==='date')complain(e.target.id.slice(6),'');
    // The advice of the former reason goes away, the pressed one stays under the finger.
    steady(e.target,()=>refresh());
  });
  box.addEventListener('change',e=>{
    if(e.target.id!=='sheet-route')return;
    about=e.target.value;told='';drawAround('#sheet-route',box,refusalForm());refresh();
  });
  box.addEventListener('submit',e=>{
    e.preventDefault();
    const x=values(),bad=wrong(x);
    if(bad){
      refresh('Не сохранено. Проверь дату.');
      if(byFinger)field(bad).closest('.sheet-date').scrollIntoView({block:'center',behavior:reduce()?'auto':'smooth'});else field(bad).focus();
      return;
    }
    if(!x.why)$('[value=unknown]').checked=true;
    state.no[about]={date:x.date,last:asksLast(x)?x.last:'',why:x.why||'unknown'};delete unsaved[about];
    redraw();
    refresh((persistent?'Сохранено.':'Браузер не даёт сохранить отметку, она пропадёт при закрытии страницы.')+` В альбоме маршрута стоит перевёрнутая марка${x.date?' с датой отказа':''}.`);
  });
  box.addEventListener('click',e=>{
    if(!e.target.closest('[data-remove]'))return;
    delete state.no[about];delete unsaved[about];
    redraw();refresh('Отметка об отказе убрана.');$('.primary').focus({preventScroll:true});
  });
  refresh();
};
dialog.addEventListener('close',()=>{about=''});
})();
