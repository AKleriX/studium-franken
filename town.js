'use strict';
// The paper town under the plan, the golden ring that turns its hours, and its music box.
const Town=(()=>{
const EIGHT=[0,1,2,3,4,5,6,7],rad=Math.PI/180;
const mix=(a,b,t)=>a+(b-a)*t,within=(v,a,b)=>Math.max(a,Math.min(b,v)),times=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');

// ---------- Season and hour in Nuremberg ----------
function nuremberg(){
  const now=new Date(),part={};
  new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(now).forEach(p=>part[p.type]=+p.value);
  const clock=part.hour%24+part.minute/60,offset=Math.round((clock-now.getUTCHours()-now.getUTCMinutes()/60+24)%24);
  const day=(Date.UTC(part.year,part.month-1,part.day)-Date.UTC(part.year,0,0))/864e5,decl=-23.44*Math.cos(2*Math.PI*(day+10)/365);
  // half: hours from noon to sunset.
  return {clock,season:['winter','spring','summer','autumn'][Math.floor(part.month%12/3)],decl,noon:12+offset-11.08/15,half:Math.acos(-Math.tan(49.45*rad)*Math.tan(decl*rad))/15/rad};
}
// The day in Nuremberg, the hour that the ring shows (it runs on past midnight), and whether it has been turned. Until then it is the present hour.
let today,hours,own=false;
function look(){
  today=nuremberg();
  if(!own)hours=today.clock;
}
const onClock=()=>(hours%24+24)%24;
// Height of the sun over the horizon in degrees.
const sunAt=clock=>Math.asin(Math.sin(49.45*rad)*Math.sin(today.decl*rad)+Math.cos(49.45*rad)*Math.cos(today.decl*rad)*Math.cos((clock-today.noon)*15*rad))/rad;
// Where sun and moon are: -1 rises on the left, 1 sets on the right. The moon stands opposite the sun.
const sunSide=h=>((h-today.noon+36)%24-12)/today.half,moonSide=h=>((h-today.noon+24)%24-12)/(12-today.half);
const digital=h=>{const m=Math.round(h*60)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)};
function word(h){
  const high=sunAt(h),early=h<today.noon;
  if(high>-8&&high<4)return high<-1?early?'Рассвет':'Сумерки':early?'Восход':'Закат';
  return h<5||h>=22?'Ночь':h<11?'Утро':h<17?'День':'Вечер';
}

// ---------- Light ----------
const hex=c=>'#'+c.map(v=>Math.round(within(v,0,255)).toString(16).padStart(2,'0')).join('');
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// The town is painted four times. Each picture is seen alone when the sun has this height, further down the next one is laid over it more and more.
const LIGHTS=[['day',12,[1,1,1]],['low',3,[1,.91,.77]],['dusk',-4,[.62,.56,.8]],['night',-10,[.43,.46,.72]]];
function between(high){
  const k=Math.max(0,LIGHTS.filter(l=>high<=l[1]).length-1),[,top]=LIGHTS[k],next=LIGHTS[k+1];
  return [k,next&&high<top?(top-high)/(top-next[1]):0];
}
// Every colour of a drawing goes through the light of the hour, in the dark the pale ones move further apart.
// The standing paper is a little brighter and warmer than the sheet, its lantern is close.
function shine(svg,near,tone){
  const dark=1-tone[1],deep=1+dark*(near?.7:1.5);
  return dark?svg.replace(/#[0-9a-f]{6}/gi,h=>{
    const c=rgb(h).map((v,i)=>255*(v/255)**deep*mix(tone[i],[1,.88,.86][i],near)),grey=(c[0]+c[1]+c[2])/3;
    return hex(c.map(v=>mix(v,grey,near?0:dark*.4)));
  }):svg;
}
// The sky from night to day: height of the sun, colour above and below, stars.
const SKY=[[-12,[22,17,58],[70,52,118],1],[-6,[45,38,108],[176,92,150],.6],[-1,[104,96,178],[255,158,170],.1],[4,[128,164,226],[255,209,170],0],[14,[94,170,240],[214,236,255],0]];
function skyAt(high){
  if(high<=SKY[0][0])return SKY[0];
  const i=SKY.findIndex(l=>high<l[0]);
  if(i<0)return SKY[SKY.length-1];
  const a=SKY[i-1],b=SKY[i],t=(high-a[0])/(b[0]-a[0]);
  return a.map((v,k)=>Array.isArray(v)?v.map((x,n)=>mix(x,b[k][n],t)):mix(v,b[k],t));
}
// A band of haze in the middle, blue and orange alone would mix to grey.
const colours=l=>{const css=c=>`rgb(${c.map(Math.round)})`;return `linear-gradient(${css(l[1])},${css(l[1].map((v,i)=>mix((v+l[2][i])/2,255,.3*(1-l[3]))))} 42%,${css(l[2])} 76%)`};
const warm=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],t)))})`;
const SUN=`<svg class="ring-sun" viewBox="-50 -50 100 100"><path d="${times(12,i=>{const c=Math.cos(i*30*rad),n=Math.sin(i*30*rad);return `M${(c*36).toFixed(1)} ${(n*36).toFixed(1)}L${(c*46).toFixed(1)} ${(n*46).toFixed(1)}`})}" stroke="#e39a1f" stroke-width="5" stroke-linecap="round"/><circle r="28" fill="#ffcf5a" stroke="#19151b" stroke-width="2.6"/><path d="M8-20A22 22 0 0 1 8 20 30 30 0 0 0 8-20Z" fill="#e39a1f"/></svg>`;
const MOON='<svg class="ring-moon" viewBox="-50 -50 100 100"><circle r="42" fill="#fff1c9" opacity=".16"/><circle r="28" fill="#fff6dd" stroke="#19151b" stroke-width="2.6"/><path d="M8-22A24 24 0 0 1 8 22 34 34 0 0 0 8-22Z" fill="#e4d5b8"/><path d="M-11-9h.1M-4 11h.1M-15 5h.1" stroke="#e4d5b8" stroke-width="8" stroke-linecap="round"/></svg>';

// ---------- Drawings cut out of paper ----------
const picture=(box,inside,size='')=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${size} fill="none" stroke="${K}" stroke-linejoin="round" stroke-linecap="round">${inside}</svg>`);
const bare=art=>art.replace(/ (fill|stroke|stroke-width|opacity)="[^"]*"/g,'');
const BOX={x:-16,y:-20,w:134,h:132,foot:104},CARD=`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`;
const LAMP='<path d="M109 104V78" stroke-width="2.6"/><path d="M105 104h8" stroke-width="3"/><path d="M103.5 64h11l-2 14h-7Z" fill="#fff6d8" stroke-width="1.7"/><path d="M102 64q7-9 14 0Z" fill="#4b4351" stroke-width="1.7"/>',FLAME='<path d="M104 65h10l-1.7 12h-6.6Z"/>';
const PALE={[S]:'#fffdf9',[G]:'#fffdf9',[R]:'#fffdf9',[P]:'#fffdf9',[T]:'#fffdf9',[W]:'#fffdf9',[C]:'#fffdf9',[K]:'#d6cad1'};
const rim=(art,wide=7)=>`<g fill="#fffdf8" stroke="#fffdf8" stroke-width="${wide}">${bare(art)}</g>`;
// White card without colour, the shaded sides stay grey.
const blank=(art,tone)=>shine(`${rim(art)}<g stroke="#8d7a86" stroke-width="1.7">${art.replace(/stroke="#[^"]*"/g,'stroke="#cbbcc5"').replace(/fill="(#[^"]*)"/g,(_,c)=>`fill="${PALE[c]||'#ebe2e6'}"`)}</g>`,.35,tone);
const coloured=(art,tone)=>shine(`${rim(art)}<g stroke-width="1.7">${art}${LAMP}</g>`,.35,tone);
// The windows of all drawings: black shapes without an outline, the panes of the train and of the orangery, the niches of the fountain.
const WINDOWS=/<(path d="(?!M[\d.]+ 41l)|circle cx="[\d.]+" cy="84)[^>]*fill="#19151b" stroke="none"\/>|<rect[^>]*fill="#fffcf8"\/>|<path d="M\d+ 90V71q[^>]*fill="#fffcf8"\/>|<path d="M[\d.]+ (73V62q|52v-9q|33v-7q)[^>]*\/>/g;
const windows=art=>bare((art.match(WINDOWS)||[]).join(''));
const lit=shapes=>`<filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><g fill="#ffb03b" stroke="#ff9d2e" stroke-width="5" opacity=".75" filter="url(#g)">${shapes}</g><g fill="#ffe08a" stroke="none">${shapes}</g>`;
// Main colour and shaded side of the three kinds of trees: round, fir, poplar.
const TREES={spring:['#ffb9d3#f58cb3','#4aa892#2b7566','#b4dc97#86bd6d'],summer:['#58ad8c#2f8068','#3f9c86#2b7566','#94c97f#66a45b'],autumn:['#f6ad4a#dd7f27','#3f9c86#2b7566','#ea7547#c14d31'],winter:['#f7fbff#cfdeee','#4aa08e#2b7566','#f7fbff#cfdeee']};
const CROWNS=[['M20 5a17 17 0 1 1-.1 0Z','M20 39a17 17 0 0 0 0-34q10 7 10 17t-10 17Z'],['M20 1 32 25H27L37 46H3L13 25H8Z','M20 1 32 25H27L37 46H20Z'],['M20 2q13 13 10 30-3 11-10 11T10 32Q7 15 20 2Z','M20 43q7 0 10-11 3-17-10-30 6 14 4 27-1 9-4 14Z']];
const TREE='-4 -4 48 66',OUTLINE=c=>`M20 60V${c===1?46:42}M${CROWNS[c][0].slice(1)}`;
function tree(kind){
  const {season}=today,[,a,b]=TREES[season][kind].split('#').map(c=>'#'+c),[crown,side]=CROWNS[kind];
  return `<path d="M20 60V${kind===1?46:30}" stroke-width="3.2"/><path d="${crown}" fill="${a}"/><path d="${side}" fill="${b}" stroke="none"/>${
    season!=='winter'?'':kind===1?'<path d="M20 1 32 25q-4 4-6 0-3 5-6 0-3 5-6 0-3 4-6 0ZM11.5 28.5 3 46q4 4 8 0 4 5 9 0 4 5 9 0 4 4 8 0L28.5 28.5q-4 4-8.5 1-4 3-8.5-1Z" fill="#f7fbff" stroke="none"/>':'<path d="M20 56V26l7-8M20 34l-7-8" stroke-width="1.9"/>'}${
    season==='spring'&&!kind?'<path d="M12 16h.1M21 11h.1M28 21h.1M17 26h.1M26 31h.1M9 25h.1" stroke="#fffdf8" stroke-width="4"/>':''}<path d="${crown}"/>`;
}
const planted=(kind,white,tone)=>shine(`<path d="${CROWNS[kind][0]}M20 60V44" fill="#fffdf8" stroke="#fffdf8" stroke-width="6"/><g stroke-width="2"${white?' stroke="#8d7a86"':''}>${white?`<path d="${OUTLINE(kind)}" fill="#fffdf9"/><path d="${CROWNS[kind][1]}" fill="#ebe2e6" stroke="none"/>`:tree(kind)}</g>`,.35,tone);

