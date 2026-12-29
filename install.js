(()=>{
  if(window.nativeApp)return;
  if(!('serviceWorker' in navigator) || location.protocol==='file:') return;
  const row=document.querySelector('.install-row');
  const promptButton=document.querySelector('#installNow');
  const retry=document.querySelector('#retryOffline');
  let pending;
  row.hidden=false;
  function installed(){
    document.querySelector('#installHelp span').textContent='Offline access';
    document.querySelector('#installSteps').hidden=true;
    promptButton.hidden=true;
  }
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone) installed();
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    pending=event;
    promptButton.hidden=false;
  });
  promptButton.onclick=async()=>{
    if(!pending) return;
    const event=pending;
    pending=null;
    promptButton.hidden=true;
    await event.prompt();
  };
  window.addEventListener('appinstalled',installed);
  function status(title,message,error=false){
    document.querySelector('#offlineState').textContent=title;
    document.querySelector('#offlineDetail').textContent=message;
    retry.hidden=!error;
  }
  async function setup(){
    status('Preparing offline access…','Keep this page open while the app saves the prayers, artwork and music (about 33 MB).');
    try{
      const registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
      const worker=registration.installing;
      if(worker && !registration.active){
        await new Promise((resolve,reject)=>{
          function check(){
            if(worker.state==='redundant') reject(new Error('Install failed'));
            if(worker.state==='activated') resolve();
          }
          worker.addEventListener('statechange',check);
          check();
        });
      }
      const active=await navigator.serviceWorker.ready;
      const channel=new MessageChannel();
      const ready=await new Promise(resolve=>{
        const timeout=setTimeout(()=>resolve(false),10000);
        channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data)};
        active.active.postMessage('verify',[channel.port2]);
      });
      if(!ready) throw new Error('Cache incomplete');
      status('Ready offline','Ready offline. Your prayers, reflections, meditation, journal, artwork and all seven dhuns are available on this device.');
    }catch{
      status('Offline setup incomplete','Reconnect to the internet, check free space and retry the download.',true);
    }
  }
  retry.onclick=setup;
  window.addEventListener('online',()=>{if(!retry.hidden) setup()});
  setup();
})();
