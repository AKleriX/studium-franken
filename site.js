'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const {urls,chapters,events,letters,words,facts}=guide;
const version='894e15c1';
// Heavy parts live in their own files and arrive when they are needed, four of them with their own style sheet.
const loading={},arrived=new Set();
const fetchPart=(tag,key,file)=>loading[file]??=new Promise((done,fail)=>{
  const el=document.createElement(tag);
  if(tag==='link')el.rel='stylesheet';
  el.onload=()=>done();el.onerror=()=>{delete loading[file];el.remove();fail(Error(file))};
  el[key]=file+'?v='+version;document.head.append(el);
});
const need=name=>Promise.all([fetchPart('script','src',name+'.js'),...(['letter','town','sheet','keepsake'].includes(name)?[fetchPart('link','href',name+'.css')]:[])]).then(()=>{arrived.add(name)});
// An extra that fails must not take the page with it: the plain version stays, the error still reaches the console.
const complain=e=>setTimeout(()=>{throw e});

const topics=[
  {id:'languages', type:'uni', img:'book', name:'Языки и литература',
   desc:'Славистика и английский в Бамберге. Книговедение или компьютерная лингвистика с английским в FAU.',
   line:'Бамберг и Эрланген · Бакалавриат',lead:'По действующим правилам в Бамберге можно совместить славистику и англистику без платы за обучение. Тарифы на зиму 2027/28 проверь перед подачей. Понадобится немецкий B2, сбор за заявку и семестровый взнос. В Эрлангене можно добавить к английскому книговедение или компьютерную лингвистику. В FAU действует отдельный тариф.',
   groups:[[3,'Что изучают филологи?'],[4,'Два предмета, один диплом'],[7,'Другие языки и преподавание',[0,2,3,4]],[24,'Два предмета в FAU']],next:['apply','german','visa','bamberg']},
  {id:'cultures',type:'uni',img:'globe',name:'Языки и история',
   desc:'Турецкий, арабский или персидский с нуля. Ещё один путь — славистика и тексты Средневековья.',
   line:'Бамберг · Бакалавриат · Немецкий B2',lead:'Две программы для тех, кому интересно, как язык связан с культурой. На одной можно освоить новый алфавит, на другой — научиться читать старые рукописи.',
   groups:[[18,'Востоковедение'],[19,'Медиевистика']],next:['inquire','apply','german','visa']},
  {id:'translation',type:'aus',img:'letter',name:'Перевод и переписка',
   desc:'Устный и письменный перевод, иностранные языки в деловом общении.',
   line:'Нюрнберг и Эрланген · Профшкола и академия',lead:'Можно научиться вести деловую переписку на нескольких языках или сосредоточиться на переводе. У школ разные требования к немецкому и разная плата за обучение.',
   groups:[[9,'Деловые языки в NFS'],[10,'Перевод и переписка в IFA']],next:['training','german','migration']},
  {id:'media',type:'uni',img:'press',name:'Журналистика',
   desc:'Новости, подкасты и научная журналистика. Здесь пригодится технический диплом.',
   line:'Бамберг, Нюрнберг и Ансбах · B.A. и M.Sc.',lead:'Как объяснить сложную технологию за минуту? Здесь можно попробовать себя в журналистике, изучить медиа или поступить в магистратуру по научной коммуникации.',
   groups:[[7,'Университет Бамберга',[1]],[8,'Журналистика и наука']],next:['visa','german','work']},
  {id:'publishing',type:'aus',img:'pen',name:'Издательство и патенты',
   desc:'Оплачиваемая практика в издательстве или патентном бюро и занятия в профшколе.',
   line:'Нюрнберг · Дуальная Ausbildung',lead:'В издательстве ты будешь работать с читателями и рекламой. В патентном бюро — с документами, письмами и сроками.',
   groups:[[11,'Учиться с зарплатой']],next:['training','work','migration']},
  {id:'books',type:'aus',img:'index',name:'Книги и библиотеки',
   desc:'Рекомендовать книги в Thalia или подбирать источники для читателей научной библиотеки.',
   line:'Эрланген и Нюрнберг · Дуальная Ausbildung',lead:'Объявления Thalia в Эрлангене на 31 декабря 2026 года нет, а набор в библиотеку FAU на 2027 год, вероятно, закрыт. Здесь собрано, что спросить и где следить за новыми местами. В обоих случаях часть занятий проходит в другом городе.',
   groups:[[20,'Книжный магазин'],[21,'Библиотечное дело']],next:['employer','training','languages','publishing']},
  {id:'pharmacy',type:'aus uni',img:'rx',name:'Аптека и фармация',
   desc:'Работа с лекарствами и закупками в аптеке клиники или учёба на фармацевта в FAU.',
   line:'Нюрнберг и Эрланген · Ausbildung и вуз',lead:'PKA в аптеке клиники — это работа с заказами, поставками и запасами. Чтобы стать фармацевтом, в FAU можно выбрать программу с государственным экзаменом.',
   groups:[[12,'Больничная аптека · PKA'],[13,'Другие пути в фармацию',[2,3]]],next:['clinic','training','visa']},
  {id:'consult',type:'aus',img:'phone',name:'Слух и медстрахование',
   desc:'Помогать людям разобраться в медицинской страховке или подбирать и настраивать слуховые аппараты.',
   line:'Нюрнберг · Дуальная Ausbildung',lead:'Две профессии в здравоохранении без обязанностей по уходу за пациентами. В обеих важно понимать запрос человека и объяснять сложные вещи простыми словами.',
   groups:[[22,'Медицинское страхование'],[23,'Работа со слухом']],next:['employer','training','migration']},
  {id:'speech',type:'aus uni',img:'talk',name:'Логопедия и медицина',
   desc:'Речь, фонетика и помощь людям с нарушениями речи. Ещё один вариант — медицина в FAU.',
   line:'Нюрнберг и Эрланген · Профшкола и вуз',lead:'В логопедии сочетаются языки и медицина. Подумай, нравится ли тебе встречаться с пациентами и вместе с ними работать над речью.',
   groups:[[13,'Работа с речью',[0,1]],[13,'Университет и другие варианты',[3,2]]],next:['training','pharmacy','visa']}
];
const resources=[
  {id:'fau',name:'Сроки и стоимость учёбы в FAU',page:14,next:['exams','dates','visa']},
  {id:'visa',name:'Смена программы и студенческий ВНЖ',page:15,next:['migration','counter','training']},
  {id:'german',name:'Как подтвердить немецкий B2',page:6,lead:'Если у тебя уже есть B1, выбери дату экзамена B2 с запасом на выдачу сертификата и возможную пересдачу. Ниже — варианты в Нюрнберге на 2027 год.',next:['apply','languages']},
  {id:'apply',name:'Как подать заявку в Бамберг',page:5,next:['bamberg','german','visa']},
  {id:'training',name:'ВНЖ для Ausbildung',page:16,lead:'Сначала выясни, подходит ли конкретное обучение для выдачи ВНЖ по § 16a. Особенно важно уточнить это для частных языковых школ и онлайн-программ.',next:['migration','counter','visa']},
  {id:'work',name:'Работа с российским дипломом',page:17,lead:'Если хочется применить первое образование, можно рассмотреть технические тексты и документацию, а также проверить условия для поиска работы.',next:['visa','migration']}
];
// art: the building on the stamp of the envelope
const drafts=[
  {id:'exams',name:'В экзаменационный отдел FAU',brief:'Сроки экзаменов и продление учёбы',art:'schloss'},
  {id:'migration',name:'В миграционное ведомство',brief:'Смена программы или переход на Ausbildung',art:'burg'},
  {id:'bamberg',name:'В университет Бамберга',brief:'Документы, курсы русского языка и плата за обучение',art:'dom'},
  {id:'clinic',name:'В аптеку Klinikum Nürnberg',brief:'Заявка на PKA с сертификатом B1',art:'turm'},
  {id:'employer',name:'Работодателю по поводу Ausbildung',brief:'Свободные места, сертификат и занятия в другом городе',art:'gasse'},
  {id:'inquire',name:'В консультацию по выбору предметов',brief:'Сочетание языков и документы в Бамберге',art:'rathaus'},
  {id:'fees',name:'В отдел платы за обучение FAU',brief:'Можно ли получить освобождение при смене программы',art:'huge'},
  {id:'follow',name:'Спросить, дошло ли письмо',brief:'Если ответа нет дольше десяти рабочих дней',art:'zug'}
].map(x=>({...x,...letters.find(l=>l.id===x.id)}));
glueAll([topics,resources,drafts]);
// Pages of the drawer that are neither a topic nor a chapter nor a letter.
// file: the script that adds html(id) and mount(root,id) to the entry.
const panels={
  favorites:{name:'Избранное',caption:'Избранное',html:()=>favoritesPage()},
  letters:{name:'Письма на немецком',caption:'Письма',html:()=>`<h2 id="panel-title">Письма на немецком</h2><p class="panel-lead">Выбери, кому хочешь написать.</p><div class="envelopes">${drafts.map(envelope).join('')}</div>`},
  dates:{name:'Свои даты в FAU',brief:'Срок сдачи экзаменов и день оплаты взноса',caption:'Календарь',html:()=>ownDatesPage(),mount:root=>ownDatesForm(root)},
  routes:{name:'Лист марок: 22 маршрута',caption:'Направления',file:'sheet'},
  refusal:{name:'Пришёл отказ',caption:'Мой план',file:'sheet'},
  counter:{name:'Карточка к окошку',brief:'Фразы на немецком, которые можно показать сотруднику',caption:'Учёба и ВНЖ',file:'letter'}
};
const related={5:'apply',6:'german',8:'media',9:'translation',12:'pharmacy',15:'visa',16:'training',19:'letters',20:'letters',25:'fees'};
const byId=id=>[...topics,...resources,...drafts].find(v=>v.id===id)||(panels[id]&&{id,...panels[id]});
const icon=k=>`<svg class="icon" aria-hidden="true"><use href="#${k}"/></svg>`;
const escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const newTab=' target="_blank" rel="noopener noreferrer"';
const plural=(n,one,few,many)=>{const a=n%10,b=n%100;return a===1&&b!==11?one:a>1&&a<5&&(b<12||b>14)?few:many};
const shortDate=iso=>iso?iso.slice(8,10)+'.'+iso.slice(5,7):'';
// The date n working days after iso. Weekends and the public holidays of Bavaria do not count.
const addDays=(iso,n)=>new Date(Date.parse(iso)+n*864e5).toISOString().slice(0,10);
function easter(y){
  const a=y%19,b=Math.floor(y/100),c=y%100,d=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,e=(32+2*(b%4)+2*Math.floor(c/4)-d-c%4)%7,m=Math.floor((a+11*d+22*e)/451),n=d+e-7*m+114;
  return y+'-'+pad(Math.floor(n/31))+'-'+pad(n%31+1);
}
const dayOff=iso=>[0,6].includes(new Date(iso+'T12:00Z').getUTCDay())||['01-01','01-06','05-01','10-03','11-01','12-25','12-26'].includes(iso.slice(5))||[-2,1,39,50,60].some(n=>addDays(easter(+iso.slice(0,4)),n)===iso);
const workdaysAfter=(iso,n)=>{while(n){iso=addDays(iso,1);if(!dayOff(iso))n--}return iso};
const weekday=iso=>new Intl.DateTimeFormat('ru',{weekday:'long',timeZone:'UTC'}).format(new Date(iso+'T12:00Z'));

function linkTo(key,label){
  const href=urls[key];
  return `<a href="${escapeText(href)}"${href.startsWith('https:')?newTab:''}>${label}</a>`;
}
function references(links,source=''){
  return `<div class="refs">${links.filter(l=>l[1]).map(([key,label])=>{
    if(typeof key!=='number')return linkTo(key,label);
    let route=related[key];
    if(key===19 && source==='fau')route='exams';
    if(key===19 && ['visa','training'].includes(source))route='migration';
    if(key===20)route=source==='pharmacy'?'clinic':'bamberg';
    return `<button data-open="${route}">${label}</button>`;
  }).join('')}</div>`
}
// An arrow opens the drawer, a plus unfolds something in place.
function row(item){
  return `<button data-open="${item.id}"><span>${item.name}${item.brief?`<span>${item.brief}</span>`:''}</span>${icon('arrow')}</button>`
}
function envelope(d){
  const sent=state.sent[d.id];
  return `<button class="envelope${sent?' sent':''}" data-open="${d.id}">
    <svg class="env-paper" viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 150 60 300 0"/></svg>
    <span class="env-stamp">${stampSvg(placeById(d.art),['schloss','dom'].includes(d.art)?7:['huge','turm'].includes(d.art)?4:['gasse','rathaus'].includes(d.art)?3:d.art==='zug'?2:0,{date:sent?shortDate(sent):''})}</span>
    <span class="env-text"><strong>${d.name}</strong><span>${d.brief}</span>${sent?`<em>${state.got[d.id]?'Ответ пришёл '+dateText(state.got[d.id]):'Отправлено '+dateText(sent)}</em>`:''}</span>
  </button>`;
}
function textBlock(b,source,level=4){
  return `<div class="blurb"><h${level}>${b.title}</h${level}><p>${b.text}</p>${b.note?`<p class="note">${b.note}</p>`:''}${references(b.links,source)}</div>`
}
function relatedList(item){
  return `<div class="more-links"><h3>Следующий шаг</h3><div class="list">${item.next.map(n=>row(byId(n))).join('')}</div></div>`
}
const chips=names=>names.length>1?`<nav class="contents" aria-label="Содержание">${names.map((n,i)=>`<button data-jump="part-${i}">${n}</button>`).join('')}</nav>`:'';

