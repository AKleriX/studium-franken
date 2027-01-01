'use strict';
// A copy of the guide for a visit without a connection. With a connection the network always comes first.
// The list is written by tools/build.py. version changes with any of the files, assets is their number after ?v=.
// <files>
const version='ea49c683',assets='894e15c1',files=[
'./', 'cover.js', 'guide.js', 'keepsake.css', 'keepsake.js', 'letter.css', 'letter.js', 'living.js', 'places.js',
'routes.js', 'sheet.css', 'sheet.js', 'site.js', 'style.css', 'town.css', 'town.js', 'art/bamberg.webp',
'art/book.webp', 'art/erlangen.webp', 'art/globe.webp', 'art/icon-180.png', 'art/icon-192.png', 'art/index.webp',
'art/letter.webp', 'art/mark.svg', 'art/mask-bam.webp', 'art/mask-erl.webp', 'art/mask-nue.webp', 'art/nuremberg.webp',
'art/pen.webp', 'art/phone.webp', 'art/press.webp', 'art/rx.webp', 'art/street.webp', 'art/talk.webp',
'fonts/bold.woff2', 'fonts/hand-cyrillic.woff2', 'fonts/hand-latin.woff2', 'fonts/regular.woff2',
'fonts/title-italic.woff2', 'fonts/title.woff2', 'site.webmanifest', 'calendar/application.ics',
'calendar/bamberg-enrol.ics', 'calendar/bamberg-summer.ics', 'calendar/bamberg.ics', 'calendar/fau-application.ics',
'calendar/fau-end.ics', 'calendar/fau-waiver.ics', 'calendar/ifa.ics', 'calendar/logo-february.ics',
'calendar/logo-january.ics', 'calendar/mse-summer.ics', 'calendar/mse.ics', 'calendar/nfs.ics',
'calendar/ohm-close.ics', 'calendar/rueckmeldung-winter.ics', 'calendar/rueckmeldung.ics', 'calendar/sci-close.ics',
'calendar/start-september.ics', 'calendar/start-tk.ics', 'calendar/telc-bz.ics', 'calendar/telc-ggsd-april.ics',
'calendar/telc-ggsd.ics',
];
// </files>
const scope=registration.scope,family='gid '+scope+' ',box=family+version,patience=4000;
const listed=new Set(files.map(f=>new URL(f,scope).href));
// The open pages that came from the copy
const copied=new Set();
const wait=ms=>new Promise(done=>setTimeout(done,ms));

// Fetches what the copy still lacks. True if there was an answer for every file, even «not found».
async function fill(){
  const cache=await caches.open(box),have=new Set((await cache.keys()).map(r=>r.url));
  const answers=await Promise.all([...listed].filter(u=>!have.has(u)).map(async u=>{
    try{
      // The page asks for its scripts and styles with ?v=, under the same address they are not sent twice.
      const r=await fetch(/\.(js|css)$/.test(u)?u+'?v='+assets:u,{cache:'no-cache',priority:'low'});
      if(r.ok)await cache.put(u,r);
      return r.status<500;
    }catch{return false}
  }));
  return answers.every(Boolean);
}
addEventListener('install',e=>{
  skipWaiting();
  // An update with holes must not replace a whole copy. The browser tries again at the next visit.
  e.waitUntil(fill().then(whole=>{if(!whole&&registration.active)throw Error('incomplete')}));
});
addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const n of await caches.keys())if(n.startsWith(family)&&n!==box)await caches.delete(n);
  await clients.claim();
})()));

addEventListener('fetch',e=>{
  const url=new URL(e.request.url),key=url.origin+url.pathname.replace(/index\.html$/,'');
  if(e.request.method==='GET'&&listed.has(key))e.respondWith(answer(e,key,url.searchParams.get('v')));
});
async function answer(e,key,v){
  const page=key===scope,kind=e.request.destination,id=page?e.resultingClientId:e.clientId;
  const copy=async()=>(await caches.open(box)).match(key);
  // Pictures and fonts hardly ever change, the browser may take them from its own store.
  const net=fetch(e.request,/^(image|font)$/.test(kind)?{}:{cache:'no-cache'});
  if(page||v===assets)e.waitUntil(net.then(r=>keep(r.clone(),key,page)).catch(()=>{}));
  // A page from the copy gets the rest from it too: at once, and all files fit together.
  const r=await Promise.race([net.catch(()=>null),wait(copied.has(id)?0:patience)]);
  if(r&&r.status<500)return r;
  // null: the network has failed. undefined: it is slow, then a page of a newer version waits for its own files.
  const kept=(r!==undefined||!v||v===assets)&&await copy();
  if(!kept)return net.catch(async()=>await copy()||Response.error());
  // Safari before 16 gives no id for a page that is still on its way.
  if(id&&(page||kind==='script')){copied.add(id);e.waitUntil(clients.get(id).then(c=>c?.postMessage('copy')))}
  return kept;
}
// Texts that were changed without tools/build.py get into the copy here. A newer version brings its own worker.
async function keep(r,key,page){
  if(!r.ok||page&&!(await r.clone().text()).includes('?v='+assets))return;
  await (await caches.open(box)).put(key,r);
  if(page)await fill();
}
// The first messages come before the page listens, so it asks once when it is ready.
addEventListener('message',e=>{if(copied.has(e.source.id))e.source.postMessage('copy')});
