(()=>{
  const all=s=>[...document.querySelectorAll(s)];
  const body=document.body;
  const nav=all('#navigation a');
  const prefs=read('profile',{goal:108,lang:'en',name:'',deity:'Radha Krishna',favourite:''});
  let log=read('practiceDays',{});
  window.addEventListener('storage',e=>{
    if(e.key==='prema.practiceDays'){log=read('practiceDays',{});update()}
  });
  const dateKey=()=>new Date().toLocaleDateString('sv-SE');
  const language={
    en:['Home','Bhakti','Jap','Patro','My Journey','Good morning','Good afternoon','Good evening','Peaceful night','Begin Jap','Meditate','May your day unfold in love and devotion.'],
    hi:['होम','भक्ति','जप','पंचांग','मेरी यात्रा','सुप्रभात','शुभ दोपहर','शुभ संध्या','शुभ रात्रि','जप करें','ध्यान','आपका दिन प्रेम और भक्ति से भरा रहे।'],
    ne:['गृह','भक्ति','जप','पात्रो','मेरो यात्रा','शुभ प्रभात','शुभ दिउँसो','शुभ साँझ','शुभ रात्रि','जप सुरु','ध्यान','तपाईंको दिन प्रेम र भक्तिले भरियोस्।']
  };
  const offerings=[
    'May the sound of Krishna’s flute bring a little stillness to your day.',
    'May you see Radha’s kindness in a face you meet today.',
    'May the quiet banks of the Yamuna come to mind whenever you need rest.',
    'May each repetition of Radha’s name bring you closer to love.',
    'May you find a moment today to serve someone with a joyful heart.',
    'May the love of Radha and Krishna bring gentleness to your words.',
    'May your home be filled with the peace of Vrindavan.'
  ];
  $('#shareBlessing').onclick=async()=>{
    const text='राधे राधे 🙏 '+$('#offering').textContent;
    try{
      if(navigator.share)await navigator.share({title:'Radha Smaran',text,url:publicLink});
      else{await navigator.clipboard.writeText(text+' '+publicLink);$('#sent').textContent='Blessing and link copied'}
    }catch(e){if(e.name!=='AbortError')$('#sent').textContent=text+' '+publicLink}
  };
  $('#darshan').addEventListener('close',()=>$('#sent').textContent='');
  function week(){
    const now=new Date();
    const row=$('#weekLog');
    row.replaceChildren();
    for(let i=6;i>=0;i--){
      const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);
      const v=log[d.toLocaleDateString('sv-SE')]||0;
      const cell=document.createElement('div');
      cell.title=d.toLocaleDateString();
      cell.textContent=prefs.lang==='ne'?['आइत','सोम','मङ्गल','बुध','बिही','शुक्र','शनि'][d.getDay()]:d.toLocaleDateString(prefs.lang,{weekday:'short'});
      const b=document.createElement('b');
      b.textContent=v;
      cell.append(b);
      row.append(cell);
    }
  }
  function update(){
    week();
    dailyPainting(lastDay,offerings);
    const words={
      en:['Daily Darshan','Daily Wisdom','Daily practice','My Jap Mala','Begin Jap','My journal','Share','Reminders','My mala'],
      hi:['दैनिक दर्शन','आज का विचार','दैनिक साधना','मेरी जप माला','जप करें','मेरी डायरी','साझा करें','स्मरण','मेरी माला'],
      ne:['दैनिक दर्शन','आजको विचार','दैनिक साधना','मेरो जप माला','जप सुरु','मेरो डायरी','साझा गर्नुहोस्','स्मरण','मेरो माला']
    }[prefs.lang];
    ['.darshan span','#wisdom .label','.progressCard .label','#jap h2','#begin','#journey .links button:first-child','#journey .links button:nth-child(2)','#journey .links a:nth-child(3)','#journey .links a:last-child'].forEach((selector,i)=>$(selector).textContent=words[i]);
    $('#journey h2').textContent=language[prefs.lang][4];
    $('#bhakti h2').textContent=language[prefs.lang][1];
    const n=log[dateKey()]||0;
    all('.dailyCount').forEach(el=>el.textContent=n+' / '+prefs.goal);
    all('.goals').forEach(el=>{el.max=prefs.goal;el.value=n;el.setAttribute('aria-label','Daily repetitions')});
    $('#goalMessage').textContent=n>=prefs.goal?'Daily goal reached · राधे राधे':'Repetitions today across all practices';
    const days=Object.values(log).filter(v=>v>0).length;
    $('#milestone').textContent=days?days+(uiLang==='en'&&days===1?' day of practice · ':' days of practice · ')+Object.values(log).filter(v=>v>=prefs.goal).length+' days at your current goal':'Your practice history begins with your next jap.';
    body.style.setProperty('--growth',.65+.35*Math.min(1,n/prefs.goal));
    const t=language[prefs.lang],h=Number(clockTime.format(new Date()).split(':')[0]),phase=h<5||h>=21?3:h<12?0:h<17?1:2;
    body.dataset.light=['dawn','day','evening','night'][phase];
    nav.forEach((a,i)=>a.lastElementChild.textContent=t[i]);
    $('#greet').textContent=t[5+phase]+(prefs.name?', '+prefs.name:'');
    $('.actions .primary span').textContent=t[9];
    $('.actions .meditate span').textContent=t[10];
    $('#blessing').textContent=phase>=2?{
      en:'May the peace of Vrindavan stay with you.',
      hi:'वृन्दावन की शांति आपके साथ रहे।',ne:'वृन्दावनको शान्ति तपाईंसँग रहोस्।'
    }[prefs.lang]:t[11];
    $('.intro').lang=prefs.lang;
    $('#navigation').lang=prefs.lang;
  }
  window.addEventListener('practice',({detail})=>{
    const day=dateKey();
    const {change,id}=detail;
    const totals=read('perMantra',{day,counts:{}});
    if(totals.day!==day){totals.day=day;totals.counts={}}
    if(change===1||(change===-1&&totals.counts[id]>0)){
      totals.counts[id]=(totals.counts[id]||0)+change;
      save('perMantra',totals);
      log=read('practiceDays',{});
      log[day]=Math.max(0,(log[day]||0)+change);
      save('practiceDays',log);
      if(change===1&&log[day]%108===0) navigator.vibrate?.(45);
      update();
    }
  });
  function theme(dark){
    body.classList.toggle('dark',dark);
    $('#night').setAttribute('aria-pressed',String(dark));
    $('meta[name="theme-color"]').content=dark?'#18272a':'#fffaf2';
  }
  theme(read('moonlight',false));
  $('#night').onclick=()=>{const state=!body.classList.contains('dark');theme(state);save('moonlight',state)};
  $('#language').value=prefs.lang;
  $('#goal').value=prefs.goal;
  $('#myName').value=prefs.name;
  function choices(){
    $('#choice').replaceChildren(...[...mantra.options].map(o=>o.cloneNode(true)));
    $('#choice').value=prefs.favourite||mantra.value;
    $('#deity').replaceChildren(...[...new Set(practices.map(p=>p[0]))].map(name=>new Option(name,name)));
    $('#deity').value=prefs.deity;
    favourites();
  }
  function favourites(){
    $('#favourite').replaceChildren(new Option('Last used',''),...practices.filter(p=>p[0]===$('#deity').value).map(p=>new Option(p[2],p[1])));
    $('#favourite').value=prefs.favourite;
    if(!$('#favourite').value) $('#favourite').selectedIndex=0;
  }
  $('#deity').onchange=favourites;
  $('#prefs').onclick=()=>{
    if(!$('#goal').reportValidity())return;
    Object.assign(prefs,{lang:$('#language').value,goal:$('#goal').valueAsNumber,name:$('#myName').value.trim(),favourite:$('#favourite').value,deity:$('#deity').value});
    $('#saved').textContent=save('profile',prefs)?'Saved on this device.':'Could not save on this device.';
    if(uiLang!==prefs.lang&&read('profile',{}).lang===prefs.lang){location.reload();return}
    category.value=prefs.deity;search.value='';showLibrary();update();
  };
  if(read('profile',null)&&prefs.favourite){category.value=prefs.deity;showLibrary()}
  $('.actions .primary').onclick=()=>openPractice(prefs.favourite||mantra.value);
  $('#begin').onclick=()=>openPractice($('#choice').value);
  $('#mixToggle').onclick=()=>$('#mixToggle').setAttribute('aria-expanded',String($('#music').classList.toggle('mixOpen')));
  document.addEventListener('click',e=>{
    if(!e.target.closest('#music')){
      $('#music').classList.remove('mixOpen');
      $('#mixToggle').setAttribute('aria-expanded','false');
    }
  },true);
  $('#openPatro').onclick=()=>location.hash='patro';
  const verses=[
    ['2.47','कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥','Give your attention to the work before you. Release your claim on its rewards without retreating into inaction.'],
    ['6.26','यतो यतो निश्चरति मनश्चञ्चलमस्थिरम्। ततस्ततो नियम्यैतदात्मन्येव वशं नयेत्॥','Whenever the restless mind wanders, gently bring it back to the Self.'],
    ['9.26','पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति। तदहं भक्त्युपहृतमश्नामि प्रयतात्मनः॥','Krishna welcomes even a leaf, a flower, a fruit or water offered with a devoted heart.'],
    ['12.13','अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च। निर्ममो निरहङ्कारः समदुःखसुखः क्षमी॥','Practise friendship and compassion toward every being. Let go of possessiveness and meet joy and sorrow with patience.'],
    ['2.48','योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय। सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥','Act with steadiness. Keep your balance through success and failure. Krishna calls this evenness yoga.']
  ];
  let verse=lastDay%verses.length;
  function gita(){
    const [number,text,meaning]=verses[verse];
    $('#chapter').textContent=number;
    $('#gita>h3').textContent=text;
    $('#gita>p').textContent=gitaMeaning(verse,meaning);
  }
  $('#moreVerse').onclick=()=>{verse=(verse+1)%verses.length;gita()};
  gita();
  window.addEventListener('newDay',()=>{verse=lastDay%verses.length;gita();update()});
  function route(){
    const key=location.hash.slice(1);
    const tab=({__proto__:null,bhakti:1,guruji:1,gita:1,mantras:1,jap:2,patro:3,reminders:3,journey:4,install:4})[key]||0;
    const target=key==='guruji'?'guruji':['landing','bhakti','jap','patro','journey'][tab];
    for(const id of ['landing','bhakti','jap','patro','journey','guruji']) $('#'+id).hidden=id!==target;
    nav.forEach((a,i)=>{if(i===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    document.body.classList.toggle("onPatro",tab===3);
    if(tab===3){window.dispatchEvent(new Event('showPatro'));$('#reminders').open=key==='reminders'}
    if(tab===4||tab===2)choices();
    window.scrollTo({top:0,behavior:'instant'});
    if(['wisdom','clock','mantras','gita','install'].includes(key)) $('#'+key).scrollIntoView();
    if(key==='music'){track.focus({preventScroll:true});$('#music').classList.add('mixOpen');$('#mixToggle').setAttribute('aria-expanded','true')}
    update();
  }
  addEventListener('hashchange',route);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a&&a.hash===location.hash){e.preventDefault();route()}
  });
  $('#zoneSwitch').addEventListener('click',update);
  all('[data-city]').forEach(b=>b.addEventListener('click',update));
  setInterval(update,60000);
  document.addEventListener('visibilitychange',update);
  route();
})();