// ---------- Facts of a route ----------
const places={nue:'Нюрнберг',erl:'Эрланген',bam:'Бамберг',ans:'Ансбах'};
const checkedOn=dateText(guide.checked,true);
const dueText=p=>{const {iso}=facts[p.id];return !iso?p.when[0].toLowerCase()+p.when.slice(1):(iso<today()?'срок подачи был\u00a0':'подача до\u00a0')+dateText(iso)};
const priceText=f=>f.sum==='?'?f.per:f.sum.replaceAll(' ','\u00a0')+' '+f.per;
const levelText=f=>f.level==='не нужен'?'сертификат немецкого не нужен':f.level==='уточнить'?'уровень немецкого уточни':'немецкий '+f.level;
const factLine=p=>[p.cities.map(c=>places[c]).join(' и '),priceText(facts[p.id]),levelText(facts[p.id]),dueText(p)].join(' · ');
function factCard(p){
  const f=facts[p.id];
  const line=(name,text,...keys)=>text?`<div><dt>${name}${keys.some(k=>f.open.includes(k))?'<i>уточнить</i>':''}</dt><dd>${text}</dd></div>`:'';
  return `<div class="fact-card">
    <p class="fact-stop"><b>Что может остановить.</b> ${f.stop}</p>
    <p><b>Что с этим сделать.</b> ${f.change}</p>
    <dl>${line('Деньги',f.money,'money')}${line('Немецкий',f.german,'german')}${line('Английский',f.english,'english')}${line('Подача',f.deadline,'deadline')}${line('Начало',f.start,'start')}${line('Длительность',f.length)}${line('Где',f.where,'where')}</dl>
    ${references(f.src)}
    <p class="fact-seen">${f.seen==='guide'?`Не все эти страницы открылись для проверки ${checkedOn}. Открой ссылки и сверь цифры.`:`Проверено на сайтах ${dateText(f.seen,true)}.`}</p>
  </div>`;
}
function routeList(list){
  return `<div class="route-list">${list.map(p=>`<div class="route-row"><div><h3>${p.name}</h3><p>${ownCount(p.id)?`<b>${countFor(p.id)} из 8 шагов отмечено.</b> `:''}${factLine(p)}</p></div>
    <button class="plain" data-go="plan" data-profile="${p.id}" aria-label="Открыть план. ${p.name}">${icon('compass')}Открыть план</button>
    <details><summary>Условия и что может помешать ${icon('plus')}</summary>${factCard(p)}</details></div>`).join('')}</div>`;
}

// ---------- German words that unfold ----------
const wordList=[...words].sort((a,b)=>b.w.length-a.w.length);
function markWords(root){
  const used=new Set(),walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('a,button,h2,h3,h4,summary,[lang=de],.no-words,input,textarea')||!n.parentElement.closest('p,dd')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(let node of nodes){
    for(const {w} of wordList){
      if(used.has(w))continue;
      const found=node.data.match(new RegExp('(^|[^\\p{L}-])'+w+'(?![\\p{L}-])','u'));
      if(!found)continue;
      used.add(w);
      const tail=node.splitText(found.index+found[1].length),rest=tail.splitText(w.length),b=document.createElement('button');
      b.type='button';b.className='word';b.lang='de';b.setAttribute('aria-expanded','false');b.dataset.word=w;b.textContent=w;
      // A line may break beside a button, even before a comma. The marks around the word are kept with it.
      const before=/[«„(]*$/.exec(node.data)[0],after=/^[»“).,;:!?]*/.exec(rest.data)[0],whole=document.createElement('span');
      whole.className='whole';whole.append(before,b,after);
      node.data=node.data.slice(0,node.length-before.length);rest.data=rest.data.slice(after.length);
      tail.replaceWith(whole);whole.closest('p,dd').classList.add('unfolds');
      nodes.push(rest);
    }
  }
}
// The card stands right under the line of its word: a float as wide as the text has no room beside the word, so it goes below that line, and the rest of the text goes on below the card.
// quiet: the page has been drawn anew and the card is simply there again.
function unfoldWord(b,quiet=false){
  const open=b.getAttribute('aria-expanded')==='true',old=b.harp;
  b.setAttribute('aria-expanded',String(!open));
  if(open){
    b.harp=null;old.classList.add('shut');
    vanish(old,tween(old,[{height:old.offsetHeight+'px'},{height:'0px'}],240,{fill:'forwards'}));
    return;
  }
  const {parts,ru}=wordList.find(x=>x.w===b.dataset.word),harp=document.createElement('span');
  harp.className='harp shut';
  harp.innerHTML=`<span class="harp-card"><span class="folds">${parts.map(([de,t],i)=>`<span class="fold" style="--n:${i}"><b lang="de">${de}</b><small>${t}</small></span>`).join('')}</span><span class="sense">${ru}</span></span>`;
  b.harp=harp;b.closest('.whole').after(harp);pointHarp(b);
  if(quiet){harp.classList.remove('shut');return}
  const tall=harp.offsetHeight,show=()=>{
    // The bar at the lower edge of a page would cover the card.
    const bar=harp.closest('.sheet-root,.letter-page')?.querySelector('.sheet-bar:not([hidden]),.letter-bar:not(.off)'),low=harp.getBoundingClientRect().top+tall+10-innerHeight+(bar?.offsetHeight||0);
    if(low>1)(dialog.open?dialog:window).scrollBy({top:low,behavior:reduce()?'auto':'smooth'});
  };
  show();harp.classList.remove('shut');
  // A card at the very end of a page can be scrolled to only when it has its height.
  whenDone(tween(harp,[{height:'0px'},{height:tall+'px'}],280),()=>{if(b.harp===harp)show()});
}
// The arrow of the card points at the word. Where the text is wider than the card, the card stands under the word.
function pointHarp(b){
  const {harp}=b,card=harp.firstElementChild,folds=card.firstElementChild,first=folds.firstElementChild,last=folds.lastElementChild;
  // No part of the word is broken: a strip without room for it unfolds downwards.
  harp.classList.remove('tall');card.style.marginLeft=0;harp.classList.toggle('tall',last.offsetLeft+last.offsetWidth-first.offsetLeft>folds.offsetWidth+1);
  const box=harp.getBoundingClientRect(),word=b.getBoundingClientRect(),at=word.left+word.width/2-box.left,wide=card.getBoundingClientRect().width,by=Math.max(0,Math.floor(Math.min(box.width-wide,at-wide/2)));
  card.style.marginLeft=by+'px';card.style.setProperty('--at',Math.max(20,Math.min(wide-20,at-by))+'px');
}
window.addEventListener('resize',()=>$$('.word[aria-expanded=true]').forEach(b=>{if(b.harp?.offsetWidth)pointHarp(b)}));
// What the reader has unfolded in a part of the page, and the same again after that part was drawn anew.
const unfoldedIn=root=>({details:[...root.querySelectorAll('details')].flatMap((d,i)=>d.open?[i]:[]),words:[...root.querySelectorAll('.word[aria-expanded=true]')].map(b=>b.dataset.word)});
function unfoldAgain(root,{details=[],words=[]}){
  const all=root.querySelectorAll('details');
  details.forEach(i=>{if(all[i])all[i].open=true});
  words.forEach(w=>{const b=root.querySelector(`[data-word="${w}"]`);if(b)unfoldWord(b,true)});
}

// ---------- Pages of the drawer ----------
function topicPage(item){
  const opts=offered[item.id],target=opts[place]?place:(kind==='uni'&&item.type==='aus uni'?'erl':kind==='aus'&&item.type==='aus uni'?'nue':'');
  let order=item.groups;
  if(target==='erl'&&item.type==='aus uni'){
    order=[[13,'Учёба в FAU',[3]],...item.groups.map(([p,t,ids])=>[p,t,ids?.filter(i=>i!==3)])];
  }
  if(target==='erl'&&item.id==='languages')order=[item.groups[item.groups.length-1],...item.groups.slice(0,-1)];
  if(target==='nue'&&item.id==='books')order=[...item.groups].reverse();
  if(target==='erl'&&item.id==='translation')order=[...item.groups].reverse();
  if(item.id==='media'&&['nue','ans'].includes(target))order=[[8,'Журналистика и наука',target==='ans'?[1,0,2]:[0,1,2]],item.groups[0]];
  const intro=target==='erl'&&item.id==='languages'?optionFacts.languages.erl:target&&item.id==='media'?optionFacts.media[target]+' '+item.lead:item.lead;
  const sections=order.map(([p,title,indices],n)=>{
    const chapter=chapters[p], blocks=indices?indices.map(i=>chapter.items[i]):chapter.items;
    return `<section class="group" id="part-${n}"><h3 tabindex="-1">${title}</h3>${chapter.intro?`<p>${chapter.intro}</p>`:''}${blocks.map(b=>textBlock(b,item.id)).join('')}</section>`;
  }).join('');
  const fits=p=>(place==='all'||p.cities.includes(place))&&(kind==='all'||p.cat===kind);
  const choices=programs.filter(p=>p.topic===item.id).sort((a,b)=>fits(b)-fits(a));
  return `<div class="detail-head"><h2 id="panel-title">${item.name}</h2><img class="panel-spot" src="art/${item.img}.webp" width="512" height="512" alt=""></div>
          <div class="detail-ribbon"><b>${item.line}</b>${bookmarkButton(item,true)}</div>
          <p class="panel-lead">${intro}</p>
          ${routeList(choices)}
          ${chips(order.map(g=>g[1]))}${sections}${relatedList(item)}`;
}
function resourcePage(item){
  const chapter=chapters[item.page];
  return `<h2 id="panel-title">${item.name}</h2><p class="panel-lead">${chapter.intro||item.lead}</p>
          ${item.id==='fau'?`<div class="take-plan"><button class="primary" data-go="plan" data-profile="stay">${icon('compass')}Открыть план продления</button><button class="plain" data-open="dates">${icon('date')}Вписать свои даты</button></div>`:''}
          <section class="group">${chapter.items.map(b=>textBlock(b,item.id,3)).join('')}</section>${relatedList(item)}`;
}
// The plain version of a letter. letter.js replaces it with the sheet of paper.
function plainLetter(item){
  const fill=t=>escapeText(t).replace(/\{\?\w+\|([^}]*)\}/g,'[$1]').replace(/\{(\w+)\}/g,(_,k)=>'['+guide.fields[k].label+']');
  const s=item.send,links=[...(s.key?[[s.key,s.button||'Адрес для письма']]:[]),...s.links];
  return `<h2 id="panel-title">${item.name}</h2><p class="panel-lead">${item.brief}. Замени слова в квадратных скобках своими данными.${item.body.some(b=>b.de.includes('{?b2|'))?' Предложение о курсе B2 оставь, только если сейчас ходишь на такой курс.':''}</p>
    <p><b>Кому:</b> ${s.who}. ${s.note}</p>
    <div class="draft" lang="de"><h3>${fill(item.subject.de)}</h3><p>${item.body.map(b=>fill(b.de)).join('\n\n')}</p></div>${references(links)}`;
}

// ---------- Bookmarks ----------
const storageKey='franken-postkarte.v1.liked';
let canSave=true, liked=new Set();
try{const ids=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(ids))liked=new Set(ids.filter(id=>topics.some(t=>t.id===id)));}
catch{canSave=false}
const bookmarkLabel=(item,inSet)=>(inSet?'Убрать из избранного. ':'В избранное. ')+item.name;
function bookmarkButton(item,full=false){
  const inSet=liked.has(item.id);
  return `<button class="${full?'save-item':'round favorite'}" data-save="${item.id}" aria-pressed="${inSet}" aria-label="${bookmarkLabel(item,inSet)}">${icon('bookmark')}${full?`<span>${inSet?'В избранном':'В избранное'}</span>`:''}</button>`;
}
function favoritesPage(){
  const cards=[...liked].map(byId).map(t=>`<div class="fav-row"><button data-open="${t.id}"><img src="art/${t.img}.webp" alt="">${t.name}</button>${bookmarkButton(t)}</div>`).join('');
  return `<h2 id="panel-title">Избранное</h2>${!liked.size?`<div class="empty-state"><img class="empty-img" src="art/book.webp" alt=""><p>Нажми на значок закладки в карточке направления. Здесь появятся сохранённые варианты.</p><a class="primary" data-go="directions" href="#directions">Выбрать направление</a></div>`:
      `<div class="blurb">${cards}</div><p class="sidenote">${canSave?'Выбор хранится только в этом браузере на твоём устройстве.':'Браузер блокирует сохранение. Выбор доступен до закрытия страницы.'}</p>`}`
}
function syncBookmarks(){
  $$('.saved-btn').forEach(el=>{
    el.classList.toggle('has-bookmarks',liked.size>0);
    el.setAttribute('aria-label','Избранное, сохранено '+liked.size)
  });
  const count=$('#saved-count');
  count.hidden=liked.size===0;count.textContent=String(liked.size);
  $$('[data-save]').forEach(el=>{
    const id=el.dataset.save, active=liked.has(id);
    el.setAttribute('aria-pressed',String(active));el.setAttribute('aria-label',bookmarkLabel(byId(id),active));
    if(el.querySelector('span'))el.querySelector('span').textContent=active?'В избранном':'В избранное';
  })
}
function switchBookmark(id,origin){
  if(liked.has(id))liked.delete(id);else liked.add(id);
  try{localStorage.setItem(storageKey,JSON.stringify([...liked]));canSave=true}catch{canSave=false}
  if(dialog.open && current==='favorites'){
    body.innerHTML=favoritesPage();focusTitle();
  }
  syncBookmarks();
  if(liked.has(id)&&!reduce()){
    sparkle(origin);
    $$('[data-save="'+id+'"] .icon, .saved-btn .icon').forEach(el=>el.animate?.([{transform:'scale(1)'},{transform:'scale(1.33) rotate(-9deg)'},{transform:'scale(1)'}],{duration:390,easing:'ease-out'}))
  }
  notice(liked.has(id)?(canSave?'Добавлено в избранное':'Добавлено до закрытия страницы'):'Убрано из избранного');
}