// ---------- The map ----------
// Two maps, 1000 wide: three rows for wide screens, two columns for phones. y grows towards the reader.
// spots: the place, then where the plane rests beside it.
// trees: x, y, kind, place, and none that could hide the plane before its own place is up.
// names: the city of a place is written where its first place is, Bamberg beside the tower of its town hall: x, y, size, stretched by.
const MAPS={
  wide:{deep:880,size:156,far:1.6,tree:1.05,folds:[4,2],mark:()=>[-8,30],
    spots:[[98,794,192,832],[338,738,262,800],[596,810,514,816],[868,750,762,800],[812,506,716,522],[572,468,474,506],[196,462,266,502],[388,278,458,312]],
    road:[[-40,846],[98,822],[215,800],[338,768],[460,792],[596,838],[740,830],[868,780],[944,665],[912,562],[812,533],[690,520],[572,496],[430,514],[300,518],[196,490],[96,440],[92,330],[176,262],[284,280],[388,308]],
    river:[[560,-60],[640,40],[704,160],[730,290],[716,400],[684,510],[652,620],[606,720],[598,840],[560,930]],
    town:[[[-60,720],[120,670],[330,640],[520,690],[552,780],[520,940],[-60,940]],[[70,350],[110,530],[300,580],[560,580],[610,520],[640,410],[600,290],[560,130],[320,90],[180,200]]],
    wood:[[[-60,-60],[250,-60],[180,150],[40,310],[-60,330]],[[880,-60],[1060,-60],[1060,330],[950,320],[870,180]]],
    field:[[[730,580],[890,610],[850,720],[700,710]],[[880,380],[1060,380],[1060,560],[980,550],[900,470]],[[740,-60],[820,-60],[830,190],[790,230]],[[340,640],[440,620],[560,660],[540,680]]],
    trees:[[20,758,1,0],[232,708,2,0],[236,868,0,0],[474,712,1,1],[250,668,0,1],[466,858,2,1],[720,784,0,2],[500,806,1,2],[748,690,1,3],[972,818,0,3],[964,466,1,4],[974,560,2,4],[458,452,0,5],[662,356,1,5],[42,496,0,6],[34,398,1,6],[318,418,2,6],[250,200,1,7],[214,140,0,7],[520,196,1,7],[556,140,0,7]],
    names:{0:[356,848,37],3:[866,852,37],4:[466,578,37],5:[466,578,37]},rose:'translate(903 125) scale(.92)',flow:'17%'},
  tall:{deep:2420,size:304,far:4.4,tree:1.9,folds:[2,4],mark:x=>x<500?[124,62]:[-124,62],
    spots:[[222,2262,470,2264],[742,2070,520,2205],[250,1800,486,1905],[748,1560,520,1675],[244,1290,486,1400],[748,1036,520,1145],[250,762,490,870],[690,452,462,481]],
    road:[[-60,2372],[222,2322],[480,2240],[742,2132],[810,2000],[560,1912],[250,1862],[180,1740],[420,1672],[748,1622],[830,1500],[560,1402],[244,1352],[170,1220],[430,1142],[748,1098],[840,980],[560,872],[250,822],[180,690],[400,560],[690,512]],
    river:[[-60,2010],[180,1910],[330,1750],[470,1570],[640,1440],[880,1320],[1060,1240]],
    town:[[[-90,2070],[300,1950],[700,1890],[1090,1810],[1090,2520],[-90,2520]],[[90,630],[60,1070],[420,1010],[900,1110],[960,810],[930,370],[600,300],[260,450]]],
    wood:[[[-90,-90],[420,-90],[260,280],[-90,440]],[[-90,1510],[60,1470],[130,1610],[-90,1770]]],
    field:[[[560,1590],[1090,1450],[1090,1710],[620,1770]],[[-90,1120],[120,1150],[160,1340],[-90,1400]],[[860,-90],[1090,-90],[1090,410],[980,300]]],
    trees:[[60,2150,1,0],[452,2374,0,0],[500,2180,2,1],[966,1990,1,1],[520,2010,1,2],[60,1720,0,2],[460,1760,2,3],[940,1670,1,3],[545,1480,0,4],[60,1190,2,4],[452,1210,1,5],[940,1160,0,5],[545,950,2,6],[62,670,1,6],[460,680,0,7],[905,550,1,7]],
    names:{0:[641,2352,60,1.2],4:[312,206,74,1.5],5:[312,206,74,1.5],Bamberg:[385,196,57,1.6]},rose:'translate(858 2318) scale(1.12)'}
};
// The river of a city and the way to north: the sheet looks from Nuremberg towards the city, Ansbach lies in the south-west.
const RIVERS={nue:['Pegnitz',14],erl:['Regnitz',14],bam:['Regnitz',14],ans:['Rezat',110]};
const curve=pts=>pts.reduce((d,p,i)=>{
  if(!i)return 'M'+p;
  const a=pts[Math.max(0,i-2)],b=pts[i-1],e=pts[Math.min(pts.length-1,i+1)];
  return d+`C${b[0]+(p[0]-a[0])/6} ${b[1]+(p[1]-a[1])/6} ${p[0]-(e[0]-b[0])/6} ${p[1]-(e[1]-b[1])/6} ${p}`;
},'');
// Meadow, wood, streets, houses, fields one and two.
const GROUND={
  spring:['#e4f0cd','#bfdda8','#fdeef0','#f8cdd6','#fdf0c4','#cfe6b4'],summer:['#d9ebc0','#afd49b','#fdeef0','#f7cbd3','#fbe3a0','#c5dfa2'],
  autumn:['#f5e6c0','#e6b673','#fdeee6','#f4c6b8','#f2cb86','#ddb877'],winter:['#f4f8fd','#d5e3f1','#fdf4f7','#f0d9e3','#e6eef8','#dbe6f2']
};
// One small sign for the season, strewn over meadows and fields.
const SIGNS={
  spring:['M0-6q4 3 0 6 4-3 6 1-3 4-6-1 1 5-3 5-3-3 3-5-6 1-6-3 2-4 6-3-3-3 0-1Z','#ff9cc3','#fffdf8'],summer:['M0 6Q0-1-5-6M0 6V-8M0 6Q0-1 5-6','none','#6fa765'],
  autumn:['M-7 5Q-6-6 7-7 7 6-5 5M-7 7 3-3','#ee8f3d','#b75a28'],winter:['M0-8V8M-7-4 7 4M7-4-7 4','none','#a9c3e0']
};
const dice=n=>{const v=Math.sin(n)*43758.5;return v-Math.floor(v)};
// A picture for each light. The words are not in it, they would lose their typeface in a picture.
const HEM=16;
function map(m,north,[name,,tone]){
  const [meadow,wood,street,house,one,two]=GROUND[today.season],[sign,fill,line]=SIGNS[today.season],[cols,rows]=m.folds,deep=m.deep,k=m.tree>1.5?1.75:1,b=m.tree>1.5?2:1;
  const shape=(pts,c,more='')=>`<path d="M${pts.join('L')}Z" fill="${c}" ${more}/>`,edged=c=>`stroke="${c}" stroke-width="${50*b}"`;
  const flow=curve(m.river),road=curve(m.road),inset=n=>`M${n*b} ${n*b}H${1000-n*b}V${deep-n*b}H${n*b}Z`;
  // The folds leave the edge of the sheet slightly zigzag.
  const edge=[];
  for(let i=0;i<=cols;i++)edge.push([i*1000/cols,i%2?-6*b:0]);
  for(let i=1;i<=rows;i++)edge.push([1000+(i%2?5*b:0),i*deep/rows]);
  for(let i=cols-1;i>=0;i--)edge.push([i*1000/cols,deep-(i%2?9*b:0)]);
  for(let i=rows-1;i;i--)edge.push([i%2?-5*b:0,i*deep/rows]);
  const signs=times(72,i=>`<path transform="translate(${dice(i*12.9)*1000|0} ${dice(i*78.2+4)*deep|0}) rotate(${dice(i*3.7)*360|0}) scale(${k})" d="${sign}"/>`);
  return picture(`${-HEM} ${-HEM} ${1000+2*HEM} ${deep+2*HEM}`,shine(`<g stroke="none">
    <defs><clipPath id="c"><path d="${inset(17)}"/></clipPath>
      <pattern id="b" width="${128*k}" height="${100*k}" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><path transform="scale(${k})" d="M5 5h33l4 23-35 6ZM47 5h29l6 25-34 2ZM89 5h32v32l-27-4ZM5 41l38-5 5 25-43 4ZM52 37l34-3 5 23-35 5ZM96 42l25 4v24l-21-4ZM5 72l45-5 3 27H5ZM57 68l37-6 7 32H59ZM103 73l18 4v17h-13Z" fill="${house}"/></pattern>
      <pattern id="r" width="${13*k}" height="${13*k}" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><path d="M0 ${5*k}H${13*k}" stroke="#fffdf8" stroke-width="${3*k}" stroke-opacity=".65"/></pattern>
      <pattern id="f" width="${48*k}" height="${36*k}" patternUnits="userSpaceOnUse"><path transform="scale(${k})" d="M12 5l8 14H4ZM36 21l8 14H28Z" fill="#fffdf8" fill-opacity=".5"/></pattern></defs>
    <path transform="translate(0 ${5*b})" d="M${edge.join('L')}Z" fill="#cdb2b4"/><path d="M${edge.join('L')}Z" fill="#fffdf8"/>
    <g clip-path="url(#c)"><path d="M0 0H1000V${deep}H0Z" fill="${meadow}"/>
      ${m.wood.map(p=>shape(p,wood,edged(wood))+shape(p,'url(#f)')).join('')}
      ${m.field.map((p,i)=>shape(p,i%2?two:one,edged(i%2?two:one))+shape(p,'url(#r)',edged('url(#r)'))).join('')}
      <g stroke="${line}" stroke-width="2.2" stroke-linecap="round" fill="${fill}">${signs}</g>
      ${m.town.map(p=>shape(p,street,edged(street))+shape(p,'url(#b)',edged('url(#b)'))).join('')}
      <g stroke-linecap="round"><path d="${flow}" stroke="#5aa3dc" stroke-width="${54*k}"/><path d="${flow}" stroke="#8cc8f4" stroke-width="${48*k}"/>
        <path d="${road}" stroke="#c08d9c" stroke-width="${32*k}"/><path d="${road}" stroke="#fffdf8" stroke-width="${27*k}"/><path d="${road}" stroke="#c0446f" stroke-width="${3.6*k}" stroke-dasharray="${2*k} ${13*k}"/></g>
      <g transform="${m.rose} rotate(${north})" stroke="${name==='dusk'||name==='night'?'rgb(243,226,205)':'#7c2347'}" stroke-width="2"><circle r="37" fill="#fffdf8" fill-opacity=".7"/><path d="M0-50 9-9 50 0 9 9 0 50-9 9-50 0-9-9Z" fill="#fffdf8"/><path d="M0-50V0L9-9ZM50 0H0L9 9ZM0 50V0L-9 9ZM-50 0H0L-9-9Z" fill="#e0406f"/></g>
    </g>
    <path d="${inset(17)}" stroke="#7c2347" stroke-width="${1.5*b}"/><path d="${inset(12)}" stroke="#7c2347" stroke-width="${4*b}" stroke-dasharray="50 50" stroke-linejoin="miter"/><path d="${inset(8.5)}" stroke="#7c2347" stroke-width="${b}"/></g>`,0,tone));
}
// Above the folds, their light would wash the letters out.
const written=(m,names,[river,north])=>`<svg viewBox="0 0 1000 ${m.deep}">${m.flow?`<defs><path id="town-flow" d="${curve(m.river)}"/></defs><text class="town-name town-stream" dy="9"><textPath href="#town-flow" startOffset="${m.flow}">${river}</textPath></text>`:''}${
  names.map(([t,[x,y,size,long=1]])=>`<text transform="translate(${x} ${y}) scale(1 ${long})" class="town-name" style="font-size:${size}px">${t}</text>`).join('')}<g transform="${m.rose} rotate(${north})"><text transform="translate(0 -69) rotate(${-north})" y="12" class="town-name" style="font:700 34px Inter,Arial,sans-serif">N</text></g></svg>`;

