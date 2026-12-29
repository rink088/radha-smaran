(()=>{
  const text=(id,...words)=>$(id).textContent=say(...words);
  const title=say('Private backup','निजी बैकअप','निजी ब्याकअप');
  text('#transfer',title);text('#vault h2',title);
  text('#scope','Move your journal, mantras, counts, practice history and Gita bookmarks between devices. Save the encrypted file and your password separately. Restore replaces these items. Settings and audio stay on this device.','डायरी, मंत्र, गिनती, इतिहास और गीता के चिह्न दूसरे उपकरण पर ले जाएँ। सुरक्षित फ़ाइल और पासवर्ड अलग रखें। बहाल करने पर ये बदलेंगे। सेटिंग और ध्वनि यहीं रहेंगी।','डायरी, मन्त्र, गन्ती, इतिहास र गीताका चिन्ह अर्को उपकरणमा लैजानुहोस्। सुरक्षित फाइल र पासवर्ड छुट्टै राख्नुहोस्। पुनःस्थापनाले यी विवरण बदल्छ। सेटिङ र ध्वनि यहीँ रहन्छन्।');
  const pass=$('#pass'),notice=$('#notice'),input=$('#backup');
  pass.placeholder=say('Passphrase · 10+ characters','पासवर्ड · १० या अधिक अक्षर','पासवर्ड · १० वा बढी अक्षर');
  pass.setAttribute('aria-label',pass.placeholder);
  text('#exportVault','Save encrypted file','सुरक्षित फ़ाइल सहेजें','सुरक्षित फाइल सेभ गर्नुहोस्');
  text('#importVault','Restore from file','फ़ाइल से बहाल करें','फाइलबाट पुनःस्थापना');
  const bytes=new TextEncoder(),random=n=>crypto.getRandomValues(new Uint8Array(n));
  const base64=arr=>{let s='';for(let i=0;i<arr.length;i+=8192)s+=String.fromCharCode(...arr.subarray(i,i+8192));return btoa(s)};
  const decode=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0));
  async function key(salt){
    const secret=await crypto.subtle.importKey('raw',bytes.encode(pass.value),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},secret,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  function collect(){
    const data={journal:read('journal',[]),ownMantras:read('ownMantras',[]),marks:read('marks',[]),reading:read('reading',0),practiceDays:read('practiceDays',{})};
    for(const [,id] of [...practices.slice(0,47),...data.ownMantras])data[id]=read(id,0);
    return data;
  }
  const error=()=>notice.textContent=say('Unable to finish. Check the file, password and storage.','फ़ाइल, पासवर्ड और खाली जगह जाँचें।','फाइल, पासवर्ड र खाली ठाउँ जाँच्नुहोस्।');
  $('#vault').addEventListener('close',()=>{pass.value='';notice.textContent=''});
  $('#exportVault').onclick=async()=>{
    if(!pass.reportValidity()||pass.value.length<10)return;
    try{
      const salt=random(16),iv=random(12);
      const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(salt),bytes.encode(JSON.stringify(collect())));
      const payload=JSON.stringify({version:1,salt:base64(salt),iv:base64(iv),data:base64(new Uint8Array(data))});
      await sendFile(new Blob([payload],{type:'application/json'}),'Radha-Smaran-backup.json',title);
      notice.textContent=say('Keep the password. It cannot be recovered.','पासवर्ड संभालें। यह वापस नहीं मिल सकता।','पासवर्ड जोगाउनुहोस्। फिर्ता पाउन सकिँदैन।');
    }catch{error()}
  };
  $('#importVault').onclick=()=>{if(pass.reportValidity())input.click()};
  function validate(d){
    const valid=n=>Number.isSafeInteger(n)&&n>=0;
    const index=n=>valid(n)&&n<701;
    if(!Array.isArray(d.journal)||!Array.isArray(d.ownMantras)||!Array.isArray(d.marks)||
       !d.practiceDays||typeof d.practiceDays!=='object'||Array.isArray(d.practiceDays))throw Error();
    if(!d.journal.every(e=>typeof e.date==='string'&&typeof e.text==='string')||
       !d.ownMantras.every(r=>Array.isArray(r)&&r.length===5&&r.every(v=>typeof v==='string')&&/^own-\d+$/.test(r[1])&&r[0]==='My mantras')||
       !d.marks.every(index)||!index(d.reading)||!Object.entries(d.practiceDays).every(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&valid(v)))throw Error();
    const ids=[...practices.slice(0,47),...d.ownMantras].map(r=>r[1]);
    if(new Set(ids).size!==ids.length)throw Error();
    const allowed=['journal','ownMantras','marks','reading','practiceDays',...ids];
    if(Object.keys(d).some(k=>!allowed.includes(k))||ids.some(id=>!valid(d[id])))throw Error();
  }
  input.onchange=async()=>{
    const file=input.files[0];if(!file)return;input.value='';
    try{
      if(file.size>32000000)throw Error();
      const f=JSON.parse(await file.text());if(f.version!==1)throw Error();
      if(typeof f.data!=='string'||typeof f.salt!=='string'||typeof f.iv!=='string'||decode(f.salt).length!==16||decode(f.iv).length!==12)throw Error();
      const data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(f.iv)},await key(decode(f.salt)),decode(f.data))));
      validate(data);
      if(!$('#vault').open)return;
      if(!confirm(say('Replace local journal, practices, counts and bookmarks with this backup?','इस बैकअप से डायरी, साधना, गिनती और चिह्न बदलें?','यो ब्याकअपबाट डायरी, साधना, गन्ती र चिन्ह बदल्ने?')))return;
      await writePractice(()=>{
        const pref=read('profile',null);
        if(pref&&pref.favourite&&!Object.hasOwn(data,pref.favourite)){pref.favourite='';data.profile=pref}
        data.perMantra={day:'',counts:{}};
        const keys=new Set([...Object.keys(data),...read('ownMantras',[]).map(r=>r[1])]);
        const before=[...keys].map(k=>['prema.'+k,localStorage.getItem('prema.'+k)]);
        try{
          before.forEach(([k])=>localStorage.removeItem(k));
          for(const [k,v] of Object.entries(data))if(!save(k,v))throw Error();
        }catch(e){
          before.forEach(([k])=>localStorage.removeItem(k));
          before.forEach(([k,v])=>{if(v!==null)localStorage.setItem(k,v)});throw e;
        }
        location.reload();
      });
    }catch{error()}
  };
  const audioTitle=say('My recording','मेरी रिकॉर्डिंग','मेरो रेकर्डिङ');
  text('#recording',audioTitle);text('#recordings h2',audioTitle);
  text('#ownNote','Choose a recording you own or have permission to use. One audio file up to 40 MB stays on this device. A new selection replaces it.','अपनी या अनुमति प्राप्त रिकॉर्डिंग चुनें। ४० एमबी तक की एक फ़ाइल यहीं रहती है। नई फ़ाइल पुरानी को बदलेगी।','आफ्नो वा अनुमति पाएको रेकर्डिङ छान्नुहोस्। ४० एमबीसम्मको एक फाइल यहीँ रहन्छ। नयाँ फाइलले पुरानो बदल्छ।');
  const pick=$('#localAudio'),forget=$('#forget');
  pick.setAttribute('aria-label',audioTitle);
  text('#forget','Remove recording','रिकॉर्डिंग हटाएँ','रेकर्डिङ हटाउनुहोस्');
  forget.hidden=true;
  const problem=()=>text('#audioNote','Cannot store or play this file.','फ़ाइल सहेज या चला नहीं सके।','फाइल सेभ गर्न वा बजाउन सकिएन।');
  function put(file){
    return new Promise((ok,no)=>{
      const req=indexedDB.open('radha-local',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('audio');
      req.onerror=no;
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction('audio',file===undefined?'readonly':'readwrite'),store=tx.objectStore('audio');
        const op=file===undefined?store.get(1):file?store.put(file,1):store.delete(1);
        tx.oncomplete=()=>{db.close();ok(file===undefined?op.result:file)};
        tx.onabort=no;
      };
    });
  }

  function mount(file,start){
    if(localRecordingURL){
      if(track.value==='local-recording'){track.selectedIndex=0;track.onchange();flute.pause()}
      for(const menu of [track,soundMenu])menu.querySelector('[data-recording]')?.remove();
      URL.revokeObjectURL(localRecordingURL);localRecordingURL=null;
    }
    forget.hidden=!file;
    if(!file)return;
    localRecordingURL=URL.createObjectURL(file);
    for(const menu of [track,soundMenu]){
      const item=new Option(audioTitle,'local-recording');item.dataset.recording='1';menu.add(item);
    }
    if(start){track.value='local-recording';track.onchange()}
  }
  // Keep the existing recording until the new one can actually play.
  async function checkAudio(file){
    const probe=new Audio(),src=URL.createObjectURL(file);
    try{
      await new Promise((resolve,reject)=>{
        const timeout=setTimeout(reject,15000);
        probe.oncanplay=()=>{clearTimeout(timeout);resolve()};
        probe.onerror=()=>{clearTimeout(timeout);reject()};
        probe.preload='auto';probe.src=src;probe.load();
      });
    }finally{probe.removeAttribute('src');probe.load();URL.revokeObjectURL(src)}
  }
  pick.disabled=true;
  put().then(file=>mount(file,false)).catch(problem).finally(()=>pick.disabled=false);
  pick.onchange=async()=>{
    const file=pick.files[0];pick.value='';if(!file)return;
    if(!file.size||file.size>40000000||!file.type.startsWith('audio/')||!flute.canPlayType(file.type))return problem();
    pick.disabled=forget.disabled=true;
    try{await checkAudio(file);await put(file);mount(file,true);text('#audioNote','Saved locally','यहीं सहेजा गया','यहीँ सेभ भयो')}catch{problem()}finally{pick.disabled=forget.disabled=false}
  };
  forget.onclick=async()=>{try{await put(null);mount(null);$('#audioNote').textContent=''}catch{problem()}};
})();