// ---------- Directions ----------
const offered={
  cultures:{bam:'uni'},books:{erl:'aus',nue:'aus'},consult:{nue:'aus'},
  languages:{bam:'uni',erl:'uni'}, translation:{nue:'aus',erl:'aus'},
  media:{nue:'uni',bam:'uni',ans:'uni'}, publishing:{nue:'aus'},
  pharmacy:{nue:'aus',erl:'uni'}, speech:{nue:'aus',erl:'uni'}
};
const modeLabel={uni:'Вуз',aus:'Ausbildung','aus uni':'Вуз и Ausbildung'};
const optionFacts={
  books:{nue:'Библиотечное дело в FAU. Набор на 2027 год, вероятно, закрыт, городская библиотека тоже закончила приём.',erl:'Магазин Thalia и научная библиотека FAU. Подтверждённых мест на 2027 год сейчас нет.'},
  languages:{bam:'Славистика, англистика, романистика и преподавание языков.',erl:'В FAU можно совместить английский с книговедением или компьютерной лингвистикой.'},
  translation:{nue:'Деловая переписка на иностранных языках в школе NFS.',erl:'Письменный и устный перевод или деловая переписка в институте IFA.'},
  media:{nue:'Научная, техническая и политическая коммуникация в TH Nürnberg.',bam:'Медиа и коммуникация в Университете Бамберга.',ans:'Магистратура по научной коммуникации на английском языке.'},
  pharmacy:{nue:'Работа с заказами и поставками в аптеке Klinikum Nürnberg.',erl:'Фармация с государственным экзаменом в FAU.'},
  speech:{nue:'Фонетика, работа с нарушениями речи и практика в IB Medizinische Akademie.',erl:'Медицина с государственным экзаменом в FAU.'}
};
const nearby={bam:['erl','nue'],erl:['nue','bam'],nue:['erl','bam'],ans:['nue','erl']};
const cityIn={nue:'в Нюрнберге',erl:'в Эрлангене',bam:'в Бамберге',ans:'в Ансбахе'};
const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let kind='all',place='all';

function renderGrid(){
  $('#topics').innerHTML=topics.map(t=>`<article class="tile" data-kind="${t.type}" data-id="${t.id}">
    <div class="card-head"><span class="mode">${modeLabel[t.type]}</span>
      <img width="512" height="512" loading="lazy" src="art/${t.img}.webp" alt="">${bookmarkButton(t)}
    </div>
    <div class="tile-body"><h3><button data-open="${t.id}">${t.name}</button></h3>
    <p>${t.desc}</p>
    <div class="card-foot">${icon('pin')}<span>${Object.keys(offered[t.id]).map(k=>places[k]).join(' · ')}</span>${icon('arrow')}</div></div></article>`).join('');
  syncBookmarks();
  $('#resources').innerHTML=resources.map(row).join('')+row(byId('counter'));
  renderLetters();
  $$('[data-filter]').forEach(b=>b.onclick=()=>filterTopics(b.dataset.filter,place));
  $('#where').onchange=e=>filterTopics(kind,e.target.value);
  $('#reset').onclick=()=>{filterTopics('all','all');$('[data-filter="all"]').focus({preventScroll:true})};
  $('#near').onclick=e=>{filterTopics(kind,e.currentTarget.dataset.city);$('[data-filter][aria-pressed=true]').focus({preventScroll:true})};
}
const renderLetters=()=>{$('#drafts').innerHTML=drafts.map(envelope).join('')};
function followSelection(){
  const pressed=$('[data-filter][aria-pressed=true]'),bar=$('.filters');
  if(!pressed||!pressed.offsetWidth)return;
  bar.style.setProperty('--pos',pressed.offsetLeft+'px');
  bar.style.setProperty('--top',pressed.offsetTop+'px');
  bar.style.setProperty('--wide',pressed.offsetWidth+'px');
  bar.style.setProperty('--depth',pressed.offsetHeight+'px');
  bar.classList.add('sliding');
}
function visible(r){
  return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;
}
const matching=(t,format,city)=>Object.entries(offered[t.id]).filter(([k,v])=>(city==='all'||city===k)&&(format==='all'||format===v));
function filterTopics(format,city){
  if(kind===format&&place===city)return;
  const section=$('#directions'),grid=$('#topics'),tiles=$$('#topics .tile'),empty=$('.no-match');
  const animate=grid.animate&&!reduce()&&visible(section.getBoundingClientRect());
  const was=animate?tiles.map(el=>el.getBoundingClientRect()):[];
  const startHeight=animate?grid.getBoundingClientRect().height:0;
  kind=format;place=city;
  $('#where').value=place;
  $$('[data-filter]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.filter===kind)));
  followSelection();
  $$('.filter-ghost').forEach(el=>{stop(el);el.remove()});
  stop(grid);stop(empty);
  let count=0;
  tiles.forEach(el=>{
    stop(el);
    const t=byId(el.dataset.id);
    const entries=matching(t,kind,place);
    el.hidden=entries.length===0;
    if(el.hidden)return;
    const one=entries.length===1;
    el.querySelector('.card-foot span').textContent=entries.map(([key])=>places[key]).join(' · ');
    el.querySelector('.mode').textContent=modeLabel[one?entries[0][1]:t.type];
    el.querySelector('p').textContent=one&&optionFacts[t.id]?.[entries[0][0]]||t.desc;
    count++;
  });
  empty.hidden=count>0;
  if(!count){
    const next=nearby[place].find(c=>topics.some(t=>matching(t,kind,c).length));
    $('#near').dataset.city=next;$('#near').textContent='Показать '+places[next];
    empty.querySelector('p').textContent=`${kind==='aus'?'Ausbildung':'Вузов'} ${cityIn[place]} в подборке нет. Ближайшие варианты ${cityIn[next]}.`;
  }
  $('#matches').textContent='Найдено направлений — '+count;
  if(!animate)return;
  const finalRect=grid.getBoundingClientRect(),now=tiles.map(el=>el.getBoundingClientRect());
  const base=section.getBoundingClientRect();
  let entering=0;
  // Measure both layouts first. Surviving cards keep their visual position until they move.
  tiles.forEach((el,i)=>{
    const a=was[i],b=now[i];
    if(!visible(a)&&!visible(b))return;
    if(el.hidden){
      const ghost=el.cloneNode(true);
      ghost.hidden=false;ghost.inert=true;ghost.setAttribute('aria-hidden','true');
      ghost.className='tile filter-ghost';ghost.removeAttribute('id');
      ghost.querySelectorAll('button').forEach(button=>button.disabled=true);
      Object.assign(ghost.style,{width:a.width+'px',height:a.height+'px',left:a.left-base.left+'px',top:a.top-base.top+'px'});
      section.append(ghost);
      vanish(ghost,tween(ghost,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(12px) scale(.91) rotate(-2deg)'}],210,{easing:'ease-out'}));
    }else if(!a.width){
      tween(el,[{opacity:0,transform:'translateY(25px) rotate(1.7deg) scale(.94)'},{opacity:1,transform:'none'}],440,{delay:58+50*entering++,easing:spring});
    }else{
      const dx=a.left-b.left,dy=a.top-b.top;
      if(Math.abs(dx)+Math.abs(dy)>1){
        tween(el,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],510,{easing:'cubic-bezier(.27,.76,.19,1)',delay:45});
      }else{
        tween(el.querySelector('.tile-body p'),[{opacity:.44,transform:'translateY(4px)'},{opacity:1,transform:'none'}],310);
      }
    }
  });
  if(count&&startHeight&&Math.abs(startHeight-finalRect.height)>1){
    tween(grid,[{height:startHeight+'px'},{height:finalRect.height+'px'}],490);
  }
  if(!count)tween(empty,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],340,{delay:120});
}
function cardTilt(){
  $$('.card-head').forEach(head=>{
    const el=head.closest('article');
    el.addEventListener('pointermove',ev=>{
      if(reduce()||ev.pointerType!=='mouse')return;
      const r=el.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;
      el.style.setProperty('--mx',x*23+'px');el.style.setProperty('--my',y*14+'px');
      el.style.setProperty('--angle',x*8+'deg');el.style.setProperty('--glow',(x+.5)*100+'%');
    });
    el.addEventListener('pointerleave',()=>['--mx','--my','--angle','--glow'].forEach(k=>el.style.removeProperty(k)));
  });
}
function sparkle(btn){
  const origin=btn?.querySelector('.icon');
  if(!origin||reduce()||!origin.animate)return;
  const b=origin.getBoundingClientRect();
  if(!visible(b))return;
  const root=dialog.open?dialog:document.body;
  const x=b.left+b.width/2,y=b.top+b.height/2;
  for(let i=0;i<7;i++){
    const star=document.createElement('span'),a=i*2*Math.PI/7-.47,d=i%2?34:49;
    star.className='spark';star.innerHTML=icon('point');star.setAttribute('aria-hidden','true');
    Object.assign(star.style,{left:x+'px',top:y+'px',color:['#ff398e','#301c2c','#ff87bc'][i%3]});
    root.append(star);
    const offset=`translate(${d*Math.cos(a)}px,${d*Math.sin(a)}px)`;
    vanish(star,tween(star,[{opacity:0,transform:'scale(.12)'},{opacity:1,offset:.23},
      {opacity:1,transform:offset+' rotate(70deg) scale(1)',offset:.52},
      {opacity:0,transform:offset+' rotate(125deg) scale(.15)'}],490+i*17,{easing:'ease-out'}));
  }
  if(dialog.open)return;
  const pin=$('.saved-btn .icon'),end=pin.getBoundingClientRect();
  const tx=end.left+end.width/2-x,ty=end.top+end.height/2-y;
  const badge=document.createElement('span');
  badge.className='travelling-save';badge.setAttribute('aria-hidden','true');badge.innerHTML=icon('bookmark');
  Object.assign(badge.style,{left:x+'px',top:y+'px'});
  document.body.append(badge);
  const frames=[];
  for(let k=0;k<=24;k++){
    const t=k/24,bend=Math.sin(t*Math.PI);
    frames.push({transform:`translate(${tx*t-bend*40}px,${ty*t-bend*64}px) scale(${1-t*.58}) rotate(${-bend*26}deg)`,opacity:Math.min(1,7*t,9*(1-t))});
  }
  const motion=tween(badge,frames,600,{easing:'cubic-bezier(.38,.05,.3,.99)'});
  vanish(badge,motion);
  whenDone(motion,()=>tween($('.saved-btn'),[{scale:1},{scale:1.09},{scale:1}],330,{easing:'ease-out'}));
}

// ---------- Motion ----------
// The page stays usable even without the Web Animations API.
const soft='cubic-bezier(.19,.83,.21,1)',spring='cubic-bezier(.2,.8,.25,1.14)';
const moving=new Set();
function tween(el,frames,duration,options={}){
  if(!el?.animate||reduce())return null;
  const a=el.animate(frames,{duration,easing:soft,fill:'backwards',...options});
  moving.add(a);
  a.finished.then(()=>moving.delete(a),()=>moving.delete(a));
  return a;
}
function whenDone(a,fn){
  if(a)a.finished.then(fn,()=>{});
  else fn();
}
function stop(el){
  el?.getAnimations?.().forEach(a=>{if(moving.has(a))a.cancel()});
}
function vanish(el,animation){
  if(animation)animation.finished.then(()=>el.remove(),()=>el.remove());
  else el.remove();
}
// Changes the page while one thing, an element or what a selector finds before and after, stays where it is on the screen. Safari leaves that to the page.
function steady(what,change){
  const find=()=>typeof what==='string'?$(what):what,at=()=>{const r=find()?.getBoundingClientRect();return r?.height?r.top:NaN},was=at();
  change();
  const by=at()-was;
  if(by&&was<innerHeight)(find().closest('dialog')||window).scrollBy({top:by,behavior:'instant'});
}
// Work that can wait gets a moment in which nobody touches or scrolls. Safari on a phone cannot say when it is idle.
let stirred=-1e4;
['pointerdown','touchmove','wheel','scroll'].forEach(n=>addEventListener(n,()=>{stirred=performance.now()},{capture:true,passive:true}));
function whenIdle(go,end=performance.now()+4000){
  setTimeout(()=>{
    const now=performance.now();
    if(now-stirred<500&&now<end)whenIdle(go,end);else if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2500});else go();
  },120);
}
// Runs fn once, when the element comes into view.
function whenSeen(el,fn,margin='0px'){
  if(!el)return;
  if(!('IntersectionObserver' in window)){fn();return}
  const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();fn()}},{rootMargin:margin});
  io.observe(el);
}
function setupMotion(){
  const mast=$('#mast'),meter=$('.progress');
  const navLinks=$$('.site-nav a'),sections=navLinks.map(a=>$(a.hash));
  let waiting=false,active=-1;
  function placeLine(i){
    const link=navLinks[i];
    nav.classList.toggle('tracked',!!link);
    if(!link)return;
    nav.style.setProperty('--pos',link.offsetLeft+'px');
    nav.style.setProperty('--wide',link.offsetWidth+'px');
  }
  function update(){
    waiting=false;
    const height=document.documentElement.scrollHeight-innerHeight;
    mast.classList.toggle('scrolled',scrollY>45);
    meter.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(height||1)))+')';
    let index=-1;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=Math.max(108,innerHeight*.32))index=i});
    if(scrollY>=height-3)index=sections.length-1;
    if(index!==active){
      active=index;placeLine(index);
      navLinks.forEach((link,i)=>{
        if(i===index)link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    }
  }
  const ask=()=>{if(!waiting){waiting=true;requestAnimationFrame(update)}};
  update();window.addEventListener('scroll',ask,{passive:true});
  const align=()=>{followSelection();placeLine(active);ask()};
  align();window.addEventListener('resize',align);
  document.fonts?.ready.then(align);
  if('ResizeObserver' in window)new ResizeObserver(ask).observe(document.body);
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',e=>{
    if(e.matches)for(const a of moving)a.finish();
  });
  cardTilt();
  if(!('IntersectionObserver' in window))return;
  const io=new IntersectionObserver(events=>events.forEach(e=>{
    if(!e.isIntersecting)return;
    const el=e.target;
    el.classList.add('in-view');
    io.unobserve(el);
  }),{threshold:0,rootMargin:'0px 0px -2% 0px'});
  $$('.trip,.tile,.third,.section-head,.list>button,.envelope,.skyline').forEach(el=>{
    if(el.getBoundingClientRect().top<innerHeight*.98){el.classList.add('in-view');return}
    el.classList.add('to-reveal');
    io.observe(el)
  });
}