// ---------- The paper plane ----------
// Six points of folded paper, turned in space and seen through ground(), and a way that is worked out once for each flight.
// layer covers the stage, floor lies under the houses, ground(x,d,z) gives a point of the map on it, size is the length at the front edge, calm() forbids movement.
// On the map x runs to the right, d into the depth and h up from the sheet, all in px. Angles in radians, times in seconds.
function paperPlane({layer,floor,ground,size,calm}){
  const {PI,sin,cos,atan,tanh,sqrt,hypot,abs,min,max,round}=Math,XYZ=[0,1,2];
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),wrap=a=>a-2*PI*round(a/2/PI);
  // The camera, read off the front edge and a line behind it: the tilt, the distance of the eye and the middle.
  const front=ground(0,0),line=ground(0,100),up=(front.y-line.y)/line.s/100,back=sqrt(1-up*up),far=100*back*line.s/(1-line.s),mid=line.x/(1-line.s);
  // The nose at rest looks to the upper right, on the screen under every tilt the same. SUN: where the light comes from. TINY: its size where it disappears.
  const REST=atan(1.026/up),SUN=[-.485,-.502,.717],TINY=.38;
  const make=(layer,name,n)=>{
    const NS='http://www.w3.org/2000/svg',el=document.createElementNS(NS,'svg');
    el.setAttribute('class',name);el.setAttribute('aria-hidden','true');layer.append(el);
    return {el,parts:Array.from({length:n},()=>el.appendChild(document.createElementNS(NS,'path')))};
  };
  const shade=make(floor,'town-plane-shade',1),body=make(layer,'town-plane',5);
  let tone=[1,1,1],beam={side:0,long:1,dark:.2},now=null,goal=null,flight=null,frame=0,last=0,time=0;

  // ---------- Drawing ----------
  const wide=(x,d)=>max(size,38/ground(x,d).s);
  // Behind the point where the drawing stands: the middle of the keel.
  const dock=({x,d})=>{const k=wide(x,d);return {x:x+.117*k,d:d+.465*k/up,yaw:REST}};
  // Far away the sheet is seen flatter, there it rests with its nose a little higher.
  const nose=d=>.6*atan(d*up/(far+d*back));
  const side=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const FACES=[[0,1,2],[0,2,3],[0,3,4],[0,4,5]];
  function draw(){
    // On paper the town has no width, there is nothing to draw.
    if(!(far>0))return;
    const {x,d,h,yaw,pitch,roll,lift,show,dark,small}=now,k=wide(x,d)*small,cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
    // Along the plane, to its right and up from it. In the air the tips of the wings rise.
    const F=[cy*cp,sy*cp,sp],R=[sy*cr+cy*sp*sr,-cy*cr+sy*sp*sr,-cp*sr],U=[sy*sr-cy*sp*cr,-cy*sr-sy*sp*cr,cp*cr],tip=.034+.2*lift;
    const points=[[.568,0,0],[-.525,-.323,tip],[-.568,-.073,.166],[-.568,0,0],[-.568,.073,.166],[-.525,.323,tip]].map(([f,r,u])=>XYZ.map(i=>[x,d,h][i]+k*(f*F[i]+r*R[i]+u*U[i])));
    const seen=points.map(([x,d,h])=>ground(x,d-h*up/back,h/back)),c=ground(x,d-h*up/back,h/back),left=round(c.x),top=round(c.y);
    const at=(p,x,y)=>`${(p.x-x).toFixed(2)} ${(p.y-y).toFixed(2)}`;
    // What lies behind is drawn first. The eye is on one side of the middle and of each half of the keel, that decides it.
    const [n,,l,b,r]=seen,near=side(n,{x:(l.x+r.x)/2,y:(l.y+r.y)/2},b)<0,L=side(n,l,b)<0?[0,1]:[1,0],Q=side(n,r,b)<0?[2,3]:[3,2];
    const lit=v=>`rgb(${v.map((v,i)=>round(v*(1-(1-tone[i])*.58)))})`,ink=k*c.s*.0333,rim=body.parts[0];
    // In the air it gets the pale rim of everything cut out here, else its lines would drown in those of the houses.
    rim.setAttribute('d',FACES.map(f=>`M${f.map(i=>at(seen[i],left,top)).join('L')}Z`).join(''));
    rim.style.cssText=`stroke:${lit([255,253,247])};stroke-width:${(ink*(1+1.9*min(1,lift))).toFixed(2)}`;
    (near?[...Q,...L]:[...L,...Q]).forEach((f,i)=>{
      const [p,q,r]=FACES[f],v=XYZ.map(i=>points[q][i]-points[p][i]),w=XYZ.map(i=>points[r][i]-points[p][i]),m=XYZ.map(i=>v[(i+1)%3]*w[(i+2)%3]-v[(i+2)%3]*w[(i+1)%3]);
      // Paper in the light, or seen from the side the light does not reach, there it shines through a little.
      const glow=XYZ.reduce((s,i)=>s+m[i]*SUN[i],0)/hypot(...m)*(side(seen[p],seen[q],seen[r])<0?1:-1),t=min(1,.56+(glow>0?.62:.5)*glow);
      body.parts[i+1].setAttribute('d',`M${at(seen[p],left,top)}L${at(seen[q],left,top)}L${at(seen[r],left,top)}Z`);
      body.parts[i+1].setAttribute('fill',lit([196+59*t,180+73*t,206+41*t]));
    });
    body.el.style.cssText=`transform:translate(${left}px,${top}px);stroke-width:${ink.toFixed(2)};opacity:${show.toFixed(3)}`;
    // The shadow falls as those of the houses do. The higher the plane, the further away and the weaker it is.
    const fall=([x,d,h])=>ground(x+h*beam.long*beam.side,d-h*beam.long),under=points.map(fall),g=fall([x,d,h]),gx=round(g.x),gy=round(g.y);
    shade.parts[0].setAttribute('d',FACES.map(f=>{const [a,b,c]=f.map(i=>under[i]),turned=side(a,b,c)<0;return `M${at(a,gx,gy)}L${at(turned?c:b,gx,gy)}L${at(turned?b:c,gx,gy)}Z`}).join(''));
    shade.parts[0].style.opacity=(dark*(1-.5*ease(h/k/2))).toFixed(3);
    shade.el.style.cssText=`transform:translate(${gx}px,${gy}px);opacity:${(.05+beam.dark).toFixed(3)}`;
  }

  // ---------- The way ----------
  // The heading runs from its first to its last value along the way: a turn, the curvature it comes with, and two free
  // bends that are solved so that the way ends at the goal. All of them end level: it starts and lands straight ahead.
  const N=40,bump=u=>16*u*u*(1-u)**2,bumpD=u=>32*u*(1-u)*(1-2*u);
  const run=u=>[u*u*(3-2*u),u*(1-u)**3,bump(u),bump(u)*(4*u-2)],runD=u=>[6*u*(1-u),(1-u)**2*(1-4*u),bumpD(u),bumpD(u)*(4*u-2)+4*bump(u)];
  const STEPS=Array.from({length:N},(_,i)=>[...run((i+.5)/N),...runD((i+.5)/N)]);
  function solve(w){
    for(let n=0;n<16;n++){
      let x=0,y=0,a=0,b=0,c=0,e=0;
      for(const step of STEPS){const o=heading(w,step),co=cos(o),si=sin(o),p=step[2],q=step[3];x+=co;y+=si;a-=si*p;b-=si*q;c+=co*p;e+=co*q}
      x-=w.dx*N/w.long;y-=w.dd*N/w.long;
      if(hypot(x,y)<1e-5*N)return hypot(w.A,w.B)<9;
      const det=a*e-b*c,da=(b*y-e*x)/det,db=(c*x-a*y)/det,cut=min(1,.8/hypot(da,db));
      if(!(cut>0))return;
      w.A+=da*cut;w.B+=db*cut;
    }
  }
  const heading=(w,[t,f,p,q],yaw=w.yaw)=>yaw+w.all*t+w.curve*w.long*f+w.A*p+w.B*q,bent=(w,u)=>heading(w,runD(u),0)/w.long;
  // The gentlest and shortest of some ways that stay over the sheet: straight there, or with a circle to the left or right.
  // A turn counts more where the plane flies away or towards the reader, there it looks faster.
  function way(from,to){
    const k=wide(from.x,from.d),dx=to.x-from.x,dd=to.d-from.d,D=hypot(dx,dd),gap=wrap(to.yaw-from.yaw),r=1.35*k,aim=wrap(Math.atan2(dd,dx)-from.yaw-gap/2),least=max(D*1.001,1.6*from.v);
    let best=null;
    const trial=(all,A,B,long)=>{
      const w={dx,dd,yaw:from.yaw,curve:from.curve,all,A,B,long};
      if(long<least||!solve(w))return;
      let x=from.x,d=from.d;w.cost=all<gap-1?2:0;
      for(const step of STEPS){
        const o=heading(w,step),c=(w.all*step[4]+w.curve*long*step[5]+w.A*step[6]+w.B*step[7])/long;
        x+=cos(o)*long/N;d+=sin(o)*long/N;
        const s=ground(x,d),edge=(mid-abs(s.x-mid))/k/s.s,out=to.free?0:max(0,1-edge/.6)+max(0,.4-d/k);
        w.cost+=(c*c*r*(1+.7*sin(o)**2)+1/r+out*9/k+max(0,abs(c)*k*.8-1)**2*60/k)*long/N;
      }
      if(!best||w.cost<best.cost)best=w;
    };
    for(const loops of [0,1,-1])for(const A of loops?[0]:[1.5*aim,1.5*(aim-(aim>0?2:-2)*PI)])for(let n=0;n<11;n++){
      const long=max(D*1.03,1.6*k,least)+(n*.115+.2)*n*(k+.13*D);
      trial(gap+loops*2*PI,A,-loops*min(3.4,8*D/long),long);
    }
    for(let part=.08;best&&part>.004;part/=2)for(const sign of [1,-1]){const {all,A,B,long}=best;trial(all,A,B,long*(1+sign*part))}
    return best;
  }

  // ---------- The flight ----------
  // Everything at a moment t follows from formulas, so slow and fast screens see the same flight.
  // It gathers speed within START.
  const START=.5,slow=t=>t*t*t*(1-t/2);
  // How fast it climbs and comes down at the point u of the way: up above all while it flies away from the reader, down while it
  // flies towards him. The other way round it would be seen end on and shrink to a scrap.
  const rise=(w,u,yaw)=>u*(1-u)**(w.out?1:2.6)*(1+.8*sin(yaw)),fall=(w,u,yaw)=>u*u*(1-u)**1.2*(1-.9*sin(yaw));
  const slope=(w,u,yaw)=>w.climb*(1-u)*(1-3*u)+w.rise*rise(w,u,yaw)-w.fall*fall(w,u,yaw);
  function begin(from,to,{out=false,into=false}={}){
    const w=way(from,to);
    if(!w)return false;
    const k=wide(from.x,from.d),long=w.long/k;
    Object.assign(w,{x:from.x,d:from.d,h:from.h,climb:from.climb,k,out,into,to,time:1.1+1.9*tanh(long/11)});
    // Speed: v0 at first, v in the middle. The last part, stop seconds long, it only glides.
    w.stop=out?0:min(1.2,w.time/2);
    if(into)from.v=w.long/(w.time-w.stop/3);
    w.v0=from.v;
    if(w.v0&&!into)w.time=min(w.time,START/2+w.stop/3+(w.long-w.v0*START/2)/w.v0/.7);
    w.v=(w.long-w.v0*START/2)/(w.time-START/2-w.stop/3);
    // Height: not higher than it can come down from gently, above all where it flies away.
    const yaws=STEPS.map(step=>heading(w,step)),u=i=>(i+.5)/N,sum=f=>yaws.reduce((s,o,i)=>s+f(w,u(i),o),0)/N,ups=sum(rise),downs=sum(fall),deep=w.h/w.long;
    const steep=max(...yaws.map((o,i)=>fall(w,u(i),o)*(1+1.5*max(0,sin(o)))))/downs;
    w.rise=(out?(to.h-w.h)/w.long:max(0,min(2.1*tanh(.1*long)*min(1,.4+.065*long)/long,.42/steep-deep)))/ups;
    w.fall=out?0:(deep+w.rise*ups)/downs;
    // The way as a row of points.
    w.row=[[w.x,w.d,w.h]];
    yaws.forEach((o,i)=>{const [x,d,h]=w.row[i],part=w.long/N;w.row.push([x+cos(o)*part,d+sin(o)*part,h+slope(w,u(i),o)*part])});
    // What does not fit at the change from one flight to the next fades away.
    w.rest={pitch:0,roll:0,lift:0,show:0,dark:0,small:0};
    const start=moment(w,0);
    if(!into)for(const key in w.rest)w.rest[key]=now[key]-start[key];
    w.end=w.time+(out?0:.75);
    flight=w;time=0;
    return true;
  }
  // How much of the way is done at the time t, and the speed. It slows down like paper that slides to a stop.
  function pace(w,t){
    const {long,time,v0,v,stop}=w,left=time-t,q=left/stop;
    if(t<=0)return [0,v0];
    if(left<=0)return [1,w.out?v:0];
    if(left<stop)return [1-v*stop*q*q*(1-q/3)/long,v*q*(2-q)];
    return t<START?[(v0*t+(v-v0)*START*slow(t/START))/long,v0+(v-v0)*ease(t/START)]:[1-v*(left-stop/3)/long,v];
  }
  // It leans into the curve, the faster and narrower the more. Looking a little ahead and back it never snaps over.
  const lean=(w,t)=>[-.12,-.06,0,.06,.12].reduce((sum,part)=>{const [u,v]=pace(w,t+part);return sum-tanh(v*v*bent(w,u)/w.k/7.5)*.13},0);
  function moment(w,t){
    const [u,speed]=pace(w,t),i=min(N-1,Math.floor(u*N)),middle=(u+i/N)/2,part=(u-i/N)*w.long,o=heading(w,run(middle)),yaw=heading(w,run(u)),curve=bent(w,u);
    const [x,y,z]=w.row[i],d=y+sin(o)*part,h=max(0,z+slope(w,middle,o)*part),climb=slope(w,u,yaw),lift=ease(h/w.k/.5);
    const fade=1-ease(t/.4),since=max(0,t-w.time+.1),rock=w.out?0:ease(since/.12)*Math.exp(-since/.17)*sin(17*since);
    // Where it would turn its back to the reader and be seen edge on, it leans less.
    const roll=lean(w,t),hidden=max(0,-Math.sign(roll)*cos(yaw));
    // Leaving, it gets smaller in the distance and fades only at the very end. Coming back it is the other way round.
    const apart=w.out?ease(2*u-1):w.into?ease(1-2*u):0;
    return {x:x+cos(o)*part,d,h,yaw,curve,climb,v:speed,
      pitch:atan(climb)+nose(d)*(1-lift)-.07*rock+w.rest.pitch*fade,roll:roll*(1-.7*hidden)+.13*rock+w.rest.roll*fade,
      lift:lift+.25*rock+w.rest.lift*fade,small:1-(1-TINY)*apart+w.rest.small*(1-ease(t)),
      show:(w.out?1-ease((u-.86)/.14):w.into?ease(u/.12):1)+w.rest.show*fade,dark:(w.out?1-ease((u-.25)/.25):w.into?ease((u-.3)/.25):1)+w.rest.dark*fade};
  }
  function tick(at){
    frame=0;
    // By the clock, at 30 frames as at 60. After a hidden page or a long pause it goes on where it was.
    const pause=at-last;
    if(last&&pause<300)time+=min(pause,60)/1000;
    last=at;
    if(calm()||time>=flight.end){settle();return}
    now=moment(flight,time);draw();
    frame=requestAnimationFrame(tick);
  }
  function settle(){
    const w=flight;
    flight=null;last=0;
    if(w.out)gone();else sit(w.to);
  }
  function stop(){cancelAnimationFrame(frame);frame=last=0;flight=null}
  function sit(to){now={x:to.x,d:to.d,yaw:REST,h:0,curve:0,climb:0,v:0,pitch:nose(to.d),roll:0,lift:0,show:1,dark:1,small:1};body.el.style.display=shade.el.style.display='';draw()}
  function gone(){stop();now=goal=null;body.el.style.display=shade.el.style.display='none'}
  // Behind the far edge on the right, above the picture.
  function away(){
    const k=wide(mid,0),h=1.7*k;
    let d=0;
    while(d<40*k&&ground(mid,d-h*up/back,h/back).y>-42)d+=.1*k;
    return {x:mid+.8*mid/ground(mid,d).s,d,h,yaw:.75,free:true};
  }
  function fly(to){
    if(goal&&goal.x===to.x&&goal.d===to.d)return;
    if(calm()){rest(to);return}
    goal={...to};
    const end=dock(to);
    let ok;
    if(now)ok=begin(now,end);
    else{
      const e=away();
      now={...e,yaw:Math.atan2(end.d-e.d,end.x-e.x),curve:0,climb:0,v:0,pitch:0,roll:0,lift:1,show:0,dark:0,small:TINY};
      ok=begin(now,end,{into:true});
    }
    if(!ok){stop();sit(end);return}
    body.el.style.display=shade.el.style.display='';
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function rest(to){stop();goal={...to};sit(dock(to))}
  function leave(){
    if(!now||flight?.out)return;
    if(calm()){gone();return}
    goal=null;
    if(begin(now,away(),{out:true})){if(!frame)frame=requestAnimationFrame(tick)}else gone();
  }
  return {rest,fly,leave,gone,
    tint(to,by){tone=to;beam=by;if(now&&!flight)draw()},
    get moving(){return !!flight},
    drop(){stop();body.el.remove();shade.el.remove()}};
}
// ---------- The scene ----------
// A place is 0 = lying on the sheet, 1 = standing as white card, 2 = standing in colour.
let stage,scene,places,label,cam,city='',all=false,seen=false,turning=0,shown=EIGHT.map(()=>0),spots=[],layers=[],sky,shades,plane;
const want=i=>isDone(i)?2:all?1:0;
const still=()=>reduce()||!Element.prototype.animate||!('IntersectionObserver' in window);
// Read before the page is changed, afterwards every question for a size costs a whole layout.
const measure=el=>[el.clientWidth,parseFloat(getComputedStyle(document.documentElement).fontSize),window.innerHeight];
// The sheet is tilted around its front edge just so far that the page with the sky and the tallest last building fit into the height.
function camera(w,em,view){
  const tall=w<520,m=MAPS[tall?'tall':'wide'],air=w*(tall?.25:.128);
  const h=air+(tall?within(w*1.42,460,520):Math.min(40*em,w*.56,Math.max(w*.36,view-7*em-air))),[x,y]=m.spots[7],roof=116*size(m,7);
  let lo=0,hi=80;
  for(let i=0;i<18;i++){
    cam={w,h,m,air,far:w*m.far,deep:w*m.deep/1000,front:h-w*.018,tilt:(lo+hi)/2};
    const last=at(x,y);
    if(Math.min(last.y-roof*last.s,at(0,0).y-air)<2)lo=cam.tilt;else hi=cam.tilt;
  }
}
// Size of a drawing on the map, the last building is a little bigger.
const size=(m,i)=>m.size*(i===7?1.2:1)/100;
// Where a point over the sheet is seen: x from the left, d from the front edge into the depth, z above the sheet, all in px. s: how big things are there.
const over=(x,d,z=0)=>{const s=1/(1+d*Math.sin(cam.tilt*rad)/cam.far);return {x:cam.w/2+(x-cam.w/2)*s,y:cam.front-(d*Math.cos(cam.tilt*rad)+z)*s,s}};
// The same for a point of the map, s is the size of one unit.
const at=(x,y)=>{const unit=cam.w/1000,p=over(x*unit,(cam.m.deep-y)*unit);p.s*=unit;return p};
const boxed=(x,y,w,h)=>`left:${x.toFixed(2)}px;top:${y.toFixed(2)}px;width:${w.toFixed(2)}px;height:${h.toFixed(2)}px`;
// Lamps go on one after another, from the first place to the last.
const alight=i=>sunAt(onClock())<-.3-i*.45;
// What stands at a place (kind -1) or a tree beside it, in light v. In the dark a second picture holds windows and lantern.
function face(i,kind,to,v){
  const tone=LIGHTS[v][2],{art}=spots[i].place,img=(src,more='')=>`<img alt="" ${more} src="${src}">`;
  if(kind>=0)return img(picture(TREE,planted(kind,to===1,tone)));
  return img(picture(CARD,(to===2?coloured:blank)(art,tone)))+(v>1&&to===2?img(picture(CARD,lit(windows(art)+FLAME)),`class="town-lit${alight(i)?' on':''}"`):'');
}
// The town in light v is drawn when it is first needed.
function bring(v){
  const l=layers[v],on=i=>shown[i]?' up':'';
  if(l.cuts)return;
  l.map.src=map(cam.m,RIVERS[city][1],LIGHTS[v]);
  l.stand.innerHTML=spots.map(({u,on:p,trees},i)=>{
    const k=u*p.s,inside=kind=>shown[i]?face(i,kind,shown[i],v):'';
    return `<span class="town-cut${on(i)}" data-of="${i}" data-kind="-1" style="${boxed(p.x+(BOX.x-50)*k,p.y-(BOX.foot-BOX.y)*k,BOX.w*k,BOX.h*k)};z-index:${Math.round(p.y)}">${inside(-1)}</span>${
      trees.map(([a,b,c])=>{const q=at(a,b),t=cam.m.tree*q.s;return `<span class="town-cut town-tree${on(i)}" data-of="${i}" data-kind="${c}" style="${boxed(q.x-24*t,q.y-64*t,48*t,66*t)};z-index:${Math.round(q.y)}">${inside(c)}</span>`}).join('')}`;
  }).join('');
  l.cuts=EIGHT.map(i=>[...l.stand.querySelectorAll(`[data-of="${i}"]`)]);
}
// The page behind the sheet. Two ranges of hills, the sun goes down behind them.
const HILLS=['M0 180V144Q90 118 180 134 262 116 330 131 420 106 520 128 610 110 700 131 790 114 868 133 940 120 1000 138V180Z','M0 180V160Q70 145 150 157 240 137 340 155 460 142 560 160 660 143 750 155 860 138 1000 161V180Z'];
const STARS=picture('0 0 460 160',`<path d="${times(38,i=>`M${(6+dice(i*3.1)*448).toFixed(1)} ${(5+dice(i*7.3+2)*118).toFixed(1)}h.1`)}" stroke="#fff6d8" stroke-width="2.2"/><path d="${times(13,i=>`M${(10+dice(i*5.7+1)*440).toFixed(1)} ${(10+dice(i*2.9+5)*100).toFixed(1)}m0-6 1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z`)}" fill="#fff6d8" stroke="none"/>`);
const backdrop=(left,wide,high)=>`<div class="town-sky" style="${boxed(left,at(0,0).y-high+3,wide,high)}"><div class="town-heaven"><i class="town-stars" style="background-image:url(&quot;${STARS}&quot;)"></i>
  <svg class="town-clouds" viewBox="0 0 900 160" preserveAspectRatio="xMidYMid slice"><path d="M96 74q2-17 19-16 8-19 27-13 17-10 27 7 19-2 20 15 3 12-11 12h-74q-11 0-8-5ZM430 46q1-12 13-11 6-13 19-9 12-7 19 5 13-1 14 10 2 9-8 9h-51q-8 0-6-4ZM690 82q2-20 22-18 9-22 31-15 19-12 31 7 22-3 24 18 3 14-13 14h-85q-13 0-10-6Z"/></svg>${SUN}${MOON}
  <svg class="town-hills" viewBox="0 0 1000 180" preserveAspectRatio="xMidYMax slice">${HILLS.map(d=>`<path d="${d}"/>`).join('')}</svg></div></div>`;
