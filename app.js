const $ = selector => document.querySelector(selector);
let index, lastDay, midnightTimer;
function showThought(step){
  index = (index + step + thoughts.length) % thoughts.length;
  const [source,hindi,english] = thoughts[index];
  $('.wisdom-kind').textContent = say('Reflection','भावार्थ','भावार्थ');
  $('.attribution').textContent = 'Inspired by Shri Premanand Ji Maharaj';
  $('.source').textContent = 'Related teaching ↗';
  $('.today').hidden = index === lastDay % thoughts.length;
  const first=$('.teaching blockquote span');
  first.lang=uiLang==='ne'?'ne':'hi';
  first.textContent=uiLang==='ne'?neThoughts[index]:hindi;
  const second=$('.teaching blockquote span+span');
  second.textContent=english;
  second.hidden=uiLang!=='en';
  $('.source').href = 'https://bhajanmarg.com/' + readings[source];
}
function refreshWisdom(){
  const now = new Date();
  const year = now.getFullYear(), month = now.getMonth(), date = now.getDate();
  // Count calendar days independently of daylight saving changes.
  const day = Date.UTC(year,month,date) / 86400000;
  if(day !== lastDay){
    lastDay = day;
    index = day % thoughts.length;
    showThought(0);
    window.dispatchEvent(new Event('newDay'));
  }
  clearTimeout(midnightTimer);
  midnightTimer = setTimeout(refreshWisdom,new Date(year,month,date+1) - now + 50);
}
$('.today').onclick = () => {
  index = lastDay % thoughts.length;
  showThought(0);
};
refreshWisdom();
document.addEventListener('visibilitychange',refreshWisdom);
window.addEventListener('pageshow',refreshWisdom);
document.querySelectorAll('.verse button').forEach((button,i)=>button.onclick=()=>showThought(i?1:-1));
document.querySelectorAll('[data-open]').forEach(button=>button.onclick=()=>$('#'+button.dataset.open).showModal());
document.querySelectorAll('.close').forEach(button=>button.onclick=()=>button.closest('dialog').close());

