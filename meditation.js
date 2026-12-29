// Reuse the site player so the session and the page never play competing dhuns.
const meditation = $('#meditation');
const lengthButtons = [...meditation.querySelectorAll('[data-minutes]')];
const soundMenu = $('#medSound');
for(const option of track.options) soundMenu.add(option.cloneNode(true));
const timerText = $('#elapsed');
const session = $('#session');
const endSession = $('#endSession');
const statusLine = $('#medStatus');
let minutes = read('medMinutes',10);
let phase = 'ready', startedAt, accumulated, ticker, previous;
function selectMinutes(value){
  minutes=value;
  save('medMinutes',minutes);
  for(const button of lengthButtons) button.setAttribute('aria-pressed',String(+button.dataset.minutes===minutes));
}
lengthButtons.forEach(button=>button.onclick=()=>selectMinutes(+button.dataset.minutes));
function sessionAudio(){
  const source=audioSource(soundMenu.value);
  if(phase!=='running' || !source){
    flute.pause();
    return;
  }
  if(flute.getAttribute('src')!==source) flute.src=source;
  flute.play().catch(error=>{
    if(error.name!=='AbortError' && phase==='running') statusLine.textContent='Audio unavailable. You can continue in silence.';
  });
}
function updateTimer(){
  const elapsed=accumulated+(phase==='running'?Date.now()-startedAt:0);
  const seconds=minutes ? Math.max(0,minutes*60-Math.floor(elapsed/1000)) : Math.floor(elapsed/1000);
  timerText.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  if(minutes && !seconds && phase==='running') finishSession();
}
function displaySession(next){
  phase=next;
  meditation.dataset.phase=phase;
  const active=phase==='running'||phase==='paused';
  $('.durations').hidden=active;
  timerText.hidden=!active;
  endSession.hidden=!active;
  session.textContent={ready:'Start meditation',running:'Pause',paused:'Resume',done:'Begin again'}[phase];
  statusLine.textContent={ready:'Settle in and breathe at your own pace.',running:'Let the name of Radha rest in your heart.',paused:'Meditation paused',done:'Session complete. Radhe Radhe.'}[phase];
  clearInterval(ticker);
  sessionAudio();
  if(phase==='running'){
    startedAt=Date.now();
    ticker=setInterval(updateTimer,250);
    updateTimer();
  }
}
function finishSession(){
  displaySession('done');
  session.focus({preventScroll:true});
}
session.onclick=()=>{
  if(phase==='running'){
    accumulated+=Date.now()-startedAt;
    displaySession('paused');
  }else{
    if(phase!=='paused') accumulated=0;
    displaySession('running');
  }
};
soundMenu.onchange=sessionAudio;
endSession.onclick=finishSession;
document.querySelectorAll('.meditate').forEach(button=>button.onclick=()=>{
  previous={playing:!flute.paused,time:flute.currentTime,river:audio?.state==='running'};
  if(previous.river) audio.suspend();
  soundMenu.value=track.value;
  selectMinutes(minutes);
  displaySession('ready');
  meditation.showModal();
});
meditation.addEventListener('close',()=>{
  clearInterval(ticker);
  phase='ready';
  flute.pause();
  const source=audioSource(track.value);
  if(!source)return;
  if(flute.getAttribute('src')!==source){
    flute.src=source;
    flute.currentTime=previous.time;
  }
  if(previous.playing) flute.play().catch(updateMusicButton);
  if(previous.river) audio.resume();
});
