'use strict';
// The end of a route: its eight stamps become a postcard with a picture and a back to write on.
const Keepsake=(()=>{
// Card units: 1480 x 1050 are 148 x 105 mm. The picture lies 56 units inside, its own box is 1368 x 938.
const LIT='#ffe694',DARK='#4a3550',PAPER='#fffdf6',BANK=744,SHORE=784;
const two=n=>Math.round(n).toString(16).padStart(2,'0'),r1=n=>+n.toFixed(1);
const mix=(a,b,k)=>'#'+[1,3,5].map(n=>two(parseInt(a.slice(n,n+2),16)*(1-k)+parseInt(b.slice(n,n+2),16)*k)).join('');
// The colours of a drawing in the light of the evening. Lit windows stay as bright as they are.
const dye=(svg,to,k)=>svg.replace(/#[\da-f]{6}\b/gi,c=>c===LIT?c:mix(c,to,k));
// The same "random" numbers every time, so the picture never changes.
const noise=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

// ---------- The picture ----------
const skies={
  nue:['#2f2058','#5f3a8b','#b9529b','#ff83a6','#ffb487','#ffe2a0'],
  bam:['#432a72','#8a4798','#e4639c','#ff938f','#ffbf88','#ffeab2'],
  erl:['#27336b','#4a5fa8','#9a86cf','#f09cc6','#ffc2a6','#ffe9bd'],
  ans:['#1f1a4e','#3b2f78','#6f4a9e','#b9619f','#f28fa3','#ffcb9d']};
// A place: id, x and y of its lower left corner, scale.
// far: on the hills, near: at the bend of the river, hill, back and front: behind and on the quay, river: in the water.
// The routes that leave Nuremberg share the left third: castle, fountain, train and footbridge.
const west={far:[['burg',34,452,1.68],['brunnen',226,470,1.32]],train:['zug',238,569,1.32],near:[['steg',6,722,2]],quay:[268,1420]};
const sets={
  nue:{light:[902,452,82],sun:1,plane:[492,308],quay:[-40,1046],mound:'M600 760Q760 640 900 520 960 470 1040 462L1290 456Q1390 462 1420 480V760Z',
    hill:['burg',1016,464,2.62],back:[['oper',190,720,2.75],['lorenz',598,720,3.1],['frauen',850,722,2.75]],front:[['turm',14,BANK,3.02],['gasse',384,BANK,2.95],['brunnen',736,BANK,1.95]],river:[['steg',1042,806,3.38]],
    houses:[[-30,640,650,44,3],[-30,1000,706,60,20],[900,1400,610,46,60,70],[1000,1400,690,54,80,20]],woods:[[880,1040,560,26,3],[1270,1420,500,24,9]],
    lamps:[[352,BANK],[704,BANK],[978,BANK]],swans:[[232,892],[344,866]],boat:[620,880]},
  bam:{...west,light:[456,438,92],sun:1,plane:[826,346],mound:'M740 760Q860 620 960 566 1020 536 1120 536H1330Q1400 542 1420 556V760Z',
    hill:['dom',1008,558,3.2],back:[['orangerie',284,724,2.35]],front:[],river:[['venedig',500,842,3.2],['rathaus',818,838,3.45]],
    houses:[[470,900,650,44,33],[560,1400,706,58,41]],woods:[[860,1030,590,24,5],[1290,1420,572,24,11]],
    lamps:[[282,BANK],[1240,735]],swans:[[104,864],[214,892]]},
  erl:{...west,light:[1150,190,48],plane:[934,326],mound:'M700 760Q860 600 1040 560T1420 540V760Z',
    back:[['huge',450,722,3.15]],front:[['orangerie',284,BANK,2.55],['schloss',662,BANK,3.55],['garten',1056,BANK+4,2.95]],river:[],
    houses:[[470,900,650,44,33],[760,1400,640,46,52,60],[560,1400,706,58,41]],woods:[[900,1100,600,24,5],[1180,1420,566,26,11]],
    lamps:[[576,BANK],[1036,BANK]],swans:[[92,864],[202,892]],boat:[820,884]},
  ans:{...west,light:[978,240,74],plane:[748,352],mound:'M600 760Q800 640 980 610T1420 590V760Z',
    back:[['gumb',1016,724,3.45]],front:[['herrieder',286,BANK,2.9],['residenz',600,BANK,3.75],['hof',1020,BANK+4,3]],river:[],
    houses:[[470,900,650,44,33],[760,1400,650,46,52,20],[560,1400,706,58,41]],woods:[[900,1040,650,24,5],[1280,1420,640,26,11]],hedge:[990,1420,648,27,14],
    lamps:[[588,BANK],[990,BANK],[1350,BANK]],swans:[[92,864],[202,892]],boat:[790,884]}};
// Drawings with their own strip of water, hills or grass lose it: here is one river for all of them.
const ground={steg:2,venedig:2,rathaus:2,zug:3,dom:1};
const coach=x=>`<path d="M${x} 92V60q0-6 6-6h72q6 0 6 6v32Z" fill="${R}"/><path d="M${x} 86h84v6h-84z" fill="${R2}" stroke="none"/><path d="M${x} 74h84" stroke="${C}" stroke-width="2.6"/>${many(6,i=>`<rect x="${x+7+i*12}" y="59" width="9" height="9" rx="1.6" fill="${LIT}"/><rect x="${x+7+i*12}" y="78" width="9" height="7" rx="1.6" fill="${LIT}"/>`)}${[14,28,56,70].map(w=>`<circle cx="${x+w}" cy="95" r="4.6" fill="${K}"/>`).join('')}`;
const palms=`<path d="M20 91q1-16-9-21 9 0 11 9 1-13 9-17-4 8-5 29ZM30 91q2-10-3-15 6 1 7 7 2-7 6-9-3 7-4 17ZM68 91q2-22-7-30 9 3 10 13 0-12 5-16l-1 33Z" fill="${T}" stroke="none"/>`;
// A place in the evening: most of its windows are lit.
function evening(id){
  let n=0,art=placeById(id).art;
  for(let i=ground[id]||0;i;i--)art=art.replace(/<path[^>]*>/,'');
  art=art.replace(/((?:v-[\d.]+a[\d.]+ [\d.]+ 0 0 1 [\d.]+ 0v[\d.]+z|h-[\d.]+z)" fill=")#19151b(" stroke="none")/g,(_,a,b)=>a+(n++%4===2?DARK:LIT)+b);
  if(id==='garten')art=art.replaceAll(W,'#ffe9a8').replaceAll(W2,'#f7cd7c').replace('<path d="M48 95',palms+'<path d="M48 95');
  if(id==='oper')art=art.replaceAll(W,'#ffd98a').replaceAll(W2,'#f2a950');
  if(id==='zug')art=coach(-90)+coach(-176)+art.replace(/rx="1.6" fill="#fffcf8"/g,'rx="1.6" fill="'+LIT+'"').replace(/<path d="M-4 101[^]*$/,'');
  return art;
}
const star=([x,y,r,o],c='#fff6e2')=>`<path transform="translate(${r1(x-r)} ${r1(y-r)}) scale(${(r/12).toFixed(2)})" d="M12 0C14 9 15 10 24 12C15 14 14 15 12 24C10 15 9 14 0 12C9 10 10 9 12 0Z" fill="${c}" stroke="none" opacity="${o}"/>`;
const stars=[[1030,58,10,1],[1106,34,4,.7],[960,30,5,.7],[1004,146,6,.8],[1090,168,4,.7],[1338,166,8,.9],[1250,150,5,.7],[1128,262,7,.9],[1322,268,5,.7],[1040,232,4,.6],[884,292,6,.8],[700,300,4,.6],[600,282,6,.8],[480,316,4,.6],[388,262,8,.9],[250,250,5,.6],[152,300,4,.6],[60,268,7,.9],[24,60,6,.8]];
// Crowns that grow together: first all outlines, then all fillings, then a little light on top.
function bushes(x0,x1,y,r,seed,c,line=6){
  const all=Array.from({length:Math.max(1,Math.round((x1-x0)/r/1.5))},(_,i)=>[x0+i*r*1.5+noise(i+seed)*r*.5,y-r*.55-noise(i+seed+8)*r*.6,r*(.8+noise(i+seed+30)*.55)].map(Math.round));
  const crowns=all.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<g fill="${c}" stroke-width="${line}">${crowns}</g><g fill="${c}" stroke="none">${crowns}</g><path d="${all.map(([x,y,r])=>`M${r1(x-r*.5)} ${r1(y-r*.2)}q${r1(r*.1)} ${r1(-r*.42)} ${r1(r*.52)} ${r1(-r*.4)}`).join('')}" stroke="${mix(c,'#ffd9a8',.35)}" stroke-width="${line*.55}"/>`;
}
const lamp=([x,y])=>`<g transform="translate(${x} ${y})"><circle cy="-97" r="62" fill="url(#halo)" stroke="none"/><path d="M0 0v-88m-7 88h14" stroke-width="4.4"/><path d="M-7-88l-3-16h20l-3 16Z" fill="#fff3bf" stroke-width="3.2"/><path d="M-11-104q11-13 22 0Z" fill="${K}" stroke-width="2"/></g>`;
const swan=([x,y])=>`<g transform="translate(${x} ${y})" stroke-width="2.6"><path d="M12 0C-4-1-10-9-8-19-6-27 3-31 2-39 1-46-8-47-12-41L-21-37-14-35C-13-39-7-40-6-37-5-32-16-26-17-14-18 6 0 16 22 16 46 16 60 6 64-14 56-6 48-9 40-14 30-20 20-14 12 0ZM16-1C28-1 40-4 50-9" fill="${C}"/><path d="M-12-41-21-37-14-35Z" fill="#ff8a4a" stroke-width="1.8"/></g>`;
const boat=([x,y])=>`<g transform="translate(${x} ${y})" stroke-width="3.6"><path d="M-64-14H64q-8 26-24 26h-80q-16 0-24-26Z" fill="${K}"/><path d="M-40-14l10-15h58l10 15Z" fill="${R}"/><path d="M52-14v-34"/><circle cx="52" cy="-52" r="34" fill="url(#halo)" stroke="none"/><circle cx="52" cy="-52" r="6" fill="#fff3bf"/></g>`;
const plane=([x,y])=>`<g transform="translate(${x} ${y})"><path d="M-262 34c70 34 136 26 122-6-10-24-58 4-4 34 44 24 98 6 136-34" stroke="#fff6e2" stroke-width="3.6" stroke-dasharray="9 11" opacity=".9"/><g transform="translate(-2 18) rotate(-4) scale(1.12)" stroke-width="2.6"><path d="m5-11 67-36-25 55-17-13-12 6 2-11z" fill="#fffdf7"/><path d="m20-10 52-37-43 42m-11 6 11-6 1 12 6-8"/></g></g>`;
function house(x,y,w,h,i){
  const wall=[S,C,G,'#ff9cc3',S2,'#ffc3a3'][Math.floor(noise(i*3.1)*6)],roof=[R,R2,R,'#8d4a5e'][Math.floor(noise(i*5.3)*4)],gable=noise(i*7.7)>.38,top=y-h,peak=top-w*(gable?.66:.4),cols=w>56?3:2,gap=w/(cols+1);
  const panes=many(cols*Math.floor((h-6)/26),n=>{const q=n%cols,z=(n-q)/cols,v=noise(i*9.1+q*3.7+z*1.9);return v>.22?`<path d="M${r1(x+gap*(q+1)-w*.07)} ${top+10+z*26}h${r1(w*.14)}v13h${r1(-w*.14)}z" fill="${v>.5?LIT:DARK}" stroke="none"/>`:''});
  return `<path d="M${x} ${y}V${top}h${w}V${y}Z" fill="${wall}"/>${panes}<path d="M${x-4} ${top+3}L${gable?`${r1(x+w/2)} ${r1(peak)}`:`${r1(x+w*.15)} ${r1(peak)}H${r1(x+w*.85)}`}L${x+w+4} ${top+3}Z" fill="${roof}"/>${gable&&noise(i*2.3)>.4?`<circle cx="${r1(x+w/2)}" cy="${r1(top-w*.2)}" r="${r1(w*.06)}" fill="${LIT}" stroke="none"/>`:''}`;
}
// A row of old houses on the way from x0 to x1. rise: how far the ground climbs until then.
function street([x0,x1,y,size,seed,rise=0],haze,k){
  let row='';
  for(let x=x0,i=seed;x<x1;i++){const w=Math.round(size*(.78+noise(i)*.62));row+=house(x,Math.round(y-rise*(x-x0)/(x1-x0)),w,Math.round(size*(.7+noise(i+.5)*1.1)),i);x+=w-3}
  return `<g stroke-width="${r1(size*.042)}">${dye(row,haze,k)}</g>`;
}
// The left end has no outline, so that a wall can go on there.
function arches(x0,x1,y,h,n,c,deck){
  const step=(x1-x0)/n,pier=step*.2,r=step*.4,leg=h-r-14;
  return `<path d="M${r1(x0-pier)} ${y}H${x1}V${y+h}${many(n,()=>`h${r1(-pier)}v${r1(-leg)}a${r1(r)} ${r1(r)} 0 0 0 ${r1(-r*2)} 0v${r1(leg)}`)}h${r1(-pier)}" fill="${c}"/>${deck?`<path d="M${x0-4} ${y}H${x1}" stroke-width="${deck}"/>`:''}`;
}
const bars=(d,w,c,o)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
// Four layers from the sky to the river. bare: without the eight places, for the parade.
function scene(city,bare=false){
  const z=sets[city],sky=skies[city],[lx,ly,lr]=z.light,looks={};
  const dusk=mix(sky[1],sky[2],.5),deep=mix(sky[0],sky[1],.6),far=mix(sky[2],sky[1],.5),green=mix(T2,deep,.32),leaves=mix(green,dusk,.2);
  const ridge=[mix(sky[3],sky[2],.55),mix(sky[2],sky[1],.55),mix(sky[1],sky[0],.28)];
  const put=(a,haze,k)=>{
    if(!a)return '';
    const [id,x,y,s]=a,art=dye(evening(id),haze,k);looks[id]={x,y,s,art};
    return bare?'':`<g transform="translate(${x} ${r1(y-104*s)}) scale(${s})">${art}</g>`;
  };
  const all=(list=[],haze,k)=>list.map(a=>put(a,haze,k)).join('');
  const stops=list=>list.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
  const defs=`<defs><linearGradient id="sky" x2="0" y2="1">${stops([0,.24,.46,.67,.85,1].map((o,i)=>[o,sky[i]]))}</linearGradient>
    <linearGradient id="river" gradientUnits="userSpaceOnUse" x1="0" y1="${SHORE-90}" x2="0" y2="938">${stops([[.1,sky[4]],[.5,sky[3]],[.78,sky[2]],[1,sky[1]]])}</linearGradient>
    <radialGradient id="glow">${stops(z.sun?[[0,sky[5]],[.3,sky[4],.75],[.62,sky[3],.34],[1,sky[3],0]]:[[0,sky[4],.95],[.34,mix(sky[3],sky[2],.4),.6],[1,sky[2],0]])}</radialGradient>
    <radialGradient id="halo">${stops([[0,'#fff0b0',.9],[.28,'#ffdf8a',.42],[1,'#ffb77a',0]])}</radialGradient><clipPath id="water"><path d="M-40 ${SHORE}H1408V960H-40Z"/></clipPath></defs>`;
  const heaven=`<path d="M-40-30H1408V640H-40Z" fill="url(#sky)" stroke="none"/><circle cx="${lx}" cy="${ly}" r="${z.sun?470:lr*4.6}" fill="url(#glow)" stroke="none"/><circle cx="${lx}" cy="${ly}" r="${lr}" fill="#fff4cf" stroke="none"/>
    ${stars.filter(([x,y])=>z.sun?y<190:Math.hypot(x-lx,y-ly)>lr*1.6&&Math.hypot(x-z.plane[0]-30,y-z.plane[1])>70).map(s=>star(s)).join('')}
    ${bars('M-20 372h330M60 394h400M470 352h170M900 322h290M1030 344h400M960 366h170',14,sky[4],.35)}${bars('M560 452h260M500 472h190',11,sky[5],.6)}${bars('M1080 214h170M1150 234h260',11,sky[3],.3)}${plane(z.plane)}`;
  const hills=`<path d="M-40 660V506Q90 458 250 492T560 476 860 506 1160 458 1408 486V660Z" fill="${ridge[0]}" stroke="none"/>
    ${z.far?`${put(z.far[0],far,.42)}<path d="M-40 700V470Q40 432 130 438 240 446 300 480T640 604V700Z" fill="${mix(ridge[0],ridge[1],.55)}" stroke="none"/>${street([176,236,486,30,7],far,.62)}${street([356,470,500,30,17],far,.62)}${put(z.far[1],far,.36)}${bushes(196,410,494,13,4,mix(green,far,.5),3)}`:''}
    <path d="M-40 700V556Q160 498 360 542T760 534 1080 546 1408 508V700Z" fill="${ridge[1]}" stroke="none"/><path d="M-40 760V640Q200 590 420 610T900 610 1408 590V760Z" fill="${ridge[2]}" stroke="none"/>
    ${z.train?`<g stroke-width="3">${arches(-30,660,566,98,9,mix(S2,dusk,.42),7)}</g>${put(z.train,dusk,.2)}`:''}`;
  const town=`<path d="${z.mound}" fill="${mix(ridge[2],deep,.4)}" stroke="none"/>${z.houses.map(a=>street(a,dusk,a[3]<50?.6:.46)).join('')}${z.woods.map(a=>bushes(...a,leaves,5)).join('')}
    ${z.hill?put(z.hill,dusk,.18)+bushes(z.hill[1]-10,z.hill[1]+z.hill[3]*100+20,z.hill[2]+16,17,21,leaves,5):''}${all(z.back,dusk,.2)}${z.hedge?bushes(...z.hedge,leaves,5):''}`;
  const [q0,q1]=z.quay,stone=mix(S2,deep,.05);
  const quay=`${bushes(q0+14,q1+16,BANK-2,25,3,green)}<g stroke-width="4"><path d="M${q0} ${BANK-10}H${q1}V${SHORE+3}H${q0}Z" fill="${mix(S2,dusk,.3)}"/><path d="M${q0} ${BANK-10}H${q1}V${BANK+8}H${q0}Z" fill="${mix(S,dusk,.16)}"/></g><path d="${many(Math.floor((q1-q0)/49),i=>`M${q0+24+i*49} ${BANK+20+i%3*8}h${16+i%2*9}`)}" stroke-width="2.2" opacity=".5"/>`;
  const shore=`${all(z.near,dusk,.1)}${z.near?bushes(178,290,BANK-24,31,21,green,5):''}${quay}${all(z.front,deep,.06)}${all(z.river,deep,.05)}${z.river[1]?`<g stroke-width="5.9">${arches(z.river[1][1]+353,1440,734.5,72,2,stone,0)}</g>`:''}`;
  const inlet=q0>0?`<path d="M-40 706Q60 690 236 696L${q0} ${BANK}V960H-40Z" fill="url(#river)" stroke="none"/>${bushes(-30,270,704,19,31,leaves,5)}`:'';
  // The reflection is cut by strokes in the colours of the river, then come the lights on the water.
  const river=`${inlet}<path d="M-40 ${SHORE}H1408V960H-40Z${q1<1300?`M${q1} 752Q1200 738 1408 748V960H${q1}Z`:''}" fill="url(#river)" stroke="none"/><g clip-path="url(#water)"><g transform="translate(0 ${2*SHORE}) scale(1 -1)" opacity=".42">${shore}</g>
    ${many(64,i=>`<path d="M${r1(noise(i+20)*1440-70)} ${r1(SHORE+6+i*2.4+noise(i)*4)}h${r1(30+noise(i+5)*200)}" stroke="url(#river)" stroke-width="${r1(2.5+noise(i+8)*4.5)}"/>`)}
    ${many(26,i=>`<path d="M${r1(noise(i+120)*1360)} ${r1(SHORE+10+noise(i+220)*140)}h${r1(12+noise(i+320)*50)}" stroke="${sky[5]}" stroke-width="3" opacity=".65"/>`)}
    ${z.lamps.map(([x],n)=>many(7,i=>`<path d="M${r1(x-18+i*1.2+noise(i+n*9)*8)} ${SHORE+12+i*17}h${r1(28-i*2.4)}" stroke="#ffe6a0" stroke-width="${r1(5-i*.35)}" opacity="${r1(.85-i*.08)}"/>`)).join('')}</g>`;
  return {defs,looks,layers:[heaven,hills,town,`${river}${shore}${z.lamps.map(lamp).join('')}${z.swans.map(swan).join('')}${z.boat?boat(z.boat):''}`]};
}

// ---------- The words ----------
// A line is {t: text, x, y, s: size, f: face, c: colour, a: anchor, r: angle, l: language}.
// The page, the picture file and the print draw the same lines, so they cannot differ.
const FACES={title:"italic 700 #px 'Franken Title',Georgia,serif",bold:'700 #px Inter,Arial,sans-serif',text:'400 #px Inter,Arial,sans-serif',hand:"700 #px Caveat,'Segoe Print',cursive"};
const font=(face,size)=>FACES[face].replace('#',size);
const facesReady=()=>Promise.all(Object.keys(FACES).map(f=>document.fonts?.load(font(f,40),'Aя1'))).catch(()=>{});
const wordsSvg=lines=>`<svg class="keep-words" viewBox="0 0 1480 1050">${lines.map(({t,x,y,s,f,c,a='start',r=0,l})=>`<text x="${r1(x)}" y="${r1(y)}" style="font:${font(f,s)}" fill="${c}" text-anchor="${a}" xml:space="preserve"${r?` transform="rotate(${r1(r)} ${r1(x)} ${r1(y)})"`:''}${l?` lang="${l}"`:''}>${escapeText(t)}</text>`).join('')}</svg>`;
let pen;
function widthOf(text,face,size){
  pen??=document.createElement('canvas').getContext('2d');
  pen.font=font(face,size);return pen.measureText(text).width;
}
const signs=t=>window.Intl?.Segmenter?Array.from(new Intl.Segmenter('ru').segment(t),x=>x.segment):Array.from(t);
// A short word such as «и» or «в» goes to the next line together with the word behind it.
const tie=t=>t.split(' ').reduce((all,word,i,words)=>all+(/^\p{L}{1,2}$/u.test(words[i-1])?'\u00a0':' ')+word);
// Lines not wider than w. A word that is too long for a line is broken between two signs.
function wrap(text,w,face,size){
  const lines=[],fits=t=>widthOf(t,face,size)<=w;
  for(const part of text.split('\n')){
    let line='';
    for(const word of tie(part).split(' ').flatMap(x=>fits(x)?x:x.split('\u00a0'))){
      const longer=line?line+' '+word:word;
      if(fits(longer)){line=longer;continue}
      if(line)lines.push(line);
      line='';
      for(const c of signs(word)){if(line&&!fits(line+c)){lines.push(line);line=''}line+=c}
    }
    lines.push(line);
  }
  return lines;
}

// ---------- The two sides ----------
const TOP=204,ROW=76,NOTE=200,EIGHT=[0,1,2,3,4,5,6,7];
const ownWords=()=>Array.from(String(state.own.postcard||'')).slice(0,NOTE).join('');
// The reader's words stand on nine printed lines, as large as they fit. With many line breaks the lines move closer.
const hands=[[ROW,9,80],[ROW,9,70],[ROW,9,62],[ROW,9,56],[52,13,48],[52,13,40]];
function handwriting(){
  const text=ownWords().trim().replace(/[^\S\n]/g,' ').replace(/\n{3,}/g,'\n\n'),words=text.split(/\s+/);
  // Rather a smaller hand than a broken word, unless the word is too long even for the smallest.
  const whole=hands.findIndex(([,,size])=>words.every(w=>widthOf(w,'hand',size)<=590));
  let fit;
  for(const t of [text,text.replace(/\n+/g,' ')])for(const [row,rows,size] of hands.slice(Math.max(0,whole))){
    fit={row,rows,size,lines:wrap(t,590,'hand',size)};
    if(fit.lines.length<=rows)return fit;
  }
  return fit;
}
// Positions on something that lies at an angle on the card.
const tilted=(cx,cy,r)=>(x,y)=>{const a=r*Math.PI/180;return {x:cx+x*Math.cos(a)-y*Math.sin(a),y:cy+x*Math.sin(a)+y*Math.cos(a),r}};
const dayText=iso=>iso.split('-').reverse().join('.');
// The marks can be made in any order, so the earliest and the latest day count. mark: the day of the postmark.
function daysOf(){
  const all=EIGHT.map(i=>state.when[token(i)]).map(d=>/^\d{4}-\d\d-\d\d$/.test(d)?d:''),known=all.filter(Boolean).sort(),mark=known[known.length-1]||'';
  return {first:all[0]&&known[0],last:all[7]&&mark,mark};
}
const german=t=>`<span lang="de">${t}</span>`;
const namesOf=p=>PLACE_SETS[p.city].map(id=>placeById(id).name);
const scenes={};
function frontOf(p){
  const {defs,layers}=scenes[p.city]??=scene(p.city),name=placeFor(p.city,7).city,year=(daysOf().mark||today()).slice(0,4);
  return {layers:layers.map(x=>defs+x),
    art:`<path d="M0 0H1480V1050H0Z" fill="${PAPER}" stroke="none"/><svg x="56" y="56" width="1368" height="938" viewBox="0 0 1368 938">${defs}${layers.join('')}</svg>`,
    lines:[{t:name,x:108,y:258,s:210,f:'title',c:C,l:'de'},{t:year,x:1386,y:136,s:74,f:'title',c:C,a:'end'}],
    about:`На лицевой стороне вечерний город у реки и надпись ${german(name)} ${year}. На рисунке ${german(namesOf(p).join(', '))}.`};
}
// A round postmark with the name of the city on an arc and the day in the middle.
function postmark(city,iso,ink,lines){
  const at=tilted(1018,236,-9),letters=[...city.toUpperCase()],gap=9,wide=letters.map(c=>widthOf(c,'bold',28)+gap),sum=wide.reduce((a,b)=>a+b),k=Math.min(1,196/sum);
  let along=-sum*k/2;
  letters.forEach((t,i)=>{const a=(along+wide[i]*k/2)/87;along+=wide[i]*k;lines.push({t,...at(Math.sin(a)*87,-Math.cos(a)*87),r:a*180/Math.PI-9,s:r1(28*k),f:'bold',c:ink,a:'middle'})});
  lines.push({t:dayText(iso),...at(0,12.5),s:35,f:'bold',c:ink,a:'middle'});
  const dots=[-34,0,34].map(d=>{const a=d*Math.PI/180,{x,y}=at(-Math.sin(a)*95,Math.cos(a)*95);return star([x,y,9,.86],ink)}).join('');
  return `<g transform="translate(1018 236) rotate(-9)" stroke="${ink}" stroke-width="5" opacity=".86"><circle r="113"/><path d="M-73-31A79 79 0 0 1 73-31M-73 31A79 79 0 0 0 73 31M-108.7-31H108.7M-108.7 31H108.7${[-39,-13,13,39].map(y=>`M130 ${y}q15-13 30 0${'t30 0'.repeat(8)}`).join('')}"/></g>${dots}`;
}
// Short fibres in the paper of the back.
const fibres=many(110,i=>`M${r1(noise(i+40)*1480)} ${r1(noise(i+240)*1050)}q${r1(noise(i+440)*16-8)} ${r1(noise(i+540)*10-5)} ${r1(noise(i+640)*30-15)} ${r1(noise(i+740)*18-9)}`);
function backOf(p){
  const place=placeFor(p.city,7),{first,last,mark}=daysOf(),note=handwriting(),grey='#5b4d55',big=3.4,lines=[];
  // A picture has no access to the fonts of the page, so the name on the stamp is one of the lines too.
  const stamp=stampSvg(place,7,{label:true,attrs:'width="76" height="92"'}).replace(/<text[\s\S]*?<\/text>/,'').replace('class="stamp-print"','');
  lines.push({t:place.name,...tilted(1271,226,2.2)(0,34.8*big),s:place.name.length>13?20:22.5,f:'bold',c:K,a:'middle',l:'de'});
  const post=mark?postmark(place.city,mark,'#5b2342',lines):'';
  // The address: what, where, how it ended, from when to when.
  let size=50,name;
  while((name=wrap(p.name,626,'bold',size)).length>2)size-=3;
  const rows=[...name.map(t=>[t,'',size,'bold']),[p.cities.map(c=>places[c]).join(' и ')],[outcomeText(state.end[p.id],p.id)],[first&&'Первый шаг',first],[last&&'Последний шаг',last]].filter(r=>r[0]);
  rows.forEach(([t,day,s=44,f='text'],i)=>{
    const y=TOP+ROW*(4+i)-19;
    lines.push({t,x:770,y,s,f,c:K});
    if(day)lines.push({t:dayText(day),x:1396,y,s,f:'bold',c:K,a:'end'});
  });
  note.lines.forEach((t,i)=>{if(t)lines.push({t,x:88,y:TOP+note.row*(i+.8),s:note.size,f:'hand',c:'#7d1a48'})});
  wrap(namesOf(p).map(n=>n.replaceAll(' ','\u00a0')).join(', '),600,'text',23).forEach((t,i)=>lines.push({t,x:84,y:100+i*31,s:23,f:'text',c:grey,l:'de'}));
  lines.push({t:'Это твои отметки, а не решение ведомства.',x:84,y:968,s:27,f:'text',c:grey});
  const rules=(n,x,w,step,y)=>many(n,i=>`M${x} ${y+step*i}h${w}`);
  return {lines,
    art:`<path d="M0 0H1480V1050H0Z" fill="${PAPER}" stroke="none"/><path d="${fibres}" stroke="#8a5a3f" stroke-width="1.6" opacity=".17"/>
      <path d="${rules(note.rows,84,596,note.row,TOP+note.row)}${rules(6,770,626,ROW,TOP+ROW*4)}" stroke="#dba9bd" stroke-width="2.4"/><path d="M725 84V890" stroke-width="3"/>
      <g transform="translate(1271 226) rotate(2.2) scale(${big}) translate(-38 -46)" stroke="none"><path d="${EDGE}" fill="#5a2a3c" opacity=".2" transform="translate(.9 1.7)"/>${stamp}</g>${post}`,
    about:`На обороте ${note.lines[0]?`твой текст «${escapeText(ownWords().trim())}»`:'пустые строки для текста'}. Справа марка ${german(place.name)}${mark?' со штемпелем от '+dateText(mark,true):''} и строки: ${[p.name,...rows.slice(name.length).map(([t,day])=>t+(day?' '+dateText(day,true):''))].join('; ')}.`};
}
// A picture that stands on its own: a layer of the front, the drawing for the file and for the print.
const image=(inner,box='0 0 1480 1050',w=1748,h=1240)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}" preserveAspectRatio="none" fill="none" stroke-width="1.7" ${LINE}>${inner}</svg>`);
const loaded=pic=>new Promise((done,fail)=>{
  const check=()=>pic.naturalWidth?done():fail(Error('picture'));
  if(pic.complete)check();else pic.onload=pic.onerror=check;
});

// ---------- Files and paper ----------
// One side as a PNG, A6 with 300 dots per inch.
async function fileOf({art,lines},name){
  const pic=new Image(),sheet=document.createElement('canvas'),g=sheet.getContext('2d');
  sheet.width=1748;sheet.height=1240;pic.src=image(art);
  await Promise.all([loaded(pic),facesReady()]);
  g.drawImage(pic,0,0,1748,1240);
  g.scale(1748/1480,1240/1050);
  for(const {t,x,y,s,f,c,a='start',r=0} of lines){
    g.save();g.translate(x,y);g.rotate(r*Math.PI/180);
    g.font=font(f,s);g.fillStyle=c;g.textAlign=a==='middle'?'center':a;g.fillText(t,0,0);g.restore();
  }
  const blob=await new Promise((done,fail)=>sheet.toBlob(b=>b?done(b):fail(Error('file')),'image/png'));
  return new File([blob],name,{type:'image/png'});
}
const canShare=()=>{try{return navigator.canShare({files:[new File(['-'],'otkrytka.png',{type:'image/png'})]})}catch{return false}};
// Two pages of A6. The rule for the size of the page lives only as long as they do.
// Phones report the end of printing while their dialog is still open, so everything stays until the reader is back at the page.
let endPrint=()=>{};
async function printCard(sides){
  endPrint();
  const sheets=document.createElement('div'),rule=document.createElement('style'),html=document.documentElement,back=['pointermove','pointerdown','keydown'];
  const wait=()=>back.forEach(k=>addEventListener(k,end));
  const end=()=>{endPrint=()=>{};back.forEach(k=>removeEventListener(k,end));removeEventListener('afterprint',wait);sheets.remove();rule.remove();html.classList.remove('keep-printing')};
  endPrint=end;
  sheets.id='keep-print';sheets.innerHTML=sides.map(s=>`<div><img src="${image(s.art)}" alt="">${wordsSvg(s.lines)}</div>`).join('');
  rule.textContent='@page{size:148mm 105mm;margin:0}';
  document.body.append(sheets);document.head.append(rule);html.classList.add('keep-printing');
  try{await Promise.all(Array.from(sheets.querySelectorAll('img'),loaded))}catch(e){end();throw e}
  if(!sheets.isConnected)return;
  addEventListener('afterprint',wait);window.print();
}

// ---------- The parade ----------
// The noon clock of the Frauenkirche: seven figures walk round the eighth and bow in front of it.
// Then every stamp lies down where its place stands in the picture. All of it takes less than four seconds.
const WALK=2100,LAND=540,GAP=95,FADE=230,LAST=WALK+7*GAP+LAND;
// stopped: the press or key that ended the last one. On the card it does nothing else.
let endParade=()=>{},stopped;
function parade(view,words,city){
  const {defs,layers,looks}=scene(city,true),painted=Object.keys(looks),figures=EIGHT.map(i=>placeFor(city,i)),runs=[];
  const box=document.createElement('div'),find=s=>box.querySelectorAll(s),circle=painted.filter(id=>id!==figures[7].id),turn=2*Math.PI;
  box.className='keep-parade';
  box.innerHTML=`<img src="${image(defs+layers.join(''),'0 0 1368 938',1368,938)}" alt="" decoding="sync">${painted.map(id=>{const {x,y,s,art}=looks[id];return `<svg class="keep-house" viewBox="0 0 100 104" style="left:${x/13.68}%;top:${(y-104*s)/9.38}%;width:${100*s/13.68}%" fill="none" stroke-width="1.7" ${LINE}>${art}</svg>`}).join('')}${figures.map((f,i)=>`<div class="keep-figure">${stampSvg(f,i)}</div>`).join('')}`;
  view.append(box);words.style.opacity=0;
  const seen=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){seen.disconnect();clearTimeout(late);walk()}},{threshold:.6});
  const end=e=>{
    endParade=()=>{};stopped=e;
    seen.disconnect();clearTimeout(late);runs.forEach(a=>a?.cancel());box.remove();words.style.opacity='';
    ['pointerdown','keydown'].forEach(k=>document.removeEventListener(k,end,true));
  };
  // The page may still be scrolling to the card. If the card does not come into view, there is no parade.
  const late=setTimeout(end,1500);
  endParade=end;seen.observe(view);
  ['pointerdown','keydown'].forEach(k=>document.addEventListener(k,end,true));
  // x and y: where the foot of a stamp stands in the picture. size: 1 is a sixth of its width, the element itself is a quarter wide.
  const pose=(x,y,size,bow=0)=>`translate(${r1(x/3.42)}%,${r1(y/4.14)}%) rotate(${r1(bow)}deg) scale(${(size/1.5).toFixed(3)}) translate(-50%,-100%)`;
  function walk(){
    find('.keep-figure').forEach((el,i)=>{
      const {id}=figures[i],{x,y,s}=looks[id],n=i===7?7:circle.indexOf(id),start=WALK+n*GAP,down=start+LAND,total=down+FADE,frames=[],depth=[];
      let last;
      for(let j=0;j<=48;j++){
        const t=j/48,way=t<.5?2*t*t:1-2*(1-t)**2,a=turn*(i/7+way),front=Math.sin(a),near=(a+turn/4)%turn-turn/2,grown=.4+.6*Math.min(1,Math.max(0,(t*WALK-i*28)/240));
        last=i===7?[684,742,1.24*grown]:[684+Math.cos(a)*452,724+front*92,(.84+front*.17)*grown];
        frames.push({transform:pose(...last,i===7?0:11*Math.exp(-((near/.3)**2))),offset:t*WALK/total,...(j<2?{opacity:j}:{})});
        depth.push({zIndex:i===7?20:front>0?30+Math.round(front*9):10,offset:t*WALK/total});
      }
      // The drawing on the stamp ends up on the same spot and in the same size as the one in the picture.
      const goal=[x+50*s,y+12.6*s,s/1.66];
      frames.push({transform:pose(...last),offset:start/total,easing:'cubic-bezier(.4,0,.5,1)'},
        {transform:pose((last[0]+goal[0])/2,(last[1]+goal[1])/2-70,(last[2]+goal[2])/2,i%2?5:-5),offset:(start+LAND*.5)/total,easing:'cubic-bezier(.4,0,.3,1)'},
        {transform:pose(...goal),opacity:1,offset:down/total,easing:'ease-in'},{transform:pose(...goal),opacity:0,offset:1});
      depth.push({zIndex:41+n,offset:start/total},{zIndex:41+n,offset:1});
      runs.push(tween(el,frames,total,{easing:'linear',fill:'both'}),tween(el,depth,total,{easing:'linear',fill:'both'}),
        tween(find('.keep-house')[painted.indexOf(id)],[{opacity:1},{opacity:1}],1,{delay:down,fill:'forwards'}));
    });
    words.style.opacity='';
    const fade=tween(box,[{opacity:1},{opacity:0}],300,{delay:LAST+FADE-60});
    runs.push(fade,tween(words,[{opacity:0},{opacity:1}],420,{delay:LAST-60}));
    whenDone(fade,end);
  }
}

// ---------- The end of the route ----------
// One line of facts for each answer. The route «stay» changes no programme.
const after=(end,id)=>({
  yes:`${id==='stay'?'Если срок продлили, проверь, что ты по-прежнему зачислена, и&nbsp;узнай у&nbsp;миграционного ведомства, нужны ли новые документы.':'До перехода нужно письменное разрешение ведомства.'} <button class="link" data-step="7">Подробности в шаге 8</button>`,
  wait:'<button class="link" data-open="refusal">Порядок действий при отказе</button> есть&nbsp;отдельно.',
  other:'<button class="link" data-open="routes">Лист марок: 22 маршрута</button>'
})[end]||'Ответ появится на обороте открытки. Повторное нажатие его уберёт.';
let clean=()=>{};
function mount(finale,fresh){
  clean();
  const p=profile(state.id),shareable=canShare();
  let over=false,address='',sides,shown;
  finale.innerHTML=`<div class="keep">
    <div class="keep-head"><h3 id="step-title" tabindex="-1">Все восемь шагов отмечены</h3><p>Сроки и&nbsp;разрешения сверяй с&nbsp;официальными ответами вузов и&nbsp;ведомства.</p></div>
    <figure class="keep-desk">
      <div class="keep-stage" aria-hidden="true"><div class="keep-tilt"><div class="keep-card">
        <div class="keep-side"><div class="keep-view"></div><div class="keep-title"></div></div>
        <div class="keep-side keep-back"></div>
      </div></div></div>
      <p class="sr" id="keep-about"></p>
      <button class="plain" id="keep-turn">${icon('flip')}Перевернуть</button>
      <figcaption>Это твои отметки, а&nbsp;не&nbsp;решение ведомства.</figcaption>
    </figure>
    <div class="keep-note"><label for="keep-text">Текст на обороте</label><span id="keep-count"></span>
      <textarea id="keep-text" rows="3" maxlength="${NOTE}" aria-describedby="keep-hint keep-count"></textarea>
      <p id="keep-hint">Хранится только в&nbsp;этом браузере, в&nbsp;код с&nbsp;отметками не&nbsp;входит.</p></div>
    <div class="keep-end"><fieldset><legend>Чем закончилось?</legend><div class="keep-chips">${Object.keys(outcomes).map(k=>`<button data-end="${k}">${outcomeText(k,p.id)}</button>`).join('')}</div></fieldset>
      <p id="keep-after" aria-live="polite"></p></div>
    <div class="keep-save"><button class="primary" id="keep-file">${icon('download')}Сохранить картинку</button>${shareable?`<button class="plain" id="keep-share">${icon('share')}Поделиться</button>`:''}<button class="plain" id="keep-paper">${icon('print')}Напечатать</button>
      <p id="keep-which"></p>
      <div class="keep-way"><button class="plain" data-step="7">К шагам</button><button class="plain" data-open="routes">Другой маршрут</button></div></div>
  </div>`;
  const root=finale.firstElementChild,get=s=>root.querySelector(s),stage=get('.keep-stage'),view=get('.keep-view'),field=get('#keep-text');
  function draw(){
    sides=[frontOf(p),backOf(p)];
    get('.keep-title').innerHTML=wordsSvg(sides[0].lines);
    get('.keep-back').innerHTML=`<svg viewBox="0 0 1480 1050" fill="none" stroke-width="1.7" ${LINE}>${sides[1].art}</svg>${wordsSvg(sides[1].lines)}`;
    get('#keep-count').textContent=`${field.value.length} из ${NOTE}`;
    tell();
  }
  // The side on view: for screen readers, and for those who save it.
  function tell(){
    get('#keep-about').innerHTML=sides[+over].about;
    get('#keep-which').innerHTML=`Сохраняется ${over?'оборот':'лицевая сторона'}, ${shareable?'отправляются и&nbsp;':''}печатаются обе${over?' стороны':''}.`;
  }
  // Also called by the core after a transfer code or a change in another tab.
  function refresh(){
    if(!root.isConnected)return;
    const end=outcomes[state.end[p.id]]?state.end[p.id]:'';
    if(end!==shown){
      shown=end;get('#keep-after').innerHTML=after(end,p.id);root.classList.toggle('keep-unanswered',!end);
      root.querySelectorAll('[data-end]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.end===end)));
    }
    if(document.activeElement!==field)field.value=ownWords();
    draw();
  }
  function turn(to){
    if(to===over)return;
    over=to;get('.keep-card').classList.toggle('over',over);tell();
    tween(get('.keep-tilt'),[{scale:1},{scale:1.045},{scale:1}],820,{easing:'ease-in-out'});
  }
  // The words and the answer stand on the back. A card out of sight stays as it is.
  const showBack=()=>{if(visible(stage.getBoundingClientRect()))turn(true)};
  // While a button is at work, a second press on it does nothing.
  const press=(id,failed,work)=>{
    const b=get(id);
    b.onclick=async()=>{
      if(b.hasAttribute('aria-busy'))return;
      b.setAttribute('aria-busy','true');
      try{await work()}catch{notice(failed)}
      b.removeAttribute('aria-busy');
    };
  };
  const file=n=>fileOf(sides[n],`otkrytka-${p.id}-${n+1}.png`);
  // The second press of a double click would only undo the first one, here and at the answers below.
  let skip=false;
  stage.onpointerdown=e=>{skip=e===stopped};
  stage.onclick=e=>{if(!skip&&e.detail<2)turn(!over)};
  get('#keep-turn').onclick=e=>{
    if(e.detail>1)return;
    turn(!over);say(over?'Показан оборот открытки':'Показана лицевая сторона открытки');
  };
  field.oninput=()=>{
    if(field.value.trim())state.own.postcard=field.value;else delete state.own.postcard;
    persist();draw();showBack();
  };
  get('.keep-chips').onclick=e=>{
    const end=e.target.dataset.end;
    if(!end||e.detail>1)return;
    if(state.end[p.id]===end)delete state.end[p.id];else state.end[p.id]=end;
    persist();drawJourney();
    if(state.end[p.id])showBack();
  };
  press('#keep-file','Картинку сохранить не удалось. Попробуй ещё раз.',async()=>{
    const f=await file(+over),link=document.createElement('a');
    if(!root.isConnected)return;
    URL.revokeObjectURL(address);address=URL.createObjectURL(f);
    link.href=address;link.download=f.name;link.click();
    notice(over?'Сохраняется оборот открытки':'Сохраняется лицевая сторона открытки');
  });
  press('#keep-paper','Напечатать не удалось. Сохрани картинку и напечатай её.',()=>printCard(sides));
  if(shareable)press('#keep-share','Поделиться не удалось. Сохрани картинку.',async()=>{
    const now=sides,files=now.files||await Promise.all([file(0),file(1)]);
    now.files=files;
    if(!root.isConnected)return;
    try{await navigator.share({files})}catch(e){
      // The browser gives the page only a moment after the press. The second press finds the files ready.
      if(e.name==='NotAllowedError')notice('Картинки готовы. Нажми «Поделиться» ещё раз.');
      else if(e.name!=='AbortError')throw e;
    }
  });
  stage.onpointermove=e=>{
    if(e.pointerType!=='mouse'||reduce())return;
    const r=stage.getBoundingClientRect();
    stage.style.setProperty('--x',((e.clientX-r.left)/r.width-.5).toFixed(3));stage.style.setProperty('--y',((e.clientY-r.top)/r.height-.5).toFixed(3));
  };
  stage.onpointerleave=()=>['--x','--y'].forEach(k=>stage.style.removeProperty(k));
  refresh();
  view.innerHTML=sides[0].layers.map((x,i)=>`<img style="--z:${i}" src="${image(x,'-28 -19 1424 976',1424,976)}" alt="" decoding="sync">`).join('');
  facesReady().then(()=>{if(root.isConnected)draw()});
  // The core empties the box when a mark is taken away or the route changes. Nothing stays behind then.
  const watch=new MutationObserver(()=>{if(!root.isConnected)clean()});
  watch.observe(finale,{childList:true});document.addEventListener('plan',refresh);
  clean=()=>{clean=()=>{};watch.disconnect();document.removeEventListener('plan',refresh);endParade();endPrint();URL.revokeObjectURL(address)};
  if(fresh&&!reduce()&&view.animate&&'IntersectionObserver' in window)parade(view,get('.keep-title'),p.city);
}
return {mount};
})();