// ---------- Calendar ----------
const kindLabel={task:'Задача',deadline:'Срок',meeting:'Встреча',exam:'Экзамен',open:'Приём',start:'Старт'};
let ribbonAll=null;
// The events of the guide together with the two personal FAU dates.
function eventList(){
  const list=events.map(e=>({...e}));
  // The fee is paid twice a year, a date of one's own takes the place of the nearer one.
  const pay=list.find(e=>e.id===(state.mine.pay>'2027-04'?'rueckmeldung-winter':'rueckmeldung'));
  if(state.mine.pay)Object.assign(pay,{date:state.mine.pay,end:'',label:'',soft:0,mine:'pay',routes:'all',name:'Rückmeldung: твоя дата оплаты',memo:'твоя дата оплаты взноса FAU (Rückmeldung)'});
  if(state.mine.exam)list.push({id:'mine-exam',date:state.mine.exam,kind:'deadline',mine:'exam',name:'Твой срок сдачи экзаменов в FAU',memo:'твой срок сдачи экзаменов в FAU',text:'Дата вписана тобой. Сверь её с ответом Prüfungsamt и сохрани само письмо.',links:[['fautech','Контакты FAU'],[19,'Письмо']],routes:'all',ics:1,place:'FAU'});
  // The last day against a refusal, copied from the decision by hand.
  for(const [id,x] of Object.entries(state.no))if(x.last&&profile(id))list.push({id:'no-'+id,date:x.last,kind:'deadline',mine:'no',name:'Последний день для обжалования отказа',memo:'последний день для обжалования отказа',text:`Маршрут «${profile(id).name}». Дата вписана тобой. В разделе Rechtsbehelfsbelehrung в конце решения указан сам срок, обычно один месяц, по нему проверь дату.`,links:[['beratung0','Юридическая консультация'],['vwgo74','§ 74 VwGO']],routes:'all',ics:1,place:''});
  return list.sort((a,b)=>(a.id==='now'?-1:b.id==='now'?1:0)||a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||''));
}
const isPast=e=>e.date!==''&&(e.end||e.date)<today();
const forRoute=(e,id=state.id)=>e.routes==='all'||e.routes.includes(id);
const icsHref=e=>e.mine?URL.createObjectURL(new Blob([icsText(e)],{type:'text/calendar'})):`calendar/${e.id}.ics`;
// Only the two personal dates are written here. The files of the guide are made in advance, phones open them directly.
function icsText(e){
  const day=e.date.replaceAll('-',''),next=new Date(Date.parse(e.date)+864e5).toISOString().slice(0,10).replaceAll('-','');
  const fold=l=>{const out=[];let line='';for(const c of l){if(new TextEncoder().encode(line+c).length>73){out.push(line);line=' '}line+=c}return [...out,line].join('\r\n')};
  const alarm=n=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e.name,`TRIGGER:-P${n-1}DT15H`,'END:VALARM'];
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gid po uchebe//2027//RU','BEGIN:VEVENT',`UID:${e.id}-${day}@gid-po-uchebe`,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),
    'DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+next,'SUMMARY:'+e.name.replace(/[,;]/g,'\\$&'),...alarm(14),...alarm(3),'END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
function eventRow(e,later=false){
  const past=isPast(e),exact=!e.label&&e.date;
  const when=exact?`<b>${+e.date.slice(8)}</b> ${monthNames[+e.date.slice(5,7)-1]}<small>${weekday(e.date)}${e.time?', '+e.time.replace(/^0/,''):''}</small>`:`<b class="wordy">${e.label.replace(/^(\d+–\u2060?\d+)\s/,'<i>$1</i> ')}</b>${e.soft?'<small>точный день уточни</small>':''}`;
  return `<li class="event ${e.kind}${past?' past':''}${e.date?'':' now'}${later?' later':''}" data-event="${e.id}"><details${e.id==='now'?' open':''}><summary>
      <span class="when">${when}</span><span class="what"><i class="kind">${kindLabel[e.kind]}</i><strong>${e.name.replace('Bildungszentrum','Bildungs&shy;zentrum')}</strong></span>${icon('plus')}</summary>
      <div class="event-body"><div><p>${e.text}</p>${references(e.links)}</div></div></details>
    ${past?'<span class="over-mark">прошло</span>':e.ics?`<a class="ics"${e.mine?` download="${e.id}.ics"`:''} href="${icsHref(e)}" aria-label="В календарь: ${e.name}">${icon('date')}<span>В календарь</span></a>`:''}</li>`;
}
function renderDates(){
  const list=eventList(),all=ribbonAll??!state.chosen,shown=list.filter(e=>all||forRoute(e));
  const ahead=shown.filter(e=>!isPast(e)),gone=shown.filter(isPast),open=new Set($$('#dates details[open]').map(d=>d.closest('li').dataset.event));
  let month='';
  // On a phone the far dates wait behind a button. Deadlines are never folded away.
  const later=new Set(ahead.length>10?ahead.slice(7).filter(e=>e.kind!=='deadline'):[]);
  const rows=ahead.map(e=>{
    const m=e.date.slice(0,7);let head='';
    if(e.date&&m!==month){month=m;head=`<li class="month${ahead.some(x=>x.date.slice(0,7)===m&&!later.has(x))?'':' later'}"><span>${new Intl.DateTimeFormat('ru',{month:'long',timeZone:'UTC'}).format(new Date(m+'-15T12:00Z'))}</span></li>`}
    return head+eventRow(e,later.has(e));
  });
  rows.splice(ahead[0]?.id==='now'?1:0,0,`<li class="today-line"><span>Сегодня ${dateText(today())}</span></li>`);
  $('#dates').innerHTML=`<ol class="ribbon">${rows.join('')}</ol>${later.size?`<button class="plain more-dates">Ещё ${later.size} ${plural(later.size,'дата','даты','дат')} ${icon('chevron')}</button>`:''}${gone.length?`<h3 class="gone-head">Прошедшие даты</h3><ol class="ribbon gone">${gone.map(eventRow).join('')}</ol>`:''}`;
  $$('#dates details').forEach(d=>{if(open.has(d.closest('li').dataset.event))d.open=true});
  const more=$('.more-dates');
  // The new rows come in between the others, mostly above the button. So nothing jumps, and then the list runs back to the first of them.
  if(more)more.onclick=()=>{
    const fresh=$$('#dates .later');
    steady($$('#dates .ribbon:not(.gone)>li:not(.later)').pop(),()=>$('#dates').classList.add('full'));
    fresh.forEach(li=>tween(li,[{opacity:0},{opacity:1}],500));
    $('#dates .event.later summary').focus({preventScroll:true});
    const by=fresh[0].getBoundingClientRect().top-$('#mast').offsetHeight-64;
    if(by<0)scrollBy({top:by});
  };
  $$('[data-ribbon]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.ribbon==='all')===all)));
  $('#ribbon-note').textContent=all?`Все даты: ${list.length}. Рядом с каждой написано, что это: срок, встреча, экзамен, приём, старт или задача.`:`Маршрут «${profile(state.id).name}»: ${shown.length} ${plural(shown.length,'дата','даты','дат')} из ${list.length}.`;
  const details=$$('#dates details'),toggle=$('#toggle-all');
  const transitions=new Map();
  const target=el=>transitions.get(el)?.expanded??el.open;
  function refresh(){
    const full=details.every(target);
    toggle.setAttribute('aria-expanded',String(full));toggle.textContent=full?'Свернуть всё':'Развернуть всё';
  }
  function change(el,expanded,delay=0){
    if(target(el)===expanded)return;
    const block=el.querySelector('.event-body'),content=block.firstElementChild;
    const from=el.open?block.getBoundingClientRect().height:0;
    transitions.get(el)?.animation.cancel();transitions.delete(el);stop(content);
    el.classList.remove('folding');
    if(reduce()||!block.animate){el.open=expanded;refresh();return}
    el.open=true;el.classList.toggle('folding',!expanded);
    const to=expanded?block.getBoundingClientRect().height:0;
    const duration=expanded?410:285;
    const animation=tween(block,[{height:from+'px'},{height:to+'px'}],duration,{delay,easing:'cubic-bezier(.29,.76,.17,1)'});
    transitions.set(el,{expanded,animation});
    tween(content,expanded?[{opacity:.4,translate:'0 -8px'},{opacity:1,translate:'0 0'}]:
      [{opacity:1,translate:'0 0'},{opacity:.12,translate:'0 -5px'}],duration,{delay});
    whenDone(animation,()=>{
      if(transitions.get(el)?.animation!==animation)return;
      el.open=expanded;el.classList.remove('folding');transitions.delete(el);refresh();
    });
    refresh();
  }
  details.forEach(el=>{
    el.ontoggle=refresh;
    el.querySelector('summary').onclick=e=>{e.preventDefault();change(el,!target(el))};
  });
  toggle.onclick=()=>{
    const expand=!details.every(target);
    $('#dates').classList.add('full');
    details.forEach((el,i)=>change(el,expand,Math.min(9,expand?i:details.length-i-1)*35));
  };
  refresh();
}
function setupCalendar(){
  $$('[data-ribbon]').forEach(b=>b.onclick=()=>{ribbonAll=b.dataset.ribbon==='all';renderDates()});
  // On paper every date is open.
  let closed=[];
  addEventListener('beforeprint',()=>{closed=$$('#dates details:not([open])');closed.forEach(d=>d.open=true)});
  addEventListener('afterprint',()=>{closed.forEach(d=>d.open=false);closed=[]});
  renderDates();
}
function ownDatesPage(){
  return `<h2 id="panel-title">Свои даты в FAU</h2><p class="panel-lead">Впиши даты из писем FAU. Они появятся в календаре и в плане на этом устройстве.</p>
    <form id="own-dates"><label for="own-exam">Последний день сдачи экзаменов</label><input type="date" id="own-exam" min="2026-12-01" max="2030-12-31" value="${state.mine.exam||''}"><p>Его называет Prüfungsamt. <button type="button" data-open="exams">Готовое письмо</button></p>
    <label for="own-pay">Последний день оплаты взноса (Rückmeldung)</label><input type="date" id="own-pay" min="2026-12-01" max="2030-12-31" value="${state.mine.pay||''}"><p>Дата, сумма и счёт стоят в письме FAU. Пока письма нет, ориентир такой: первая неделя февраля за летний семестр, начало июля за зимний.</p>
    <div class="row-actions"><button class="primary">${icon('ok')}Сохранить даты</button></div><p role="status" id="own-status"></p></form>`;
}
function ownDatesForm(root){
  root.querySelector('#own-dates').onsubmit=e=>{
    e.preventDefault();
    for(const k of ['exam','pay']){const v=root.querySelector('#own-'+k).value;if(v)state.mine[k]=v;else delete state.mine[k]}
    persist();renderDates();drawJourney();
    const list=eventList().filter(x=>x.mine==='exam'||x.mine==='pay');
    root.querySelector('#own-status').innerHTML=(persistent?'Сохранено. ':'Браузер не даёт сохранить даты, они пропадут при закрытии страницы. ')+list.map(x=>`<a class="ics" download="${x.id}.ics" href="${icsHref(x)}">${icon('date')}В календарь: ${dateText(x.date)}</a>`).join(' ');
  };
}

// ---------- Progress ----------
const routesKey='franken-postkarte.v1.routes';
let cursor=0,tasks=[],persistent=true;
const token=(i,id=state.id)=>(i<2?'base':id)+'-'+i;
const allTokens=new Set(programs.flatMap(p=>[0,1,2,3,4,5,6,7].map(i=>token(i,p.id))));
// other: marks of routes that are not in this version of the guide. They are kept, not deleted.
// sent and got: the days a letter went out and its answer came.
const state={id:'slav',chosen:false,done:new Set(),other:[],when:{},bits:{},own:{},sent:{},got:{},mine:{},no:{},end:{},card:[]};
const isDone=(i,id=state.id)=>state.done.has(token(i,id));
const countFor=id=>[0,1,2,3,4,5,6,7].reduce((n,i)=>n+Number(isDone(i,id)),0);
const ownCount=id=>[2,3,4,5,6,7].reduce((n,i)=>n+Number(isDone(i,id)),0);
const firstPending=()=>[0,1,2,3,4,5,6,7].findIndex(i=>!isDone(i));
// The next open step after this one. After the last one it goes on from the first.
const nextAfter=i=>[1,2,3,4,5,6,7].map(k=>(i+k)%8).find(k=>!isDone(k))??-1;
const bitsOf=i=>tasks[i].bits?(state.bits[tasks[i].bits]||[]):[];
const isDay=s=>{const t=typeof s==='string'?Date.parse(s+'T00:00Z'):NaN;return !isNaN(t)&&s>'2000'&&s<'2100'&&new Date(t).toISOString().slice(0,10)===s};
// One damaged value must not stop the page, so only what has the right form is taken over.
function readState(raw){
  const x=JSON.parse(raw),list=v=>Array.isArray(v)?v.filter(k=>typeof k==='string'):[],day=v=>isDay(v)?v:'',oneOf=(set,v)=>Object.keys(set).includes(v)?v:'';
  const pick=(v,fn)=>Object.fromEntries(Object.entries(v&&typeof v==='object'&&!Array.isArray(v)?v:{}).map(([k,y])=>[k,fn(y)]).filter(([,y])=>y));
  if(!x||typeof x!=='object'||Array.isArray(x))throw Error();
  const marks=[...new Set([...list(x.done),...list(x.other)])],known=marks.filter(k=>allTokens.has(k)),id=profile(x.id)?x.id:'slav';
  return {id,chosen:x.chosen??(known.length>0||x.id!=='slav'),done:new Set(known),other:marks.filter(k=>!allTokens.has(k)),
    when:pick(x.when,day),bits:pick(x.bits,list),own:pick(x.own,v=>typeof v==='string'?v:''),sent:pick(x.sent,day),got:pick(x.got,day),mine:pick(x.mine,day),
    no:pick(x.no,v=>v&&typeof v==='object'&&{date:day(v.date),last:day(v.last),why:oneOf(reasons,v.why)||'unknown'}),end:pick(x.end,v=>oneOf(outcomes,v)),card:Array.isArray(x.card)?x.card.filter(Number.isInteger):[]};
}
function loadState(){
  let raw=null;
  try{raw=localStorage.getItem(routesKey)}catch{persistent=false}
  if(!raw)return;
  try{
    Object.assign(state,readState(raw));
    if(state.other.length||JSON.parse(raw).id!==state.id)keepCopy(raw);
  }catch{keepCopy(raw)}
}
// A record with unknown marks, an unknown route or unreadable text goes to a second key before it is overwritten.
// Unknown fields and single damaged values are dropped without a copy.
function keepCopy(raw){
  try{localStorage.setItem(routesKey+'.backup',raw)}catch{}
}
function persist(){
  try{localStorage.setItem(routesKey,JSON.stringify({...state,done:[...state.done]}));persistent=true}catch{persistent=false}
}
// Why a route was refused. The first letter goes into the transfer code.
const reasons={language:'Уровень или сертификат немецкого',papers:'Диплом или документы',full:'Не осталось мест',date:'Пропущен срок подачи',visa:'Нет разрешения миграционного ведомства',unknown:'Причина не названа'};
const outcomes={yes:'Приняли',wait:'Жду ответа',other:'Другой путь'};
// Whoever continues the master's asked for more time, not for a place.
const outcomeText=(end,id)=>end==='yes'&&id==='stay'?'Продлили':outcomes[end];
const byLetter=(set,c)=>Object.keys(set).find(k=>k[0]===c);
// A compact transfer string avoids uploading documents or creating an account.
// Words written into the letters are personal, so they are left out.
const dayZero=Date.UTC(2026,0,1);
const packDay=iso=>{const n=iso?Math.round((Date.parse(iso)-dayZero)/864e5):-1;return n<0||n>46654?'zzz':n.toString(36).padStart(3,'0')};
const unpackDay=s=>s==='zzz'?'':new Date(dayZero+parseInt(s,36)*864e5).toISOString().slice(0,10);
const checksum=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36).padStart(7,'0').slice(-4)};
function passCode(){
  const marks=['base',...programs.map(p=>p.id)].map(k=>k+':'+[0,1,2,3,4,5,6,7].filter(i=>state.done.has(k+'-'+i)).map(i=>i+packDay(state.when[k+'-'+i])).join('')).filter(s=>!s.endsWith(':'));
  const bits=Object.keys(bitSets).map(k=>[k,bitSets[k].reduce((n,[key],i)=>n|(state.bits[k]||[]).includes(key)<<i,0)]).filter(x=>x[1]).map(([k,n])=>'b-'+k+':'+n.toString(36));
  const letterDays=k=>drafts.map((d,i)=>state[k][d.id]?i+packDay(state[k][d.id]):'').join(''),sent=letterDays('sent'),got=letterDays('got');
  const mine=['exam','pay'].map((k,i)=>state.mine[k]?i+packDay(state.mine[k]):'').join('');
  const no=programs.filter(p=>state.no[p.id]).map(p=>{const x=state.no[p.id];return 'n-'+p.id+':'+packDay(x.date)+packDay(x.last)+(x.why||'u')[0]});
  const end=programs.filter(p=>outcomes[state.end[p.id]]).map(p=>'e-'+p.id+':'+state.end[p.id][0]);
  const text=['FR27b',state.id,...marks,...bits,...(sent?['s:'+sent]:[]),...(got?['g:'+got]:[]),...(mine?['m:'+mine]:[]),...no,...end].join('.');
  return text+'.'+checksum(text);
}
function decodeCode(text){
  const clean=text.replace(/\s+/g,''),parts=clean.split('.'),fresh=parts[0]==='FR27b';
  if(!fresh&&parts[0]!=='FR27')throw Error('unknown');
  if(fresh&&(parts.length<3||checksum(parts.slice(0,-1).join('.'))!==parts.pop()))throw Error('cut');
  const out={id:profile(parts[1])?parts[1]:'',done:new Set(),when:{},bits:{},sent:{},got:{},mine:{},no:{},end:{}};
  const days=(s,fn)=>{for(const [,i,day] of s.matchAll(/(\d)([0-9a-z]{3})/g))fn(+i,unpackDay(day))};
  for(const entry of parts.slice(2)){
    const m=entry.match(/^([a-z-]+):([0-9a-z]+)$/);
    if(!m)continue;
    const [,key,value]=m;
    if(key==='s'||key==='g')days(value,(i,d)=>{if(drafts[i]&&d)out[key==='s'?'sent':'got'][drafts[i].id]=d});
    else if(key==='m')days(value,(i,d)=>{if(d)out.mine[['exam','pay'][i]]=d});
    else if(key.startsWith('n-')){const r=key.slice(2),why=byLetter(reasons,value[6]);if(profile(r)&&why)out.no[r]={date:unpackDay(value.slice(0,3)),last:unpackDay(value.slice(3,6)),why}}
    else if(key.startsWith('e-')){const r=key.slice(2),end=byLetter(outcomes,value);if(profile(r)&&end)out.end[r]=end}
    else if(key.startsWith('b-')){const set=bitSets[key.slice(2)];if(set)out.bits[key.slice(2)]=set.filter((_,i)=>parseInt(value,36)>>i&1).map(b=>b[0])}
    else if(fresh)days(value,(i,d)=>{const t=key+'-'+i;if(allTokens.has(t)){out.done.add(t);if(d)out.when[t]=d}});
    else for(const n of value)if(allTokens.has(key+'-'+n))out.done.add(key+'-'+n);
  }
  if(!out.id&&!out.done.size)throw Error('unknown');
  return out;
}
function mergeCode(x){
  x.done.forEach(t=>state.done.add(t));
  state.when={...x.when,...state.when};state.sent={...x.sent,...state.sent};state.got={...x.got,...state.got};state.mine={...x.mine,...state.mine};state.no={...x.no,...state.no};state.end={...x.end,...state.end};
  for(const [k,v] of Object.entries(x.bits))state.bits[k]=[...new Set([...(state.bits[k]||[]),...v])];
}
function mark(i,on){
  const t=token(i);
  if(on){state.done.add(t);state.when[t]??=today()}else{state.done.delete(t);delete state.when[t]}
}

