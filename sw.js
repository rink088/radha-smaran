// Bump the cache version when releasing updated site files.
const prefix='radha-smaran-offline-';
const version=prefix+'10';
const files=[
  'gita.js','daily.js','daily.css','transfer.js','garden.png',
  'languages.js','nepali.js','prayer-notes.js','biography.js','localize.js','darshan.png','policies.js',
  'sanctuary.js','sanctuary.css',
  'calendar/astronomy.js','calendar/months.js','calendar/patro.js','calendar/patro.css',
  'calendar/astronomy-LICENSE.txt','calendar/miti-LICENSE.txt',
  'index.html','about.html','style.css','refine.css','app.js','meditation.js','wisdom.js','mantras.js','install.js',
  'manifest.webmanifest','lotus-180.png','lotus-192.png','lotus-512.png','lotus.svg',
  'birds.png','vrindavan.png','guruji.jpg','Radha-Smaran-Share.png',
  'flute.mp3','dawn.mp3','evening.mp3','lotus.mp3','radha.mp3','twilight.mp3','yamuna.mp3','vrindavan-birds.mp3',
  'fonts/cormorant-garamond-latin-600-italic.woff2','fonts/cormorant-garamond-latin-600-normal.woff2',
  'fonts/dm-sans-latin-wght-normal.woff2','fonts/fontsource-cormorant-garamond-6.0.1-LICENSE.txt',
  'fonts/fontsource-variable-dm-sans-6.0.1-LICENSE.txt'
].map(file=>new URL(file,self.registration.scope).href);
async function prepare(){
  const cache=await caches.open(version);
  const keys=new Set((await cache.keys()).map(key=>key.url));
  const missing=files.filter(url=>!keys.has(url));
  if(missing.length) await cache.addAll(missing.map(url=>new Request(url,{cache:'reload'})));
  return true;
}
self.addEventListener('install',e=>e.waitUntil(prepare().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==version) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{
  if(e.origin!==self.location.origin)return;
  if(!e.source || e.source.type!=='window' || !e.source.url.startsWith(self.registration.scope))return;
  if(e.data==='verify' && e.ports[0]) e.waitUntil(prepare().then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)));
});
async function serve(request,url){
  const cache=await caches.open(version);
  const response=await cache.match(url);
  if(!response) return fetch(request);
  // Mobile browsers request individual byte ranges for playback and seeking.
  const range=request.headers.get('Range');
  if(!range || !url.endsWith('.mp3')) return response;
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!match) return response;
  const data=await response.blob();
  const length=data.size;
  const start=match[1]?Number(match[1]):Math.max(0,length-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(Number(match[2]),length-1):length-1;
  if(start>end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
  return new Response(data.slice(start,end+1,'audio/mpeg'),{status:206,headers:{
    'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
    'Content-Range':'bytes '+start+'-'+end+'/'+length
  }});
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  url.search='';
  url.hash='';
  if(url.href===self.registration.scope) url.pathname+='index.html';
  if(files.includes(url.href)) event.respondWith(serve(event.request,url.href));
});
