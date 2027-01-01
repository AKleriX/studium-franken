'use strict';
// Two pages of the drawer: a German letter with blanks and the card for the counter of an office.
(()=>{
const {fields,counter}=guide;
const names={greetFau:'обращение',prog:'программа',sem:'семестр',matr:'номер билета',modules:'модули',para:'параграф',until:'до какого числа',note:'фраза из Zusatzblatt',target:'новая программа',job:'профессия',firm:'работодатель',start:'дата начала',place:'город',bach:'специальность',years:'сколько лет',month:'месяц и год',study:'предмет',wish:'второй предмет',pair:'два предмета',birth:'дата рождения',addr:'адрес',phone:'телефон',name:'имя и фамилия',sent:'дата письма'};
const readyWords={greetFau:['Sehr geehrte Frau Jahreis','Sehr geehrte Damen und Herren'],para:['§ 16b Abs. 1 AufenthG']};
const typing={name:'autocomplete="name"',phone:'autocomplete="tel" inputmode="tel"',addr:'autocomplete="street-address"',birth:'autocomplete="bday"',sem:'autocomplete="off" inputmode="numeric"',matr:'autocomplete="off" inputmode="numeric"'};
// These four stay in memory until the page is closed. They are never stored.
const secret={matr:'',birth:'',addr:'',phone:''};
// Words of one group always come from the same route: one employer, one programme.
const groups=[['job','firm','start','place'],['target'],['study','wish'],['pair']];
const fill={__proto__:null,
  slav:{target:'Slavistik und Anglistik/Amerikanistik (B.A., Universität Bamberg, 6 Semester)',study:'Slavistik',wish:'Anglistik/Amerikanistik'},
  east:{target:'Islamischer Orient (B.A., Universität Bamberg, 6 Semester)',study:'Islamischer Orient'},
  history:{target:'Interdisziplinäre Mittelalterstudien (B.A., Universität Bamberg, 6 Semester)',study:'Interdisziplinäre Mittelalterstudien'},
  press:{target:'Kommunikationswissenschaft (B.A., Universität Bamberg, 6 Semester)',study:'Kommunikationswissenschaft'},
  buch:{target:'Buchwissenschaft und English and American Studies (B.A., FAU Erlangen-Nürnberg, 6 Semester)',pair:'Buchwissenschaft und English and American Studies'},
  corpus:{target:'Computerlinguistik und English and American Studies (B.A., FAU Erlangen-Nürnberg, 6 Semester)',pair:'Computerlinguistik und English and American Studies'},
  ohm:{target:'Unternehmenskommunikation & Journalismus (B.A., Technische Hochschule Nürnberg, 7 Semester)'},
  sci:{target:'Science Communication (M.Sc., Hochschule Ansbach, 3 Semester)'},
  rxdegree:{target:'Pharmazie (Staatsexamen, FAU Erlangen-Nürnberg, 4 Jahre und 12 Monate praktische Ausbildung)'},
  medicine:{target:'Medizin (Staatsexamen, FAU Erlangen-Nürnberg, 6 Jahre und 3 Monate)'},
  nfs:{job:'staatlich geprüften Fremdsprachenkorrespondentin',firm:'Nürnberger Fremdsprachenschule, Nürnberg',start:'September 2027',place:'Nürnberg'},
  ifa:{job:'staatlich geprüften Fremdsprachenkorrespondentin',firm:'Institut für Fremdsprachen und Auslandsstudien (IFA), Erlangen',start:'September 2027',place:'Erlangen'},
  interpreter:{job:'staatlich geprüften Übersetzerin und Dolmetscherin',firm:'Institut für Fremdsprachen und Auslandsstudien (IFA), Erlangen',start:'September 2027',place:'Erlangen'},
  logo:{job:'Logopädin',firm:'IB Medizinische Akademie, Nürnberg',start:'Oktober 2027',place:'Nürnberg'},
  thalia:{job:'Kauffrau im Einzelhandel',firm:'Thalia, Erlangen',start:'August 2027',place:'Erlangen'},
  fami:{job:'Fachangestellten für Medien- und Informationsdienste',firm:'Universitätsbibliothek der FAU, Erlangen',place:'Erlangen'},
  vnp:{job:'Medienkauffrau Digital und Print',firm:'Verlag Nürnberger Presse, Nürnberg',start:'1. September 2027',place:'Nürnberg'},
  patent:{job:'Patentanwaltsfachangestellten',firm:'Meissner Bolte, Nürnberg',start:'1. September 2027',place:'Nürnberg'},
  pka:{job:'Pharmazeutisch-kaufmännischen Angestellten',firm:'Klinikum Nürnberg',start:'1. September 2027',place:'Nürnberg'},
  tk:{job:'Kauffrau im Gesundheitswesen',firm:'Techniker Krankenkasse, Nürnberg',start:'1. August 2027',place:'Nürnberg'},
  kind:{job:'Hörakustikerin',firm:'KIND, Nürnberg',place:'Nürnberg'}
};
const questions={b2:'Ходишь сейчас на курс B2?'};
const monthsDe=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const germanDate=iso=>{const [y,m,d]=iso.split('-').map(Number);return d+'. '+monthsDe[m-1]+' '+y};
const lost='_____';
const byLetterId=id=>drafts.find(d=>d.id===id);
const dotted=t=>/[.?!]$/.test(t)?t:t+'.';
// On the screen a paragraph sign, a day, a postcode, the hyphen of a short word and the dash of a span stay on one line with what follows.
const bound=t=>t.replace(/(§|\b\d\d?\.|\b\d{5}) (?=\S)/g,'$1\u00a0').replace(/-(?=й|n:|немецки)|–(?=\S)/g,'$&\u2060');

// ---------- The words in the blanks ----------
// What is already printed around a blank is taken away again if it was typed as well.
const before={para:'nach',until:'bis|zum',month:'bis|Ende',start:'ab|dem|zum|am',sent:'am|vom',job:'zur',place:'in',bach:'im|Fach',study:'im|Fach',wish:'das|Fach',birth:'geboren|am',matr:'Matrikelnummer:?',phone:'Tel(efon|[.]?):?'};
const tidy={
  greetFau:v=>v.replace(/[\s,!]+$/,''),
  prog:v=>v.replace(/\s*\(?\bM\.?\s?Sc\b\.?\)?\s*/i,' '),
  sem:v=>(/(?:^|\D)0*([1-9]\d?)(?!\d)/.exec(v)||[,v])[1],
  years:v=>v.replace(/\s+Jahre?n?$/i,''),
  // The keyboard of a phone hides the paragraph sign.
  para:v=>v.replace(/^(§\s*)?(?=\d)/,'§ '),
  // A browser fills in a birthday as 2000-01-31.
  birth:v=>v.replace(/^(\d{4})-(\d\d)-(\d\d)$/,'$3.$2.$1'),
  // One full stop at the end and no second pair of quotation marks. Marks inside the sentence stay.
  note(v){
    const bare=v.replace(/^(''|,,|[„“”"«»‚‘’'])\s*/,'').replace(/\s*(''|[„“”"«»‘’'])(?=[.!?…]?$)/,'');
    if(!/[„“”"«»]/.test(bare))v=bare;
    return !v||/[.!?…]$/.test(v)?v:v+'.';
  }
};
function neat(k,v){
  v=String(v).replace(/\s+/g,' ').trim();
  // Only the quotation needs a full stop of its own. A phone sets one after two spaces. Short words may be abbreviations.
  if(k!=='note')v=v.replace(/([\p{L}\d]{4}|[“”"»)])\s?[.,;:!?]+$/u,'$1');
  if(before[k])v=v.replace(new RegExp(`^(?:(?:${before[k]}) )+`,'i'),'');
  return tidy[k]?tidy[k](v).trim():v;
}
const groupOf=k=>groups.find(g=>g.includes(k));
// The letter to an employer asks about the vocational school and its costs, so the full-time schools are left out there.
const fits=(r,id)=>id!=='employer'||profile(r).group==='job';
const serves=(r,g,id)=>fits(r,id)&&g.some(k=>fill[r]?.[k]);
// The route chosen for this letter, else the current one, else the one with the most marks of its own.
// 'none' is a choice too: a letter to an employer who is not in the guide.
function routeFor(g,id){
  const pick=state.own[id+'@'+g[0]];
  if(pick==='none')return '';
  if(fill[pick]&&serves(pick,g,id))return pick;
  if(serves(state.id,g,id))return state.id;
  const others=programs.filter(p=>serves(p.id,g,id)&&ownCount(p.id)).sort((a,b)=>ownCount(b.id)-ownCount(a.id));
  return others[0]?.id||'';
}
// raw: as typed. text: as it stands in the letter. from: the route the word was taken from.
function wordOf(k,id=page.id){
  if(k==='sent'&&page.about)return {raw:'',text:germanDate(state.sent[page.about]),fixed:true};
  if(k in secret)return {raw:secret[k],text:neat(k,secret[k])};
  const g=groupOf(k),route=g?routeFor(g,id):'',ready=route&&fill[route][k]||'',typed=state.own[route?route+'.'+k:k];
  if(typed===undefined||typed===ready)return {raw:ready,text:ready,route,from:ready&&route};
  return {raw:String(typed),text:neat(k,typed),route,ready};
}
function keep(k,value){
  if(k in secret){secret[k]=value;return}
  const {route}=wordOf(k),key=route?route+'.'+k:k,ready=route&&fill[route][k]||'';
  // An emptied word of a route stays empty, otherwise it would jump back while one is typing.
  if(value===ready||!value&&!ready)delete state.own[key];else state.own[key]=value;
  persist();
}
const isWord=key=>key[0]==='?'||key.includes('@')||fields[key.split('.').pop()];
const isEmpty=(k,id)=>k[0]==='?'?!state.own[k]:!wordOf(k,id).text;

// ---------- Texts with blanks ----------
// The letter to the immigration office can ask about another programme, about an Ausbildung, about both or, in general words, about neither.
// As printed it asks about both. Its «forms» in guide.js hold the paragraphs that differ.
const topicsOf={study:['target','Переход на другую программу'],job:['job','Ausbildung']};
function asksFor(t,id){
  const own=state.own['?'+t],g=groupOf(topicsOf[t][0]);
  return own?own==='yes':!!routeFor(g,id)||state.own[id+'@'+g[0]]==='none'||g.some(k=>state.own[k]);
}
const formOf=id=>{const [a,b]=Object.keys(topicsOf).map(t=>asksFor(t,id));return !byLetterId(id).forms||a&&b?'':a?'study':b?'job':'none'};
function letterOf(id){
  const item=byLetterId(id),form=item.forms?.[formOf(id)];
  return form?{...item,subject:form.subject||item.subject,body:item.body.map((p,i)=>form[i]||p)}:item;
}
const part=/\{\?(\w+)\|([^}]*)\}|\{(\w+)\}/g;
const keysOf=item=>[...new Set([item.subject,...item.body].flatMap(p=>[...p.de.matchAll(part)].map(m=>m[1]?'?'+m[1]:m[3])))];
// The German text for the clipboard, the mail and the printer.
const clean=(t,id)=>t.replace(part,(_,opt,sentence,k)=>opt?(state.own['?'+opt]==='yes'?sentence:''):wordOf(k,id).text||lost).replace(/ {2,}/g,' ').replace(/ +(?=\n|$)/g,'');
const cleanBody=(item,id)=>item.body.map(p=>clean(p.de,id)).join('\n\n');
const wholeText=()=>cleanBody(page.item)+(page.tail?['','----------',clean(page.tail.subject.de,page.about),cleanBody(page.tail,page.about)].join('\n\n'):'');
// Dates and the greeting are put into Russian, all other words stay as they are in the letter.
function inRussian(k,v){
  if(k==='greetFau'){
    const m=/^Sehr geehrter? (Frau|Herr) (.+)$/.exec(v);
    return m?(m[1]==='Frau'?'Уважаемая госпожа ':'Уважаемый господин ')+m[2].replace(/Prof(?:\.|essor(?:in)?) (?:Dr\. )?/,'профессор ').replace('Dr. ','доктор ')+'!':v==='Sehr geehrte Damen und Herren'?'Уважаемые дамы и господа!':v;
  }
  const m=/^(?:(\d\d?)\. ?)?(\S+) (\d{4})$/.exec(v),i=m?monthsDe.indexOf(m[2]):-1;
  return i<0?v:(m[1]?+m[1]+'\u00a0':'')+monthNames[i]+' '+m[3]+' года';
}
// A button is a box that cannot run on over several lines. So the words stand behind it as plain text, the label joins the two.
function inked(text,id,mode){
  return escapeText(text).replace(part,(_,opt,sentence,key)=>{
    const k=opt?'?'+opt:key,blank=mode==='live'&&page.keys.includes(k),
      word=`<span class="letter-word" data-key="${k}" data-of="${id}" ${opt?`data-text="${sentence}"`:`data-name="${names[k]}"`}${mode==='ru'?' data-ru':''}${blank?' aria-hidden="true"':''}></span>`;
    return blank?`<label class="letter-slot"><button type="button" class="letter-blank" data-field="${k}" aria-expanded="false"></button>${word}</label>`:word;
  });
}
// Both sides of the sheet hold both languages: one is seen, the other keeps the place, so the paragraphs lie exactly on top of each other.
function sideOf(item,id,live){
  return [item.subject,...item.body].map((p,i)=>{
    const asks=live?[...p.de.matchAll(part)].filter(m=>m[1]).map(m=>`<div class="letter-strip letter-ask" data-ask="?${m[1]}"${page.lit||state.own['?'+m[1]]?' hidden':''} role="group" aria-label="${questions[m[1]]}"><div><p>${questions[m[1]]}</p><button type="button" class="plain" data-decide="yes">Да, оставить</button><button type="button" class="plain" data-decide="no">Нет, убрать</button></div></div>`).join(''):'';
    return `<div class="letter-pair${i?'':' letter-subject'}"><p class="letter-de" lang="de">${inked(bound(p.de),id,live?'live':'de')}</p><p class="letter-ru">${inked(p.de.startsWith('{greetFau}')?'{greetFau}':bound(p.ru),id,'ru')}</p></div>${asks}`;
  }).join('');
}

// ---------- The page of a letter ----------
let page=null;
const find=s=>page.root.querySelector(s);
// The core keeps one day for the second letter. Several letters may need one, so each day is also kept by letter.
// The transfer code does not carry these notes, then the day of the core counts for every older letter.
const askedOn=id=>{
  const noted=state.own['follow.'+id],last=drafts.some(d=>state.own['follow.'+d.id])?'':state.sent.follow;
  return isDay(noted)&&noted>=state.sent[id]?noted:last>state.sent[id]?last:'';
};
const sentOn=()=>page.about&&askedOn(page.about)!==state.sent.follow?'':state.sent[page.id];
// Letters without an answer, the one that waits longest first.
const waiting=()=>drafts.filter(d=>d.id!=='follow'&&state.sent[d.id]&&!state.got[d.id]).map(d=>d.id).sort((a,b)=>state.sent[a].localeCompare(state.sent[b]));
const overdue=id=>workdaysAfter(state.sent[id],10)<today();
function setUp(id,root=null,about=''){
  clearTimeout(page?.timer);
  const item=letterOf(id);
  page={id,item,root,form:formOf(id),about:'',tail:null,send:item.send,keys:keysOf(item),shown:false,lit:false,open:'',armed:'',marked:0};
  if(id!=='follow')return;
  // The letter chosen last. Once it has been asked about, one that is due goes first.
  const list=waiting(),kept=state.own['follow.letter'],due=list.find(k=>!askedOn(k)&&overdue(k));
  page.about=about||list.includes(kept)&&!(due&&askedOn(kept))&&kept||due||list[0]||(state.sent.follow&&state.sent[kept]?kept:'');
  if(!page.about)return;
  const first=letterOf(page.about),greeting=first.body[0];
  // The second letter greets the same person. As long as that blank is empty, it stays with the general greeting.
  if(!keysOf({subject:greeting,body:[]}).some(k=>isEmpty(k,first.id)))page.item={...item,body:[greeting,...item.body.slice(1)]};
  page.send=first.send;page.keys=keysOf(page.item).filter(k=>k!=='sent');
  const whole=x=>!keysOf(x).some(k=>isEmpty(k,first.id));
  if(whole(first)){page.tail=first;return}
  // Without the text of the first letter below, the second one names its subject, as far as that has all its words.
  const named=whole({subject:first.subject,body:[]}),told=lang=>(named?item.alone[lang]:item.alone[lang].replace(/ mit dem Betreff „\{subject\}“| с темой «\{subject\}»/,''))
    .replace('{subject}',()=>first.subject[lang].replace(part,(_,opt,sentence,k)=>{const w=wordOf(k,first.id).text||lost;return lang==='de'?w:inRussian(k,w)}));
  page.item={...page.item,body:page.item.body.map((p,i)=>i===1?{de:told('de'),ru:told('ru')}:p)};
}
// An address with a button to copy it, which stays on one line with the last word.
function copyable(text,label){
  const [,start,end]=/^(.*?)([^\s-]*)$/.exec(bound(text));
  return `${start}<span class="letter-end">${end}<button type="button" class="letter-copy" data-act="spot" data-text="${escapeText(text)}" lang="ru" aria-label="${label}" title="${label}">${icon('copy')}</button></span>`;
}
function toHtml(){
  const s=page.send,mail=(urls[s.key]||'').startsWith('mailto:')?urls[s.key].slice(7):'',list=waiting();
  const about=page.id!=='follow'?'':!page.about?'<p class="letter-about">Отправленных писем без ответа в гиде нет. Дату первого письма впиши в пропуск.</p>':
    list.length>1?`<div class="letter-about"><label for="letter-about">О каком письме</label><span class="letter-pick"><select id="letter-about">${(list.includes(page.about)?list:[page.about,...list]).map(k=>`<option value="${k}"${k===page.about?' selected':''}>${byLetterId(k).name}</option>`).join('')}</select>${icon('chevron')}</span><p>Отправлено ${dateText(state.sent[page.about],true)}.</p></div>`:
    `<p class="letter-about">О письме «${byLetterId(page.about).name}», отправлено ${dateText(state.sent[page.about],true)}.</p>`;
  return `<section class="letter-to"><h3>Кому</h3>${about}
    <p class="letter-who">${s.who}</p>
    ${mail?`<p class="letter-line">${icon('mail')}<span>${copyable(mail,'Скопировать адрес')}</span></p>`:''}
    ${s.note.split('\n').map(t=>`<p>${t}</p>`).join('')}${s.temp&&today()<=s.temp.until?`<p class="letter-temp">${s.temp.text}</p>`:''}
    ${s.phone?`<p class="letter-line">${icon('call')}<span>${linkTo('tel_nue',s.phone)}, ${bound(s.hours.replace(' ','\u00a0'))}</span></p>`:''}
    ${s.post?`<p class="letter-line">${icon('mail')}<span lang="de">${copyable(s.post,'Скопировать почтовый адрес')}</span></p>`:''}
    ${references(s.links)}</section>`;
}
function sheetHtml(){
  const {id,item,tail,about,send}=page,mail=send.kind==='mail',form=send.kind==='form',post=send.kind==='post';
  const side=live=>sideOf(item,id,live)+(tail?`<div class="letter-tail"><p class="letter-cut">----------</p>${sideOf(tail,about,false)}</div>`:'');
  const copy=(cls,at)=>`<button type="button" class="${cls}"${at} data-act="copy">${icon('copy')}<span>Скопировать текст</span></button>`;
  const topics=item.forms?`<fieldset class="letter-topics"><legend>О чём спросить</legend>${Object.entries(topicsOf).map(([t,[,name]])=>`<label><input type="checkbox" data-topic="${t}"${asksFor(t,id)?' checked':''}><span>${name}</span></label>`).join('')}</fieldset>`:'';
  return topics+`<div class="letter-desk" id="letter-desk">
      <div class="letter-paper no-words" id="letter-paper" role="group" aria-label="Текст письма">
        <div class="letter-cap"><b>Тема</b><button type="button" class="plain letter-lamp" data-act="light"><span>${icon('lamp')}Подержать на свету</span><span>${icon('lamp')}Убрать лампу</span></button></div>
        <div class="letter-side letter-front" id="letter-front">${side(true)}</div>
        <div class="letter-side letter-back" id="letter-back" aria-hidden="true"><div class="letter-mark">${placeSvg(placeById(item.art))}</div><div>${side(false)}</div></div>
      </div>
      <div class="letter-under"><div><p id="letter-from"></p>${about&&!tail?`<p>Текст первого письма не приложен, в гиде заполнены не все пропуски${keysOf(letterOf(about)).some(k=>k in secret&&!secret[k])?': номер билета, дата рождения, адрес и телефон не сохраняются':''}. Добавь его из отправленного письма или <button type="button" class="link" data-open="${about}">заполни их</button>.</p>`:''}</div>
        <button type="button" class="plain letter-off" data-act="light">${icon('lamp')}Убрать лампу</button></div>
      <div class="letter-bar" id="letter-bar"><p id="letter-left" role="status"></p>${mail?`<a class="primary" id="letter-main" data-act="mail" href="${escapeText(urls[send.key])}">${icon('mail')}<span>Открыть в почте</span></a>`:post?`<button type="button" class="primary" id="letter-main" data-act="print">${icon('print')}<span>Напечатать</span></button>`:copy('primary',' id="letter-main"')}</div>
    </div>
    <div class="row-actions letter-more">${mail||post?copy('plain',''):form?linkTo(send.key,send.button+icon('arrow')).replace('<a ','<a class="plain" '):''}
      ${send.post&&!post?`<button type="button" class="plain" data-act="print">${icon('print')}Напечатать</button>`:''}
      <button type="button" class="bare" data-act="subject">Скопировать тему</button></div>
    <div class="letter-manual" id="letter-manual" hidden><label for="letter-raw">Браузер не дал скопировать. Текст выделен, скопируй его вручную.</label><textarea id="letter-raw" readonly lang="de"></textarea></div>
    <p class="sidenote letter-keep"><span id="letter-kept"></span> <button type="button" class="link" data-act="erase" id="letter-erase">Стереть сохранённые слова</button></p>
    <div class="letter-out"><p>После отметки гид покажет день отправки и дату, когда пройдут десять рабочих дней.</p>
      <button type="button" class="primary" data-act="sent">${icon('plane')}${sentOn()?'Отправила ещё раз':'Я отправила'}</button></div>`;
}
// The closed envelope with its stamp. Address and dates are plain type.
function stateHtml(){
  const {id,send,item,about}=page,sent=state.sent[id],got=state.got[id],passed=overdue(id),again=askedOn(id);
  const ink=['schloss','dom'].includes(item.art)?7:['huge','turm'].includes(item.art)?4:['gasse','rathaus'].includes(item.art)?3:item.art==='zug'?2:0;
  const wait=!passed?`Десять рабочих дней пройдут ${dateText(workdaysAfter(sent,10))}. Выходные и праздники Баварии не считаются.`:again?`Десять рабочих дней прошли. Повторное письмо отправлено ${dateText(again)}.`:'Десять рабочих дней прошли, ответа нет.';
  return `<div class="letter-env" aria-hidden="true"><span class="letter-env-stamp">${stampSvg(placeById(item.art),ink,{date:shortDate(sent)})}</span><span class="letter-env-to">${send.who}</span></div>
    <div class="letter-facts"><p class="letter-when" id="letter-when" tabindex="-1">Отправлено ${dateText(sent,true)}.</p>
      ${about&&askedOn(about)?`<p>Первое письмо: «${byLetterId(about).name}», ${dateText(state.sent[about],true)}.</p>`:''}
      ${got?`<p class="letter-when">Ответ пришёл ${dateText(got,got.slice(0,4)!==sent.slice(0,4))}.</p><p>Сохрани ответ вместе с текстом письма.</p>`:`${send.reply?`<p>${send.reply}</p>`:''}<p>${wait}</p>`}
      ${id==='migration'&&(state.bits.visa||[]).includes('ask')?'<p>Отмечено в шаге 2 плана.</p>':''}
      ${!got&&passed&&!again&&id!=='follow'?'<p><button type="button" class="link" data-open="follow">Спросить, дошло ли письмо</button></p>':''}</div>`;
}
const firstDay=()=>state.got[page.id]?state.sent[page.id]:state.sent[page.about]||'2026-01-01';
const stepOf=id=>tasks.findIndex((t,i)=>!t.bits&&!isDone(i)&&t.links.some(l=>l[0]===id));
function sentHtml(){
  const {id,shown}=page,got=state.got[id],i=stepOf(id);
  const next=(got?'':`<button type="button" class="primary" data-act="got">${icon('mail')}Ответ пришёл</button>`)+(page.marked?`<p class="letter-step" id="letter-step" tabindex="-1">${icon('ok')}Шаг ${page.marked} отмечен.</p>`:i>=0?`<button type="button" class="plain" data-act="step" data-i="${i}">${icon('ok')}Отметить шаг ${i+1} выполненным</button>`:'');
  return `<section class="letter-state" aria-label="Отправка письма"><div class="letter-seen" id="letter-seen">${stateHtml()}</div>
    <div class="letter-doing">
      <p class="letter-day"><label for="letter-day">${got?'День ответа':'День отправки'}</label><input type="date" id="letter-day" value="${got||state.sent[id]}" min="${firstDay()}" max="${today()}"><span role="status" id="letter-day-note"></span></p>
      ${next&&`<div class="row-actions">${next}</div>`}
      <div class="letter-less"><button type="button" class="bare" data-act="show" aria-expanded="${shown}">${shown?'Скрыть письмо':'Показать письмо'}</button>${got?'<button type="button" class="bare" data-act="ungot">Снять отметку об ответе</button>':'<button type="button" class="bare" data-act="unsent">Снять отметку об отправке</button>'}</div>
    </div></section>`;
}
const innerHtml=()=>{
  const sent=sentOn();
  return (sent?sentHtml():`<p class="panel-lead">${page.item.brief}</p>`)+(!sent||page.shown?toHtml()+sheetHtml():'');
};
// menu: the menu that was just used and stays in its place.
function draw(lit=false,menu=''){
  page.lit=lit;page.open='';page.armed='';
  if(menu)drawAround(menu,page.root,innerHtml());else page.root.innerHTML=innerHtml();
  markWords(page.root);fresh();
}
// The form of the letter has changed. Everything around the sheet stays as it was, and a lamp that is on stays on.
function redo(){
  const {id,root,about,shown,erased,marked,lit}=page;
  setUp(id,root,about);Object.assign(page,{shown,erased,marked});draw(lit);
  if(!lit)return;
  const desk=find('#letter-desk');
  desk.classList.add('still');shine(true);desk.offsetWidth;desk.classList.remove('still');
}
let sheetWatch=null;
function fresh(){
  paint();count();
  // The bar slides in once a good part of the sheet is on the screen.
  sheetWatch?.disconnect();
  const paper=find('#letter-paper'),bar=find('#letter-bar');
  if(!paper||!('IntersectionObserver' in window))return;
  sheetWatch=new IntersectionObserver(es=>{const e=es[es.length-1];bar.classList.toggle('off',!e.isIntersecting&&e.boundingClientRect.top>0)},{root:dialog,rootMargin:'0px 0px -34% 0px'});
  sheetWatch.observe(paper);
}

// ---------- Filling in ----------
const leftText=n=>n?`${plural(n,'Остался','Осталось','Осталось')} ${n}\u00a0${plural(n,'пропуск','пропуска','пропусков')}`:'Все пропуски заполнены';
const nameOf=id=>'«'+profile(id).name+'»';
function paint(){
  if(!find('#letter-paper'))return;
  page.root.querySelectorAll('.letter-word').forEach(el=>{
    const k=el.dataset.key;
    if(k[0]==='?'){
      const choice=state.own[k];
      el.textContent=choice==='no'?'':el.dataset.text;
      el.classList.toggle('undecided',!choice);el.classList.toggle('left-out',choice==='no');
      return;
    }
    const w=wordOf(k,el.dataset.of),said='ru' in el.dataset?inRussian(k,w.text):w.text,text=bound(said);
    if(el.textContent!==text)el.textContent=text;
    el.lang=said===w.text?'de':'ru';
    el.classList.toggle('empty',!text);el.classList.toggle('taken',!!w.from);el.classList.toggle('fixed',!!w.fixed);
  });
  page.root.querySelectorAll('.letter-blank').forEach(b=>{
    const k=b.dataset.field,choice=state.own[k],w=k[0]==='?'?null:wordOf(k);
    b.setAttribute('aria-label',w?dotted(fields[k].label)+(w.from?` Из маршрута ${nameOf(w.from)}: ${w.text}`:w.text?' Вписано: '+w.text:' Пусто'):'Предложение про курс B2. '+(choice==='yes'?'Остаётся в письме':choice==='no'?'Убрано из письма':'Не решено'));
  });
  page.root.querySelectorAll('[data-ask]').forEach(a=>{
    const k=a.dataset.ask,away=page.lit||!!state.own[k]&&page.open!==k;
    if(away&&!a.hidden)rollUp(a);
    if(!away&&a.hidden){a.hidden=false;unroll(a)}
    a.hidden=away;
    a.querySelectorAll('[data-decide]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.decide===state.own[k])));
  });
  const from=[...new Set(page.keys.map(k=>k[0]==='?'?'':wordOf(k).from).filter(Boolean))],example=!state.chosen&&from.includes(state.id)&&(from.length>1?nameOf(state.id):'он');
  find('#letter-from').textContent=from.length?`Зелёные слова с двойной чертой взяты из ${from.length>1?'маршрутов':'маршрута'} ${from.map(nameOf).join(' и ')}${example?`, ${example} открыт в плане как пример`:''}. Нажми на слово, чтобы исправить его или выбрать другой маршрут.`:'';
  if(page.send.kind==='mail')find('#letter-main').href=mailto().href;
  const stored=Object.keys(state.own).some(isWord);
  find('#letter-kept').textContent=(persistent?'Имя, программа и другие слова хранятся только в этом браузере.':'Браузер не даёт сохранить слова, они пропадут при закрытии страницы.')+' Номер билета, дата рождения, адрес и телефон не сохраняются.';
  const erase=find('#letter-erase');
  erase.hidden=!stored&&!page.erased;erase.textContent=page.erased?'Вернуть стёртые слова':'Стереть сохранённые слова';
}
const tell=(text,long=false)=>{const p=find('#letter-left');if(!p)return;if(p.textContent!==text)p.textContent=text;find('#letter-bar').classList.toggle('long',long)};
const count=()=>{clearTimeout(page.timer);if(page.root.isConnected)tell(leftText(page.keys.filter(k=>isEmpty(k)).length))};
function changed(){page.armed='';page.erased=null;paint();count()}
const blankOf=k=>find(`.letter-front [data-field="${k}"]`);
// A strip that replaces another one under the same line takes over its height.
function unroll(strip,from=0){
  tween(strip,[{height:from+'px',opacity:from?1:.2},{height:strip.offsetHeight+'px',opacity:1}],240);
  tween(strip.firstElementChild,from?[{opacity:.2,transform:'translateX(14px)'},{opacity:1,transform:'none'}]:[{transform:'perspective(44rem) rotateX(-58deg)'},{transform:'none'}],320);
}
// A copy rolls up, the strip itself is out of the way at once.
function rollUp(strip){
  const copy=strip.cloneNode(true),old=strip.querySelector('input');
  if(old)copy.querySelector('input').value=old.value;
  [copy,...copy.querySelectorAll('[id]')].forEach(n=>n.removeAttribute('id'));
  copy.removeAttribute('data-ask');copy.inert=true;copy.setAttribute('aria-hidden','true');
  strip.before(copy);
  vanish(copy,tween(copy,[{height:strip.offsetHeight+'px',opacity:1},{height:'0px',opacity:0}],170,{fill:'forwards'}));
}
function closeStrip(refocus){
  const k=page.open,strip=find('#letter-strip');
  if(!k)return;
  page.open='';
  page.root.querySelectorAll('.letter-blank[aria-expanded=true]').forEach(b=>{b.setAttribute('aria-expanded','false');if(refocus)b.focus({preventScroll:true})});
  if(strip){if(refocus)rollUp(strip);strip.remove()}
  find('#letter-desk').classList.remove('writing');
  paint();count();
}
function stripHtml(k){
  const f=fields[k],g=groupOf(k),{raw,route}=wordOf(k),ready=readyWords[k]||[];
  return `<div><button type="button" class="letter-shut" data-act="shut" aria-label="Закрыть поле">${icon('close')}</button>
    <label for="letter-input">${bound(f.label)}</label>
    <div class="letter-write"><input type="text" id="letter-input" lang="de" value="${escapeText(raw)}" ${typing[k]||'autocomplete="off"'} spellcheck="false" enterkeyhint="next" aria-describedby="letter-hint"><button class="primary">Дальше</button></div>
    <div class="letter-ready" id="letter-ready">${ready.map(t=>`<button type="button" data-put="${escapeText(t)}" lang="de">${t}</button>`).join('')}</div>
    <p id="letter-hint" class="letter-hint">${f.hint?`<span>${bound(dotted(f.hint))}</span> `:''}<span>Например: <b lang="de">${bound(f.example)}</b></span><span id="letter-open"></span></p>
    ${g?`<p class="letter-route"><label for="letter-route">Взять из маршрута</label><span class="letter-pick"><select id="letter-route"><option value="none"${route?'':' selected'}>Не выбран</option>${programs.filter(p=>fill[p.id]?.[k]&&fits(p.id,page.id)||p.id===route).map(p=>`<option value="${p.id}"${p.id===route?' selected':''}>${p.name}</option>`).join('')}</select>${icon('chevron')}</span></p>`:''}</div>`;
}
// What depends on the chosen route: its word as a button, once it was changed, and a date that is still open.
function routeBits(k){
  const w=wordOf(k),box=find('#letter-ready');
  if(!groupOf(k)||!box)return;
  box.innerHTML=w.ready?`<button type="button" data-put="${escapeText(w.ready)}">Вернуть: <span lang="de">${escapeText(w.ready)}</span></button>`:'';
  find('#letter-open').textContent=k==='start'&&w.route&&facts[w.route].open.includes('start')?'Дату по этому маршруту надо уточнить.':'';
}
// The strip stands right under the line with the blank. Safari may break a line at a float, so the mark after the word stays with the word.
function putUnder(slot,strip){
  const rest=slot.nextSibling,end=rest?.nodeType===3?rest.data.search(/[ \n]|$/):0;
  if(end&&end<rest.length)rest.splitText(end);
  (end?rest:slot).after(strip);
}
function openStrip(k,from=blankOf(k)){
  if(page.open===k){closeStrip(true);return}
  if(page.lit)shine(false);
  const word=from.nextElementSibling,last=()=>[...word.getClientRects()].pop(),was=word.getBoundingClientRect().top,old=find('#letter-strip'),high=old&&Math.abs(old.getBoundingClientRect().top-last().bottom)<14?old.offsetHeight:0;
  closeStrip(false);
  page.open=k;page.armed='';
  from.setAttribute('aria-expanded','true');
  let strip,target;
  if(k[0]==='?'){
    paint();strip=page.root.querySelector(`[data-ask="${k}"]`);target=strip.querySelector('button');
  }else{
    strip=document.createElement('form');strip.className='letter-strip';strip.id='letter-strip';strip.noValidate=true;
    strip.lang='ru';strip.innerHTML=stripHtml(k);putUnder(from.closest('.letter-slot'),strip);routeBits(k);
    strip.onsubmit=e=>{e.preventDefault();onward(k)};
    target=strip.querySelector('#letter-input');
  }
  find('#letter-desk').classList.add('writing');
  // A strip that closed further up must not carry the word away from the finger.
  dialog.scrollTop+=word.getBoundingClientRect().top-was;
  const box=strip.getBoundingClientRect(),at=last();
  // The question about a whole sentence stands under the paragraph. Its arrow is shown only if the sentence ends there as well.
  if(k[0]==='?'){
    const lines=document.createRange();
    lines.selectNodeContents(word.closest('p'));
    strip.classList.toggle('apart',Math.max(...Array.from(lines.getClientRects(),r=>r.bottom))>at.bottom+8);
  }
  strip.style.setProperty('--at',Math.max(18,Math.min(box.width-18,at.left+Math.min(at.width,90)/2-box.left))+'px');
  target.focus({preventScroll:true});
  if(target.value)target.setSelectionRange(target.value.length,target.value.length);
  if(k[0]!=='?')unroll(strip,high);
  page.seen=[word,strip];page.until=performance.now()+1500;inSight();
}
// Brings the word and its strip on the screen, above the keyboard of a phone.
function inSight(){
  if(!page?.open||!page.root.isConnected)return;
  const [word,strip]=page.seen,inner=strip.firstElementChild,field=strip.querySelector('input,[data-decide=no]'),view=window.visualViewport,edge=(view?view.offsetTop+view.height:innerHeight)-14,start=strip.getBoundingClientRect().top,
    top=word.getBoundingClientRect().top-$('.panel-top').offsetHeight-16,low=start+inner.offsetTop+inner.offsetHeight-edge,
    // On a small screen the field itself comes first.
    by=Math.max(low>0?Math.min(low,Math.max(0,top)):Math.min(0,top),start+inner.offsetTop+field.offsetTop+field.offsetHeight-edge);
  if(by)dialog.scrollBy({top:by,behavior:reduce()?'auto':'smooth'});
}
// The keyboard comes up a moment later. Whatever changes after that, the reader may have scrolled on.
window.visualViewport?.addEventListener('resize',()=>{if(performance.now()<page?.until)inSight()});
// The next empty blank after this one, then the ones before it. After the last one the main button.
function onward(k){
  const {keys}=page,i=keys.indexOf(k),next=[...keys.slice(i+1),...keys.slice(0,i)].find(x=>isEmpty(x));
  if(next){openStrip(next);return}
  closeStrip(false);
  const main=find('#letter-main');
  main.focus({preventScroll:true});main.scrollIntoView({block:'nearest'});
}
function decide(k,choice){
  state.own[k]=choice;persist();
  // With a finger the next blank would bring up the keyboard, and nobody has asked for it.
  closeStrip(byFinger);changed();if(!byFinger)onward(k);
}

// ---------- Held up to the light ----------
const moveLamp=(x,y)=>{const {style}=find('#letter-paper');style.setProperty('--dx',x+'px');style.setProperty('--dy',y+'px')};
function shine(on){
  const paper=find('#letter-paper'),front=find('#letter-front');
  if(on){
    closeStrip(false);
    // The light starts in the middle of the part of the sheet that is on the screen.
    const r=paper.getBoundingClientRect(),y=(Math.max(r.top,$('.panel-top').offsetHeight)+Math.min(r.bottom,innerHeight))/2-r.top;
    paper.style.setProperty('--y',y+'px');front.style.setProperty('--y',y-front.offsetTop+'px');
    moveLamp(0,0);page.lamp=y;
    paper.classList.add('glow');
  }
  page.lit=on;
  paper.classList.toggle('lit',on);find('#letter-desk').classList.toggle('dusk',on);
  // The masks stay until the light has gone out.
  if(!on)Promise.all((paper.getAnimations?.()||[]).map(a=>a.finished)).then(()=>{if(!page.lit)paper.classList.remove('glow')},()=>{});
  front.inert=on;front.setAttribute('aria-hidden',String(on));find('#letter-back').setAttribute('aria-hidden',String(!on));
  front.querySelectorAll('button').forEach(b=>{b.tabIndex=on?-1:0});
  paint();
}

// ---------- Copy, mail, print ----------
// Chrome on Windows drops mail links of more than about 2000 characters. Then only the subject goes along and the text is copied.
function mailto(){
  const code=t=>encodeURIComponent(t.replace(/\n/g,'\r\n')),head=urls[page.send.key]+'?subject='+code(clean(page.item.subject.de)),href=head+'&body='+code(wholeText());
  return href.length>2000?{href:head,cut:true}:{href};
}
// Empty blanks stop only the first press, the letter may be finished somewhere else. The bar at the edge of the screen comes along to the first of them.
// A button below the sheet would be left behind, so there the page stays and the message stands above it.
function guarded(pressed,act,keys,verb){
  const gaps=keys.filter(k=>isEmpty(k));
  if(!gaps.length||page.armed===act){page.armed='';return false}
  if(page.lit)shine(false);
  closeStrip(false);
  page.armed=act;
  clearTimeout(page.timer);
  steady(pressed,()=>tell(`${leftText(gaps.length)}. Чтобы ${verb} как есть, нажми ещё раз «${{copy:'Скопировать текст',subject:'Скопировать тему',mail:'Открыть в почте'}[act]}».`,true));
  if(!pressed.closest('#letter-bar')){find('#letter-left').scrollIntoView({block:'nearest',behavior:reduce()?'auto':'smooth'});return true}
  const b=blankOf(gaps[0]),word=b.nextElementSibling;
  b.focus({preventScroll:true});word.scrollIntoView({block:'center',behavior:reduce()?'auto':'smooth'});
  tween(word,[{backgroundColor:'#ff8cb9'},{backgroundColor:'#ffe0ec'}],900);
  return true;
}
async function copyText(text,done,pressed){
  const here=page,ok=await writeClipboard(text);
  if(page!==here)return;
  clearTimeout(page.timer);
  if(ok){
    find('#letter-manual').hidden=true;tell(done);page.timer=setTimeout(count,5000);
    // The bar is out of sight while an address is on the screen, so the button answers as well.
    const sign=pressed?.querySelector('use');
    sign?.setAttribute('href','#ok');setTimeout(()=>sign?.setAttribute('href','#copy'),2000);
    return;
  }
  const field=find('#letter-raw');
  find('#letter-manual').hidden=false;field.value=text;field.focus();field.select();
}
function onPaper(html,css){
  const sheet=document.createElement('div'),rule=document.createElement('style');
  sheet.id='letter-print';sheet.innerHTML=html;rule.textContent=css;
  document.head.append(rule);document.body.append(sheet);document.documentElement.classList.add('letter-printing');
  // A phone may draw the pages again after print() has returned, so there the sheet stays until the next touch.
  const ends=matchMedia('(hover:hover)').matches?'afterprint':'pointerdown',clear=()=>{sheet.remove();rule.remove();document.documentElement.classList.remove('letter-printing');removeEventListener(ends,clear,true)};
  addEventListener(ends,clear,true);
  return clear;
}
let clearPaper=null;
function printLetter(){
  clearPaper?.();
  // The first line of the last paragraph is the greeting, a signature by hand follows it.
  const line=t=>escapeText(t).replaceAll(lost,'<i></i>'),block=(item,id)=>item.body.map((p,i,all)=>`<p>${i===all.length-1&&!id?line(clean(p.de,id)).replace('\n','<b></b>'):line(clean(p.de,id))}</p>`).join('');
  clearPaper=onPaper(`<div class="letter-a4" lang="de"><address>${page.send.post.split(', ').map(escapeText).join('<br>')}</address><p class="letter-a4-date">${germanDate(today())}</p>
    <h1>${line(clean(page.item.subject.de))}</h1>${block(page.item)}${page.tail?`<div class="letter-a4-tail"><p>----------</p><h2>${line(clean(page.tail.subject.de,page.about))}</h2>${block(page.tail,page.about)}</div>`:''}</div>`,'@page{size:A4 portrait;margin:0}');
  // A long letter gets smaller type instead of a second page.
  const sheet=$('#letter-print .letter-a4'),full=296.5/25.4*96;
  sheet.parentElement.classList.add('measured');
  for(let size=11.5;size>7&&sheet.offsetHeight>full;size-=.25)sheet.style.fontSize=size+'pt';
  sheet.parentElement.classList.remove('measured');
  print();
}

// ---------- On its way ----------
let endFlight=null;
const bend=(p0,p1,p2,p3,t)=>{const q=1-t;return q*q*q*p0+3*q*q*t*p1+3*q*t*t*p2+t*t*t*p3};
// The sheet is folded in three, goes into an envelope and flies off as a paper plane. Everything is saved before, any press ends it.
function takeOff(paper,redraw){
  const shell=dialog.querySelector('.d-shell'),r=paper.getBoundingClientRect(),edge=shell.getBoundingClientRect(),rest=page.root.getBoundingClientRect(),top=$('.panel-top').offsetHeight;
  const stage=document.createElement('div'),wide=edge.width,screen=innerWidth;
  stage.className='letter-stage';stage.setAttribute('aria-hidden','true');
  Object.assign(stage.style,{left:edge.left+'px',width:wide+'px'});
  const W=Math.min(340,wide*.76),H=W*.64,
    // The sheet of a phone is too long to be folded in three. Its end is taken, from the paragraph that comes closest to the shape of A4.
    tall=[r.height,...Array.from(paper.querySelectorAll('.letter-front .letter-pair'),n=>r.bottom-n.getBoundingClientRect().top+12)].reduce((a,b)=>Math.abs(b/r.width-1.41)<Math.abs(a/r.width-1.41)?b:a),third=tall/3,small=W*.9/r.width,mid=(innerHeight+top)/2;
  const line='stroke="#19151b" stroke-width="2.6" stroke-linejoin="round"';
  stage.innerHTML=`<div class="letter-veil"></div><svg class="letter-trail" width="${wide}" height="${innerHeight}"></svg>
    <div class="letter-mail" style="width:${W}px;height:${H}px;left:${(wide-W)/2}px;top:${mid-H/2}px">
      <svg class="m1" viewBox="0 0 330 211"><path d="M3 3h324v205H3z" fill="#d92f74" ${line}/></svg>
      <svg class="m1 letter-flap" viewBox="0 0 330 211"><path d="M3 3h324L165 128Z" fill="#ff75ab" ${line}/></svg>
      <div class="letter-packet" style="width:${r.width}px;height:${tall}px;left:${(W-r.width)/2}px;top:${(H-tall)/2}px"></div>
      <svg class="m3" viewBox="0 0 330 211"><path d="M3 3 165 126 327 3v205H3Z" fill="#ffb5d5" ${line}/><path d="M3 208 140 106q25-18 50 0l137 102Z" fill="#ff96be" ${line}/></svg>
      <svg class="letter-wax" viewBox="0 0 80 80"><path d="M40 3q9 0 13 5 7 0 12 6t6 12q7 6 6 14t-6 14q1 8-6 12t-13 6q-5 6-13 5-8 1-13-5-8 0-13-6t-6-12q-6-6-5-14t6-14q-1-8 6-12t12-6q6-6 14-5Z" fill="#a8124c"/><circle cx="40" cy="40" r="25" fill="#c71c60"/><path d="M40 24q3 13 16 16-13 3-16 16-3-13-16-16 13-3 16-16Z" fill="#8c0d3e"/></svg>
    </div><svg class="letter-plane"><use href="#plane"/></svg>`;
  const [veil,mail,trail,plane]=['.letter-veil','.letter-mail','.letter-trail','.letter-plane'].map(s=>stage.querySelector(s)),[packet,flap,wax]=['.letter-packet','.letter-flap','.letter-wax'].map(s=>mail.querySelector(s));
  // What was on the page fades away under the sheet.
  const old=page.root.cloneNode(true),copy=paper.cloneNode(true);
  Object.assign(old.style,{position:'absolute',left:rest.left-edge.left+'px',top:rest.top+'px',width:rest.width+'px'});
  veil.append(old);
  copy.className='letter-paper';copy.querySelectorAll('.letter-back,.letter-strip').forEach(n=>n.remove());
  packet.append(...[0,1,2].map(i=>{
    const fold=document.createElement('div'),face=document.createElement('div'),inside=copy.cloneNode(true),rear=document.createElement('div');
    fold.style.cssText=`top:${i*third}px;height:${third+.5}px;transform-origin:50% ${i?0:100}%`;
    inside.style.cssText=`position:absolute;left:0;margin:0;box-shadow:none;width:${r.width}px;height:${r.height}px;top:${tall-r.height-i*third}px`;
    face.append(inside);rear.className='rear';fold.append(face,rear);
    return fold;
  }));
  stage.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  redraw();
  shell.append(stage);
  const films=[],film=(el,frames,delay,duration,options={})=>{const a=tween(el,frames,duration,{delay,fill:'both',...options});films.push(a);return a};
  const [head,,foot]=packet.children,dx=r.left-edge.left+r.width/2-wide/2,dy=r.bottom-tall/2-mid,inOut='cubic-bezier(.5,.05,.25,1)',big=Math.min(1,Math.max(small*1.3,(innerHeight-top)*.8/tall));
  film(old,[{opacity:1},{opacity:0}],0,260);
  film(packet,[{transform:`translate(${dx}px,${dy}px) scale(1)`,easing:inOut},
    {transform:`translate(0,0) scale(${big})`,offset:.3,easing:inOut},{transform:`translate(0,-8px) scale(${small*1.22})`,offset:.56,easing:inOut},
    {transform:`translate(0,${-H/2-third*small*.72}px) scale(${small})`,offset:.76,easing:'cubic-bezier(.55,0,.4,1)'},{transform:`translate(0,${H*.1}px) scale(${small})`}],0,1540,{easing:'linear'});
  film(foot,[{transform:'translateZ(.4px) rotateX(0deg)'},{transform:'translateZ(.4px) rotateX(179.6deg)'}],280,400,{easing:inOut});
  film(head,[{transform:'translateZ(.8px) rotateX(0deg)'},{transform:'translateZ(.8px) rotateX(-179.6deg)'}],540,400,{easing:inOut});
  mail.querySelectorAll('.m1,.m3').forEach(n=>film(n,[{translate:`0 ${innerHeight-mid+H*1.2}px`},{translate:'0 0'}],740,460,{easing:'cubic-bezier(.2,.8,.25,1.04)'}));
  film(flap,[{transform:'rotateX(180deg)',zIndex:1},{transform:'rotateX(90deg)',zIndex:1,offset:.5},{transform:'rotateX(90deg)',zIndex:4,offset:.5},{transform:'rotateX(0deg)',zIndex:4}],1500,280,{easing:'ease-in-out'});
  film(wax,[{transform:'scale(2.2) rotate(-24deg)',opacity:0},{transform:'scale(.9) rotate(4deg)',opacity:1,offset:.72},{transform:'none',opacity:1}],1740,260,{easing:'ease-in'});
  film(mail,[{transform:'none',opacity:1},{transform:'translateY(5px)',offset:.12},{transform:'none',offset:.24},{transform:'none',offset:.42,easing:'cubic-bezier(.5,0,.8,.6)'},{transform:'scale(.27) rotate(-28deg)',opacity:1,offset:.94},{transform:'scale(.22) rotate(-31deg)',opacity:0}],1910,560,{easing:'linear'});
  film(veil,[{opacity:1},{opacity:0}],2240,380);
  // One curve for the plane and its trail: a dip to the left, then up and out over the corner.
  const X=wide/2,B=[[X,mid],[X-wide*.46,mid+H*.8],[X-wide*.24,mid-innerHeight*.62],[wide+70,top+H*.45]],frames=[],air=[2310,1110,{easing:'cubic-bezier(.4,.1,.62,.9)'}];
  let tilt=0;
  for(let i=0;i<=36;i++){
    const t=i/36,[x,y,x1,y1]=[t,t+.01].flatMap(u=>[0,1].map(n=>bend(...B.map(b=>b[n]),u)));
    let a=Math.atan2(y1-y,x1-x)*180/Math.PI+33;
    a+=Math.round((tilt-a)/360)*360;tilt=a;
    frames.push({transform:`translate(${x}px,${y}px) rotate(${i<8?a*i/8:a}deg) scale(${i<6?.5+i*.1:1.08-.3*t})`,opacity:Math.min(1,i/3)});
  }
  const last=film(plane,frames,...air),d='M'+B[0]+'C'+B.slice(1).join(' ');
  trail.innerHTML=`<mask id="letter-trail-mask" maskUnits="userSpaceOnUse" width="${wide}" height="${innerHeight}"><path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="12" stroke-dasharray="1 1"/></mask><path d="${d}" fill="none" stroke="#7d2a4c" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1.5 9" mask="url(#letter-trail-mask)"/>`;
  film(trail.querySelector('mask path'),[{strokeDashoffset:1},{strokeDashoffset:0}],...air);
  film(trail,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],air[0],air[1],{easing:'linear'});
  film(find('.letter-env'),[{opacity:0,transform:'translateY(14px) rotate(1.5deg) scale(.96)'},{opacity:1,transform:'none'}],2240,460,{fill:'backwards'});
  film(find('.letter-env .stamp-print>g'),[{opacity:0},{opacity:0,offset:.6},{opacity:.84}],2240,620,{fill:'backwards'});
  const born=performance.now(),off=[],hear=(target,type,fn)=>{target.addEventListener(type,fn,true);off.push(()=>target.removeEventListener(type,fn,true))};
  const finish=e=>{
    off.forEach(f=>f());endFlight=null;films.forEach(a=>a?.cancel());
    if(e?.type!=='pointerdown'){stage.remove();return}
    // An empty pane stays until the finger is up, otherwise this tap would press a button below.
    stage.textContent='';
    addEventListener('pointerup',()=>setTimeout(()=>stage.remove(),350),{once:true});
  };
  // The second half of a double click does not count.
  hear(stage,'pointerdown',e=>{if(performance.now()-born>400)finish(e)});
  // The focus stays on the day of sending.
  stage.onmousedown=e=>e.preventDefault();
  hear(document,'keydown',e=>{if(e.repeat)return;if(e.key==='Escape')e.preventDefault();finish()});
  hear(window,'popstate',finish);hear(dialog,'close',finish);
  // The keyboard of a phone that goes away changes only the height.
  hear(window,'resize',()=>{if(innerWidth!==screen)finish()});
  endFlight=finish;whenDone(last,finish);
}
function sendIt(){
  const {id}=page,paper=find('#letter-paper');
  closeStrip(false);
  if(page.about){state.own['follow.letter']=page.about;state.own['follow.'+page.about]=today()}
  letterSent(id);
  const redraw=()=>{page.shown=false;draw();dialog.scrollTop=0;find('#letter-when').focus({preventScroll:true})};
  if(reduce()||!paper.animate)redraw();else takeOff(paper,redraw);
}

// ---------- Actions ----------
const acts={
  light(b){shine(!page.lit);if(!b.offsetWidth)find('.letter-lamp').focus({preventScroll:true})},
  shut(){closeStrip(true)},
  spot(b){copyText(b.dataset.text,'Адрес скопирован',b)},
  copy(b){if(!guarded(b,'copy',page.keys,'скопировать'))copyText(wholeText(),page.send.kind==='form'?'Текст скопирован. Вставь его в форму.':'Текст скопирован',b)},
  subject(b){if(!guarded(b,'subject',keysOf({subject:page.item.subject,body:[]}).filter(k=>page.keys.includes(k)),'скопировать'))copyText(clean(page.item.subject.de),'Тема скопирована')},
  mail(b,e){
    if(guarded(b,'mail',page.keys,'открыть')){e.preventDefault();return}
    clearTimeout(page.timer);
    if(mailto().cut)copyText(wholeText(),'Письмо длинное, поэтому в почту уходит только тема. Текст скопирован, вставь его.');
    else tell('Если почта не открылась, скопируй тему и текст.',true);
  },
  print(){printLetter()},
  erase(){
    if(page.erased){Object.assign(state.own,page.erased.own);Object.assign(secret,page.erased.secret);page.erased=null}
    else{
      page.erased={own:{},secret:{...secret}};
      for(const k of Object.keys(state.own).filter(isWord)){page.erased.own[k]=state.own[k];delete state.own[k]}
      for(const k in secret)secret[k]='';
    }
    closeStrip(false);persist();redo();find('#letter-erase').focus({preventScroll:true});
  },
  sent(){sendIt()},
  got(){letterGot(page.id);draw();find('#letter-when').focus({preventScroll:true})},
  ungot(){letterGot(page.id,'');draw();find('[data-act=got]').focus({preventScroll:true})},
  unsent(){
    const {id,about}=page;
    delete state.own['follow.'+about];
    // Of several second letters the core keeps the day of the last one.
    letterSent(id,about&&drafts.map(d=>state.own['follow.'+d.id]||'').sort().pop());
    page.shown=false;draw();dialog.scrollTop=0;focusTitle();
  },
  show(){page.shown=!page.shown;draw();find('[data-act=show]').focus({preventScroll:true})},
  // The plan is marked behind the drawer, the reader stays with the letter.
  step(b){
    const i=+b.dataset.i;
    mark(i,true);if(cursor===i)cursor=nextAfter(i);
    persist();drawJourney();renderDates();
    page.marked=i+1;draw();find('#letter-step').focus({preventScroll:true});
  }
};
function newDay(input){
  const v=input.value,{id}=page,got=state.got[id],late=v>today(),early=v<firstDay();
  // While the year is being typed, the field already reports dates such as 0202-01-04.
  find('#letter-day-note').textContent=late?'Этот день ещё не наступил.':!early||v<'2000'?'':got?'Ответ не может прийти раньше отправки.':page.about?'Первое письмо отправлено позже.':'Проверь год.';
  if(late||early)return;
  if(got)letterGot(id,v);else{if(page.about)state.own['follow.'+page.about]=v;letterSent(id,v)}
  // Only the text next to it is drawn again, so typing a date is not interrupted.
  const seen=find('#letter-seen');
  seen.innerHTML=stateHtml();markWords(seen);
}
// Set when the reader comes back to fill in a letter that has already been sent.
let unfold='';
panels.letterSheet.html=id=>{setUp(id);page.shown=unfold===id;return `<h2 id="panel-title">${page.item.name}</h2><div id="letter-page" class="letter-page">${innerHtml()}</div>`};
panels.letterSheet.mount=(root,id)=>{
  const el=root.querySelector('#letter-page');
  endFlight?.();setUp(id,el);page.shown=unfold===id;unfold='';fresh();
  el.addEventListener('click',e=>{
    const b=e.target.closest('button,a'),d=b?.dataset;
    // The second half of a double click does not count: it would close the strip again, pass the guard or hit a button that has just appeared.
    if(twice&&(d?.act||d?.decide||e.target.closest('.letter-slot'))){e.preventDefault();return}
    if(!b)return;
    if(d.open==='follow'){state.own['follow.letter']=page.id;persist()}
    else if(d.open)unfold=d.open===page.about?d.open:'';
    else if(d.field)openStrip(d.field,b);
    else if(d.put!==undefined){const input=find('#letter-input');input.value=d.put;keep(page.open,d.put);changed();routeBits(page.open);if(!b.isConnected&&!byFinger)input.focus({preventScroll:true})}
    else if(d.decide)decide(b.closest('[data-ask]').dataset.ask,d.decide);
    else if(d.act)acts[d.act](b,e);
  });
  el.addEventListener('input',e=>{
    if(e.target.id!=='letter-input')return;
    keep(page.open,e.target.value);page.armed='';page.erased=null;paint();routeBits(page.open);
    // The number is spoken after a pause in typing, not with every letter.
    clearTimeout(page.timer);page.timer=setTimeout(count,900);
  });
  el.addEventListener('change',e=>{
    const t=e.target;
    if(t.dataset.topic){
      state.own['?'+t.dataset.topic]=t.checked?'yes':'no';persist();redo();
      find(`[data-topic="${t.dataset.topic}"]`).focus({preventScroll:true});
    }else if(t.id==='letter-route'){
      state.own[page.id+'@'+groupOf(page.open)[0]]=t.value;persist();changed();
      find('#letter-input').value=wordOf(page.open).raw;routeBits(page.open);
    }else if(t.id==='letter-about'){state.own['follow.letter']=t.value;persist();const {shown}=page;setUp('follow',el,t.value);page.shown=shown;draw(false,'#letter-about');if(!find('#letter-about'))find('#letter-when').focus({preventScroll:true})}
    else if(t.id==='letter-day')newDay(t);
  });
  const lead=e=>{
    const paper=page.lit&&!reduce()&&e.target.closest('#letter-paper');
    if(paper){const r=paper.getBoundingClientRect();moveLamp(e.clientX-r.left-r.width/2,e.clientY-r.top-page.lamp)}
  };
  el.addEventListener('pointermove',lead);el.addEventListener('pointerdown',lead);
  // Copied by hand, an empty word leaves a hole that is easy to miss.
  el.addEventListener('copy',()=>{const s=getSelection();if(s.rangeCount&&s.getRangeAt(0).cloneContents().querySelector('.letter-word.empty:not([data-ru])'))notice('В скопированном тексте есть пустые места')});
  el.addEventListener('focusout',e=>{
    // The field also loses the focus when another page takes the place of this one.
    if(e.target.id!=='letter-day'||page.root!==el)return;
    e.target.value=state.got[page.id]||state.sent[page.id]||'';el.querySelector('#letter-day-note').textContent='';
  });
};

// ---------- The card for the counter of an office ----------
const chosen=()=>{const list=[...counter.keys()].filter(i=>state.card.includes(i));return list.length?list:[0,1,2]};
const divided=t=>['Fiktions|bescheinigung','Aufenthalts|erlaubnis','Exmatri|kulation'].reduce((s,w)=>s.replace(w.replace('|',''),w.replace('|','\u00ad')),t);
let upright=false,showing=null;
function openShow(opener){
  const list=chosen().map(i=>counter[i]),box=document.createElement('dialog');
  let at=0,lock=null,start=null,used=false;
  box.className='counter-show';box.setAttribute('aria-label','Карточка к окошку');
  box.innerHTML=`<div class="counter-them"><p lang="de"></p></div>
    <div class="counter-me"><div class="counter-text" role="status"><b></b><p></p></div>
      ${list.length>1?`<div class="counter-keys"><button type="button" class="plain" data-by="-1">${icon('back')}Назад</button><button type="button" class="primary" data-by="1">Дальше${icon('arrow')}</button></div>`:''}
      <div class="counter-foot"><label><input type="checkbox" role="switch"${upright?' checked':''}>Не переворачивать</label><button type="button" class="plain" data-shut>${icon('close')}Закрыть</button></div></div>`;
  const them=box.querySelector('.counter-them'),phrase=them.firstElementChild;
  // The largest type that fits the upper half. A word is divided only if that makes the type much larger.
  const largest=text=>{
    let low=18,high=160;
    phrase.textContent=text;
    while(high-low>.5){
      const size=(low+high)/2;phrase.style.fontSize=size+'px';
      if(phrase.offsetHeight<=them.clientHeight-parseFloat(getComputedStyle(them).paddingTop)*2&&phrase.scrollWidth<=phrase.clientWidth)low=size;else high=size;
    }
    phrase.style.fontSize=low+'px';
    return low;
  };
  const fit=()=>{const {de}=list[at],split=divided(de);if(split!==de&&largest(split)>largest(de)*1.12)largest(split);else largest(de)};
  const turn=by=>{
    if(!list[at+by])return;
    at+=by;
    box.querySelector('.counter-text b').textContent=list.length>1?`${at+1} из ${list.length}`:'';box.querySelector('.counter-text p').textContent=divided(bound(list[at].ru));
    box.querySelectorAll('[data-by]').forEach(b=>b.setAttribute('aria-disabled',String(!list[at+ +b.dataset.by])));
    fit();
  };
  const awake=()=>{if(!document.hidden)navigator.wakeLock?.request('screen').then(l=>{if(showing===close)lock=l;else l.release()},()=>{})};
  const close=byHistory=>{
    if(showing!==close)return;
    showing=null;lock?.release();
    removeEventListener('resize',fit);removeEventListener('popstate',popped);document.removeEventListener('visibilitychange',awake);
    box.close();box.remove();
    if(byHistory!==true&&history.state?.show)history.back();
    if(opener.isConnected)opener.focus({preventScroll:true});else focusTitle();
  };
  const popped=()=>close(true);
  showing=close;
  box.onclick=e=>{
    const b=e.target.closest('button');
    // The second half of the double click that opened the card does not count.
    if(!twice)used=true;
    if(b&&used)b.dataset.by?turn(+b.dataset.by):close();
  };
  box.onchange=e=>{upright=e.target.checked;box.classList.toggle('upright',upright)};
  box.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}};
  box.onpointerdown=e=>{start=e.isPrimary?[e.clientX,e.clientY]:null};
  box.onpointerup=e=>{
    if(!start)return;
    const x=e.clientX-start[0],y=e.clientY-start[1];start=null;
    if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.5)turn(x<0?1:-1);
  };
  box.oncancel=e=>{e.preventDefault();close()};
  box.onclose=()=>close();
  box.classList.toggle('upright',upright);
  document.body.append(box);
  // An entry of its own in the history, so that the back gesture closes the card and not the drawer.
  if(web)history.pushState({...history.state,show:true},'');
  box.showModal();turn(0);
  document.fonts?.ready.then(()=>{if(showing===close)fit()});
  box.querySelector('[data-by="1"],[data-shut]').focus();
  addEventListener('resize',fit);addEventListener('popstate',popped);document.addEventListener('visibilitychange',awake);awake();
}
// Left over after a reload or a step forward: the entry of a card that is no longer open.
const dropEntry=()=>{if(web&&history.state?.show&&!showing)history.back()};
addEventListener('popstate',dropEntry);
// A4, folded in the middle: the upper half stands on its head, so both sides can be read.
function printCard(){
  clearPaper?.();
  const list=chosen(),pages=[];
  for(let i=0;i<list.length;i+=4)pages.push(list.slice(i,i+4));
  clearPaper=onPaper(pages.map((some,n)=>`<div class="letter-tent">${['de','ru'].map(l=>`<div class="letter-half" lang="${l}"><ol start="${n*4+1}">${some.map(i=>`<li>${escapeText(counter[i][l])}</li>`).join('')}</ol></div>`).join('')}</div>`).join(''),'@page{size:A4 portrait;margin:0}');
  const sheet=$('#letter-print');
  sheet.classList.add('measured');
  sheet.querySelectorAll('.letter-half').forEach(half=>{
    const text=half.firstElementChild;
    for(let size=26;size>10;size-=.5){text.style.fontSize=size+'pt';if(text.offsetHeight<=half.clientHeight-parseFloat(getComputedStyle(half).paddingTop)*2)break}
  });
  sheet.classList.remove('measured');
  print();
}
const pickedText=n=>n?`${plural(n,'Выбрана','Выбраны','Выбрано')} ${n}\u00a0${plural(n,'фраза','фразы','фраз')}`:'Ничего не отмечено, на карточке будут первые три фразы';
panels.counter.html=()=>`<h2 id="panel-title">Карточка к окошку</h2><p class="panel-lead">${bound('Отметь фразы, и экран телефона или распечатка покажет их сотруднику по-немецки.')}</p>
  <div id="letter-card"><div class="letter-desk"><fieldset class="letter-phrases"><legend class="sr">Фразы для карточки</legend>${counter.map((p,i)=>`<label><input type="checkbox" value="${i}"${chosen().includes(i)?' checked':''}><span><b>${bound(p.ru)}</b><span lang="de">${p.de}</span></span></label>`).join('')}</fieldset>
    <div class="letter-bar"><p role="status" id="letter-picked">${pickedText(chosen().length)}</p><button type="button" class="primary" data-card="show">${icon('flip')}Показать</button></div></div>
    <div class="letter-fold"><button type="button" class="plain" data-card="print">${icon('print')}Напечатать карточку</button><p>Сложи лист пополам: немецкий текст смотрит на сотрудника, перевод на тебя.</p></div></div>`;
panels.counter.mount=root=>{
  const el=root.querySelector('#letter-card');
  dropEntry();
  el.addEventListener('change',()=>{
    state.card=Array.from(el.querySelectorAll('input:checked'),i=>+i.value);
    persist();$('#letter-picked').textContent=pickedText(state.card.length);
  });
  el.addEventListener('click',e=>{const b=e.target.closest('[data-card]');if(b&&!twice)b.dataset.card==='show'?openShow(b):printCard()});
};
// Words typed in another tab. The core has already taken them over.
addEventListener('storage',e=>{if(e.key===routesKey&&page?.root?.isConnected){if(page.form!==formOf(page.id))redo();else paint()}});
// Esc closes the strip first, the drawer only when no strip is open.
dialog.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||!page?.open||!page.root.isConnected)return;
  e.preventDefault();e.stopPropagation();closeStrip(true);
});
})();