// ---------- The plan ----------
const wide=()=>window.matchMedia('(min-width:46.01rem)').matches;
// Telegram on the iPhone shows a page in a sheet that goes after the finger: down to put it away, to the right to close it.
// Its own script sends this message when the thing under the finger moves, and the sheet lets go. At the ring, the photos
// and the slider something else moves, so the page says it itself: at the first touch and, to be sure, now and then after it.
if(window.TelegramWebviewProxy){
  let told=0;
  ['touchstart','touchmove'].forEach(name=>document.addEventListener(name,e=>{
    if(!e.target.closest?.('.ring-grip,.photo-next,[type=range]')||name==='touchmove'&&e.timeStamp-told<80)return;
    told=e.timeStamp;
    try{TelegramWebviewProxy.postEvent('cancellingTouch','{}')}catch{}
  },{passive:true}));
}
const routeName=p=>p.name+(countFor(p.id)>0?' · '+countFor(p.id)+'/8':'');
function selector(){
  const option=p=>`<option value="${p.id}" ${p.id===state.id?'selected':''}>${routeName(p)}</option>`;
  const opts=Object.keys(routeGroups).map(k=>`<optgroup label="${routeGroups[k]}">${programs.filter(p=>p.group===k).map(option).join('')}</optgroup>`).join('');
  return `<label class="route-label"><span>${state.chosen?'Маршрут':'Пример'}</span><span class="route-box"><select id="route" aria-label="Маршрут">${opts}</select>${icon('chevron')}</span></label>
    <button class="${state.chosen?'plain':'primary'} pick-route" data-open="routes">${icon('sheet')}${state.chosen?'Сравнить маршруты':'Выбрать свой маршрут'}</button>`;
}
// An iPhone opens the list, the date wheel or the keyboard of a field that gets the focus from a script. So after a press with a finger no field gets it unasked.
let byFinger=false,presses=0;
document.addEventListener('pointerdown',e=>{byFinger=e.pointerType==='touch';presses++},true);
document.addEventListener('keydown',()=>{byFinger=false},true);
// twice: the second half of a double click or a double tap. Phones count every tap as a first one, so time and place decide as well.
// Something else may lie under the finger by then, a click on that is lost on purpose. What a label hands on to its checkbox belongs to the same press.
let twice=false,lastClick={};
document.addEventListener('click',e=>{
  if(e.detail<2&&lastClick.press===presses)return;
  const on=e.target.closest('button,a,summary,label')||e.target,near=e.detail>0&&e.timeStamp-lastClick.time<400&&Math.hypot(e.clientX-lastClick.x,e.clientY-lastClick.y)<25;
  twice=near||e.detail>1;if(twice)setTimeout(()=>{twice=false});
  if(!near)lastClick={press:presses,time:e.timeStamp,x:e.clientX,y:e.clientY,on};
  else if(on!==lastClick.on){e.preventDefault();e.stopPropagation()}
},true);
// Draws the inside of a box anew around one menu that stays the same element, so it needs no focus from here.
function drawAround(menu,box,html){
  const next=document.createElement('div');
  next.innerHTML=html;
  let old=box.querySelector(menu),twin=next.querySelector(menu);
  if(!old||!twin){box.innerHTML=html;return}
  for(;old!==box;old=old.parentNode,twin=twin.parentNode){
    const fresh=[...twin.parentNode.childNodes],at=fresh.indexOf(twin);
    [...old.parentNode.childNodes].forEach(n=>{if(n!==old)n.remove()});
    old.before(...fresh.slice(0,at));old.after(...fresh.slice(at+1));
  }
}
function drawPicker(){
  drawAround('#route',$('#route-picker'),selector());
  const menu=$('#route');
  [...menu.options].forEach(o=>{const name=routeName(profile(o.value));if(o.text!==name)o.text=name});
  if(menu.value!==state.id)menu.value=state.id;
}
function taskLinks(links){
  return `<div class="refs">${links.map(([k,label])=>byId(k)?`<button data-open="${k}">${label}</button>`:linkTo(k,label)).join('')}</div>`;
}
function bitsBox(i){
  const list=bitSets[tasks[i].bits],have=bitsOf(i).filter(k=>k!=='*');
  if(!list)return '';
  return `<fieldset class="pieces"><legend>Части марки: ${have.length} из ${list.length}</legend>${list.map(([k,label])=>`<label><input type="checkbox" data-bit="${k}" ${have.includes(k)?'checked':''}><span>${label}</span></label>`).join('')}</fieldset>`;
}
// The stamp beside the step. With pieces it is coloured strip by strip.
function stepStamp(i){
  const p=profile(state.id),spot=placeFor(p.city,i),list=bitSets[tasks[i].bits],have=list?bitsOf(i):[];
  if(isDone(i))return `<div class="step-stamp done">${stampSvg(spot,i,{date:shortDate(state.when[token(i)])})}</div>`;
  const cut=list?.map(([k],n)=>`${have.includes(k)?'#000':'#0000'} ${n/list.length*100}% ${(n+1)/list.length*100}%`).join();
  const full=have.length?`<div class="stamp-parts" style="-webkit-mask-image:linear-gradient(98deg,${cut});mask-image:linear-gradient(98deg,${cut})">${stampSvg(spot,i)}</div>`:'';
  return `<div class="step-stamp">${stampSvg(spot,i,{done:false})}${full}</div>`;
}
function taskView(){
  const task=tasks[cursor],done=isDone(cursor),t=token(cursor),spot=placeFor(profile(state.id).city,cursor),refused=state.no[state.id];
  return `<div class="step-tag"><b>Шаг ${cursor+1} из 8</b><span>${done?'Выполнено':task.when}</span></div>
    <div class="step-top"><h3 id="step-title" tabindex="-1">${task.title}</h3>${stepStamp(cursor)}</div>
    ${task.text.split('\n').map(t=>`<p>${t}</p>`).join('')}${bitsBox(cursor)}${taskLinks(task.links)}
    ${done?`<label class="when-done">Дата на штемпеле <input type="date" id="when-done" value="${state.when[t]||''}" max="${today()}"></label>`:''}
    ${cursor===6?`<p class="refused-line">${refused?`Отказ отмечен${refused.date?' '+dateText(refused.date):''}. <button data-open="refusal">Открыть порядок действий</button>`:'<button data-open="refusal">Пришёл отказ</button>'}</p>`:''}
    <div class="quest-actions">${done?
      `<button class="primary" data-next>${firstPending()<0?'К завершению':'Следующий шаг'}${icon('arrow')}</button><button class="bare" data-complete="${cursor}">Снять отметку</button>`:
      `<button class="primary" data-complete="${cursor}">${icon('ok')}Отметить выполненным</button><span class="up-next">За шаг даётся марка «${spot.name}»</span>`}
    </div>`;
}
function finaleFallback(){
  return `<div class="focus-step"><h3 id="step-title" tabindex="-1">Все восемь шагов отмечены</h3><p>Сроки и разрешения сверяй с официальными ответами FAU и ведомства. Можно вернуться к любому шагу или открыть другой маршрут.</p><div class="quest-actions"><button class="primary" data-step="7">К последнему шагу</button></div></div>`;
}
function setupJourney(){
  loadState();
  tasks=makeSteps(profile(state.id));cursor=firstPending();
  const main=$('#journey');
  main.innerHTML=`<div id="route-line"></div><p id="term-note" class="plain-note" hidden></p>
    <div id="finale" hidden></div>
    <div class="trip">
      <div class="strip" role="group" aria-label="Перейти к шагу"></div>
      <article class="focus-step" aria-labelledby="step-title" id="focus-step"></article>
      <aside class="album" aria-label="Мои марки">
        <div class="album-head"><h3>Мои марки</h3><strong id="score"></strong></div>
        <div class="meter" role="progressbar" aria-label="Выполненные шаги" aria-valuemin="0" aria-valuemax="8"><div></div></div>
        <div id="stamps"></div>
        <p id="album-caption">Это твои отметки, а не решение ведомства.</p>
      </aside>
    </div>
    <div id="shelf"></div>
    <div class="plan-controls"><button class="plain" id="all-steps" aria-controls="outline" aria-expanded="false">Все шаги ${icon('chevron')}</button>
      <button class="plain" id="backup" aria-controls="backup-sheet" aria-expanded="false">Сохранить или перенести отметки ${icon('chevron')}</button>
      <p class="sr" id="feedback" aria-live="polite"></p></div>
    <ol id="outline" hidden></ol>
    <div id="backup-sheet" hidden>
      <div><h3>Код с отметками</h3><p>Скопируй код и сохрани его себе. В нём маршрут, отметки с датами, части марок, даты писем, отказы, итоги маршрутов и твои даты FAU. Слов из писем в коде нет.</p>
        <input aria-label="Код с отметками" id="pass" type="text" readonly spellcheck="false"><button class="plain" id="copy-pass">${icon('copy')}Скопировать код</button></div>
      <form id="restore-form"><h3>На другом устройстве</h3><p>Вставь код здесь. Его отметки добавятся к тем, что уже есть.</p>
        <input type="text" id="restore" placeholder="FR27b.…" aria-label="Код для переноса" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="plain" id="read-pass">Перенести отметки</button>
        <p role="status" id="pass-status"></p></form>
    </div>
    <p class="plan-foot"><span id="save-label"></span></p>
    <div id="town"></div>`;
  $('#route-picker').onchange=e=>{if(e.target.id==='route')activate(e.target.value)};
  // Only one of the two is open, so it always begins right under the buttons. The page moves up only as far as the pressed button stays in view.
  const panes=[[$('#all-steps'),$('#outline')],[$('#backup'),$('#backup-sheet')]];
  panes.forEach(([btn,pane])=>{btn.onclick=()=>{
    const open=pane.hidden;
    panes.forEach(([b,p])=>{p.hidden=p!==pane||!open;b.setAttribute('aria-expanded',String(!p.hidden))});
    const by=Math.min(pane.getBoundingClientRect().bottom+12-innerHeight,btn.getBoundingClientRect().top-$('#mast').offsetHeight-12);
    if(open&&by>0)scrollBy({top:by});
  }});
  $('#copy-pass').onclick=async()=>{
    const ok=await writeClipboard($('#pass').value);
    if(ok)notice('Код скопирован');else{$('#pass').focus();$('#pass').select();notice('Скопируй выделенный код вручную')}
  };
  $('#restore-form').onsubmit=e=>{
    e.preventDefault();
    const field=$('#restore'),say=t=>$('#pass-status').textContent=t;
    if(!field.value.trim()){say('Вставь код в поле.');return}
    let found;
    try{found=decodeCode(field.value)}catch(x){say(x.message==='cut'?'Код скопирован не целиком. Скопируй его ещё раз.':'Код не распознан. Он начинается с FR27.');return}
    mergeCode(found);steady('#restore-form',()=>activate(found.id||state.id));field.value='';
    const n=found.done.size;
    say(n?`${plural(n,'Перенесена','Перенесено','Перенесено')} ${n} ${plural(n,'отметка','отметки','отметок')}.`:'Данные из кода перенесены. Выполненных шагов в нём нет.');
  };
  let lastCheck=-Infinity;
  main.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const d=btn.dataset;
    if(d.complete!==undefined){
      // A quick second click must not mark a step that has just slid under the pointer.
      if(+d.complete!==cursor||twice||e.detail&&e.timeStamp-lastCheck<480&&!isDone(cursor))return;
      lastCheck=e.timeStamp;
      const i=cursor,had=isDone(i),r=btn.getBoundingClientRect();
      pressed=[r.left+r.width/2,r.top-$('#plan').getBoundingClientRect().top];
      mark(i,!had);
      if(!had){settle(i,nextAfter(i));return}
      if(tasks[i].bits)state.bits[tasks[i].bits]=bitsOf(i).filter(k=>k!=='*');
      steady('#focus-step .quest-actions',()=>settle(null,i));
      $('[data-complete]').focus({preventScroll:true});say('Отметка снята');
    }else if(d.next!==undefined||d.step!==undefined)goStep(d.next!==undefined?nextAfter(cursor):+d.step);
    else if(d.route)activate(d.route,true);
  });
  main.addEventListener('change',e=>{
    const el=e.target;
    if(el.dataset.bit)toggleBit(cursor,el.dataset.bit,el.checked);
    else if(el.id==='when-done'){
      const t=token(cursor);
      // While the year is being typed the field already gives 0002, 0020 and 0202. The field itself is not drawn again, so the typing goes on.
      if(el.value>'2020'&&el.value<=today())state.when[t]=el.value;else delete state.when[t];
      persist();drawJourney(null,false,true);
    }
  });
  // A day that was not saved does not stay in the field.
  main.addEventListener('focusout',e=>{if(e.target.id==='when-done')e.target.value=state.when[token(cursor)]||''});
  window.addEventListener('storage',e=>{
    if(e.key!==routesKey||!e.newValue)return;
    // Marks from another tab are taken over. The route and the open step of this tab stay.
    try{const {id}=state;Object.assign(state,readState(e.newValue),{id});if(cursor<0&&firstPending()>=0)cursor=firstPending();drawJourney();renderLetters();renderDates()}catch{}
  });
  drawJourney();
}
const say=t=>{$('#feedback').textContent=t};
// Saves, draws and, if a stamp was just earned, shows it before the next step takes over. The page moves only to another step.
function settle(won,next){
  const move=next!==cursor;
  state.chosen=true;persist();cursor=next;drawJourney(won,move);renderDates();
}
function toggleBit(i,key,on){
  const name=tasks[i].bits,all=bitSets[name].map(b=>b[0]),set=new Set(bitsOf(i));
  if(on)set.add(key);else set.delete(key);
  const have=all.filter(k=>set.has(k)),complete=have.length===all.length;
  let won=null;
  if(complete&&!isDone(i)){mark(i,true);set.add('*');won=i}
  // '*' remembers that the step was completed by its pieces, so taking one away opens it again.
  if(!on&&set.has('*')){set.delete('*');if(isDone(i))mark(i,false)}
  state.bits[name]=set.has('*')?[...have,'*']:have;
  // The pressed row stays under the finger, whatever changes above it.
  const row=`[data-bit="${key}"]`;
  if(won!==null){steady(row,()=>settle(won,i));$('#step-title').focus({preventScroll:true});return}
  state.chosen=true;persist();steady(row,()=>drawJourney());
  $(row)?.focus({preventScroll:true});
}
function goStep(i,scroll=true){
  cursor=i;drawJourney(null,scroll);
}
// move: the plan comes into view, as after a press on a step.
function activate(id,move=false){
  if(!profile(id))return;
  state.id=id;state.chosen=true;tasks=makeSteps(profile(id));cursor=firstPending();
  persist();drawJourney(null,move);renderDates();
  if(!move)tween($('#focus-step'),[{opacity:.44,translate:'12px 0'},{opacity:1,translate:'0 0'}],310);
}
function drawTerm(){
  const note=$('#term-note'),e=eventList().find(x=>x.id.startsWith('rueckmeldung')&&forRoute(x)&&!isPast(x)&&x.date<=addDays(today(),60));
  note.hidden=!e;
  if(e)note.innerHTML=e.mine?`Взнос FAU (Rück\u00admeldung) оплатить до <b>${dateText(e.date,true)}</b>. <button data-open="dates">Изменить дату</button>`:
    `Примерный срок взноса FAU (Rück\u00admeldung): <b>${glue(e.label[0].toLowerCase()+e.label.slice(1))} 2027 года</b>. Точный день стоит в письме FAU. <button data-open="dates">Вписать свою дату</button> <button data-open="fau">Подробнее</button>`;
}
let town=null,drawn='';
// Under a narrow stamp a long name may be divided at these seams: Kaiser-burg.
const divided=name=>name.replace(/(\S)(?=burg|steg|nalzug|zug|nottenkirche|tenkirche|kirche|torturm|turm|haus|gerber|gasse|berger|nischer|bertus|gerie|rieder)/g,'$1\u00ad');
function drawJourney(won=null,move=false,typing=false){
  const p=profile(state.id),n=countFor(state.id),finished=cursor===-1,date=i=>shortDate(state.when[token(i)]);
  drawPicker();
  // At step 3 its button keeps its place, otherwise the row of stamps would move under the finger.
  $('#route-line').innerHTML=`<p>${factLine(p)} <button data-open="routes">Все условия</button>${finished?'':` <button data-step="2"${cursor===2?' style="visibility:hidden"':''}>К шагу 3</button>`}</p>`;
  $('#plan-call').textContent=n===8?'Мой план':state.done.size?'Продолжить план':'Начать план';
  drawTerm();
  const trip=$('.trip'),finale=$('#finale'),focus=$('#focus-step');
  trip.hidden=finished;finale.hidden=!finished;
  if(finished){
    focus.textContent='';
    if(won!==null||!finale.firstChild||finale.dataset.route!==state.id){
      finale.dataset.route=state.id;finale.innerHTML=finaleFallback();
      const late=!arrived.has('keepsake');
      need('keepsake').then(()=>{
        if(cursor!==-1||finale.dataset.route!==state.id)return;
        const here=finale.contains(document.activeElement);
        try{Keepsake.mount(finale,won!==null)}catch(e){complain(e);finale.innerHTML=finaleFallback()}
        // The reader may have gone on while the card was on its way.
        if(move&&!late)focusStep(finale);else if(here)finale.querySelector('#step-title').focus({preventScroll:true});
      },()=>{});
    }
  }else if(typing)focus.querySelector('.step-stamp').outerHTML=stepStamp(cursor);
  else{
    finale.innerHTML='';
    // A tick draws the same step again, its open cards stay.
    const kept=drawn===state.id+cursor?unfoldedIn(focus):{};
    drawn=state.id+cursor;
    focus.innerHTML=taskView();markWords(focus);unfoldAgain(focus,kept);
    focus.classList.toggle('is-done',isDone(cursor));
  }
  // The card for the end is there before the last step is marked.
  if(n===7)need('keepsake').catch(()=>{});
  $('#score').textContent=n+' из 8';
  $('.meter').setAttribute('aria-valuenow',n);
  $('.meter>div').style.transform='scaleX('+n/8+')';
  // The row above the step on a phone and the album lead to the same eight steps.
  const link=(t,i)=>`data-step="${i}" aria-label="Шаг ${i+1}. ${t.label}. Марка «${placeFor(p.city,i).name}» ${isDone(i)?'получена'+(date(i)?' '+dateText(state.when[token(i)]):''):'ещё не получена'}" title="${t.label}" ${i===cursor?'aria-current="step"':''}`;
  $('.strip').innerHTML=tasks.map((t,i)=>`<button ${link(t,i)}>${stampSvg(placeFor(p.city,i),i,{done:isDone(i)})}</button>`).join('');
  $('#stamps').innerHTML=tasks.map((t,i)=>{
    const done=isDone(i),spot=placeFor(p.city,i);
    return `<button class="stamp ${done?'earned':''}" ${link(t,i)} style="--spin:${[-4,3,-3,4,3,-3,4,-4][i]}deg">${stampSvg(spot,i,{done,date:done?date(i):''})}<span lang="de">${done?divided(spot.name):''}</span></button>`;
  }).join('')+(state.no[state.id]?`<div class="refused" title="Отказ">${stampSvg(placeFor(p.city,7),7,{done:false})}<span>Отказ${state.no[state.id].date?' '+shortDate(state.no[state.id].date):''}</span></div>`:'');
  const others=programs.filter(q=>q.id!==state.id&&(ownCount(q.id)||state.no[q.id]||state.end[q.id]));
  $('#shelf').innerHTML=others.length?`<h3>Другие маршруты с отметками</h3><div>${others.map(q=>`<button data-route="${q.id}"><span class="mini" aria-hidden="true">${[0,1,2,3,4,5,6,7].map(i=>`<i class="${isDone(i,q.id)?'on':''}" style="--c:${INKS[i]}"></i>`).join('')}</span><b>${q.name}</b><small>${countFor(q.id)} из 8${state.no[q.id]?', отказ':''}</small></button>`).join('')}</div>`:'';
  $('#outline').innerHTML=tasks.map((t,i)=>`<li><button data-step="${i}" ${i===cursor?'aria-current="step"':''} class="${isDone(i)?'done':''}"><span>${isDone(i)?icon('ok'):i+1}</span><span>${t.title}<small>${isDone(i)?'Выполнено'+(state.when[token(i)]?' '+dateText(state.when[token(i)]):''):t.when}</small></span></button></li>`).join('');
  $('#save-label').innerHTML=saveText();
  $('#pass').value=passCode();
  // The note on the cover can get a line more or less, so it is written before the page moves, and the plan stays where it is.
  steady('#plan',()=>document.dispatchEvent(new CustomEvent('plan',{detail:{done:n,won}})));
  if(move)focusStep(finished?finale:focus);
  if(won!==null)celebrate(won,move);
  try{town?.sync(won)}catch(e){town=null;complain(e)}
}
// Safari deletes such data after seven days without a visit, a site on the home screen is an exception.
const safari=/iP(hone|ad|od)/.test(navigator.userAgent)||/Safari/.test(navigator.userAgent)&&!/Chrom|Edg|Android/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const installed=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
function saveText(){
  if(!persistent)return 'Браузер не даёт сохранить отметки. Скопируй код перед закрытием страницы.';
  if(safari&&!installed())return `Отметки хранятся только в этом браузере. Safari стирает их, если не открывать гид семь дней (<a href="https://webkit.org/tracking-prevention/"${newTab}>правило WebKit</a>). Сохрани код или добавь гид на экран «Домой». Там своя память, поэтому отметки перенеси кодом.`;
  return 'Отметки хранятся только в этом браузере. Они не подтверждают поступление или ВНЖ.';
}
function focusStep(box){
  const title=box.querySelector('#step-title')||box;
  title.focus({preventScroll:true});
  const goal=wide()?box:box.closest('.trip')||$('#route-line'),r=goal.getBoundingClientRect(),top=$('#mast').offsetHeight-3;
  if(r.top<top||r.top>innerHeight*.44)goal.scrollIntoView({block:'start'});
  tween(box,[{opacity:.52,transform:'translateY(7px)'},{opacity:1,transform:'none'}],320);
}
function celebrate(i,move){
  const p=profile(state.id),spot=placeFor(p.city,i),text='Марка «'+spot.name+'» в альбоме';
  say(text+(countFor(state.id)===8?'. Все восемь марок собраны.':''));
  // On a phone the strip above the step shows the new stamp, a notice would only cover the button. If the page stays where it is, the strip may be out of sight.
  if(wide()||!move&&!visible($('.strip').getBoundingClientRect()))notice(text);
  const ticket=cursor===-1?null:$((wide()?'#stamps':'.strip')+' [data-step="'+i+'"]');
  if(!ticket||reduce())return;
  tween(ticket.querySelector('svg'),[
     {transform:'scale(1.68) rotate(-17deg)',opacity:0},{transform:'scale(.89) rotate(3deg)',opacity:1,offset:.49},{transform:'scale(1.08)',offset:.72},{transform:'scale(1)'}],590,{easing:'ease-out'});
  tween($('#score'),[{scale:1},{scale:1.16,rotate:'-6deg'},{scale:1}],540);
  // Residence permit, language, papers and money stay without sparks.
  if(i===5){if(wide()&&innerHeight>480)planeTo(ticket)}
  else if(i===0||i===2||i===7)for(let k=0;k<12;k++){
    const a=2*Math.PI*k/12,r=(wide()?63:38)+(k%4)*9;
    const fleck=document.createElement('i');
    fleck.setAttribute('aria-hidden','true');fleck.className='fleck';fleck.style.background=INKS[k%8];ticket.append(fleck);
    vanish(fleck,tween(fleck,[{transform:'scale(0)',opacity:0},{transform:'scale(1)',opacity:1,offset:.13},{opacity:1,offset:.5},{opacity:0,transform:`translate(${Math.sin(a)*r}px,${Math.cos(a)*r+14}px) rotate(${k*48}deg) scale(.43)`}],740+k%4*70,{delay:145,easing:'ease-out'}));
  }
}
// The application is on its way: a paper plane flies from the button that was pressed to the new stamp beside the step. By now the button of the next step stands elsewhere.
// The page may be scrolling, so the way is measured on the page and not on the screen. Not on a phone: there the stamp is far from the button, and a plane would come out of nowhere.
let pressed=[0,0];
function planeTo(ticket){
  const b=ticket.getBoundingClientRect(),[x0,down]=pressed,y0=$('#plan').getBoundingClientRect().top+scrollY+down,x1=b.left+b.width/2,y1=b.top+scrollY+b.height/2;
  const el=document.createElement('span'),lift=90+Math.abs(x1-x0)*.18,frames=[];
  el.className='courier';el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="0 -44 78 58"><use href="#plane"/></svg>';
  document.body.append(el);
  for(let k=0;k<=30;k++){
    const t=k/30,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t-Math.sin(Math.PI*t)*lift,dy=(y1-y0)-Math.PI*Math.cos(Math.PI*t)*lift,back=x1<x0?-1:1;
    frames.push({transform:`translate(${x}px,${y}px) scaleX(${back}) rotate(${Math.atan2(dy,Math.abs(x1-x0))*180/Math.PI+33}deg) scale(${1-.45*t})`,opacity:Math.min(1,k/3,(30-k)/3)});
  }
  vanish(el,tween(el,frames,1150,{easing:'cubic-bezier(.4,.05,.4,1)'}));
}
// Called by letter.js after «Я отправила».
function letterSent(id,date=today()){
  if(date)state.sent[id]=date;else delete state.sent[id];
  delete state.got[id];
  if(id==='migration')visaBit('ask',!!date);
  persist();renderLetters();drawJourney();
}
// Called by letter.js after «Ответ пришёл».
function letterGot(id,date=today()){
  if(date)state.got[id]=date;else delete state.got[id];
  if(id==='migration')visaBit('reply',!!date);
  persist();renderLetters();drawJourney();
}
// A letter to the migration office is also a piece of the second stamp. The step itself is marked by hand.
function visaBit(key,on){
  if(isDone(1))return;
  const set=new Set(state.bits.visa||[]);
  if(on)set.add(key);else set.delete(key);
  state.bits.visa=bitSets.visa.map(b=>b[0]).filter(k=>set.has(k));
}
// Letters without an answer after ten working days.
const letterDue=id=>state.sent[id]&&!state.got[id]&&id!=='follow'&&workdaysAfter(state.sent[id],10)<today()&&!(state.sent.follow>state.sent[id]);