function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('prema.'+key)) ?? fallback}
  catch{return fallback}
}
function save(key,value){
  try{localStorage.setItem('prema.'+key,JSON.stringify(value));return true}
  catch{return false}
}
// Serialize read-modify-write operations when more than one tab is open.
function writePractice(fn){
  return navigator.locks?navigator.locks.request('radha-smaran-practice',fn):fn();
}
const mantra = $('#mantra');
const own = read('ownMantras',[]);
practices.push(...own);
const shelf = $('#shelf');
const category = $('#category');
const search = $('#findMantra');
function registerPractice([group,id,name]){
  mantra.add(new Option(name,id));
  if(!Array.from(category.options).some(o=>o.value===group)) category.add(new Option(group,group));
}
practices.forEach(registerPractice);
mantra.value = read('mantra','count');
if(!mantra.value) mantra.value='count';
let count;
function displayCount(){
  const long = !!hymns[mantra.value];
  $('#count').textContent=long?'Complete recitation':(count ? (count-1)%108+1 : 0)+' / 108';
  $('#round').textContent=long?'Recitations · '+count:'Completed rounds · '+Math.floor(count/108);
  $('#undo').disabled=!count;
}
function loadJapa(){
  const [,id,name,dev,latin]=practices.find(row=>row[1]===mantra.value);
  const verses=hymns[id];
  $('#japa').classList.toggle('reading',!!verses);
  $('#japa h2').textContent=dev;
  $('#chant').textContent=latin;
  $('#hint').textContent=verses?'Count once after reading the entire prayer.':'Tap once for each repetition.';
  const reader=$('#verses');
  reader.replaceChildren();
  $("#meaning").textContent=shortMeaning(id);
  if(verses){
    verses.forEach(([original,roman],i)=>{
      const block=document.createElement('div');
      const number=document.createElement('small');
      number.textContent=id==='tandav'?i+1:i<2?'Opening doha '+(i+1):i===42?'Closing doha':i-1;
      const verse=document.createElement('div');
      verse.lang=id==='tandav'?'sa':'hi';
      verse.textContent=original;
      const guide=document.createElement('p');
      guide.textContent=roman;
      block.append(number,verse,guide);
      const note=document.createElement("details");
      const title=document.createElement("summary");
      title.textContent=say("Meaning","भावार्थ","भावार्थ");
      note.append(title,prayerNotes[id][i]);block.append(note);
      reader.append(block);
    });
    const link=document.createElement('a');
    link.href=id==='tandav'?'https://sa.wikisource.org/wiki/शिवताण्डवस्तोत्र':'https://sanskritdocuments.org/doc_z_otherlang_hindi/chaalisa.html';
    link.textContent=id==='tandav'?'Sanskrit Wikisource · 16 verses ↗':'Tulsidas · Sanskrit Documents ↗';
    link.target='_blank';
    link.rel='noopener';
    reader.append(link);
    if(id==='tandav'){
      const credit=document.createElement('small');
      credit.innerHTML='Text and transliteration adapted from Wikisource contributors · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>';
      reader.append(credit);
    }
  }
  $('#japa').scrollTop=0;
  count=read(id,0);
  displayCount();
}
mantra.onchange=()=>{
  save('mantra',mantra.value);
  loadJapa();
};
function openPractice(id){
  mantra.value=id;
  if(!mantra.value)mantra.value='count';
  mantra.onchange();
  $('#japa').showModal();
}
function setCount(value,trackDaily=true){
  const id=mantra.value,change=value-count;
  return writePractice(()=>{
    const previous=read(id,0);
    const next=trackDaily?Math.max(0,previous+change):0;
    if(!save(id,next)){
      $('#hint').textContent=localText('Unable to save in this browser.');
      return;
    }
    if(trackDaily)window.dispatchEvent(new CustomEvent('practice',{detail:{change:next-previous,id,previous}}));
    if(mantra.value===id){
      count=next;
      displayCount();
      if(!trackDaily)window.dispatchEvent(new Event('practiceReset'));
    }
  });
}
$('#count').onclick=()=>{
  setCount(count+1);
  if(hymns[mantra.value]) $('#japa').scrollTop=0;
};
$('#undo').onclick=()=>setCount(Math.max(0,count-1));
$('#reset').onclick=()=>{
  if(count && confirm(localText('Reset the count for this practice?'))) setCount(0,false);
};
loadJapa();
const aliases={vallabh:'rada ballav radha ballabh radha vallabh',tandav:'shiv tandav shiva tandab shiv tandab shiv tandava शिवताण्डव शिव तांडव',chalisa:'hanuman chalisha हनुमानचालीसा'};
function showLibrary(){
  const query=search.value.trim().toLowerCase();
  const results=practices.filter(row=>(!category.value||row[0]===category.value)&&
    (row.join(' ')+' '+(aliases[row[1]]||'')).toLowerCase().includes(query));
  shelf.replaceChildren();
  const expanded=$('#allPractices').getAttribute('aria-expanded')==='true';
  $('#allPractices').hidden=results.length<=6;
  $('#allPractices').textContent=expanded?'Show fewer':'Show all '+results.length+' practices';
  for(const [group,id,name,dev] of results.slice(0,expanded?results.length:6)){
    const item=document.createElement('button');
    const title=document.createElement('strong');
    title.lang='hi';
    title.textContent=dev.split('\n')[0];
    const subtitle=document.createElement('span');
    subtitle.textContent=name;
    const action=document.createElement('small');
    action.textContent=hymns[id]?'Read & count →':'Begin japa →';
    item.append(title,subtitle,action);
    item.onclick=()=>openPractice(id);
    shelf.append(item);
  }
  if(!results.length) shelf.textContent='No matches. Try another spelling or add your own mantra.';
}
search.oninput=category.onchange=showLibrary;
$('#allPractices').onclick=event=>{
  const button=event.currentTarget;
  const wasOpen=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!wasOpen));
  showLibrary();
  if(wasOpen) $('#mantras').scrollIntoView();
};
$('#customPractice').onsubmit=event=>{
  event.preventDefault();
  const phrase=$('#phrase').value.trim();
  const name=$('#practiceName').value.trim();
  if(!phrase || !name) return;
  const row=['My mantras','own-'+Date.now(),name,phrase,$('#pronunciation').value.trim()];
  if(!save('ownMantras',[...read('ownMantras',[]),row])){
    $('#customError').textContent='Unable to save in this browser.';
    return;
  }
  own.push(row);
  practices.push(row);
  registerPractice(row);
  category.value=row[0];
  search.value='';
  event.target.reset();
  $('#customBox').open=false;
  showLibrary();
  openPractice(row[1]);
};
showLibrary();
let entries=read('journal',[]);
window.addEventListener('storage',e=>{
  if(e.key==='prema.journal'){entries=read('journal',[]);render()}
  if(e.key==='prema.'+mantra.value){count=read(mantra.value,0);displayCount()}
});
function render(){
  $('#entries').replaceChildren();
  for(const entry of entries){
    const article=document.createElement('article');
    const date=document.createElement('small');
    date.textContent=entry.date;
    article.append(date,entry.text);
    $('#entries').append(article);
  }
}
render();
$('#journal form').onsubmit=event=>{
  event.preventDefault();
  const text=$('#journal textarea').value.trim();
  if(!text){$('#journal textarea').focus();return}
  const submit=$('#journal form button');
  if(submit.disabled)return;
  submit.disabled=true;
  writePractice(()=>{
    submit.disabled=false;
    entries=read('journal',[]);
    entries.unshift({text,date:new Date().toLocaleString()});
    if(!save('journal',entries)){
      entries.shift();
      $('#status').textContent='Unable to save. Copy your reflection before leaving.';
      return;
    }
    if($('#journal textarea').value.trim()===text)$('#journal textarea').value='';
    $('#status').textContent='Saved in this browser.';
    render();
  });
};
let audio;
$('.river').onclick=async()=>{
  if(!audio){
    audio=new AudioContext();
    const buffer=audio.createBuffer(2,audio.sampleRate*12,audio.sampleRate);
    for(let c=0;c<2;c++){
      const samples=buffer.getChannelData(c);
      let last=0;
      for(let i=0;i<samples.length;i++){
        last=.974*last+.035*(Math.random()*2-1);
        samples[i]=last*(.68+.12*Math.sin(6*Math.PI*i/samples.length+c));
      }
    }
    const stream=audio.createBufferSource();
    stream.buffer=buffer;
    stream.loop=true;
    stream.connect(audio.destination);
    stream.start();
  }
  const playing=$('.river').getAttribute('aria-pressed')==='true';
  if(playing) await audio.suspend(); else await audio.resume();
  $('.river').setAttribute('aria-pressed',String(!playing));
  $('.river').title=playing?'Play river sounds':'Pause river sounds';
};