function build(sizes=measure(stage)){
  look();city=profile(state.id).city;camera(...sizes);
  const {w,h,m,far,deep,front,tilt}=cam,unit=w/1000,on=i=>shown[i]?' up':'',left=at(0,0).x,ground=boxed(0,front-deep,w,deep);
  stage.style.cssText=`height:${h}px;perspective:${far}px;perspective-origin:50% ${front}px;--tilt:${tilt}deg`;
  spots=EIGHT.map(i=>{const [x,y,...dock]=m.spots[i];return {place:placeFor(city,i),x,y,u:size(m,i),dock:{x:dock[0]*unit,d:(m.deep-dock[1])*unit},on:at(x,y),trees:m.trees.filter(t=>t[3]===i),rise:{to:shown[i]?1:0,end:0}}});
  const flats=spots.map(({place,x,y,u,trees},i)=>`<g class="town-flat${on(i)}"><g transform="translate(${x} ${y}) scale(${u}) translate(-50 -104)" stroke-width="1.8">${place.art.replace(/fill="#[^"]*" stroke="none"/g,'fill="none" stroke="none"').replace(/(fill|stroke)="#[^"]*"/g,'')}</g>${
    trees.map(([a,b,c])=>`<path transform="translate(${a} ${b}) scale(${m.tree}) translate(-20 -60)" stroke-width="2.2" d="${OUTLINE(c)}"/>`).join('')}</g>`);
  const names=spots.map((s,i)=>[s.place.city,m.names[s.place.city]||m.names[i]]).filter(([t,spot],i,list)=>spot&&t!=='Franken'&&list.findIndex(o=>o[0]===t)===i);
  scene.innerHTML=`${backdrop(left,w-2*left,cam.air)}<div class="town-under" style="${ground}"></div><div class="town-ground" style="${ground}">${LIGHTS.map(()=>`<img alt="" class="town-map" style="${boxed(-HEM*unit,-HEM*unit,(1000+2*HEM)*unit,(m.deep+2*HEM)*unit)}">`).join('')}<svg viewBox="0 0 1000 ${m.deep}" fill="none" stroke-linejoin="round" stroke-linecap="round">${flats.join('')}</svg><canvas class="town-shades" width="${Math.round(w*GRAIN)}" height="${Math.round(deep*GRAIN)}"></canvas><div class="town-lying">${
    spots.map(({x,y,u})=>`<i class="town-pool" style="${boxed((x-21*u)*unit,(y-80*u)*unit,160*u*unit,160*u*unit)}"></i>`).join('')}</div><div class="town-folds"></div>${written(m,names,RIVERS[city])}</div><div class="town-floor"></div>${LIGHTS.map(()=>'<div class="town-stand"></div>').join('')}`;
  const part=name=>[...scene.querySelectorAll('.town-'+name)],maps=part('map'),stands=part('stand'),flat=part('flat'),pool=part('pool');
  spots.forEach((s,i)=>Object.assign(s,{flat:flat[i],pool:pool[i]}));
  layers=LIGHTS.map((_,v)=>({map:maps[v],stand:stands[v],on:-1}));
  [shades]=part('shades');sprites.clear();
  sky={card:part('sky')[0],el:part('heaven')[0],wide:w-2*left,high:cam.air,sun:scene.querySelector('.ring-sun'),moon:scene.querySelector('.ring-moon'),stars:part('stars')[0],clouds:part('clouds')[0],hills:[...part('hills')[0].children]};
  plane?.drop();plane=paperPlane({layer:stage,floor:part('floor')[0],ground:over,size:64*unit,calm:still});
  stage.className=`town-stage town-${today.season}${m===MAPS.tall?' town-tall':''}`;
  setPlaces();daylight();rest(false);
  if(seen)prepare();
}
// The light of the hour, from full day to night and back.
function daylight(){
  const h=onClock(),high=sunAt(h),[k,t]=between(high),next=LIGHTS[k+1],tone=LIGHTS[k][2].map((v,i)=>next?mix(v,next[2][i],t):v),l=skyAt(high);
  layers.forEach((layer,v)=>{
    const on=v===k?1:v===k+1?t:0;
    if(on)bring(v);
    if(layer.on===on)return;
    layer.on=on;
    for(const {style} of [layer.map,layer.stand]){style.opacity=on;style.visibility=on?'':'hidden'}
  });
  stage.dataset.light=LIGHTS[Math.round(k+t)][0];stage.classList.toggle('town-dark',k+t>=1.5);
  EIGHT.forEach(kindle);
  // Sun and moon rise and set behind the hills.
  const {wide,high:tall}=sky,big=tall*.42,glow=within(1-Math.abs(high-1.5)/7,0,1),lift=e=>tall*(e<2.5?.53+(2.5-e)*.06:.53-.36*((e-2.5)/63.5)**.8),x=side=>wide/2+side*(wide/2-big*.66);
  const put=(el,x,y,turn,size=1)=>{el.style.cssText=`width:${big}px;height:${big}px;transform:translate(${(x-big/2).toFixed(1)}px,${(y-big/2).toFixed(1)}px) rotate(${turn}deg) scale(${size})`};
  put(sky.sun,x(sunSide(h)),lift(high),h*15,1+.3*glow);put(sky.moon,x(moonSide(h)),lift(-high),0);
  sky.sun.style.setProperty('--disc',warm([255,207,90],[255,138,72],glow));sky.sun.style.setProperty('--rays',warm([227,154,31],[232,92,52],glow));
  sky.el.style.background=`radial-gradient(circle ${wide*.36}px at ${x(sunSide(h)).toFixed(1)}px ${lift(Math.max(high,1)).toFixed(1)}px,rgba(255,222,140,${glow*.9}),rgba(255,150,96,${glow*.5}) 42%,rgba(255,130,120,0)),${colours(l)}`;
  sky.card.style.background=shine('#fffdf8',0,tone);sky.el.style.borderColor=shine('#7c2347',0,tone);
  sky.stars.style.opacity=l[3];sky.stars.style.backgroundSize=`${(tall*460/160).toFixed(1)}px 100%`;sky.stars.style.backgroundPosition=`${(h/24*tall*460/160).toFixed(1)}px 0`;
  sky.clouds.style.cssText=`opacity:${.94-l[3]*.94};fill:${shine('#fffdf8',.5,tone)};transform:translateX(${(h/24*24-12).toFixed(2)}%)`;
  const [meadow,wood]=GROUND[today.season];
  sky.hills[0].style.fill=shine(hex(rgb(wood).map((v,i)=>mix(v,l[2][i],.45))),0,tone);sky.hills[1].style.fill=shine(hex(rgb(wood).map((v,i)=>mix(v,rgb(meadow)[i],.25))),0,tone);
  // The shadows point away from the sun, the low sun makes them long. In the night they come from the moon.
  const day=high>-2,side=within(day?sunSide(h):moonSide(h),-1,1)*64*rad,height=day?high:-high,long=Math.min(1.3,.26+13/(Math.max(0,height)+9));
  beam={side:Math.tan(side),long:long*Math.cos(side),dark:day?.3*within((high+.6)/3.5,0,1):.3*within((-high-4)/5,0,1)};
  recast();plane.tint(tone,beam);
}
// Windows, lantern and its light on the ground.
function kindle(i){
  const on=alight(i);
  layers.forEach(l=>l.cuts?.[i][0].querySelector('.town-lit')?.classList.toggle('on',on));
  spots[i].pool.classList.toggle('on',on&&shown[i]===2);
}
// All shadows lie on one small canvas that is stretched over the sheet. So they are soft, and where two of them meet it is not darker.
const GRAIN=.4,sprites=new Map();
let beam,casting=0;
const recast=()=>{casting=casting||requestAnimationFrame(cast)};
function sprite(key,box,w,h,shapes){
  if(!sprites.has(key)){
    const c=document.createElement('canvas'),img=new Image();
    c.width=w;c.height=h;sprites.set(key,c);
    img.onload=()=>{c.getContext('2d').drawImage(img,0,0,w,h);recast()};
    img.src=picture(box,`<g fill="#4a1d38" stroke="#4a1d38" stroke-width="3">${shapes}</g>`,`width="${w}" height="${h}"`);
  }
  return sprites.get(key);
}
function cast(now){
  const g=shades.getContext('2d'),unit=cam.w/1000*GRAIN,{side,long,dark}=beam;
  let more=false;
  casting=0;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,shades.width,shades.height);shades.style.opacity=dark;
  spots.forEach(({place,x,y,u,trees,rise},i)=>{
    const t=now<rise.end?within((now-rise.start)/(rise.end-rise.start),0,1):1,up=t<1?mix(rise.from,rise.to,1-(1-t)**3):rise.to;
    rise.now=up;
    if(t<1)more=true;
    if(!up||!dark)return;
    const lay=(img,x,y,k,left,top,w,h)=>{k*=unit;g.setTransform(k,0,k*up*long*side,-k*up*long,x*unit,y*unit);g.drawImage(img,left,top,w,h)};
    lay(sprite(place.id+(shown[i]===2),CARD,BOX.w,BOX.h,`${bare(place.art)}${shown[i]===2?bare(LAMP):''}<ellipse cx="50" cy="104" rx="55" ry="3"/>`),x,y,u,BOX.x-50,BOX.y-BOX.foot,BOX.w,BOX.h);
    trees.forEach(([a,b,c])=>lay(sprite(c,TREE,48,66,`<path d="${OUTLINE(c)}"/>`),a,b,cam.m.tree,-24,-64,48,66));
  });
  if(more)recast();
}
// The buttons lie over the buildings. Of two that would overlap side by side each gets half of the common strip,
// otherwise the one behind keeps it, because its number lies there.
function setPlaces(){
  const boxes=spots.map(({u,on:p,x,y},i)=>{
    const k=u*p.s,[a,b]=cam.m.mark(x),mark=at(x+a,y+b),half=Math.max(24,53*k);
    return {l:p.x-half,r:p.x+half,t:p.y-Math.max(48,(i===7?112:106)*k),b:mark.y+13,mark};
  });
  boxes.forEach((a,i)=>boxes.slice(i+1).forEach(b=>{
    const x=Math.min(a.r,b.r)-Math.max(a.l,b.l),y=Math.min(a.b,b.b)-Math.max(a.t,b.t);
    if(x<=0||y<=0)return;
    if(x<y){const [p,q]=a.l<b.l?[a,b]:[b,a];p.r=q.l=(p.r+q.l)/2}
    else{const [p,q]=a.t<b.t?[a,b]:[b,a];q.t=p.b}
  }));
  boxes.forEach((b,i)=>{
    const el=places.children[i];
    el.style.cssText=boxed(b.l,b.t,b.r-b.l,b.b-b.t);
    el.firstChild.style.cssText=`left:${b.mark.x-b.l}px;top:${b.mark.y-b.t}px`;
  });
}

