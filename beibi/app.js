/* Beibi-intel: what it is like in San Francisco right now, next to home.
   Plain JS, no dependencies. Clocks come from the browser, weather and sun
   times from Open-Meteo (free, no key, allows browser requests). */
(function(){
  var MIN=60000, HOUR=3600000, DAY=86400000;
  // off, rise and set are fallbacks for December, used only until the weather service answers.
  var P={
    sf:{tz:'America/Los_Angeles',lat:37.7749,lon:-122.4194,off:-8,rise:[7,11],set:[16,51]},
    home:{tz:'Europe/Oslo',lat:59.9139,lon:10.7522,off:1,rise:[9,0],set:[15,15]}
  };
  var SKY={day:'#fbf4e4',dusk:'#ffc7d9',night:'#1c1836'};
  var lang='no', wx={sf:null,home:null}, wxAt=0, wxTried=false;
  try{ lang=localStorage.getItem('beibi-lang')||'no'; }catch(e){}
  if(lang!=='no'&&lang!=='en') lang='no';

  var T={
    no:{
      loc:'nb-NO',tag:'Beibi-intel · San Francisco',song:'Sett på sangen',songs:'deLillos på YouTube Music',
      head:'Min <em>beibi</em> er i San Francisco',there:'Hos beibi',home:'Hjemme',
      callT:'Kan vi ringe?',wxT:'Været hos beibi nå',jackT:'Jakke-o-meter',sunT:'Dagslys i dag',fcT:'De neste dagene i San Francisco',
      f1:'Vær, temperatur og soltider kommer fra',f1b:', og hentes på nytt hvert kvarter.',f2:'Med et kjærlig nikk til deLillos.',f4:'En Butter Bot fra',
      pill:['Natt hos beibi','Morgen hos beibi','Formiddag hos beibi','Lunsjtid hos beibi','Ettermiddag hos beibi','Kveld hos beibi','Sent hos beibi'],
      sub:['Beibi sover, forhåpentligvis. Jetlag kan ha andre planer.','Morgen ved bukta. Første kaffe er trolig på vei.','Formiddag i San Francisco. Tåka letter, eller later som.','Lunsjtid. Kanskje en burrito i Mission.','Ettermiddag i bakkene. Byen er bratt, og beina merker det.','Kveld ved Stillehavet, med noe godt på tallerkenen.','Sent hos beibi. Snart natta.'],
      behind:function(h){return h===0?'Beibi og vi har samme klokkeslett':'Beibi ligger '+Math.abs(h)+' timer '+(h>0?'bak':'foran')+' oss';},
      callYes:'Ja, ring nå!',callSleep:'Vent litt. Beibi sover.',callSoon:'Snart. Beibi våkner.',callLate:'Litt sent hos beibi nå.',callHome:'Hjemme er det natt. Send en melding.',
      callUntil:function(a,b){return 'Vinduet er åpent til kl. '+a+' i Oslo ('+b+' i San Francisco).';},
      callNext:function(a,b,d){return 'Neste vindu åpner kl. '+a+' i Oslo ('+b+' i San Francisco), om '+d+'.';},
      wx:{clear:'Klart',mostly:'Stort sett klart',partly:'Delvis skyet',cloud:'Overskyet',fog:'Tåke',drizzle:'Yr',rain:'Regn',snow:'Snø',showers:'Regnbyger',storm:'Torden'},
      feels:function(a,w,h){return 'Føles som '+a+'°, vind '+w+' m/s, luftfuktighet '+h+' %';},
      cmp:function(d){return d===0?'Akkurat like varmt som i Oslo.':Math.abs(d)+(Math.abs(d)===1?' grad ':' grader ')+(d>0?'varmere':'kaldere')+' enn i Oslo.';},
      jack:{rain:['Regnjakke','Det regner, eller kommer til å gjøre det.'],fog:['Lag på lag','Tåka er inne, og den biter mer enn gradestokken sier.'],hot:['T-skjorte holder','Varmt nok til å la jakka ligge.'],mild:['Lett jakke','Fint i sola, friskt i skyggen.'],cool:['Jakke, og et lag til','Typisk San Francisco: ta med mer enn du tror.'],cold:['Jakke og skjerf','Kaldt til California å være.']},
      sunMore:function(d){return 'Beibi har '+d+' mer dagslys enn Oslo';},sunLess:function(d){return 'Beibi har '+d+' mindre dagslys enn Oslo';},
      sunLine:function(a,b,d){return 'Sol opp '+a+', ned '+b+' · '+d;},
      today:'I dag',rain:function(p){return p+' %';},osl:function(t){return 'Oslo '+t+'°';},
      fcNote:'Høyeste og laveste temperatur, sjanse for regn i prosent, og Oslo til sammenligning.',
      noWx:'Fikk ikke tak i været',noWxSub:'Klokkene går uansett. Prøver igjen om litt.',
      stamp:function(c){return 'Sist hentet kl. '+c+'.';},h_:' t ',m_:' min'
    },
    en:{
      loc:'en-GB',tag:'Baby intel · San Francisco',song:'Put the song on',songs:'deLillos on YouTube Music',
      head:'My <em>baby</em> is in San Francisco',there:'With baby',home:'At home',
      callT:'Can we call?',wxT:'Weather with baby now',jackT:'Jacket-o-meter',sunT:'Daylight today',fcT:'The next days in San Francisco',
      f1:'Weather, temperature and sun times come from',f1b:', refreshed every quarter of an hour.',f2:'With a fond nod to deLillos and "Min beibi dro avsted".',f4:'A Butter Bot from',
      pill:['Night with baby','Morning with baby','Late morning with baby','Lunchtime with baby','Afternoon with baby','Evening with baby','Late with baby'],
      sub:['Baby is asleep, hopefully. Jet lag may have other plans.','Morning by the bay. The first coffee is probably on its way.','Late morning in San Francisco. The fog is lifting, or pretending to.','Lunchtime. Possibly a burrito in the Mission.','Afternoon on the hills. The city is steep, and the legs can tell.','Evening by the Pacific, with something good on the plate.','Late with baby. Nearly bedtime.'],
      behind:function(h){return h===0?'Baby and home are on the same time':'Baby is '+Math.abs(h)+' hours '+(h>0?'behind':'ahead of')+' home';},
      callYes:'Yes, call now!',callSleep:'Hold on. Baby is asleep.',callSoon:'Soon. Baby is waking up.',callLate:'A bit late for baby now.',callHome:'It is night at home. Send a message.',
      callUntil:function(a,b){return 'The window is open until '+a+' in Oslo ('+b+' in San Francisco).';},
      callNext:function(a,b,d){return 'The next window opens at '+a+' in Oslo ('+b+' in San Francisco), in '+d+'.';},
      wx:{clear:'Clear',mostly:'Mostly clear',partly:'Partly cloudy',cloud:'Overcast',fog:'Fog',drizzle:'Drizzle',rain:'Rain',snow:'Snow',showers:'Showers',storm:'Thunder'},
      feels:function(a,w,h){return 'Feels like '+a+'°, wind '+w+' m/s, humidity '+h+'%';},
      cmp:function(d){return d===0?'Exactly as warm as Oslo.':Math.abs(d)+(Math.abs(d)===1?' degree ':' degrees ')+(d>0?'warmer':'colder')+' than Oslo.';},
      jack:{rain:['Rain jacket','It is raining, or about to.'],fog:['Layers on layers','The fog is in, and it bites harder than the thermometer says.'],hot:['A T-shirt will do','Warm enough to leave the jacket behind.'],mild:['Light jacket','Lovely in the sun, brisk in the shade.'],cool:['Jacket, plus one more layer','Classic San Francisco: bring more than you think.'],cold:['Jacket and scarf','Cold, for California.']},
      sunMore:function(d){return 'Baby gets '+d+' more daylight than Oslo';},sunLess:function(d){return 'Baby gets '+d+' less daylight than Oslo';},
      sunLine:function(a,b,d){return 'Sun up '+a+', down '+b+' · '+d;},
      today:'Today',rain:function(p){return p+'%';},osl:function(t){return 'Oslo '+t+'°';},
      fcNote:'Highest and lowest temperature, chance of rain in per cent, and Oslo for comparison.',
      noWx:'Could not reach the weather',noWxSub:'The clocks keep going anyway. Trying again shortly.',
      stamp:function(c){return 'Last fetched at '+c+'.';},h_:' h ',m_:' min'
    }
  };

  var $=function(id){return document.getElementById(id);};
  function num(x){return typeof x==='number'&&isFinite(x)?x:null;}
  function deg(x){var r=Math.round(x); return (r<0?'−':'')+Math.abs(r);}
  // Wall-clock time in a zone, as a timestamp read with the UTC getters.
  function wall(ts,tz){
    var o={}; new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
      .formatToParts(ts).forEach(function(p){o[p.type]=parseInt(p.value,10);});
    return Date.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute);
  }
  function hourIn(ts,tz){var w=new Date(wall(ts,tz)); return w.getUTCHours()+w.getUTCMinutes()/60;}
  function clock(ts,tz){return new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:tz}).format(ts);}
  function dur(ms,t){var m=Math.max(0,Math.round(ms/MIN)), h=Math.floor(m/60); return h>0?h+t.h_+String(m%60).padStart(2,'0')+t.m_:m+t.m_;}

  /* ---- weather ---- */
  function kind(code){
    if(code===0) return 'clear'; if(code===1) return 'mostly'; if(code===2) return 'partly'; if(code===3) return 'cloud';
    if(code===45||code===48) return 'fog'; if(code>=51&&code<=57) return 'drizzle'; if(code>=61&&code<=67) return 'rain';
    if((code>=71&&code<=77)||code===85||code===86) return 'snow'; if(code>=80&&code<=82) return 'showers'; if(code>=95) return 'storm';
    return 'cloud';
  }
  var ICON={clear:'sun',mostly:'sun',partly:'part',cloud:'cloud',fog:'fog',drizzle:'rain',rain:'rain',showers:'rain',snow:'snow',storm:'storm'};
  function parseWx(j){
    if(!j||!j.current||!j.daily||num(j.current.temperature_2m)===null||num(j.utc_offset_seconds)===null) return null;
    var c=j.current, d=j.daily, off=j.utc_offset_seconds*1000, days=[];
    var inst=function(s){var v=Date.parse(String(s)+':00Z'); return isFinite(v)?v-off:null;};
    for(var i=0;i<(d.time||[]).length;i++){
      days.push({date:String(d.time[i]),code:num((d.weather_code||[])[i]),hi:num((d.temperature_2m_max||[])[i]),lo:num((d.temperature_2m_min||[])[i]),
        rain:num((d.precipitation_probability_max||[])[i]),rise:inst((d.sunrise||[])[i]),set:inst((d.sunset||[])[i]),light:num((d.daylight_duration||[])[i])});
    }
    return {temp:c.temperature_2m,feels:num(c.apparent_temperature),hum:num(c.relative_humidity_2m),code:num(c.weather_code),wind:num(c.wind_speed_10m),days:days};
  }
  function url(p){
    return 'https://api.open-meteo.com/v1/forecast?latitude='+p.lat+'&longitude='+p.lon+
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m'+
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,daylight_duration'+
      '&timezone=auto&forecast_days=6&wind_speed_unit=ms';
  }
  function loadWx(){
    var get=function(k){return fetch(url(P[k])).then(function(r){if(!r.ok) throw 0; return r.json();}).then(function(j){var w=parseWx(j); if(w) wx[k]=w; return !!w;}).catch(function(){return false;});};
    Promise.all([get('sf'),get('home')]).then(function(ok){ wxTried=true; if(ok[0]) wxAt=Date.now(); renderWx(); render(); });
  }

  /* ---- sun and sky ---- */
  function sunTimes(k,now){
    var w=wx[k], best=null;
    if(w) w.days.forEach(function(d){ if(d.rise&&d.set){ var gap=Math.abs(now-(d.rise+d.set)/2); if(!best||gap<best.gap) best={rise:d.rise,set:d.set,gap:gap}; } });
    if(best&&best.gap<18*HOUR) return best;
    var p=P[k], start=Math.floor((now+p.off*HOUR)/DAY)*DAY-p.off*HOUR;
    return {rise:start+p.rise[0]*HOUR+p.rise[1]*MIN,set:start+p.set[0]*HOUR+p.set[1]*MIN};
  }
  function paintSky(k,now){
    var el=$('sky-'+k), s=sunTimes(k,now), light=s.set-s.rise, dark=DAY-light, isDay=now>=s.rise&&now<s.set, p, mode;
    if(isDay){ p=(now-s.rise)/light; mode=(now-s.rise<35*MIN||s.set-now<35*MIN)?'dusk':'day'; }
    else { p=now<s.rise?1-(s.rise-now)/dark:(now-s.set)/dark; mode=((now<s.rise&&s.rise-now<35*MIN)||(now>=s.set&&now-s.set<35*MIN))?'dusk':'night'; }
    p=Math.max(0,Math.min(1,p));
    var cx=30+240*p, cy=150-Math.sin(Math.PI*p)*112, orb=el.querySelector('.s-orb'), bite=el.querySelector('.s-bite');
    el.querySelector('.s-sky').setAttribute('fill',SKY[mode]);
    el.querySelector('.s-stars').setAttribute('opacity',mode==='night'?'1':'0');
    orb.setAttribute('cx',cx.toFixed(1)); orb.setAttribute('cy',cy.toFixed(1)); orb.setAttribute('fill',isDay?'#ffc94a':'#fffdf6');
    bite.setAttribute('cx',(cx+9).toFixed(1)); bite.setAttribute('cy',(cy-5).toFixed(1)); bite.setAttribute('fill',SKY[mode]); bite.setAttribute('opacity',isDay?'0':'1');
  }

  /* ---- calling window: 08 to 22 in both places ---- */
  function awake(ts,tz){var h=hourIn(ts,tz); return h>=8&&h<22;}
  function both(ts){return awake(ts,P.sf.tz)&&awake(ts,P.home.tz);}
  function callInfo(now){
    var ok=both(now), step=5*MIN, t0=Math.ceil(now/step)*step, i;
    for(i=0;i<600;i++){ if(both(t0+i*step)!==ok) return {ok:ok,at:t0+i*step}; }
    return {ok:ok,at:null};
  }

  function staticText(){
    var t=T[lang];
    document.documentElement.lang=lang==='no'?'nb':'en';
    document.querySelectorAll('[data-i18n]').forEach(function(el){var k=el.getAttribute('data-i18n'); if(typeof t[k]==='string') el.textContent=t[k];});
    $('headline').innerHTML=t.head;
    $('lang-no').setAttribute('aria-pressed',String(lang==='no'));
    $('lang-en').setAttribute('aria-pressed',String(lang==='en'));
  }
  function render(){
    var t=T[lang], now=Date.now(), h=hourIn(now,P.sf.tz);
    var slot=h<6?0:h<9?1:h<12?2:h<14?3:h<18?4:h<22?5:6;
    $('pill').textContent=t.pill[slot]; $('subline').textContent=t.sub[slot];
    ['sf','home'].forEach(function(k){
      var tz=P[k].tz;
      $(k+'-clock').textContent=clock(now,tz);
      $(k+'-date').textContent=new Intl.DateTimeFormat(t.loc,{weekday:'long',day:'numeric',month:'long',timeZone:tz}).format(now);
      paintSky(k,now);
    });
    $('behind').textContent=t.behind(Math.round((wall(now,P.home.tz)-wall(now,P.sf.tz))/HOUR));

    var c=callInfo(now), box=$('call'), big, sub='';
    if(c.ok) big=t.callYes;
    else if(h>=6&&h<8) big=t.callSoon;
    else if(h<6||h>=23) big=t.callSleep;
    else if(h>=22) big=t.callLate;
    else big=t.callHome;
    if(c.at) sub=c.ok?t.callUntil(clock(c.at,P.home.tz),clock(c.at,P.sf.tz)):t.callNext(clock(c.at,P.home.tz),clock(c.at,P.sf.tz),dur(c.at-now,t));
    box.className=c.ok?'call yes':'call';
    if($('call-big').textContent!==big) $('call-big').textContent=big;
    if($('call-sub').textContent!==sub) $('call-sub').textContent=sub;
  }
  function renderWx(){
    var t=T[lang], s=wx.sf, o=wx.home, now=Date.now();
    ['sf','home'].forEach(function(k){
      var w=wx[k], el=$(k+'-temp'); el.textContent='';
      if(!w){ el.innerHTML='&nbsp;'; return; }
      el.appendChild(document.createTextNode(deg(w.temp)+'° '));
      var sp=document.createElement('span'); sp.textContent=w.code===null?'':t.wx[kind(w.code)]; el.appendChild(sp);
    });
    if(!s){
      if(wxTried){ $('wx-big').textContent=t.noWx; $('wx-sub').textContent=t.noWxSub; $('wx-cmp').textContent=''; $('jack-big').textContent='?'; $('jack-sub').textContent=t.noWxSub; }
      return;
    }
    var k=kind(s.code===null?3:s.code), feels=s.feels===null?s.temp:s.feels;
    $('wx-big').textContent=deg(s.temp)+'° · '+t.wx[k];
    $('wx-sub').textContent=t.feels(deg(feels),s.wind===null?'?':Math.round(s.wind),s.hum===null?'?':Math.round(s.hum));
    $('wx-cmp').textContent=o?t.cmp(Math.round(s.temp)-Math.round(o.temp)):'';

    var today=s.days[0]||{}, wet=k==='rain'||k==='drizzle'||k==='showers'||k==='storm'||(today.rain!==null&&today.rain>=60);
    var j=wet?'rain':k==='fog'?'fog':feels>=20?'hot':feels>=15?'mild':feels>=10?'cool':'cold';
    $('jack-big').textContent=t.jack[j][0]; $('jack-sub').textContent=t.jack[j][1];

    var line=function(key,w){
      var d=w&&w.days[0]; if(!d||!d.rise||!d.set) return null;
      var tz=P[key].tz, light=d.light!==null?d.light*1000:d.set-d.rise, r=hourIn(d.rise,tz), e=hourIn(d.set,tz), bar=$('sun-'+key+'-bar');
      $('sun-'+key).textContent=t.sunLine(clock(d.rise,tz),clock(d.set,tz),dur(light,t));
      bar.style.marginLeft=(r/24*100).toFixed(1)+'%'; bar.style.width=(Math.max(0,e-r)/24*100).toFixed(1)+'%';
      return light;
    };
    var ls=line('sf',s), lo=line('home',o);
    if(ls!==null&&lo!==null) $('sun-big').textContent=ls>=lo?t.sunMore(dur(ls-lo,t)):t.sunLess(dur(lo-ls,t));

    var list=$('days'), byDate={}; list.textContent='';
    if(o) o.days.forEach(function(d){byDate[d.date]=d;});
    s.days.slice(0,5).forEach(function(d,i){
      if(d.hi===null) return;
      var li=document.createElement('li'), add=function(cls,txt){var e=document.createElement('span'); e.className=cls; e.textContent=txt; li.appendChild(e);};
      var noon=Date.parse(d.date+'T12:00:00Z');
      add('d',i===0?t.today:new Intl.DateTimeFormat(t.loc,{weekday:'short',timeZone:'UTC'}).format(noon));
      var svg=document.createElementNS('http://www.w3.org/2000/svg','svg'), use=document.createElementNS('http://www.w3.org/2000/svg','use');
      svg.setAttribute('viewBox','0 0 40 40'); svg.setAttribute('role','img'); svg.setAttribute('aria-label',t.wx[kind(d.code===null?3:d.code)]);
      use.setAttribute('href','#ic-'+ICON[kind(d.code===null?3:d.code)]); svg.appendChild(use); li.appendChild(svg);
      add('hi',deg(d.hi)+'°'); if(d.lo!==null) add('lo',deg(d.lo)+'°');
      if(d.rain!==null) add('rain',t.rain(Math.round(d.rain)));
      if(byDate[d.date]&&byDate[d.date].hi!==null) add('osl',t.osl(deg(byDate[d.date].hi)));
      list.appendChild(li);
    });
    $('fc-note').textContent=t.fcNote;
    $('wx-stamp').textContent=wxAt?t.stamp(clock(wxAt)):'';
  }
  function setLang(l){ lang=l; try{localStorage.setItem('beibi-lang',l);}catch(e){} staticText(); render(); renderWx(); }
  $('lang-no').addEventListener('click',function(){setLang('no');});
  $('lang-en').addEventListener('click',function(){setLang('en');});
  staticText(); render(); renderWx(); setInterval(render,1000);
  loadWx(); setInterval(loadWx,15*MIN);
  document.addEventListener('visibilitychange',function(){ if(!document.hidden&&Date.now()-wxAt>15*MIN) loadWx(); });
})();
