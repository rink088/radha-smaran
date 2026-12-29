async function sendFile(blob,name,title){
  if(window.nativeApp)return nativeApp.send(blob,name,title);
  const file=new File([blob],name,{type:blob.type});
  if(navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file],title});return}catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a');
  a.download=name;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
(()=>{
  const label=(selector,...strings)=>$(selector).textContent=say(...strings);
  const chapter=say('Chapter','अध्याय'),verse=say('Verse','श्लोक');
  const ch=$('#ch'),vs=$('#vs');
  const points=scripture.flatMap((rows,i)=>rows.map((_,j)=>[i,j]));
  let pos=read('reading',lastDay%points.length),marks=read('marks',[]);
  label('#bookTitle','Bhagavad Gita','श्रीमद्भगवद्गीता');
  label('#collection','18 chapters · 701 verses','१८ अध्याय · ७०१ श्लोक');
  label('#credit','Anvaya Gītā · AI-drafted English meaning · CC0 ↗','अन्वय गीता · एआई द्वारा अंग्रेज़ी अर्थ · CC0 ↗','अन्वय गीता · एआईबाट अङ्ग्रेजी अर्थ · CC0 ↗');
  ch.setAttribute('aria-label',chapter);vs.setAttribute('aria-label',verse);
  $('#prevSloka').setAttribute('aria-label',say('Previous verse','पिछला श्लोक','अघिल्लो श्लोक'));
  $('#nextSloka').setAttribute('aria-label',say('Next verse','अगला श्लोक','अर्को श्लोक'));
  scripture.forEach((_,i)=>ch.add(new Option(chapter+' '+(i+1),i)));
  function show(n,persist=true){
    pos=(n+points.length)%points.length;
    const [c,v]=points[pos];
    ch.value=c;vs.replaceChildren();
    scripture[c].forEach((_,i)=>vs.add(new Option(verse+' '+(i+1),i)));
    vs.value=v;
    [$('#sanskrit').textContent,$('#iast').textContent,$('#translation').textContent]=scripture[c][v];
    $('#keep').textContent=marks.includes(pos)?say('★ Saved','★ सहेजा गया','★ सुरक्षित'):say('☆ Bookmark','☆ सहेजें','☆ सेभ गर्नुहोस्');
    $('#keep').setAttribute('aria-pressed',String(marks.includes(pos)));
    $('#marks').replaceChildren();
    marks.forEach(id=>{
      const b=document.createElement('button');b.textContent=points[id].map(x=>x+1).join('.');
      b.onclick=()=>show(id);$('#marks').append(b);
    });
    if(persist)save('reading',pos);
  }
  show(pos);
  ch.onchange=()=>show(points.findIndex(([c])=>c===+ch.value));
  vs.onchange=()=>show(points.findIndex(([c,v])=>c===+ch.value&&v===+vs.value));
  $('#prevSloka').onclick=()=>show(pos-1);
  $('#nextSloka').onclick=()=>show(pos+1);
  $('#keep').onclick=()=>{
    const id=pos;
    writePractice(()=>{
      marks=read('marks',[]);
      marks=marks.includes(id)?marks.filter(i=>i!==id):marks.concat(id);
      save('marks',marks);show(pos);
    });
  };
  window.addEventListener('storage',e=>{
    if(e.key==='prema.marks'){marks=read('marks',[]);show(pos,false)}
  });
  const periods=[say('Morning','प्रातः','बिहान'),say('Evening','संध्या','साँझ')];
  const plans=read('plans',[['06:30',108,5],['18:30',27,10]]);
  const planTitle=say('My sadhana','मेरी साधना','मेरो साधना');
  label('#routine h2',planTitle);label('#plan2',planTitle);
  label('#plan','Customize →','बदलें →','बदल्नुहोस् →');
  label('#rSave','Save routine','दिनचर्या सहेजें','दिनचर्या सेभ गर्नुहोस्');
  label('#ics',...(window.nativeApp?['Toggle daily notifications','दैनिक सूचनाएँ चालू या बंद करें','दैनिक सूचना खोल्नुहोस् वा बन्द गर्नुहोस्']:['Add calendar alerts','कैलेंडर में जोड़ें','पात्रोमा थप्नुहोस्']));
  const note=say('Import once for two daily alerts in local time. Remove old events before importing a new schedule.','दो दैनिक सूचनाओं के लिए एक बार आयात करें। समय बदलने से पहले पुरानी प्रविष्टियाँ हटाएँ।','दुई दैनिक सूचनाका लागि एकपटक आयात गर्नुहोस्। समय बदल्दा पुराना प्रविष्टि हटाउनुहोस्।');
  if(!window.nativeApp)$('#rNote').textContent=note;
  let which;
  plans.forEach(([time,jap,mins],i)=>{
    const field=document.createElement('fieldset');
    field.innerHTML='<legend>'+periods[i]+'</legend><label>'+say('Time','समय')+'<input type="time" required></label><label>'+say('Repetitions','जप')+'<input type="number" required min="1" max="10000"></label><label>'+say('Meditation','ध्यान')+'<select></select></label>';
    field.querySelector('[type=time]').value=time;
    field.querySelector('[type=number]').value=jap;
    for(const m of [5,10,20])field.querySelector('select').add(new Option(m+say(' min',' मिनट',' मिनेट'),m,false,m===mins));
    $('#plans').append(field);
  });
  function routine(){
    const d=new Date(),minutes=d.getHours()*60+d.getMinutes();
    const times=plans.map(([t])=>+t.slice(0,2)*60 + +t.slice(3));
    which=minutes>=times[1]||minutes<times[0]&&minutes<240?1:0;
    const [time,n,m]=plans[which];
    $('#period').textContent=periods[which]+' · '+time;
    $('#ritualName').textContent=planTitle;
    $('#readStep').textContent=say('Read Gita','गीता पाठ','गीता पाठ');
    $('#japStep').textContent=n+say(' jap',' जप');
    $('#sitStep').textContent=m+say(' min meditation',' मिनट ध्यान',' मिनेट ध्यान');
  }
  routine();setInterval(routine,60000);
  $('#readStep').onclick=()=>{show(lastDay%points.length);location.hash='gita'};
  let target;
  const remaining=document.createElement('div');remaining.className='kicker';$('#count').before(remaining);
  $('#japStep').onclick=()=>{
    const id=read('profile',{}).favourite||mantra.value;
    openPractice(hymns[id]?'count':id);
    target={id:mantra.value,start:count,n:plans[which][1]};
    remaining.textContent='0 / '+target.n;
  };
  window.addEventListener('practice',e=>{
    if(target&&target.id===e.detail.id){
      const n=Math.max(0,e.detail.previous+e.detail.change-target.start);
      remaining.textContent=n>=target.n?say('Complete · Radhe Radhe','पूर्ण · राधे राधे'):n+' / '+target.n;
    }
  });
  function clear(){target=null;remaining.textContent=''}
  $('#japa').addEventListener('close',clear);
  mantra.addEventListener('change',clear);
  window.addEventListener('practiceReset',clear);
  $('#sitStep').onclick=()=>{$('.actions .meditate').click();selectMinutes(plans[which][2])};
  function storePlans(){
    if(!$('#rForm').reportValidity())return false;
    const rows=[...document.querySelectorAll('#plans fieldset')].map(f=>[f.querySelector('[type=time]').value,+f.querySelector('[type=number]').value,+f.querySelector('select').value]);
    if(rows[0][0]>=rows[1][0]){$('#rNote').textContent=say('Choose an earlier morning time.','सुबह का समय पहले रखें।','बिहानको समय अगाडि राख्नुहोस्।');return false}
    plans.splice(0,2,...rows);save('plans',plans);routine();return true;
  }
  $('#rForm').onsubmit=e=>{e.preventDefault();if(storePlans())$('#routine').close()};
  $('#ics').onclick=async()=>{
    if(!storePlans())return;
    if(window.nativeApp){
      try{$('#rNote').textContent=await nativeApp.schedule(plans,periods,planTitle)?say('Notifications scheduled','सूचनाएँ तय हैं','सूचना तय भयो'):say('Notifications off','सूचनाएँ बंद','सूचना बन्द')}
      catch{$('#rNote').textContent=say('Check notification permission','अनुमति जाँचें','अनुमति जाँच्नुहोस्')}
      return;
    }
    const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Radha Smaran//Practice//EN'];
    plans.forEach(([time],i)=>{
      const d=new Date();d.setHours(+time.slice(0,2),+time.slice(3),0,0);if(d<=new Date())d.setDate(d.getDate()+1);
      const pad=x=>String(x).padStart(2,'0');
      rows.push('BEGIN:VEVENT','UID:daily-'+i+'@rink088.github.io','DTSTAMP:'+stamp,'DTSTART:'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+time.replace(':','')+'00','DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Radha Smaran · '+periods[i],'URL:'+publicLink,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S','DESCRIPTION:'+planTitle,'END:VALARM','END:VEVENT');
    });
    await sendFile(new Blob([[...rows,'END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'}),'Sadhana.ics',planTitle);
    $('#rNote').textContent=note;
  };
})();
// Render a daily keepsake locally using the same artwork and reflection shown in the app.
(()=>{
  const button=$('#card');
  button.textContent=say('Share daily card','आज का चित्र साझा करें','आजको चित्र साझा गर्नुहोस्');
  let card;
  async function render(){
    card=null;button.disabled=true;
    const day=lastDay,number=day%365,tile=number%23;
    const frame=Math.floor(number/23);
    const img=new Image();img.src=tile===6?'vrindavan.png':tile<6?'darshan.png':'garden.png';
    await Promise.all([img.decode(),document.fonts.ready]);
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
    const c=canvas.getContext('2d');
    const hue=[343,175,240,14,305,198,150,335,26,207,277,320,165,352,195,15][frame];
    const color='hsl('+hue+',42%,27%)';
    c.fillStyle=color;c.fillRect(0,0,1080,1440);
    c.strokeStyle='#ebc07b';c.lineWidth=2;
    for(const p of [15,24])c.strokeRect(p,p,1080-p*2,1440-p*2);
    c.fillStyle='#fff4da';c.beginPath();c.roundRect(64,64,952,1312,160);c.fill();
    c.save();c.beginPath();c.roundRect(79,79,922,880,[145,145,12,12]);c.clip();
    const col=tile<6?3:4,cell=tile<6?tile:tile-7,w=img.width/col;
    if(tile===6)c.drawImage(img,img.width-img.height,0,img.height,img.height,79,79,922,880);
    else c.drawImage(img,cell%col*w+3,Math.floor(cell/col)*w+3,w-6,w-6,79,79,922,880);
    c.restore();
    function flower(x,y,r){
      c.save();c.translate(x,y);
      const petals=5+frame%5;
      for(let j=0;j<petals;j++){
        c.rotate(Math.PI*2/petals);c.fillStyle=j%2?'#e9ad90':'#f9d79a';
        c.beginPath();c.ellipse(0,r*.56,r*.23,r*.5,0,0,Math.PI*2);c.fill()
      }
      c.beginPath();c.arc(0,0,r*.23,0,Math.PI*2);c.fillStyle=color;c.fill();c.restore();
    }
    for(let x of [44,1036])for(let i=0;i<27;i++)flower(x,46+i*52,12+6*Math.cos(i*frame+number));
    for(let y of [44,1396])for(let i=1;i<19;i++)flower(44+i*52,y,13+5*Math.sin(i+number));
    c.textAlign='center';c.fillStyle=color;c.font='600 49px Cormorant,Georgia';c.fillText('Radha Smaran',540,1025);
    const quote=uiIndex===2?neThoughts[number]:thoughts[number][uiIndex===1?1:2];
    let lines=[];
    for(let size=44;size>=22;size-=2){
      c.font='500 '+size+'px DM,sans-serif';lines=[''];
      for(const word of quote.split(/\s+/)){
        const t=(lines.at(-1)+' '+word).trim();
        if(c.measureText(t).width>806)lines.push(word);else lines[lines.length-1]=t;
      }
      if(lines.length*size*1.45<=240){
        lines.forEach((line,i)=>c.fillText(line,540,1170+(i-(lines.length-1)/2)*size*1.45,830));break;
      }
    }
    c.font='500 26px DM,sans-serif';c.fillText('rink088.github.io/radha-smaran',540,1310);
    canvas.toBlob(blob=>{if(day===lastDay){card=blob;button.disabled=false}},'image/png');
  }
  $('.darshan').addEventListener('click',()=>{render()});
  window.addEventListener('newDay',()=>{if($('#darshan').open)render()});
  button.onclick=async()=>{
    if(!card){await render();$('#sent').textContent=say('Preparing… tap again shortly.','तैयार हो रहा है, फिर दबाएँ।','तयार हुँदैछ, फेरि थिच्नुहोस्।');return}
    $('#sent').textContent='';
    await sendFile(card,'Radha-Smaran-'+(lastDay%365+1)+'.png','Radha Smaran');
  };
})();
