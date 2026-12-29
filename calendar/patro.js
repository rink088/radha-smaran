(()=>{
  const DAY=86400000;
  const cities={
    vri:{lat:27.58,lon:77.70,tz:'Asia/Kolkata',name:'वृन्दावन',zone:'IST'},
    ktm:{lat:27.7172,lon:85.324,tz:'Asia/Kathmandu',name:'काठमाडौं',zone:'NPT'}
  };
  let city=read('patroCity',clockMode==='local'?'ktm':clockMode);
  const months='वैशाख जेठ असार साउन भदौ असोज कात्तिक मंसिर पुस माघ फागुन चैत'.split(' ');
  const weekdays='आइतबार सोमबार मंगलबार बुधबार बिहीबार शुक्रबार शनिबार'.split(' ');
  const names='प्रतिपदा द्वितीया तृतीया चतुर्थी पञ्चमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी'.split(' ');
  const stars='अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा पूर्वाफाल्गुनी उत्तराफाल्गुनी हस्त चित्रा स्वाती विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढा उत्तराषाढा श्रवण धनिष्ठा शतभिषा पूर्वभाद्रपदा उत्तरभाद्रपदा रेवती'.split(' ');
  const yogas='विष्कम्भ प्रीति आयुष्मान् सौभाग्य शोभन अतिगण्ड सुकर्मा धृति शूल गण्ड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान् परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म इन्द्र वैधृति'.split(' ');
  const karanas='बव बालव कौलव तैतिल गर वणिज विष्टि'.split(' ');
  const festivals={
    '2026-04-14':'नेपाली नयाँ वर्ष','2026-05-01':'बुद्ध जयन्ती','2026-08-28':'जनै पूर्णिमा',
    '2026-09-04':'श्रीकृष्ण जन्माष्टमी','2026-09-14':'हरितालिका तीज','2026-09-19':'राधाष्टमी',
    '2026-10-11':'घटस्थापना','2026-10-17':'फूलपाती','2026-10-18':'महाअष्टमी',
    '2026-10-20':'महानवमी','2026-10-21':'विजया दशमी','2026-11-08':'लक्ष्मी पूजा',
    '2026-11-09':'गाई पूजा','2026-11-10':'गोवर्धन पूजा','2026-11-11':'भाइटीका','2026-11-15':'छठ पर्व',
    '2026-12-24':'योमरी पुन्हि','2026-12-30':'तमु ल्होसार','2027-01-15':'माघे सङ्क्रान्ति',
    '2027-02-11':'सरस्वती पूजा','2027-03-06':'महाशिवरात्रि','2027-03-21':'फागु पूर्णिमा'
  };
  const roman=new Map();
  function terms(words,latin){
    const values=latin.split(' ');
    words.forEach((word,i)=>roman.set(word,values[i]));
  }
  terms(months,'Baisakh Jestha Asar Shrawan Bhadra Ashwin Kartik Mangsir Poush Magh Falgun Chaitra');
  terms(weekdays,'Sunday Monday Tuesday Wednesday Thursday Friday Saturday');
  terms(names,'Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi');
  terms(stars,'Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushya Ashlesha Magha Purva-Phalguni Uttara-Phalguni Hasta Chitra Swati Vishakha Anuradha Jyeshtha Mula Purva-Ashadha Uttara-Ashadha Shravana Dhanishta Shatabhisha Purva-Bhadrapada Uttara-Bhadrapada Revati');
  terms(yogas,'Vishkambha Priti Ayushman Saubhagya Shobhana Atiganda Sukarma Dhriti Shula Ganda Vriddhi Dhruva Vyaghata Harshana Vajra Siddhi Vyatipata Variyan Parigha Shiva Siddha Sadhya Shubha Shukla Brahma Indra Vaidhriti');
  terms(karanas,'Bava Balava Kaulava Taitila Gara Vanija Vishti');
  terms('कृष्ण पूर्णिमा औँसी किंस्तुघ्न शकुनि चतुष्पद नाग'.split(' '),'Krishna Purnima Amavasya Kimstughna Shakuni Chatushpada Naga');
  const hi={औँसी:'अमावस्या',आइतबार:'रविवार',सोमबार:'सोमवार',मंगलबार:'मंगलवार',बुधबार:'बुधवार',बिहीबार:'गुरुवार',शुक्रबार:'शुक्रवार',शनिबार:'शनिवार','नेपाली नयाँ वर्ष':'नेपाली नव वर्ष','गाई पूजा':'गाय पूजा','माघे सङ्क्रान्ति':'मकर संक्रान्ति','फागु पूर्णिमा':'होली'};
  const tr=word=>say(roman.get(word)||word,hi[word]||word,word);
  const events='Nepali New Year|Buddha Jayanti|Janai Purnima|Krishna Janmashtami|Haritalika Teej|Radhashtami|Ghatasthapana|Phulpati|Maha Ashtami|Maha Navami|Vijaya Dashami|Lakshmi Puja|Gai Puja|Govardhan Puja|Bhai Tika|Chhath|Yomari Punhi|Tamu Lhosar|Maghe Sankranti|Saraswati Puja|Maha Shivaratri|Holi'.split('|');
  Object.keys(festivals).forEach((date,i)=>festivals[date]=say(events[i],tr(festivals[date]),festivals[date]));
  cities.vri.name=localText('Vrindavan');
  cities.ktm.name=localText('Kathmandu');
  const todayName=say('Today','आज'),tomorrow=say('Tomorrow','कल','भोलि');
  const digits=n=>!uiIndex?String(n):String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]);
  const iso=day=>new Date(day*DAY).toISOString().slice(0,10);
  const ad=(day,format)=>uiLang==="ne"?neDate(new Date(day*DAY),"UTC",format.month?"month":"short"):new Date(day*DAY).toLocaleDateString(uiIndex?uiLang:'en-GB',{timeZone:'UTC',...format});
  const weekday=day=>new Date(day*DAY).getUTCDay();
  const monthList=[];
  let start=Date.UTC(1943,3,14)/DAY;
  bsYears.forEach((year,y)=>year.forEach((length,m)=>{
    monthList.push({start,length,name:months[m],year:y+2000});
    start+=length;
  }));
  function miti(day){
    const index=monthList.findIndex(m=>day>=m.start&&day<m.start+m.length);
    if(index<0) return null;
    const month=monthList[index];
    const number=day-month.start+1;
    return {index,month,number,text:digits(number)+' '+tr(month.name)+' '+digits(month.year)};
  }
  function today(){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:cities[city].tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());
    const part=type=>Number(parts.find(p=>p.type===type).value);
    return Date.UTC(part('year'),part('month')-1,part('day'))/DAY;
  }
  const wrap=x=>(x%360+360)%360;
  const memo=new Map();
  function panchang(day){
    const key=city+day;
    if(memo.has(key)) return memo.get(key);
    const place=cities[city];
    const observer=new Astronomy.Observer(place.lat,place.lon,0);
    const event=direction=>Astronomy.SearchRiseSet(Astronomy.Body.Sun,observer,direction,new Date(day*DAY-6*3600000),1).date;
    const rise=event(1);
    const sun=Astronomy.SunPosition(rise).elon;
    const moon=Astronomy.EclipticGeoMoon(rise).lon;
    const angle=wrap(moon-sun);
    const t=Math.floor(angle/12),k=Math.floor(angle/6);
    // Approximate Lahiri offset at J2000 plus annual precession in degrees.
    const offset=23.8571+(rise.getTime()-Date.UTC(2000,0,1,12))/(DAY*365.2425)*50.29/3600;
    const time=d=>new Date(d.getTime()+30000).toLocaleTimeString(uiIndex?uiLang:'en-US',{timeZone:place.tz,hour:'numeric',minute:'2-digit'});
    const result={
      rise:time(rise),set:time(event(-1)),paksha:t<15?'शुक्ल':'कृष्ण',
      tithi:t===14?'पूर्णिमा':t===29?'औँसी':names[t%15],
      star:stars[Math.floor(wrap(moon-offset)*27/360)],
      yoga:yogas[Math.floor(wrap(moon+sun-2*offset)*27/360)],
      karana:k===0?'किंस्तुघ्न':k>=57?['शकुनि','चतुष्पद','नाग'][k-57]:karanas[(k-1)%7],
      mark:t%15===10?'◇':t===14?'○':t===29?'●':''
    };
    for(const key of ['tithi','paksha','star','yoga','karana'])result[key]=tr(result[key]);
    if(memo.size>400) memo.clear();
    memo.set(key,result);
    return result;
  }
  let selected=today(),current=selected;
  const options=[...document.querySelectorAll('#reminders input')];
  const enabled=()=>options.filter(o=>o.checked).map(o=>o.value);
  function occasion(day,types){
    const result=[];
    const lunar=panchang(day);
    if(types.includes('ek')&&lunar.mark==='◇') result.push(lunar.paksha+' '+tr('एकादशी'));
    if(types.includes('full')&&lunar.mark==='○') result.push(tr('पूर्णिमा'));
    if(types.includes('fest')&&festivals[iso(day)]) result.push(festivals[iso(day)]);
    return result.join(' · ');
  }
  function notices(){
    const types=enabled();
    $('#soon').textContent=[todayName,tomorrow].map((label,i)=>{
      const name=occasion(current+i,types);
      return name?label+' · '+name:'';
    }).filter(Boolean).join('  /  ');
    $('#exportDates').disabled=!types.length;
    $('#exportStatus').textContent='';
    $('#reminderCity').textContent=cities[city].name;
  }
  const saved=read('holyDates',['ek','full','fest']);
  options.forEach(o=>{
    o.checked=saved.includes(o.value);
    o.onchange=()=>{save('holyDates',enabled());notices()};
  });
  // Fold iCalendar lines by UTF-8 octets, keeping Devanagari characters intact.
  function fold(line){
    const encoder=new TextEncoder();
    let size=0,out='';
    for(const ch of line){
      const bytes=encoder.encode(ch).length;
      if(size+bytes>75){out+='\r\n ';size=1}
      size+=bytes;
      out+=ch;
    }
    return out;
  }
  $('#exportDates').onclick=()=>{
    const types=enabled(),first=today();
    const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Radha Smaran//Patro//NE','CALSCALE:GREGORIAN'];
    let count=0;
    for(let day=first;day<first+365;day++){
      const title=occasion(day,types);
      if(!title) continue;
      const date=iso(day).replaceAll('-','');
      lines.push('BEGIN:VEVENT','UID:'+city+'-'+date+'@rink088.github.io','DTSTAMP:'+stamp,
        'DTSTART:'+date+'T080000','DTEND:'+date+'T081500','TRANSP:TRANSPARENT',
        'SUMMARY:'+title+' · Radha Smaran','DESCRIPTION:'+cities[city].name+say(' · Sunrise tithi or selected Nepal festival. Check local fasting dates.',' · सूर्योदय की तिथि या नेपाली पर्व। व्रत स्थानीय पंचांग से जाँचें।',' · सूर्योदयको तिथि वा नेपाली पर्व। व्रत स्थानीय पात्रोमा हेर्नुहोस्।'));
      for(const [when,label] of [['-P1D',tomorrow],['PT0S',todayName]]){
        lines.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:'+when,'DESCRIPTION:'+label+' · '+title,'END:VALARM');
      }
      lines.push('END:VEVENT');
      count++;
    }
    if(!count){$('#exportStatus').textContent='No selected dates in the next 365 days.';return}
    lines.push('END:VCALENDAR','');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}));
    link.download='Radha-Smaran-'+city+'-'+iso(first)+'.ics';
    $('#reminders').append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    $('#exportStatus').textContent=count+' dates prepared. Import the .ics file once into your calendar and check both alerts.';
  };
  function summary(){
    notices();
    const bs=miti(current);
    $('#miti').textContent=bs?bs.text:'नेपाली पात्रो';
    const info=panchang(current);
    $('#lunarNow').textContent=cities[city].name+' · '+info.paksha+' '+info.tithi;
  }
  for(const word of say('Sun Mon Tue Wed Thu Fri Sat','रवि सोम मंगल बुध गुरु शुक्र शनि','आइत सोम मंगल बुध बिही शुक्र शनि').split(' ')){
    const span=document.createElement('span');
    span.textContent=word;
    $('#week').append(span);
  }
  const bsLabel=say('BS','वि.सं.','वि.सं.'),adLabel=say('AD','ई.','ई.सं.');
  $('#bsKey').textContent=say('BS · Bikram Sambat','वि.सं. · विक्रम संवत','वि.सं. · विक्रम संवत्');
  $('#adKey').textContent=say('AD · Gregorian','ई. · ग्रेगोरियन','ई.सं. · इस्वी संवत्');
  const shortMonths=say('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec','जन फ़र मार्च अप्रै मई जून जुल अग सित अक्त नव दिस','जन फेब मार्च अप्र मे जुन जुल अग सेप अक्ट नोभ डिस').split(' ');
  const rangeMessage=document.createElement('p');
  rangeMessage.hidden=true;
  rangeMessage.textContent=say('Calendar available for BS 2000–2090.','कैलेंडर वि.सं. २०००–२०९० के लिए उपलब्ध है।','पात्रो वि.सं. २०००–२०९० का लागि उपलब्ध छ।');
  $('#patro .patroBody').before(rangeMessage);
  function display(){
    const bs=miti(selected);
    rangeMessage.hidden=!!bs;
    $('#patro .patroBody').hidden=!bs;
    if(!bs)return;
    const {month,index}=bs;
    document.querySelectorAll('[data-city]').forEach(b=>b.setAttribute('aria-pressed',String(city===b.dataset.city)));
    $('#prevBs').disabled=index===0;
    $('#nextBs').disabled=index===monthList.length-1;
    $('#bsTitle').textContent=tr(month.name)+' '+digits(month.year)+' '+bsLabel;
    $('#adRange').textContent=ad(month.start,{month:'short',year:'numeric'})+' – '+ad(month.start+month.length-1,{month:'short',year:'numeric'})+' '+adLabel;
    const grid=$('#bsGrid');
    grid.replaceChildren();
    for(let i=0;i<month.length;i++){
      const day=month.start+i;
      const button=document.createElement('button');
      const item=panchang(day);
      const marks=item.mark+(festivals[iso(day)]?'✦':'');
      if(!i) button.style.gridColumnStart=weekday(day)+1;
      if(weekday(day)===6) button.classList.add('saturday');
      if(day===current) button.setAttribute('aria-current','date');
      button.setAttribute('aria-pressed',String(day===selected));
      button.setAttribute('aria-label',bsLabel+' '+digits(i+1)+' '+tr(month.name)+' '+digits(month.year)+', '+adLabel+' '+iso(day)+', '+item.tithi);
      const gregorian=new Date(day*DAY),d=gregorian.getUTCDate();
      const sub=d+((i===0||d===1)?' '+shortMonths[gregorian.getUTCMonth()]:'');
      button.innerHTML='<b>'+digits(i+1)+'</b><span>'+sub+'</span><i>'+marks+'</i>';
      button.title=button.getAttribute('aria-label');
      button.onclick=()=>{
        selected=day;
        grid.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
        button.setAttribute('aria-pressed','true');
        details();
      };
      grid.append(button);
    }
    details();
  }
  function details(){
    const data=panchang(selected),place=cities[city];
    $('#dailyPatro .label').textContent=selected===current?'आजको पञ्चाङ्ग':say('Daily Panchang','दैनिक पंचांग','दैनिक पञ्चाङ्ग');
    $('#chosenBs').textContent=miti(selected).text+' '+bsLabel+' · '+tr(weekdays[weekday(selected)]);
    $('#chosenAd').textContent=ad(selected,{dateStyle:'medium'})+' '+adLabel+' · '+place.zone;
    const event=festivals[iso(selected)];
    $('#festival').textContent=event?'✦ '+event+say(' · Nepal',' · नेपाल'):'';
    $('#rise').textContent=data.rise;
    $('#set').textContent=data.set;
    $('#limbs').replaceChildren();
    for(const [label,value] of [['पक्ष · Paksha',data.paksha],['तिथि · Tithi',data.tithi],['नक्षत्र · Nakshatra',data.star],['योग · Yoga',data.yoga],['करण · Karana',data.karana]]){
      const term=document.createElement('dt'),desc=document.createElement('dd');
      term.textContent=label.split(' · ')[uiIndex?0:1];
      desc.textContent=value;
      desc.lang=uiLang;
      $('#limbs').append(term,desc);
    }
  }
  function move(step){
    const bs=miti(selected),other=monthList[bs.index+step];
    if(other){selected=other.start+Math.min(bs.number,other.length)-1;display()}
  }
  function sync(force=false){
    const date=today();
    if(!force&&date===current) return;
    if(selected===current) selected=date;
    current=date;
    summary();
    if(!$('#patro').hidden) display();
  }
  document.querySelectorAll('[data-city]').forEach(b=>b.onclick=()=>{
    city=b.dataset.city;
    if(clockMode!=='local'){
      clockMode=city;
      save('clockMode',city);
      configureClock();
    }
    save('patroCity',city);
    sync(true);
  });
  $('#zoneSwitch').addEventListener('click',()=>{
    if(clockMode!=='local'){city=clockMode;save('patroCity',city)}
    sync(true);
  });
  window.addEventListener('showPatro',()=>{
    current=selected=today();
    display();
    $('#patro').scrollTop=0;
  });
  $('#prevBs').onclick=()=>move(-1);
  $('#nextBs').onclick=()=>move(1);
  $('#bsToday').onclick=()=>{selected=today();display()};
  summary();
  setInterval(()=>sync(),10000);
  document.addEventListener('visibilitychange',()=>sync());
})();