// ---------- Movement ----------
// Stops a piece of paper and tells where it is. A resting one is not asked, that would cost a layout of the whole page.
const busy=el=>el.run?.playState==='running';
function halt(el){
  if(!busy(el))return null;
  const {transform,opacity}=getComputedStyle(el);
  el.run.cancel();
  return {transform,opacity};
}
const move=(el,...a)=>{el.run=tween(el,...a)};
function fold(el,up,delay){
  const lying={transform:`rotateX(${cam.tilt}deg)`,opacity:0},from=halt(el)||(up?lying:{transform:'none',opacity:1});
  el.classList.toggle('up',up);
  if(up)move(el,[from,{opacity:1,offset:.12},{transform:'rotateX(-15deg)',offset:.48},{transform:'rotateX(7deg)',offset:.7},{transform:'rotateX(-2.5deg)',offset:.87},{transform:'none'}],760,{delay,easing:'cubic-bezier(.35,.1,.3,1)'});
  else move(el,[from,{...lying,opacity:1,offset:.8},lying],320,{delay,easing:'cubic-bezier(.5,.05,.7,.6)'});
}
function pose(i,to,delay=0){
  const s=spots[i],from=shown[i],calm=still();
  shown[i]=to;
  layers.forEach((l,v)=>l.cuts?.[i].forEach((el,n)=>{
    const wait=delay+(n&&110+n*45);
    if(from&&to){
      // The new paint rises from the ground, the old paper above it is wiped away.
      const old=el.cloneNode(true);
      el.after(old);
      vanish(old,tween(old,[{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],560,{delay:wait,easing:'ease-in-out',fill:'both'}));
    }
    if(to)el.innerHTML=face(i,+el.dataset.kind,to,v);
    if(!from!==!to)fold(el,!!to,wait);
  }));
  if(!from!==!to){
    const start=performance.now()+delay+(to?130:0);
    s.rise={from:s.rise.now??s.rise.to,to:to?1:0,start,end:calm?0:start+(to?640:260)};
    const flat=halt(s.flat)?.opacity??(to?1:0);
    s.flat.classList.toggle('up',!!to);
    move(s.flat,[{opacity:flat},{opacity:to?0:1}],to?420:180,{delay:to?delay:delay+200});
  }
  kindle(i);recast();
  if(to===2&&alight(i))tween(s.pool,[{opacity:0},{opacity:1}],420,{delay:delay+300});
}
// The town in the other lights is drawn in quiet moments, before the ring is turned.
function prepare(v=0,of=layers){
  whenIdle(()=>{
    if(of!==layers)return;
    if(v<LIGHTS.length){bring(v);prepare(v+1,of);return}
    stage.classList.add('warm');setTimeout(()=>stage.classList.remove('warm'),200);
  });
}
// A light touch: the building bows and comes back.
function nod(i,delay=0,deep=1){
  layers.forEach(l=>{
    const el=l.cuts?.[i][0];
    if(el&&!busy(el))move(el,[{transform:'none'},{transform:`rotateX(${-13*deep}deg)`,offset:.3},{transform:`rotateX(${5*deep}deg)`,offset:.65},{transform:'none'}],520,{delay,easing:'ease-in-out',fill:'none'});
  });
}
// The plane rests beside the next place, with all eight done it has left.
function rest(fly=true){
  const spot=spots[firstPending()];
  if(spot)plane[fly?'fly':'rest'](spot.dock);else plane[fly?'leave':'gone']();
}
// Brings the sheet from what it shows to what the plan says. Nobody watches while the town is off the screen,
// under the drawer or in a hidden tab, then the change waits. Only the map itself is exchanged at once.
function play(){
  const calm=still(),watched=seen&&!document.hidden&&!dialog.open;
  if(profile(state.id).city!==city){
    if(turning)return;
    const up=EIGHT.filter(i=>shown[i]);
    if(up.length&&watched&&!calm){
      up.forEach((i,n)=>pose(i,0,n*18));
      turning=setTimeout(()=>{turning=0;play()},up.length*18+420);
      return;
    }
    shown=EIGHT.map(i=>calm?want(i):0);build();
  }
  if(!watched&&!calm)return;
  const turn=EIGHT.filter(i=>want(i)!==shown[i]);
  turn.forEach((i,n)=>pose(i,want(i),n*Math.min(120,640/turn.length)));
  rest();
  // The last building is up: from there a wave runs through the town.
  if(turn.length===1&&firstPending()<0)EIGHT.forEach(i=>i!==turn[0]&&nod(i,560+Math.abs(i-turn[0])*60));
}

// ---------- Texts and labels ----------
const doing=i=>`Шаг ${i+1}. ${tasks[i].label}`;
function describe(){
  const next=firstPending(),town=profile(state.id).city;
  tell(null);
  [...places.children].forEach((b,i)=>{
    const done=isDone(i);
    b.lastChild.innerHTML=`${doing(i)}. <span lang="de">${placeFor(town,i).name}</span>, ${done?'уже стоит':all?'из белой бумаги':'ещё лежит'}`;
    b.classList.toggle('done',done);b.classList.toggle('next',i===next);
  });
  $('#town-all').hidden=next<0;$('#town-full').hidden=next>=0;
  drawStrip();
}
// The top of a drawing on the screen. It is in the middle, except on these.
const PEAK={burg:74,steg:71,zug:66,venedig:38,garten:58,turm:37,gasse:73,dom:17,lorenz:23,schloss:20,residenz:45};
function top(i){
  const s=spots[i],high=(BOX.foot-(s.roof??=s.flat.firstElementChild.getBBox().y))*s.u,d=s.u*s.on.s;
  return {x:s.on.x+((PEAK[s.place.id]||50)-50)*d,y:shown[i]?s.on.y-high*s.on.s:at(s.x,s.y-high).y,s:s.on.s};
}
function tell(b){
  label.hidden=!b;
  if(!b)return;
  const i=+b.dataset.step,s=spots[i];
  label.innerHTML=`<b lang="de">${s.place.name}</b><span>${doing(i)}${isDone(i)?'. Выполнен':''}</span>`;
  const {offsetWidth:w,offsetHeight:h}=label;
  label.style.cssText=`left:${Math.max(0,Math.min(cam.w-w,s.on.x-w/2))}px;top:${top(i).y-h-8}px`;
}

// ---------- The music box ----------
// «Kommt ein Vogel geflogen», folk song from Lower Austria: beat and midi note, one line for each bar.
const TUNE=[[[-1,81],[-.5,82],[0,84],[1,81],[2,81]],[[3,81],[4,79],[5,79],[5.5,81]],[[6,82],[7,79],[8,79],[8.5,86]],[[9,84],[11,81],[11.5,82]],[[12,84],[13,81],[14,81]],[[15,81],[16,79],[17,79],[17.5,81]],[[18,82],[19,76],[20,76]],[[21,77]]];
const BEAT=.5,TONES=[86,84,82,81,79,77,76],starts=i=>i?i*3:-1,beats=i=>i?3:4;
let strip,comb,playing=null;
const doneBars=()=>EIGHT.filter(i=>isDone(i));
function drawStrip(){
  const bars=doneBars();
  if(playing&&playing.bars.join()!==bars.join())hush();
  EIGHT.forEach(i=>strip.children[i].classList.toggle('done',bars.includes(i)));
  $('#town-first').hidden=!!bars.length;
  const b=$('#town-play');
  b.hidden=!bars.length;
  b.lastChild.textContent=playing?'Остановить':bars.length===8?'Сыграть всю песню':`Сыграть ${bars.length} ${plural(bars.length,'такт','такта','тактов')}`;
}
// One line of the paper for each tongue of the comb, one hole for each note. The first hole is a little way in, in beats.
const EDGE_IN=.25;
const bar=i=>`<div class="town-bar" style="--tone:${INKS[i]}"><div>${TUNE[i].map(([b,n])=>`<i style="left:${((b-starts(i)+EDGE_IN)/beats(i)*100).toFixed(1)}%;top:${(TONES.indexOf(n)/6*100).toFixed(1)}%"></i>`).join('')}</div><small>${i+1}</small></div>`;
const COMB=`<svg viewBox="0 0 36 130" preserveAspectRatio="none"><g fill="#e7e0ea" stroke="${K}" stroke-width="1.6">${TONES.map((_,n)=>`<path d="M20 ${18.5+n*11.25}h13l2.5 3.5-2.5 3.5H20Z"/>`).join('')}</g><path d="M3 5q0-3 3-3h13q3 0 3 3v120q0 3-3 3H6q-3 0-3-3Z" fill="${G}"/><path d="M15 2h4q3 0 3 3v120q0 3-3 3h-4Z" fill="${G2}"/><path d="M3 5q0-3 3-3h13q3 0 3 3v120q0 3-3 3H6q-3 0-3-3Z" fill="none" stroke="${K}" stroke-width="2.2"/><path d="M9 112h.1M9 118h.1" stroke="${K}" stroke-width="3" stroke-linecap="round"/></svg><svg class="town-crank" viewBox="-20 -20 40 40"><path d="M0 0 12-9" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M0 0 12-9" stroke="#c9bfcd" stroke-width="3" stroke-linecap="round"/><circle r="4.2" fill="${G}" stroke="${K}" stroke-width="2"/><circle cx="12" cy="-9" r="5" fill="${P}" stroke="${K}" stroke-width="2"/></svg>`;
// The song is put together as a recording, 16 bit and one channel, and played like any other one. An iPhone whose ringer is off keeps the sounds of an AudioContext silent, a recording it plays.
const RATE=22050,LEAD=.08,RING=1.6,tongues={};
// A small metal tongue: soft attack, a few partials.
function tongue(midi){
  const sum=new Float32Array(RING*RATE),f=440*2**((midi-69)/12),attack=.006*RATE;
  [[1,.42,1.6],[2,.096,.9],[6.27,.045,.2]].forEach(([k,loud,long])=>{
    const w=2*Math.PI*f*k/RATE,n=long*RATE,fall=(1e-4/loud)**(1/(n-attack));
    for(let i=0,g=loud;i<n;i++)sum[i]+=Math.sin(w*i)*(i<attack?loud*i/attack:g*=fall);
  });
  return sum;
}
function record(bars){
  const length=LEAD+bars.reduce((s,i)=>s+beats(i),0)*BEAT+RING,wav=new Int16Array(22+Math.ceil(length*RATE)),size=wav.byteLength;
  const head=new DataView(wav.buffer),text=(at,s)=>[...s].forEach((c,i)=>head.setUint8(at+i,c.charCodeAt(0)));
  text(0,'RIFF');text(8,'WAVEfmt ');text(36,'data');
  [[4,size-8],[16,16],[24,RATE],[28,RATE*2],[40,size-44]].forEach(([at,v])=>head.setUint32(at,v,true));
  [[20,1],[22,1],[32,2],[34,16]].forEach(([at,v])=>head.setUint16(at,v,true));
  let t=LEAD;
  bars.forEach(i=>{
    TUNE[i].forEach(([b,midi])=>{
      const sound=tongues[midi]??=tongue(midi),from=22+Math.round((t+(b-starts(i))*BEAT)*RATE);
      for(let k=0;k<sound.length;k++)wav[from+k]+=sound[k]*32767;
    });
    t+=beats(i)*BEAT;
  });
  return new Blob([wav],{type:'audio/wav'});
}
// The bird of the song comes flying with the first bar, sits down on the roof of every bar and leaves after the last one.
const BIRD=`<svg class="town-bird" viewBox="0 0 68 52" fill="none" stroke="${K}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M31 40v9M38 39v10M28 49h6M35 49h6" stroke-width="2"/><path d="M3 15 20 24 12 33Z" fill="${INKS[1]}"/><path d="M12 33 22 20 37 9Q46 3 52 10L54 16Q53 35 38 40 22 44 12 33Z" fill="${C}"/><path d="M24 41Q40 38 53 20 52 35 38 40 31 42 24 41Z" fill="#e6dbe6" stroke="none"/><path d="M12 33 22 20 37 9Q46 3 52 10L54 16Q53 35 38 40 22 44 12 33Z"/><circle cx="46" cy="12" r="1.8" fill="${K}" stroke="none"/><path d="M58 15l9 2-2 10-9-2Z" fill="${C}" stroke-width="1.8"/><path d="M52 10 61 14 54 17Z" fill="${G}"/><path class="town-wing" d="M20 25 41 22 32 34Q24 34 20 25Z" fill="${P}"/></svg>`;
const FLIGHT=640;
let bird=null;
function flit(goal,away=false){
  const fresh=!bird?.isConnected;
  if(fresh&&away)return;
  if(fresh){scene.insertAdjacentHTML('beforeend',BIRD);bird=scene.lastElementChild}
  const wide=Math.max(30,44*goal.s),from=fresh?{x:-wide,y:goal.y-cam.h*.2}:bird.spot,dx=from.x-goal.x,dy=from.y-goal.y,face=`scaleX(${dx>0?-1:1})`,frames=[];
  for(let n=0;n<=16;n++){
    const t=n/16;
    frames.push({transform:`translate(${dx*(1-t)}px,${dy*(1-t)-Math.sin(Math.PI*t)*(cam.h*.05+Math.abs(dx)*.12)}px) ${face}`,opacity:away?1-t*t:1});
  }
  bird.spot=goal;
  bird.style.cssText=`${boxed(goal.x-wide*.51,goal.y-wide*.72,wide,wide*.765)};transform:${face}`;
  stop(bird);
  tween(bird.lastElementChild,[{transform:'none'},{transform:'scaleY(-1.7)'},{transform:'none'}],FLIGHT/4,{iterations:4,easing:'ease-in-out'});
  const way=tween(bird,frames,FLIGHT,{easing:'cubic-bezier(.4,.1,.4,1)',fill:'both'});
  if(away)vanish(bird,way);
}
function sing(){
  const bars=doneBars(),run={bars,timer:0,sound:null,watch:new MutationObserver(()=>{if(dialog.open)hush()})};
  playing=run;
  run.watch.observe(dialog,{attributes:true,attributeFilter:['open']});
  // Milliseconds since the first note, by the clock of the sound where there is one: timers come late, the picture may not fall behind.
  const time=()=>run.sound?.currentTime?(run.sound.currentTime-LEAD)*1000:performance.now()-start;
  let due=0,start=0;
  const step=n=>{
    strip.querySelector('.now')?.classList.remove('now');
    if(n===bars.length){hush(true);return}
    const i=bars[n],el=strip.children[i],long=beats(i)*BEAT*1000,late=time()-due;
    el.classList.add('now');
    if(!reduce()){
      // The comb runs through its bar in parts of the width, so it stays right when the width changes. It waits at the end until the timer brings the next bar.
      const first=EDGE_IN/beats(i)*100,end=`translateX(${first+100}%)`;
      stop(comb);el.append(comb);comb.hidden=false;comb.style.transform=end;
      tween(comb,[{transform:`translateX(${first}%)`},{transform:end}],long,{delay:-late,easing:'linear'});
      tween(comb.lastElementChild,[{transform:'none'},{transform:`rotate(${360*(beats(i)-1)}deg)`}],long,{delay:-late,easing:'linear'});
      [...el.querySelectorAll('i')].forEach((hole,k)=>tween(hole,[{transform:'none'},{transform:'scale(1.55)',offset:.25},{transform:'none'}],380,{delay:(TUNE[i][k][0]-starts(i))*BEAT*1000-late}));
      if(shown[i]&&seen){flit(top(i));nod(i,FLIGHT-60)}
    }
    due+=long;
    run.timer=setTimeout(step,Math.min(long+99,due-time()),n+1);
  };
  // The picture waits for the first tick of the sound, but not for long. Without a sound it goes on alone.
  const begin=()=>{if(playing===run&&!start){clearTimeout(run.timer);start=performance.now()+LEAD*1000;step(0)}};
  const listen=()=>{if(playing===run&&!start){if(run.sound?.currentTime)begin();else requestAnimationFrame(listen)}};
  run.timer=setTimeout(begin,600);
  const fail=()=>{if(playing===run&&run.sound){silence(run);run.sound=null;notice('Браузер не дал включить звук');begin()}};
  try{
    const sound=new Audio(),file=document.createElement('source');
    // A browser cannot always tell the type of an address like this, so it is named.
    file.type='audio/wav';file.src=URL.createObjectURL(record(bars));sound.append(file);
    run.sound=sound;
    sound.onplaying=listen;
    // A recording stops by itself at its end, and when a call comes or the headphones are pulled out.
    sound.onpause=()=>{if(playing===run)hush();else silence(run)};
    file.onerror=fail;sound.play()?.catch(fail);
  }catch{begin()}
  drawStrip();
}
// The songs whose last note still rings.
const ringing=new Set();
// Muted, the recording leaves the lock screen of an iPhone, and the next one asks for the sound anew. Without its source its memory is free again.
function silence(run){
  const {sound}=run,file=sound.firstChild;
  clearTimeout(run.timer);ringing.delete(run);
  sound.onpause=null;sound.pause();sound.muted=true;
  if(file){URL.revokeObjectURL(file.src);file.remove();sound.load()}
}
function hush(over=false){
  const run=playing;
  if(!run)return;
  playing=null;clearTimeout(run.timer);run.watch.disconnect();
  strip.querySelector('.now')?.classList.remove('now');
  stop(comb);comb.hidden=true;
  flit({x:cam.w-40,y:-cam.h*.12,s:cam.w/1000},true);
  if(run.sound){
    // At the end the last note rings out. Safari 15.4 does not always tell when a recording is over, so a timer stands by.
    if(over&&run.sound.currentTime){ringing.add(run);run.timer=setTimeout(silence,RING*1000+900,run)}
    // A song that is broken off fades quickly, without a click. A hidden page may get no more timers.
    else if(document.hidden)silence(run);
    else for(let k=1;k<7;k++)setTimeout(()=>{if(k<6)run.sound.volume=1-k/5;else silence(run)},k*12);
  }
  drawStrip();
}

// ---------- The golden ring ----------
// Brass, marks and digits.
const brass=name=>`<svg class="ring-metal" viewBox="0 0 240 240" fill="none" aria-hidden="true"><defs><radialGradient id="${name}-tube" gradientUnits="userSpaceOnUse" cx="120" cy="120" r="112"><stop offset=".68" stop-color="#b56a12"/><stop offset=".76" stop-color="#f0b437"/><stop offset=".85" stop-color="#ffe9a6"/><stop offset=".93" stop-color="#f3b83c"/><stop offset="1" stop-color="#b56a12"/></radialGradient><linearGradient id="${name}-light" x1=".15" y1=".05" x2=".85" y2=".95"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#6b2c00" stop-opacity="0"/><stop offset="1" stop-color="#6b2c00" stop-opacity=".4"/></linearGradient></defs><circle cx="120" cy="120" r="92" stroke="#19151b" stroke-width="42"/><circle cx="120" cy="120" r="92" stroke="url(#${name}-tube)" stroke-width="37"/><circle cx="120" cy="120" r="92" stroke="url(#${name}-light)" stroke-width="37"/><path d="M39 84A89 89 0 0 1 74 43" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/></svg>
  <svg class="ring-wheel" viewBox="0 0 240 240" fill="none" aria-hidden="true">${times(24,i=>`<g transform="rotate(${-i*15} 120 120)">${i%6?`<path d="M120 ${i%3?23:19}v${i%3?10:18}" stroke="#7a3f08" stroke-width="${i%3?3:4}" stroke-linecap="round"/>`:`<text class="ring-digit" x="120" y="35.5" text-anchor="middle" fill="#2a1205" style="font:700 20px Inter,Arial,sans-serif">${pad(i)}</text>`}</g>`)}</svg>`;
const POINTER='<path d="M109-14h22l-11 16Z" fill="#e0406f" stroke="#19151b" stroke-width="3" stroke-linejoin="round"/>';
const slider=(name,label,inside)=>`<div class="ring-grip" id="${name}-grip" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="1439">${brass(name)}${inside}</div>`;
// redraw: what the ring draws after a turn.
let redraw=()=>{},gliding=0,due=0,settled=0;
function paint(){
  cancelAnimationFrame(due);due=0;
  redraw();
  if(stage&&!dialog.open)daylight();
}
const soon=()=>{due=due||requestAnimationFrame(paint)};
// While the ring turns, the pictures of the town lie on layers of their own, that keeps it smooth.
function stir(){
  if(!stage)return;
  stage.classList.add('turning');clearTimeout(settled);
  settled=setTimeout(()=>stage.classList.remove('turning'),900);
}
// One turn is one day. The hour that is up at the top of the ring is the hour in the picture.
function dial(box,name,draw){
  const grip=box.querySelector('.ring-grip'),wheel=box.querySelector('.ring-wheel'),numbers=box.querySelectorAll('.ring-digit'),says=$(`#${name}-says`);
  const show=()=>{
    const h=onClock(),text=digital(h),mood=word(h);
    wheel.style.transform=`rotate(${hours*15}deg)`;
    // The digits stay upright, upside down 06 would read 90.
    numbers.forEach((t,i)=>t.setAttribute('transform',`rotate(${i*90-hours*15} 120 28.5)`));
    grip.setAttribute('aria-valuenow',Math.round(h*60)%1440);grip.setAttribute('aria-valuetext',`${text}, ${mood.toLowerCase()}`);
    draw(h,text,mood);
  };
  let goal=hours,held=null;
  const brake=()=>{cancelAnimationFrame(gliding);gliding=0;stop(wheel)};
  function glide(to,long,then){
    brake();
    const from=hours,start=performance.now();
    if(reduce()){hours=to;then?.();paint();return}
    const step=t=>{
      const k=within((t-start)/long,0,1);
      hours=from+(to-from)*(1-(1-k)**3);
      if(k===1)then?.();
      stir();paint();
      gliding=k<1&&grip.isConnected?requestAnimationFrame(step):0;
    };
    gliding=requestAnimationFrame(step);
  }
  const turn=(by,long)=>{own=true;goal+=by;if(long)glide(goal,long);else{brake();hours=goal;stir();soon()}};
  const angle=e=>{const r=grip.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return Math.hypot(x,y)<r.width*.09?null:Math.atan2(y,x)/rad};
  // The finger belongs to the ring. Browsers inside other apps, Telegram on Android for one, move the page's window otherwise.
  grip.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  grip.addEventListener('pointerdown',e=>{
    if(e.button||held)return;
    brake();stir();goal=hours;held={id:e.pointerId,last:angle(e),speed:0,time:e.timeStamp};
    grip.setPointerCapture(e.pointerId);grip.classList.add('held');
  });
  grip.addEventListener('pointermove',e=>{
    if(held?.id!==e.pointerId)return;
    const a=angle(e);
    if(a===null||held.last===null){held.last=a;return}
    const by=((a-held.last+540)%360-180)/15,gap=Math.max(1,e.timeStamp-held.time);
    Object.assign(held,{last:a,speed:mix(held.speed,by/gap,Math.min(1,gap/60)),time:e.timeStamp});
    turn(by);
  });
  const drop=e=>{
    if(held?.id!==e.pointerId)return;
    // The ring runs on a little, as heavy brass does.
    const {speed,time}=held;
    held=null;grip.classList.remove('held');
    if(e.type==='pointerup'&&e.timeStamp-time<70&&Math.abs(speed)>.002&&!reduce())turn(within(speed*320,-4,4),950);
  };
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>grip.addEventListener(name,drop));
  grip.addEventListener('keydown',e=>{
    const by={ArrowRight:.25,ArrowUp:.25,ArrowLeft:-.25,ArrowDown:-.25,PageUp:1,PageDown:-1}[e.key];
    if(!by||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();goal=gliding?goal:hours;turn(by,Math.abs(by)<1?0:320);
  });
  const speak=()=>{const h=(goal%24+24)%24;says.textContent=`${digital(h)}, ${word(h).toLowerCase()}`};
  box.querySelectorAll('[data-hours]').forEach(b=>b.onclick=()=>{if(!gliding)goal=hours;turn(+b.dataset.hours,620);speak()});
  redraw=show;show();
  return {
    grip,
    // Back to the present hour the shorter way.
    home(){
      const now=nuremberg().clock;
      goal=hours+((now-hours)%24+36)%24-12;
      glide(goal,1100,()=>{own=false;look();goal=hours});speak();
    },
    // The marks slide the last bit into place, so the ring is seen to be movable.
    beckon(delay=380){tween(wheel,[{transform:`rotate(${hours*15-21}deg)`},{transform:`rotate(${hours*15}deg)`}],1000,{delay,easing:spring})}
  };
}
// ---------- On the page ----------
function mount(root){
  const sizes=measure(root),step=(by,sign,text)=>`<button class="plain" data-hours="${by}">${icon(sign)}<span>${text}</span></button>`;
  look();
  root.innerHTML=`<div class="town-head"><h3>Бумажный город</h3><p>За каждый выполненный шаг поднимается одно здание. Нажми на место, чтобы открыть его шаг. Золотое кольцо меняет время суток.</p></div>
    <div class="town-board"><div class="town-stage"><div class="town-scene" aria-hidden="true"></div>
      <div class="town-places" role="group" aria-label="Места бумажного города">${EIGHT.map(i=>`<button data-step="${i}"><span class="town-mark" aria-hidden="true">${i+1}</span><span class="sr"></span></button>`).join('')}</div>
      <p class="town-label" aria-hidden="true" hidden></p></div>
    <div class="town-dial" role="group" aria-label="Время суток в бумажном городе">${slider('town','Время в бумажном городе',`<svg viewBox="0 0 240 240" aria-hidden="true">${POINTER}<text class="town-clock" x="120" y="131"></text><text class="town-word" x="120" y="160"></text></svg>`)}
      <div class="town-hours">${step(-1,'back','Час назад')}${step(1,'arrow','Час вперёд')}<button class="link" id="town-now">Как сейчас</button></div><p class="sr" role="status" id="town-says"></p></div></div>
    <div class="town-tools"><button class="plain" id="town-all" aria-pressed="false">Показать весь город</button><p id="town-full" hidden>Все восемь мест подняты.</p></div>
    <div class="town-music"><div class="town-strip" aria-hidden="true">${EIGHT.map(bar).join('')}<span class="town-comb" hidden>${COMB}</span></div>
      <div class="town-song"><p>Народная песня «<span lang="de">Kommt ein Vogel geflogen</span>», по такту за каждый шаг.</p><p id="town-first">Первый такт появится после первого шага.</p><button class="plain" id="town-play">${icon('note')}<span></span></button></div></div>`;
  const part=name=>root.querySelector('.town-'+name),desk=part('dial');
  stage=part('stage');scene=part('scene');places=part('places');label=part('label');strip=part('strip');comb=part('comb');
  $('#town-all').onclick=e=>{all=!all;e.currentTarget.setAttribute('aria-pressed',String(all));describe();play()};
  $('#town-play').onclick=()=>{if(playing)hush();else sing()};
  const near=e=>e.target.closest('button');
  // Safari learned :focus-visible in 2022.
  const byKey=b=>{try{return b.matches(':focus-visible')}catch{return true}};
  places.addEventListener('pointerover',e=>{
    const b=near(e);
    if(!b||e.pointerType==='touch'||b.contains(e.relatedTarget))return;
    tell(b);if(shown[b.dataset.step])nod(b.dataset.step,0,.5);
  });
  places.addEventListener('pointerout',e=>{if(!near(e)?.contains(e.relatedTarget))tell(null)});
  places.addEventListener('focusin',e=>{if(byKey(near(e)))tell(near(e))});
  places.addEventListener('focusout',()=>tell(null));
  places.addEventListener('keydown',e=>{if(e.key==='Escape')tell(null)});
  if(still())shown=EIGHT.map(want);
  build(sizes);describe();
  const clock=part('clock'),mood=part('word'),ring=dial(desk,'town',(h,text,name)=>{clock.textContent=text;mood.textContent=name;desk.classList.toggle('own',own)});
  // The button goes away with the press, the focus stays at the ring.
  $('#town-now').onclick=()=>{ring.home();ring.grip.focus({preventScroll:true})};
  if('IntersectionObserver' in window){
    let first=true;
    new IntersectionObserver(([...e])=>{
      seen=e[e.length-1].intersectionRatio>=.3;play();
      if(seen&&first){first=false;ring.beckon(900);prepare()}
    },{threshold:[0,.3]}).observe(stage);
    new IntersectionObserver(([...e])=>{if(!e[e.length-1].isIntersecting)hush()}).observe(root);
  }
  // Without a width the town is hidden, as on paper. Built in the next frame, inside the observer the new height would be reported as a loop.
  const fit=()=>{const w=stage.clientWidth;if(w&&Math.abs(w-cam.w)>1)build()},later=()=>requestAnimationFrame(fit);
  if('ResizeObserver' in window)new ResizeObserver(later).observe(stage);else window.addEventListener('resize',later);
  dialog.addEventListener('close',()=>{play();paint()});
  // The ring goes with the clock until it is turned.
  const present=()=>{
    if(own||document.hidden)return;
    const {season}=today;
    look();
    if(today.season!==season)build();
    paint();
  };
  setInterval(present,2e4);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){hush();ringing.forEach(silence);return}
    present();play();
  });
}
function sync(){
  describe();play();
}
return {mount,sync};
})();