const flute = $('audio');
const track = $('#track');
// Menu values identify tracks. Only application-owned sources reach the player.
let localRecordingURL=null;
function audioSource(id){
  switch(id){
    case 'flute.mp3': return 'flute.mp3';
    case 'dawn.mp3': return 'dawn.mp3';
    case 'yamuna.mp3': return 'yamuna.mp3';
    case 'lotus.mp3': return 'lotus.mp3';
    case 'twilight.mp3': return 'twilight.mp3';
    case 'radha.mp3': return 'radha.mp3';
    case 'evening.mp3': return 'evening.mp3';
    case 'local-recording': return localRecordingURL;
    default: return null;
  }
}
track.value = read('track','dawn.mp3');

if(!track.value) track.selectedIndex = 0;
flute.src = audioSource(track.value)||'dawn.mp3';
track.onchange = () => {
  const source=audioSource(track.value);
  if(!source){flute.pause();return}
  if(source!==localRecordingURL)save('track',source);
  flute.src=source;
  updateMusicButton();
  flute.play().catch(updateMusicButton);
};
const musicButton = $('.flute');
const volume = $('.volume input');
volume.value = read('volume',35);
function applyVolume(){
  flute.volume = volume.valueAsNumber / 100;
  flute.muted = volume.valueAsNumber === 0;
  volume.setAttribute('aria-valuetext',volume.value+'%');
}
applyVolume();
volume.oninput = () => {
  applyVolume();
  save('volume',volume.valueAsNumber);
};
function updateMusicButton(){
  musicButton.querySelector('span').textContent='';
  musicButton.classList.toggle('playing',!flute.paused);
  musicButton.title = (flute.paused ? say('Play ','चलाएँ ','बजाउनुहोस् ') : localText('Pause')+' ') + localText(track.selectedOptions[0].text);
  musicButton.setAttribute('aria-label', musicButton.title);
}
flute.onplay = flute.onpause = updateMusicButton;
musicButton.onclick = async () => {
  if (!flute.paused) return flute.pause();
  try { await flute.play(); }
  catch { updateMusicButton(); alert(localText('Unable to play this track. Please check the audio file.')); }
};

