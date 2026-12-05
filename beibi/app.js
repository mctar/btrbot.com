/* Beibi-tracker: AF080 Paris to San Francisco, Saturday 5 December 2026.
   Plain JS, no dependencies. Position comes from community ADS-B feeds when
   the plane is in range, and from the timetable and a great circle when not.
   The feeds do not allow browser requests, so a GitHub workflow polls them
   (.github/workflows/beibi-poll.yml) and this page reads its status file. */
(function(){
  var MIN=60000, HOUR=3600000, DEP0=Date.UTC(2026,11,5,9,10), ARR0=Date.UTC(2026,11,5,20,3), KM=8962;
  var CDG=[49.0097,2.5479], SFO=[37.6213,-122.3790];
  // status.json on the beibi-data branch: the API copy is fresher, the raw copy is the fallback.
  var STATUS_API='https://api.github.com/repos/mctar/btrbot.com/contents/status.json?ref=beibi-data';
  var STATUS_RAW='https://raw.githubusercontent.com/mctar/btrbot.com/beibi-data/status.json';
  var lang='no', nudge=0, gate='L46', raw=null;
  try{ lang=localStorage.getItem('beibi-lang')||'no'; nudge=parseInt(localStorage.getItem('beibi-nudge')||'0',10)||0; }catch(e){}
  if(lang!=='no'&&lang!=='en') lang='no';

  var T={
    no:{
      tag:'AF080 · Paris til San Francisco · lør 5. des',
      s0:'Innsjekk',s1:'Om bord',s2:'I lufta',s3:'Framme',
      c1:'Akkurat nå, omtrent',c3:'Savnometer',c4:'Klokka er',kmfrom:'km unna Paris',
      t1:'Fly',t2:'Terminal',t3:'Innsjekk',t3s:'skranke',t5:'Avgang',t5s:'Paris-tid',t6:'Ankomst',t6s:'San Francisco-tid, rutetid 12:55',
      n0:'Forsinket eller tidlig ute?',n1:'5 min tidligere',n2:'5 min senere',n3:'Nullstill',
      f1:'Posisjonen kommer fra frivillige ADS-B-mottakere når flyet er innen rekkevidde. Over hav og is er det hull i dekningen, og da regnes posisjonen ut fra siste kjente fart og den korteste veien til San Francisco. Avgangstid og gate er fra rutetabellen og kan endre seg, så stol mest på tavla på flyplassen.',
      f2:'Med et kjærlig nikk til deLillos.',f3:'Posisjonsdata:',f4:'En Butter Bot fra',
      rLive:function(c){return 'På radaren, sist sett kl. '+c;},rGap:function(c){return 'Utenfor radardekning siden kl. '+c+'. Hjertet gjetter resten.';},
      rGround:'Radaren ser flyet på bakken i Paris',rLanded:function(c){return 'Radaren så hjulene ta bakken kl. '+c+' San Francisco-tid';},
      altspd:function(m,k){return 'Høyde '+m+' m, fart '+k+' km/t';},
      cLate:'Skulle gått',cLateSub:'Står fortsatt på bakken i Paris',
      song:'Sett på sangen',songs:'deLillos på YouTube Music',
      liveAt:function(t){return 'Tider sjekket mot flystatus kl. '+t;},cancelled:'Flystatus melder at flyet er innstilt. Sjekk med Air France.',diverted:'Flystatus melder at flyet er omdirigert. Sjekk med Air France.',
      scene:'Et lite papirfly på vei fra Paris til San Francisco',
      h:{pre:'Min <em>beibi</em> drar snart avsted',board:'Min <em>beibi</em> går om bord',air:'Min <em>beibi</em> dro avsted',done:'Min <em>beibi</em> kom fram'},
      pill:{pre:'Venter på avgang',checkin:'Innsjekk åpen',board:'Ombordstigning',taxi:'Ruller ut',late:'Venter på bakken',air:'I lufta',descent:'På vei ned',taxiin:'Ruller til gate',done:'Trygt framme'},
      sub:{
        pre:'Flyet står fortsatt pent på bakken i Paris. Ennå tid til en siste melding med altfor mange hjerter.',
        checkin:'Innsjekken er åpen ved skranke 8-9 i terminal 2E. Kofferten først, kaffen etterpå.',
        board:function(g){return 'Gate '+g+' kaller. Finn setet, fest beltet, send et kyss.';},
        late:'Flyet står fortsatt på bakken i Paris. Litt ekstra tid til hjerter.',
        taxi:'Dørene er lukket og flyet ruller ut mot rullebanen. Vink mot vest.',
        air:'AF080 er i lufta og suser mot San Francisco. Hjertet følger med hele veien.',
        descent:'Nedstigningen har begynt. Golden Gate ligger rett rundt hjørnet.',
        taxiin:'Hjulene er nede og flyet ruller mot gaten. Snart er mobilen på igjen.',
        done:'Hjulene er nede i San Francisco. Pust ut, beibi er trygt framme.'},
      ground:'Paris, med begge beina på bakken',arrivedAt:'San Francisco, endelig',
      left:function(k){return k+' km igjen til San Francisco';},leftDone:'Hele veien unnagjort',
      pct:function(p){return p+' % av veien';},
      cDep:'Avgang om',cArr:'Framme om',cDone:'Framme siden',
      cDepSub:function(t,g){return 'Avgang '+t+' fra gate '+g;},cArrSub:function(t){return 'Ventet ankomst '+t+' lokal tid';},cDoneSub:function(d){return 'for '+d+' siden';},
      miss:['Ingen savn ennå, bare sommerfugler','Savner litt allerede','Savner ganske mye','Savner veldig','Savner helt vilt','Langt borte, trygt framme'],
      h_:' t ',m_:' min',s_:' s',loc:'nb-NO',
      nudged:function(n){return 'Justert '+(n>0?'+':'')+n+' min';}
    },
    en:{
      tag:'AF080 · Paris to San Francisco · Sat 5 Dec',
      s0:'Check-in',s1:'Boarding',s2:'In the air',s3:'Arrived',
      c1:'Right now, roughly',c3:'Miss-o-meter',c4:'The time is',kmfrom:'km from Paris',
      t1:'Flight',t2:'Terminal',t3:'Check-in',t3s:'counter',t5:'Departure',t5s:'Paris time',t6:'Arrival',t6s:'San Francisco time, scheduled 12:55',
      n0:'Running late or early?',n1:'5 min earlier',n2:'5 min later',n3:'Reset',
      f1:'The position comes from volunteer ADS-B receivers whenever the plane is within range. Over sea and ice there are gaps in coverage, and then the position is worked out from the last known speed and the shortest path to San Francisco. Departure time and gate are from the timetable and may change, so trust the airport boards first.',
      f2:'With a fond nod to deLillos and "Min beibi dro avsted".',f3:'Position data:',f4:'A Butter Bot from',
      rLive:function(c){return 'On radar, last seen at '+c;},rGap:function(c){return 'Out of radar range since '+c+'. The heart is guessing the rest.';},
      rGround:'Radar sees the plane on the ground in Paris',rLanded:function(c){return 'Radar saw the wheels touch down at '+c+' San Francisco time';},
      altspd:function(m,k){return 'Altitude '+m+' m, speed '+k+' km/h';},
      cLate:'Was due out',cLateSub:'Still on the ground in Paris',
      song:'Put the song on',songs:'deLillos on YouTube Music',
      liveAt:function(t){return 'Times checked against flight status at '+t;},cancelled:'Flight status reports the flight as cancelled. Check with Air France.',diverted:'Flight status reports the flight as diverted. Check with Air France.',
      scene:'A little paper plane on its way from Paris to San Francisco',
      h:{pre:'My <em>baby</em> is leaving soon',board:'My <em>baby</em> is boarding',air:'My <em>baby</em> took off',done:'My <em>baby</em> made it'},
      pill:{pre:'Waiting to depart',checkin:'Check-in open',board:'Boarding',taxi:'Taxiing out',late:'Waiting on the ground',air:'In the air',descent:'Coming down',taxiin:'Taxiing to gate',done:'Safe and sound'},
      sub:{
        pre:'The plane is still sitting politely on the ground in Paris. Time for one last message with far too many hearts.',
        checkin:'Check-in is open at counters 8-9 in terminal 2E. Suitcase first, coffee after.',
        board:function(g){return 'Gate '+g+' is calling. Find the seat, buckle up, blow a kiss.';},
        late:'The plane is still on the ground in Paris. A little extra time for hearts.',
        taxi:'Doors closed, rolling out to the runway. Wave towards the west.',
        air:'AF080 is airborne and whooshing towards San Francisco. One heart is following along the whole way.',
        descent:'The descent has begun. The Golden Gate is just around the corner.',
        taxiin:'Wheels down, rolling to the gate. The phone comes back on any minute.',
        done:'Wheels down in San Francisco. Breathe out, baby is safe and sound.'},
      ground:'Paris, both feet on the ground',arrivedAt:'San Francisco, at last',
      left:function(k){return k+' km to go to San Francisco';},leftDone:'The whole way done',
      pct:function(p){return p+'% of the way';},
      cDep:'Departs in',cArr:'Arrives in',cDone:'Arrived at',
      cDepSub:function(t,g){return 'Departure '+t+' from gate '+g;},cArrSub:function(t){return 'Expected arrival '+t+' local time';},cDoneSub:function(d){return d+' ago';},
      miss:['No missing yet, just butterflies','Missing you a little already','Missing you quite a lot','Missing you terribly','Missing you something wild','Far away, safe and sound'],
      h_:' h ',m_:' min',s_:' s',loc:'en-GB',
      nudged:function(n){return 'Adjusted '+(n>0?'+':'')+n+' min';}
    }
  };
  // Great-circle regions by share of the route flown: [upper bound, no, en]
  var REG=[[.015,'Nord-Frankrike','Northern France'],[.035,'Den engelske kanal','The English Channel'],[.08,'England','England'],
    [.12,'Irskesjøen og Nord-Irland','The Irish Sea and Northern Ireland'],[.17,'Atlanterhavet, vest for Skottland','The Atlantic, west of Scotland'],
    [.27,'Atlanterhavet, like sør for Island','The Atlantic, just south of Iceland'],[.34,'Havet mellom Island og Grønland','The sea between Iceland and Greenland'],
    [.40,'Grønlandsisen','The Greenland ice sheet'],[.47,'Davisstredet','The Davis Strait'],[.52,'Baffin Island','Baffin Island'],
    [.56,'Hudsonstredet','Hudson Strait'],[.665,'Hudsonbukta','Hudson Bay'],[.74,'Manitoba','Manitoba'],[.815,'Saskatchewan','Saskatchewan'],
    [.87,'Montana','Montana'],[.915,'Idaho','Idaho'],[.955,'Oregon og Nevada','Oregon and Nevada'],[1.01,'California','California']];


  var $=function(id){return document.getElementById(id);};
  var route=$('route'), plane=$('plane'), heartsG=$('hearts'), L=route.getTotalLength(), NH=13, hearts=[];
  for(var i=0;i<NH;i++){
    var p=route.getPointAtLength(L*(i+.5)/NH), u=document.createElementNS('http://www.w3.org/2000/svg','use');
    u.setAttribute('href','#heart'); u.setAttribute('transform','translate('+p.x.toFixed(1)+' '+(p.y-2).toFixed(1)+') scale(.62)');
    heartsG.appendChild(u); hearts.push(u);
  }

  function rad(x){return x*Math.PI/180;}
  function km(p,q){var a=Math.pow(Math.sin(rad(q[0]-p[0])/2),2)+Math.cos(rad(p[0]))*Math.cos(rad(q[0]))*Math.pow(Math.sin(rad(q[1]-p[1])/2),2);return 2*Math.asin(Math.sqrt(a))*6371;}
  function num(x){return typeof x==='number'&&isFinite(x)?x:null;}
  function clock(ts,tz){var o={hour:'2-digit',minute:'2-digit',hour12:false}; if(tz) o.timeZone=tz; return new Intl.DateTimeFormat('en-GB',o).format(ts);}
  function dur(ms,t){
    var s=Math.max(0,Math.floor(ms/1000)), h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60;
    if(h>0) return h+t.h_+String(m).padStart(2,'0')+t.m_;
    return m+t.m_+' '+String(x).padStart(2,'0')+t.s_;
  }

  /* ---- radar ---- */
  function clean(d){
    if(!d||typeof d!=='object'||num(d.checkedAt)===null) return null;
    return {checkedAt:d.checkedAt,seen:!!d.seen,onGround:d.onGround==null?null:!!d.onGround,lat:num(d.lat),lon:num(d.lon),alt:num(d.alt),gs:num(d.gs),posAt:num(d.posAt),tookOffAt:num(d.tookOffAt),landedAt:num(d.landedAt)};
  }
  function getJson(url,headers){return fetch(url,{cache:'no-store',headers:headers||{}}).then(function(r){if(!r.ok) throw 0; return r.json();});}
  function pollStatus(){
    var now=Date.now();
    if(now<DEP0-4*HOUR||now>ARR0+12*HOUR||(raw&&raw.landedAt&&now-raw.landedAt>HOUR)) return;
    getJson(STATUS_API,{Accept:'application/vnd.github.raw+json'})
      .catch(function(){return getJson(STATUS_RAW+'?t='+Math.floor(now/MIN));})
      .then(function(j){ var c=clean(j); if(c&&(!raw||c.checkedAt>=raw.checkedAt)){ raw=c; render(); } })
      .catch(function(){});
  }

  /* ---- where is beibi ---- */
  function state(now){
    var S=raw, dep=DEP0+nudge*MIN, arr=ARR0+nudge*MIN, up=dep+15*MIN, down=arr-8*MIN, air=down-up, ph, f=0, anchor=null;
    var fresh=S&&now-S.checkedAt<25*MIN, late=false;
    if(S&&S.tookOffAt){ up=S.tookOffAt; down=up+air; }
    else if(fresh&&S.seen&&S.onGround&&now>=up){ late=true; up=now+MIN; down=up+air; }
    if(S&&S.tookOffAt&&!S.onGround&&S.posAt&&S.lat!==null&&S.lon!==null){
      var p=[S.lat,S.lon], d1=km(CDG,p), d2=km(p,SFO);
      anchor={t:S.posAt,f:d1/(d1+d2)};
      if(S.gs>250&&anchor.f>.03) down=S.posAt+d2/(S.gs*1.852)*HOUR+8*MIN;
    }
    if(S&&S.landedAt) down=S.landedAt;
    if(S&&(S.tookOffAt||late)) arr=down+8*MIN;
    if(now<dep-180*MIN) ph='pre';
    else if(now<dep-45*MIN) ph='checkin';
    else if(now<dep) ph='board';
    else if(now<up) ph=late?'late':'taxi';
    else if(now<down){
      f=(now-up)/(down-up);
      if(anchor&&down>anchor.t) f=anchor.f+(1-anchor.f)*(now-anchor.t)/(down-anchor.t);
      f=Math.max(0,Math.min(1,f)); ph=(down-now<30*MIN)?'descent':'air';
    }
    else if(now<arr){ ph='taxiin'; f=1; }
    else { ph='done'; f=1; }
    return {ph:ph,f:f,dep:dep,arr:arr};
  }
  function staticText(){
    var t=T[lang];
    document.documentElement.lang=lang==='no'?'nb':'en';
    document.querySelectorAll('[data-i18n]').forEach(function(el){var k=el.getAttribute('data-i18n'); if(typeof t[k]==='string') el.textContent=t[k];});
    $('scene-title').textContent=t.scene;
    $('lang-no').setAttribute('aria-pressed',String(lang==='no'));
    $('lang-en').setAttribute('aria-pressed',String(lang==='en'));
  }
  var lastHead='';
  function render(){
    var t=T[lang], now=Date.now(), s=state(now), f=s.f, ph=s.ph, nf=new Intl.NumberFormat(t.loc);
    var hk=(ph==='pre'||ph==='checkin'||ph==='late')?'pre':ph==='board'?'board':ph==='done'?'done':'air';
    if(lastHead!==lang+hk){ $('headline').innerHTML=t.h[hk]; lastHead=lang+hk; }
    var sb=t.sub[ph]; $('pill').textContent=t.pill[ph]; $('subline').textContent=typeof sb==='function'?sb(gate):sb;

    var lv=$('live'), wl=$('where-live'), stamp='', flying='';
    if(raw&&raw.posAt){
      if(raw.landedAt) stamp=t.rLanded(clock(raw.landedAt,'America/Los_Angeles'));
      else if(raw.tookOffAt) stamp=now-raw.posAt<15*MIN?t.rLive(clock(raw.posAt)):t.rGap(clock(raw.posAt));
      else if(raw.onGround&&now-raw.posAt<20*MIN) stamp=t.rGround;
      if(raw.tookOffAt&&!raw.onGround&&now-raw.posAt<15*MIN&&raw.alt&&raw.gs) flying=t.altspd(nf.format(Math.round(raw.alt*.3048/10)*10),nf.format(Math.round(raw.gs*1.852)));
    }
    lv.hidden=!stamp; lv.textContent=stamp; wl.hidden=!flying; wl.textContent=flying;
    $('nudge').hidden=!!(raw&&raw.tookOffAt); $('t-gate').textContent=gate;

    var pt=route.getPointAtLength(L*f), a=route.getPointAtLength(L*Math.max(0,f-.01)), b=route.getPointAtLength(L*Math.min(1,f+.01));
    var ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI*.6;
    if(ph==='done') ang=0;
    plane.setAttribute('transform','translate('+pt.x.toFixed(1)+' '+pt.y.toFixed(1)+') rotate('+ang.toFixed(1)+')');
    hearts.forEach(function(h,i){var on=f>(i+.5)/NH; h.setAttribute('fill',on?'#ff3b86':'#7b4a70'); h.setAttribute('opacity',on?'1':'.28');});

    var depC=clock(s.dep,'Europe/Paris'), arrC=clock(s.arr,'America/Los_Angeles');
    $('end-dep').textContent=depC; $('end-arr').textContent=arrC; $('t-dep').textContent=depC; $('t-arr').textContent=arrC;
    $('pct').textContent=t.pct(Math.round(f*100));

    var stepIdx={pre:-1,checkin:0,board:1,late:1,taxi:2,air:2,descent:2,taxiin:2,done:3}[ph];
    Array.prototype.forEach.call($('steps').children,function(li,i){
      li.className=i<stepIdx?'done':i===stepIdx?'now':''; if(i===stepIdx) li.setAttribute('aria-current','step'); else li.removeAttribute('aria-current');
    });

    var kmv=Math.round(KM*f), where;
    if(f<=0) where=t.ground; else if(ph==='done'||ph==='taxiin') where=t.arrivedAt;
    else { for(var i=0;i<REG.length;i++){ if(f<REG[i][0]){ where=REG[i][lang==='no'?1:2]; break; } } }
    $('where').textContent=where;
    $('where-sub').textContent=f>=1?t.leftDone:t.left(nf.format(KM-kmv));

    var cl=$('count-label'), cv=$('count'), cs=$('count-sub');
    if(ph==='late'){ cl.textContent=t.cLate; cv.textContent=depC; cs.textContent=t.cLateSub; }
    else if(now<s.dep){ cl.textContent=t.cDep; cv.textContent=dur(s.dep-now,t); cs.textContent=t.cDepSub(depC,gate); }
    else if(now<s.arr){ cl.textContent=t.cArr; cv.textContent=dur(s.arr-now,t); cs.textContent=t.cArrSub(arrC); }
    else { cl.textContent=t.cDone; cv.textContent=arrC; cs.textContent=t.cDoneSub(dur(now-s.arr,t)); }

    var lvl=ph==='done'?5:kmv<=0?0:kmv<1500?1:kmv<4000?2:kmv<7000?3:4;
    $('miss').textContent=t.miss[lvl]; $('meter').style.width=(f*100).toFixed(1)+'%'; $('km').textContent=nf.format(kmv);
    $('clock-par').textContent=clock(now,'Europe/Paris'); $('clock-sfo').textContent=clock(now,'America/Los_Angeles');
    $('nudge-state').textContent=nudge?t.nudged(nudge):'';
  }
  function setLang(l){ lang=l; try{localStorage.setItem('beibi-lang',l);}catch(e){} staticText(); render(); }
  function setNudge(n){ nudge=Math.max(-120,Math.min(600,n)); try{localStorage.setItem('beibi-nudge',String(nudge));}catch(e){} render(); }
  $('lang-no').addEventListener('click',function(){setLang('no');});
  $('lang-en').addEventListener('click',function(){setLang('en');});
  $('nudge-minus').addEventListener('click',function(){setNudge(nudge-5);});
  $('nudge-plus').addEventListener('click',function(){setNudge(nudge+5);});
  $('nudge-reset').addEventListener('click',function(){setNudge(0);});
  staticText(); render(); setInterval(render,1000);
  pollStatus(); setInterval(pollStatus,2*MIN);
})();
