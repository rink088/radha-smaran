(()=>{
  document.documentElement.lang=uiLang;
  document.title=say('Radha Smaran · Daily devotion','राधा स्मरण · दैनिक भक्ति','राधा स्मरण · दैनिक भक्ति');
  $('#quickLang').value=uiLang;
  $('#quickLang').onchange=e=>{
    const profile=read('profile',{goal:108,name:'',deity:'Radha Krishna',favourite:''});
    if(save('profile',{...profile,lang:e.target.value}))location.reload();
    else alert(localText('Could not save on this device.'));
  };
  $('.patroNotes p:last-child').hidden=uiLang!=='ne';
  if(uiIndex){
    const names='राधावल्लभ श्री हरिवंश|हनुमान चालीसा|शिव ताण्डव स्तोत्र|राधा नाम|राधा कृष्ण|हरे कृष्ण महामन्त्र|पञ्चाक्षर|ॐ नमः शिवाय|महामृत्युञ्जय|महादेव|शम्भु|हनुमान मन्त्र|बजरङ्ग बली|मारुति प्रणाम|राधे राधे|राधे श्याम|श्री राधिका|बाँके बिहारी|गोविन्द नाम|गोपाल|कृष्ण मन्त्र|दामोदर|कृष्ण शरणम्|राम नाम|सीता राम|श्री राम जय राम|रघुनाथ|वासुदेव मन्त्र|नारायण मन्त्र|विष्णु|हरि ॐ|दुर्गा|महालक्ष्मी|सरस्वती|काली|पार्वती|सर्व मङ्गल|गणपति मन्त्र|वक्रतुण्ड|गणेश|ॐ|गायत्री मन्त्र|सूर्य|गुरु वन्दना|शान्ति|असतो मा|सर्वे भवन्तु सुखिनः'.split('|');
    names.forEach((name,i)=>{const key=practices[i][2];wordsByLanguage[key]=[key,name,name]});
    for(const [k,v] of Object.entries({Hanuman:'हनुमान',Shiva:'शिव','Ram & Vishnu':say('','राम और विष्णु','राम र विष्णु'),Devi:'देवी',Ganesh:'गणेश',Prayers:say('','प्रार्थनाएँ','प्रार्थना')}))wordsByLanguage[k]=[k,v,v];
  }
  // Only translate interface text, never the user's writing or original scriptures.
  const skip='#entries,#practiceName,#myName,#lifeHindi,#lifeEnglish,#lifeCaption,#lifeTitle,#lifeLabel,#chant,#japa h2,#verses p,#verses div[lang],#greet,textarea,script,style,#navigation,#language,#quickLang,.lifeLanguages,.teaching blockquote';
  function translate(node){
    if(!node.parentElement||node.parentElement.closest(skip))return;
    if(node.nodeType===3){
      const original=node.data.trim(),key=original.replace(/\s+/g,' ');
      const value=localText(key);
      if(value!==key)node.data=node.data.replace(original,value);
    }else if(node.nodeType===1){
      for(const attr of ['aria-label','title','placeholder','alt']){
        const key=node.getAttribute(attr);
        if(key&&localText(key)!==key)node.setAttribute(attr,localText(key));
      }
      node.childNodes.forEach(translate);
    }
  }
  translate(document.body);
  $("#meaning").textContent=shortMeaning(mantra.value);
  new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='attributes'){
        const key=r.target.getAttribute(r.attributeName);
        if(key&&key!==localText(key))r.target.setAttribute(r.attributeName,localText(key));
      }else r.addedNodes.forEach(translate);
    }
  }).observe(document.body,{subtree:true,childList:true,attributeFilter:['aria-label','title','placeholder','alt']});
})();