// ---------- The drawer ----------
const dialog=$('#panel'),body=$('.panel-guts'),quit=$('#quit'),back=$('#panel-prev');
const web=location.protocol!=='file:';
// chain: the pages under the open one, {id,pos}. It also lives in history.state, so it survives a reload.
let current='',chain=[],returnFocus=null,noticeTimer;
function notice(t){
  const n=$('#notice');
  if(n.parentElement!==(dialog.open?dialog:document.body))(dialog.open?dialog:document.body).append(n);
  n.textContent=t;n.classList.add('visible');
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('visible'),2350);
}
const focusTitle=()=>{const t=body.querySelector('#panel-title');if(!t)return;t.tabIndex=-1;t.focus({preventScroll:true})};
const titled=html=>html.replace('<h2 id="panel-title">','<h2 id="panel-title" tabindex="-1">');
function pageOf(id){
  const item=byId(id);
  if(!item)return null;
  if(topics.includes(item))return {section:'Направления',html:()=>topicPage(item),item};
  if(resources.includes(item))return {section:'Учёба и ВНЖ',html:()=>resourcePage(item),item};
  if(drafts.includes(item))return {section:'Письма',file:'letter',entry:panels.letterSheet,html:()=>panels.letterSheet.html(id),mount:root=>panels.letterSheet.mount?.(root,id),fallback:()=>plainLetter(item),item};
  const p=panels[id];
  return {section:p.caption,file:p.file,entry:p,html:()=>p.html(id),mount:root=>p.mount?.(root,id),item};
}
panels.letterSheet={file:'letter'};
// parts: what was unfolded on this page before the reader went on from it.
function showPanel(id,keepTop=0,returning=false,parts={}){
  const page=pageOf(id);
  if(!page)return;
  const initial=!dialog.open,late=page.file&&!arrived.has(page.file);
  if(closing){closing.cancel();closing=null;dialog.classList.remove('departing')}
  clearFlight();
  current=id;
  // The card stays empty for the lifetime of the open topic, including nested pages.
  if(topics.includes(page.item))setPanelSource($('#topics .tile[data-id="'+id+'"] .card-head img'));
  else if(initial||id==='favorites')setPanelSource(null);
  $('.panel-caption').innerHTML=`<span>${page.section}</span><span aria-hidden="true">${page.item.name}</span>`;
  back.hidden=chain.length===0;
  const plain=()=>{
    if(current!==id)return;
    body.innerHTML=page.fallback?titled(page.fallback()):`<h2 id="panel-title" tabindex="-1">${page.item.name}</h2><p class="panel-lead">Страница не загрузилась. Проверь соединение и открой её ещё раз.</p>`;
    focusTitle();
  };
  const fill=()=>{
    try{body.innerHTML=titled(page.html());page.mount?.(body)}catch(e){complain(e);plain();return}
    markWords(body);unfoldAgain(body,parts);dialog.scrollTop=keepTop;focusTitle();watchTitle();
  };
  if(late){
    body.innerHTML=`<h2 id="panel-title" tabindex="-1">${page.item.name}</h2><p class="panel-lead">Загружаю…</p>`;
    // No answer at all: the plain version stands in from the fourth second on. Whoever has begun to read it keeps it.
    let stand=false;
    const soon=page.fallback&&setTimeout(()=>{if(dialog.open){plain();stand=true}},4000);
    need(page.file).then(()=>{clearTimeout(soon);if(current===id&&dialog.open&&!(stand&&dialog.scrollTop>0))fill()},()=>{clearTimeout(soon);plain()});
  }
  $('#notice').classList.remove('visible');
  if(!dialog.open){
    // Without this the page jumps sideways when its scrollbar disappears.
    const gap=innerWidth-document.documentElement.clientWidth;
    if(gap>0)document.body.style.paddingRight=gap+'px';
    // When the drawer closes, the browser gives the focus back. A menu would open again.
    if(document.activeElement?.tagName==='SELECT')document.activeElement.blur();
    dialog.showModal();document.documentElement.classList.add('reading');
  }
  if(late){focusTitle();dialog.scrollTop=0}else fill();
  panelTransition(initial,returning,keepTop);
}
// The name of the page appears in the top bar once its heading has scrolled away.
let titleWatch=null;
function watchTitle(){
  titleWatch?.disconnect();
  const caption=$('.panel-caption'),title=body.querySelector('#panel-title');
  caption.classList.remove('named');
  if(!title||!('IntersectionObserver' in window))return;
  titleWatch=new IntersectionObserver(es=>{const e=es[es.length-1];caption.classList.toggle('named',!e.isIntersecting&&e.boundingClientRect.top<120)},{root:dialog,rootMargin:'-70px 0px 0px'});
  titleWatch.observe(title);
}
function pushPanel(id,source){
  if(closing||going||!pageOf(id))return;
  if(current===id&&dialog.open){dialog.scrollTop=0;return}
  if(dialog.open)chain=[...chain,{id:current,pos:Math.round(dialog.scrollTop),...unfoldedIn(body)}];
  else{returnFocus=source||document.activeElement;chain=[]}
  if(web){
    // Going back to an address with a section would scroll to the start of that section.
    if(!dialog.open&&location.hash)history.replaceState(null,'',cleanUrl());
    history.pushState({guide:id,chain},'','#open-'+id);
  }
  showPanel(id);
}
// swiped: the phone has already shown the way back itself, a second movement would only repeat it.
let closing=null,panelSource=null,flight=null,swiped=false;
function setPanelSource(next){
  if(panelSource===next)return;
  if(panelSource)panelSource.style.visibility='';
  panelSource=next;
  // Keep the original box measurable for the return flight.
  if(panelSource)panelSource.style.visibility='hidden';
}
function clearFlight(){
  if(!flight)return;
  const f=flight;flight=null;
  f.animation?.cancel();f.token.remove();
  f.pic.style.visibility='';
}
function carryPicture(reverse){
  const pic=dialog.querySelector('.panel-spot'),source=panelSource;
  if(!pic||!source?.isConnected||!source.animate||reduce()||source.src!==pic.src)return;
  const [start,end]=reverse?[pic,source]:[source,pic];
  const a=start.getBoundingClientRect(),b=end.getBoundingClientRect();
  if(!visible(a)||!visible(b)||a.top<0||b.top<0||!pic.naturalWidth)return;
  const tint=getComputedStyle(source.closest('.tile')).getPropertyValue('--tint').trim();
  const token=document.createElement('span'),replica=pic.cloneNode();
  token.className='travel-object';token.setAttribute('aria-hidden','true');
  replica.className='';replica.style.visibility='';token.append(replica);
  const x=a.left+a.width/2,y=a.top+a.height/2;
  const dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
  const size=el=>Math.min(el.offsetWidth,el.offsetHeight);
  const s=size(start),ratio=size(end)/s;
  Object.assign(token.style,{left:x-s/2+'px',top:y-s/2+'px',width:s+'px',height:s+'px'});
  const paper='#fffcf8';
  const frames=[
    {transform:`rotate(${reverse?6:-4}deg)`,backgroundColor:reverse?paper:tint,borderRadius:'9%',opacity:1},
    {transform:`translate(${dx*.54}px,${dy*.5-Math.min(55,Math.abs(dx)*.14)}px) rotate(${reverse?9:-9}deg) scale(${(1+ratio)*.57})`,backgroundColor:tint,borderRadius:'32%',offset:.5},
    {transform:`translate(${dx}px,${dy}px) rotate(${reverse?-4:6}deg) scale(${ratio})`,backgroundColor:reverse?tint:paper,borderRadius:'6%',opacity:1}
  ];
  dialog.append(token);pic.style.visibility='hidden';
  const animation=tween(token,frames,reverse?305:490,{easing:'cubic-bezier(.27,.65,.25,1)'});
  flight={animation,token,pic};
  whenDone(animation,()=>{if(flight?.token===token)clearFlight()});
}
function panelTransition(initial,returning,scroll){
  const surface=dialog.querySelector('.d-shell');
  stop(surface);stop(body);
  if(reduce()||swiped)return;
  const small=innerWidth<701;
  if(initial){
    carryPicture(false);
    tween(surface,[
      {opacity:.55,transform:small?'translateY(8vh) scale(.978)':'translateX(15%) scale(.978)',borderRadius:small?'32px 32px 0 0':'28px 0 0 28px'},
      {opacity:1,transform:'none',borderRadius:'0px'}
    ],440);
    if(!scroll){
      const elems=body.querySelectorAll(':scope>h2,.detail-head h2,.detail-ribbon,.panel-lead,.route-list,.group:first-of-type,.fav-row,.empty-state,.list');
      Array.from(elems).slice(0,5).forEach((el,i)=>tween(el,[{opacity:.54,transform:'translateY(18px)'},{opacity:1,transform:'none'}],390,{delay:58+i*47}));
    }
  }else{
    const x=returning?-46:46;
    tween(body,[{opacity:.25,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],370);
    tween($('.panel-caption'),[{opacity:.4,translate:'0 5px'},{opacity:1,translate:'0 0'}],280);
  }
}
function leave(){
  if(!dialog.open||closing)return;
  const surface=dialog.querySelector('.d-shell');
  clearFlight();stop(surface);stop(body);
  const finish=()=>{closing=null;clearFlight();dialog.close()};
  if(reduce()||swiped||!surface.animate){finish();return}
  carryPicture(true);
  dialog.classList.add('departing');
  const to=innerWidth<701?'translateY(10vh) scale(.98)':'translateX(18%) scale(.985)';
  closing=tween(surface,[{opacity:1,transform:'none'},{opacity:0,transform:to}],flight?305:245,{easing:'cubic-bezier(.45,.01,.5,1)',fill:'forwards'});
  const leaving=closing;
  whenDone(leaving,()=>{if(closing===leaving){finish();leaving.cancel()}});
}
const cleanUrl=()=>location.pathname+location.search;
// history.go() answers later. A second press before the answer must not go back once more: that would leave the site.
let going=0;
function goBack(steps,unanswered){
  if(closing||going)return;
  going=setTimeout(()=>{going=0;unanswered?.()},500);
  history.go(-steps);
}
const depth=()=>(history.state.chain?.length||0)+1;
function dismiss(){
  if(closing||going||!dialog.open)return;
  const s=history.state;
  if(!web||!s?.guide){leave();return}
  // The browser may have dropped the entry behind the drawer. The cross must work anyway.
  goBack(depth(),()=>{if(dialog.open&&!closing&&history.state===s){leave();history.replaceState(null,'',cleanUrl())}});
}
// The browser can close a dialog on its own (second Esc), so everything is put back here and not in leave().
let shutAt=-Infinity;
dialog.addEventListener('close',()=>{
  shutAt=performance.now();closing?.cancel();closing=null;clearFlight();titleWatch?.disconnect();
  dialog.classList.remove('departing');document.body.style.paddingRight='';document.documentElement.classList.remove('reading');
  const first=chain[0]?.id||current;
  current='';chain=[];setPanelSource(null);
  if(web&&history.state?.guide)goBack(depth());
  // The opener may have been drawn anew under the drawer. Then its successor on the screen gets the focus, or the title of the step.
  if(returnFocus&&!returnFocus.isConnected)returnFocus=[...$$(`main [data-open="${first}"]`),$('#step-title')].find(e=>e&&visible(e.getBoundingClientRect()));
  returnFocus?.focus({preventScroll:true});
  returnFocus=null;
});
const wanted=()=>{const id=location.hash.match(/^#open-([a-z]+)$/)?.[1];return id&&pageOf(id)&&id!=='letterSheet'?id:''};
function openFromUrl(){
  const s=history.state,id=wanted();
  if(!id){leave();return}
  if(web&&s?.guide!==id){
    // A direct link: first the plain page, then the drawer. Closing it stays on this site.
    history.replaceState(null,'',cleanUrl());
    chain=[];
    history.pushState({guide:id,chain},'','#open-'+id);
    showPanel(id);return;
  }
  if(current===id&&dialog.open&&!closing){chain=s?.chain||[];back.hidden=!chain.length;return}
  const below=s?.chain||[],from=chain[below.length],returning=dialog.open&&below.length<chain.length,last=returning&&from?.id===id?from:{};
  chain=below;
  showPanel(id,last.pos,returning,last);
}
async function writeClipboard(text){
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return true}}catch{}
  const area=document.createElement('textarea'),had=document.activeElement;
  area.value=text;area.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';
  (dialog.open?dialog:document.body).append(area);area.select();
  let ok=false;
  try{ok=document.execCommand('copy')}catch{}
  area.remove();had?.focus?.({preventScroll:true});
  return ok;
}
const menu=$('.nav-toggle'),nav=$('#site-nav');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  menu.innerHTML=icon(open?'close':'menu');nav.classList.toggle('open',open);
}
// Closes the drawer if needed, then goes to a section and puts the focus there.
function jumpTo(id){
  const jump=()=>requestAnimationFrame(()=>{
    // Another page may have been opened while this one was closing.
    if(dialog.open)return;
    const dest=document.getElementById(id);
    if(web){try{history.replaceState(null,'','#'+id)}catch{}}
    dest?.scrollIntoView({block:'start'});
    const title=id==='plan'?$('#step-title'):dest?.querySelector('h2');
    if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
  });
  if(!dialog.open){jump();return}
  returnFocus=null;
  dialog.addEventListener('close',()=>setTimeout(jump,web?60:0),{once:true});
  dismiss();
}
function setupOffline(){
  // The plate takes a line of the head of the page. What is being read must not slip down by that.
  const plate=$('#offline'),put=on=>{plate.hidden=!on;if(on)plate.textContent=`Нет сети. Показана сохранённая копия, данные от ${checkedOn}.`},show=on=>{if(scrollY>45)steady('main',()=>put(on));else put(on)};
  addEventListener('offline',()=>show(true));addEventListener('online',()=>show(false));
  show(navigator.onLine===false);
  if(!('serviceWorker' in navigator)||location.protocol!=='https:')return;
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='copy'&&plate.hidden)show(true)});
  // The worker told a page from the copy so before anyone listened, so the page asks.
  navigator.serviceWorker.controller?.postMessage('copy?');
  // The copy for a visit without a connection comes last, it must not hold up the photos.
  const register=()=>navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(document.readyState==='complete')register();else addEventListener('load',()=>setTimeout(register,0),{once:true});
}
function boot(){
  renderGrid();setupJourney();setupCalendar();renderLetters();setupMotion();openFromUrl();setupOffline();
  window.addEventListener('popstate',e=>{
    clearTimeout(going);going=0;
    if(e.hasUAVisualTransition){swiped=true;setTimeout(()=>{swiped=false})}
    openFromUrl();
  });
  back.onclick=()=>{
    if(web){goBack(1);return}
    const previous=chain[chain.length-1];
    if(!previous){leave();return}
    chain=chain.slice(0,-1);showPanel(previous.id,previous.pos,true,previous);
  };
  quit.onclick=dismiss;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  // Only a press that starts and ends on the backdrop closes the drawer, not the second half of a double click.
  let pressed=false;
  dialog.addEventListener('pointerdown',e=>{pressed=e.target===dialog});
  dialog.addEventListener('click',e=>{if(e.target===dialog&&pressed&&!twice)dismiss();pressed=false});
  document.addEventListener('click',e=>{
    if(e.target.closest('.nav-toggle')){
      // The menu button lies under the cross of the drawer: an impatient second tap is not meant for it.
      if(performance.now()-shutAt<600)return;
      const open=!nav.classList.contains('open');toggleMenu(open);
      if(open)nav.querySelector('a').focus({preventScroll:true});
      return;
    }
    if(nav.classList.contains('open')&&!e.target.closest('#site-nav')||e.target.closest('#site-nav a'))toggleMenu(false);
    const el=e.target.closest('button,a');
    if(!el)return;
    const d=el.dataset;
    if(d.open)pushPanel(d.open,el);
    else if(d.save){if(!twice)switchBookmark(d.save,el)}
    else if(d.word){if(!twice)unfoldWord(el)}
    else if(d.jump){const part=body.querySelector('#'+d.jump);part.scrollIntoView({block:'start',behavior:reduce()?'auto':'smooth'});part.querySelector('h3').focus({preventScroll:true})}
    else if(d.all!==undefined)filterTopics('all','all');
    else if(d.go){
      e.preventDefault();
      if(d.profile)activate(d.profile);
      jumpTo(d.go);
    }
  });
  nav.addEventListener('focusout',e=>{if(nav.classList.contains('open')&&e.relatedTarget&&!nav.contains(e.relatedTarget)&&e.relatedTarget!==menu)toggleMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
  window.addEventListener('storage',e=>{
    if(e.key!==storageKey)return;
    try{liked=new Set(JSON.parse(e.newValue||'[]').filter(id=>topics.some(t=>t.id===id)))}catch{return}
    syncBookmarks();if(current==='favorites')body.innerHTML=favoritesPage();
  });
  // The paper town and the letters are fetched shortly before they come into view.
  whenSeen($('#town'),()=>need('town').then(()=>{
    try{Town.mount($('#town'));town=Town}catch(e){$('#town').hidden=true;complain(e)}
  },()=>{$('#town').hidden=true}),'600px');
  whenSeen($('#drafts'),()=>need('letter').catch(()=>{}),'600px');
  whenSeen($('#skyline'),()=>{$('#skyline').innerHTML=skyline()},'500px');
  // The sheet of stamps and the letters open with one press, so they are fetched while nobody is waiting for them. Not if the reader saves traffic.
  addEventListener('load',()=>setTimeout(()=>{
    if(!navigator.connection?.saveData)whenIdle(()=>need('sheet').then(()=>whenIdle(()=>need('letter').catch(()=>{})),()=>{}));
  },6000),{once:true});
  document.documentElement.classList.add('ready');document.documentElement.classList.remove('stuck');
  // On a slow line the browser stops following the section in the address before the page has its full height.
  const aim=document.getElementById(location.hash.slice(1));
  if(aim?.matches('main>section')&&!/reload|back/.test(performance.getEntriesByType('navigation')[0]?.type)){
    const go=()=>aim.scrollIntoView({behavior:'instant'}),signs=['wheel','pointerdown','keydown','touchstart'];let free=true;
    go();signs.forEach(n=>addEventListener(n,()=>{free=false},{once:true,passive:true}));
    document.fonts?.ready.then(()=>requestAnimationFrame(()=>{if(free)go()}));
  }
  // After a reload the browser goes to the section in the address, even if the reader was somewhere else.
  // So the page notes the place itself: the number of the section and its distance from the top.
  const placeKey='franken-postkarte.v1.place',parts=$$('main>section'),topOf=s=>Math.round(s.getBoundingClientRect().top);
  try{
    const [n,top]=JSON.parse(sessionStorage.getItem(placeKey)||'[]');sessionStorage.removeItem(placeKey);
    if(parts[n]&&/reload|back/.test(performance.getEntriesByType('navigation')[0]?.type)){
      const go=()=>scrollTo({top:scrollY+topOf(parts[n])-top,behavior:'instant'});
      go();requestAnimationFrame(()=>requestAnimationFrame(go));
    }
  }catch{}
  window.addEventListener('pagehide',()=>{
    const n=parts.filter(s=>topOf(s)<innerHeight/2).length-1;
    try{if(n>=0)sessionStorage.setItem(placeKey,JSON.stringify([n,topOf(parts[n])]))}catch{}
  });
}
boot();
// A tab that stayed open over midnight: calendar, route and dated sentences belong to yesterday.
const born=today();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==born&&!dialog.open&&navigator.onLine)location.reload()});