updateMusicButton();
flute.play().catch(error => {
  if (error.name !== 'NotAllowedError') return;
  const fallback = new AbortController();
  function startOnInteraction(event){
    if(event.type === 'keydown' && (event.key === 'Tab' || event.metaKey || event.ctrlKey)) return;
    fallback.abort();
    if(!musicButton.contains(event.target) && flute.paused) flute.play().catch(updateMusicButton);
  }
  for(const type of ['click','keydown']){
    document.addEventListener(type,startOnInteraction,{capture:true,signal:fallback.signal});
  }
  flute.addEventListener('playing',()=>fallback.abort(),{once:true});
});

function changeTrack(direction){
  track.selectedIndex = (track.selectedIndex + direction + track.length) % track.length;
  track.onchange();
}
$('#prev').onclick=()=>changeTrack(-1);
$('#next').onclick=()=>changeTrack(1);

const publicLink='https://rink088.github.io/radha-smaran/';
const posterButton=$('#sendPoster');
const shareTip=$('#shareTip');
async function preparePoster(){
  if(!navigator.share || !navigator.canShare || posterButton.onclick) return;
  try{
    const response=await fetch($('#poster').src);
    if(!response.ok) return;
    const file=new File([await response.blob()],'Radha-Smaran-Share.png',{type:'image/png'});
    const payload={files:[file],text:'Radha Smaran · राधा स्मरण\n'+publicLink};
    if(!navigator.canShare(payload)) return;
    posterButton.hidden=false;
    shareTip.textContent='Choose an app for the poster, or send a link below.';
    posterButton.onclick=async()=>{
      try{await navigator.share(payload)}
      catch(error){
        if(error.name!=='AbortError') shareTip.textContent='Download the poster to attach it manually.';
      }
    };
  }catch{
    // The direct download and WhatsApp links also work without file sharing.
  }
}
document.querySelectorAll('[data-open="sharing"]').forEach(button=>button.addEventListener('click',preparePoster));

const caption = 'Radha Smaran · राधा स्मरण\n' + publicLink;
const links = encodeURIComponent(caption + '\nQR poster: ' + publicLink + 'Radha-Smaran-Share.png');
$('#wa').href='https://wa.me/?text='+links;
$('#fb').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(publicLink);
$('#xpost').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(caption);
$('#viber').href='viber://forward?text='+links;
$('#line').href='https://line.me/R/share?text='+links;
$('#caption').value=caption;
async function copyShareText(button,text){
  try{
    await navigator.clipboard.writeText(text);
    const label=button.textContent;
    button.textContent='Copied!';
    button.disabled=true;
    setTimeout(()=>{button.textContent=label;button.disabled=false},1800);
  }catch{
    window.prompt(localText('Select and copy this text'),text);
  }
}
$('#copyLink').onclick=()=>copyShareText($('#copyLink'),publicLink);
$('#copyCaption').onclick=()=>copyShareText($('#copyCaption'),caption);

function dialMark(group,tag,attributes){
  const mark=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attributes)) mark.setAttribute(key,value);
  $(group).append(mark);
  return mark;
}
for(let i=0;i<60;i++){
  const major=i%5===0;
  dialMark('#ticks','path',{d:major?'M0 -91V-83':'M0 -91V-88',transform:'rotate('+i*6+')','stroke-width':major?2:0.8});
  if(major){
    const angle=i*Math.PI/30;
    dialMark('#numerals','text',{x:71*Math.sin(angle),y:5-71*Math.cos(angle)}).textContent=i/5||12;
  }
}
let clockMode=read('clockMode',read('localClock',false)?'local':'vri');
let clockTime,clockDate;
function configureClock(){
  const timeZone={vri:'Asia/Kolkata',ktm:'Asia/Kathmandu'}[clockMode];
  clockTime=new Intl.DateTimeFormat('en-GB',{timeZone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  clockDate=new Intl.DateTimeFormat(uiLang==='en'?'en-GB':uiLang,{timeZone,weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('#zone').textContent={local:'My local time',vri:'Vrindavan · IST',ktm:'Kathmandu · NPT'}[clockMode];
  const action={local:'Show Vrindavan time',vri:'Show Kathmandu time',ktm:'Show my local time'}[clockMode];
  $('#zoneSwitch').title=action;
  $('#zoneSwitch').setAttribute('aria-label',action);
  updateClock();
}
function updateClock(){
  const now=new Date();
  const [h,m,s]=clockTime.format(now).split(':').map(Number);
  const angles={hour:h*30+m/2+s/120,minute:m*6+s/10,second:s*6};
  for(const [id,angle] of Object.entries(angles)) $('#'+id).setAttribute('transform','rotate('+angle+')');
  $('#digital').dateTime=now.toISOString();
  $('#digital').textContent=(h%12||12)+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+(h<12?' AM':' PM');
  $('#calendar').textContent=uiLang==='ne'?neDate(now,clockDate.resolvedOptions().timeZone,'full'):clockDate.format(now);
  $('#zoneSwitch').setAttribute('aria-label', $('#zone').textContent+' '+$('#digital').textContent+' '+$('#calendar').textContent+'. '+$('#zoneSwitch').title);
}
$('#zoneSwitch').onclick=()=>{
  clockMode={vri:'ktm',ktm:'local',local:'vri'}[clockMode];
  save('clockMode',clockMode);
  configureClock();
};
configureClock();
setInterval(updateClock,1000);
document.addEventListener('visibilitychange',updateClock);

// A separate audio layer follows the dhun transport without restarting the music.
const birdButton = $('#birds');
const birds = new Audio('vrindavan-birds.mp3');
birds.loop = true;
let birdsEnabled = read('birds',true);
function syncBirds(){
  birdButton.setAttribute('aria-pressed',String(birdsEnabled));
  birdButton.title = birdsEnabled ? 'Turn bird sounds off' : 'Turn bird sounds on';
  birds.volume = volume.valueAsNumber / 100;
  birds.muted = !birds.volume || volume.valueAsNumber === 0;
  if(!birdsEnabled || flute.paused){
    birds.pause();
    return;
  }
  if(birds.paused) birds.play().catch(error=>{
    if(error.name==='NotAllowedError'){
      document.addEventListener('click',syncBirds,{once:true});
    }else if(error.name!=='AbortError'){
      birdButton.title='Bird sounds unavailable. Tap to retry.';
      birdButton.setAttribute('aria-pressed','false');
      birdsEnabled=false;
    }
  });
}
birdButton.onclick=()=>{
  birdsEnabled=!birdsEnabled;
  save('birds',birdsEnabled);
  syncBirds();
};
volume.addEventListener('input',syncBirds);
flute.addEventListener('playing',syncBirds);
flute.addEventListener('pause',syncBirds);
syncBirds();

const welcome = $('#welcome');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const colors=['#f3969f','#e88292','#ffbe9d','#ed9aa7'];
  const total=innerWidth<650?24:54;
  for(let i=0;i<total;i++){
    const petal=document.createElement('i');
    petal.style.left=((i+Math.random())*100/total)+'%';
    petal.style.opacity=.45+Math.random()*.45;
    petal.style.setProperty('--fall',(7+Math.random()*6)+'s');
    petal.style.setProperty('--turn',(1.6+Math.random()*2)+'s');
    petal.style.setProperty('--delay',(-Math.random()*14)+'s');
    petal.style.setProperty('--size',(7+Math.random()*11)+'px');
    petal.style.setProperty('--tint',colors[i%colors.length]);
    $('.petals').append(petal);
  }
}
const opening=new AbortController();
function closeWelcome(){
  opening.abort();
  welcome.remove();
}
for(const event of ['click','keydown','wheel','touchmove']){
  window.addEventListener(event,closeWelcome,{signal:opening.signal,passive:true});
}
welcome.addEventListener('animationend',event=>{
  if(event.animationName==='welcomeAway') closeWelcome();
});
setTimeout(closeWelcome,4500);

$('.grove').onclick=event=>{
  const expanded=$('#clock').classList.toggle('expanded');
  const button=event.currentTarget;
  button.setAttribute('aria-expanded',String(expanded));
  button.title=expanded?'Collapse illustrated clock':'Expand illustrated clock';
  button.setAttribute('aria-label',button.title);
};

const biographyButtons=document.querySelectorAll('.lifeLanguages button');
function setBiography(language){
  renderLife(language);
  const hindi=language==='hi';
  $('#lifeHindi').hidden=false;
  $('#lifeEnglish').hidden=true;
  biographyButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.lang===language)));
  for(const id of ['#lifeTitle','#lifeLabel','#lifeCaption']) $(id).lang=language;
  if(language==='ne'){
    $('#lifeTitle').textContent='श्री हित प्रेमानन्द गोविन्द शरणजी महाराज';
    $('#lifeLabel').textContent='जीवन परिचय';
    $('#lifeCaption').textContent='वृन्दावनमा सद्गुरु श्री हित गौराङ्गी शरणजी महाराज (बायाँ) र प्रेमानन्दजी महाराज (दायाँ)।';return;
  }
  $('#lifeTitle').textContent=hindi?'श्री हित प्रेमानंद गोविंद शरण जी महाराज':'Shri Premanand Ji Maharaj';
  $('#lifeLabel').textContent=hindi?'जीवन परिचय':'A life of devotion';
  $('#lifeCaption').textContent=hindi?'वृंदावन में अपने सद्गुरु श्री हित गौरांगी शरण जी महाराज (बाएँ) के साथ प्रेमानंद जी महाराज (दाएँ)।':'Guruji (right) with his teacher, Shri Hit Gaurangi Sharan Ji Maharaj (left), in Vrindavan.';
}
biographyButtons.forEach(button=>button.onclick=()=>{
  setBiography(button.lang);
  labelChapters();
});
setBiography(uiLang);
const chapters=[...document.querySelectorAll('#lifeHindi details')];
const allOpen=()=>chapters.every(chapter=>chapter.open);
function labelChapters(){
  $('#chapters').textContent=({en:['Open all chapters','Close all chapters'],ne:['सबै अध्याय खोल्नुहोस्','सबै अध्याय बन्द गर्नुहोस्'],hi:['सभी अध्याय खोलें','सभी अध्याय बंद करें']})[$('#lifeHindi').lang][Number(allOpen())];
}
chapters.forEach(chapter=>chapter.addEventListener('toggle',labelChapters));
$('#chapters').onclick=()=>{
  const open=!allOpen();
  chapters.forEach(chapter=>chapter.open=open);
  labelChapters();
};
labelChapters();
