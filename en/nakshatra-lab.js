/* Chapter 15 nakṣatra lab: wheel, converter, Sun–Moon calculator and tārā counter.
   Pure arithmetic on sidereal longitudes; no ephemeris. Works in the Nepali and English editions. */
(function(){
  const root=document.getElementById('chapter15'); if(!root) return;
  const EN=document.documentElement.lang==='en';
  const D=(window.JyotishaNakshatra&&window.JyotishaNakshatra.data)||[];
  const T=EN?{
    nak:['Aśvinī','Bharaṇī','Kṛttikā','Rohiṇī','Mṛgaśirā','Ārdrā','Punarvasu','Puṣya','Āśleṣā','Maghā','Pūrvaphālgunī','Uttaraphālgunī','Hasta','Citrā','Svātī','Viśākhā','Anurādhā','Jyeṣṭhā','Mūla','Pūrvāṣāḍhā','Uttarāṣāḍhā','Śravaṇa','Dhaniṣṭhā','Śatabhiṣā','Pūrvabhādrapadā','Uttarabhādrapadā','Revatī'],
    sign:['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],
    lord:['Ketu','Venus','Sun','Moon','Mars','Rāhu','Jupiter','Saturn','Mercury'],
    elem:['Fire','Earth','Air','Water'],
    tara:['Janma (birth)','Sampat (wealth)','Vipat (danger)','Kṣema (well-being)','Pratyari (obstacle)','Sādhaka (achievement)','Vadha (harm)','Mitra (friend)','Atimitra (great friend)'],
    taraQ:{good:'traditionally favourable',bad:'traditionally unfavourable',mixed:'mixed: the birth star itself'},
    yoga:['Viṣkumbha','Prīti','Āyuṣmān','Saubhāgya','Śobhana','Atigaṇḍa','Sukarmā','Dhṛti','Śūla','Gaṇḍa','Vṛddhi','Dhruva','Vyāghāta','Harṣaṇa','Vajra','Siddhi','Vyatīpāta','Varīyān','Parigha','Śiva','Siddha','Sādhya','Śubha','Śukla','Brahma','Indra','Vaidhṛti'],
    tithi:['Pratipadā','Dvitīyā','Tṛtīyā','Caturthī','Pañcamī','Ṣaṣṭhī','Saptamī','Aṣṭamī','Navamī','Daśamī','Ekādaśī','Dvādaśī','Trayodaśī','Caturdaśī'],
    full:'Pūrṇimā',newm:'Amāvasyā',sukla:'Śukla',krsna:'Kṛṣṇa',
    no:'No.',pada:'pāda',span:'Span',inSign:'in the sign',lordL:'Lord',years:'years',same:'Same lord',
    padas:'The four pādas',nav:'navāṃśa',syll:'syllable',varg:'vargottama',gand:'gaṇḍānta zone',
    ex:'exaltation point of',deb:'debilitation point of',round:'round',
    convHead:'Result',moved:'Pāda began',left:'pāda ends after',arcmin:'′ of arc',
    badDeg:'Enter degrees from 0 to 29 and minutes from 0 to 59.',
    two:['Sun','Moon','Tithi','Nakṣatra (of the Moon)','Yoga','Sun’s nakṣatra','Moon − Sun','Sun + Moon'],
    taraHead:(a,b,c)=>`${b} is number ${c} counted from ${a}.`,
    centre:'Choose a nakṣatra'
  }:{
    nak:['अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा','पूर्वाफाल्गुनी','उत्तराफाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढा','उत्तराषाढा','श्रवण','धनिष्ठा','शतभिषा','पूर्वाभाद्रपदा','उत्तराभाद्रपदा','रेवती'],
    sign:['मेष','वृष','मिथुन','कर्कट','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'],
    lord:['केतु','शुक्र','सूर्य','चन्द्र','मङ्गल','राहु','बृहस्पति','शनि','बुध'],
    elem:['अग्नि','पृथ्वी','वायु','जल'],
    tara:['जन्म','सम्पत्','विपत्','क्षेम','प्रत्यरि','साधक','वध','मित्र','अतिमित्र'],
    taraQ:{good:'परम्परामा शुभ',bad:'परम्परामा अशुभ',mixed:'मिश्रित: आफ्नै जन्म नक्षत्र'},
    yoga:['विष्कुम्भ','प्रीति','आयुष्मान्','सौभाग्य','शोभन','अतिगण्ड','सुकर्मा','धृति','शूल','गण्ड','वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान्','परिघ','शिव','सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','इन्द्र','वैधृति'],
    tithi:['प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पञ्चमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी'],
    full:'पूर्णिमा',newm:'औँसी (अमावस्या)',sukla:'शुक्ल',krsna:'कृष्ण',
    no:'क्रम',pada:'पाद',span:'विस्तार',inSign:'राशिभित्र',lordL:'स्वामी',years:'वर्ष',same:'एउटै स्वामीका',
    padas:'चार पाद',nav:'नवांश',syll:'अक्षर',varg:'वर्गोत्तम',gand:'गण्डान्त क्षेत्र',
    ex:'उच्च बिन्दु:',deb:'नीच बिन्दु:',round:'फेरा',
    convHead:'नतिजा',moved:'पाद सुरु भएको',left:'पाद सकिन बाँकी',arcmin:'′ (कला)',
    badDeg:'अंश ० देखि २९ र कला ० देखि ५९ सम्म लेख्नुहोस्।',
    two:['सूर्य','चन्द्रमा','तिथि','नक्षत्र (चन्द्रमाको)','योग','सूर्यको नक्षत्र','चन्द्र − सूर्य','सूर्य + चन्द्र'],
    taraHead:(a,b,c)=>`${a}बाट गन्दा ${b} ${num(c)}औँ पर्छ।`,
    centre:'नक्षत्र छान्नुहोस्'
  };
  const ELK=['fire','earth','air','water'];
  const TQ=['mixed','good','bad','good','bad','good','bad','good','good'];
  const EXALT=[[2,10*60,190*60],[3,33*60,213*60],[4,298*60,118*60],[8,165*60,345*60],[6,95*60,275*60],[1,357*60,177*60],[7,200*60,20*60]]; // lord index, exalt, debil (arc-minutes)
  const GAND=new Set(['8-3','9-0','17-3','18-0','26-3','0-0']);
  function num(x){x=String(x);return EN?x:x.replace(/[0-9]/g,d=>'०१२३४५६७८९'[d]);}
  function dm(m){m=((m%21600)+21600)%21600;const d=Math.floor(m/60)%30,mm=m%60;return num(`${d}° ${String(mm).padStart(2,'0')}′`);}
  function signOf(m){return Math.floor(m/1800);}
  function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
  function locate(m){m=((m%21600)+21600)%21600;const n=Math.floor(m/800),p=Math.floor((m%800)/200);return {m,n,p,k:4*n+p};}
  function padaInfo(n,p){const k=4*n+p,nav=k%12,ras=Math.floor(k/9);return {k,nav,ras,el:nav%4,varg:nav===ras,gand:GAND.has(n+'-'+p)};}
  function sylOf(n,p){const r=D[n];if(!r) return '';let s=r.syll[p]||'';const alt=r.alternatives&&r.alternatives[String(p+1)];if(alt&&alt.length) s+=' ('+alt.join(', ')+')';return s;}

  /* ---------- wheel ---------- */
  const wheel=root.querySelector('#ch15Wheel'),detail=root.querySelector('#ch15Detail'),centre=root.querySelector('#ch15WheelCentre');
  function detailHtml(n){
    const lord=n%9,start=n*800,end=start+800;
    const s1=signOf(start),s2=signOf(end-1);
    const span=s1===s2?`${T.sign[s1]} ${dm(start)} – ${dm(end)===num('0° 00′')?num('30° 00′'):dm(end)}`:`${T.sign[s1]} ${dm(start)} – ${T.sign[s2]} ${dm(end)}`;
    const same=[lord,lord+9,lord+18].map(i=>i===n?`<strong>${T.nak[i]}</strong>`:`<button type="button" class="ch15-link" data-n="${i}">${T.nak[i]}</button>`).join(' · ');
    let rows='';
    for(let p=0;p<4;p++){const q=padaInfo(n,p),a=start+p*200;const tags=[q.varg?`<span class="ch15-tag varg">${T.varg}</span>`:'',q.gand?`<span class="ch15-tag gand">${T.gand}</span>`:''].join('');
      const hi=dm(a+200)===num('0° 00′')?num('30° 00′'):dm(a+200);
      rows+=`<tr><td>${num(p+1)}</td><td>${dm(a)} – ${hi}</td><td>${T.sign[q.nav]} <span class="ch15-el el-${ELK[q.el]}">${T.elem[q.el]}</span>${tags}</td><td>${esc(sylOf(n,p))}</td></tr>`;}
    let marks=EXALT.filter(([l,e,d])=>Math.floor(e/800)===n||Math.floor(d/800)===n).map(([l,e,d])=>Math.floor(e/800)===n?`${T.ex} ${T.lord[l]} (${T.sign[signOf(e)]} ${dm(e)})`:`${T.deb} ${T.lord[l]} (${T.sign[signOf(d)]} ${dm(d)})`);
    return `<h4>${num(n+1)}. ${T.nak[n]}</h4><p><strong>${T.span}:</strong> ${span}<br><strong>${T.lordL}:</strong> ${T.lord[lord]} (${num([7,20,6,10,7,18,16,19,17][lord])} ${T.years}) · <strong>${T.same}:</strong> ${same}</p>`+
      (marks.length?`<p class="note">${marks.join('<br>')}</p>`:'')+
      `<div class="ch12-table-scroll" tabindex="0"><table class="ch12-table ch15-padas"><caption>${T.padas}</caption><thead><tr><th>${T.pada}</th><th>${EN?'Degrees':'अंश'}</th><th>${T.nav} · ${EN?'element':'तत्त्व'}</th><th>${T.syll}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function select(n){
    if(!wheel) return;
    wheel.querySelectorAll('.nk-seg').forEach(g=>{const on=+g.dataset.n===n;g.classList.toggle('is-on',on);g.setAttribute('aria-pressed',String(on));});
    if(detail) detail.innerHTML=detailHtml(n);
    if(centre){centre.querySelector('.c1').textContent=num(n+1);centre.querySelector('.c2').textContent=T.nak[n];centre.querySelector('.c3').textContent=T.lord[n%9];}
  }
  if(wheel){
    wheel.querySelectorAll('.nk-seg').forEach(g=>{
      g.addEventListener('click',()=>select(+g.dataset.n));
      g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(+g.dataset.n);}
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(+g.dataset.n+(e.key==='ArrowRight'?1:26))%27;select(n);wheel.querySelector(`.nk-seg[data-n="${n}"]`).focus();}});
    });
    root.querySelectorAll('[data-ch15-mode]').forEach(b=>b.addEventListener('click',()=>{
      wheel.dataset.mode=b.dataset.ch15Mode;
      root.querySelectorAll('[data-ch15-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      root.querySelectorAll('.ch15-legend').forEach(l=>l.hidden=l.dataset.for!==b.dataset.ch15Mode);
    }));
    if(detail) detail.addEventListener('click',e=>{const b=e.target.closest('.ch15-link');if(b) select(+b.dataset.n);});
    select(21);
  }
  /* any button with data-goto-nak selects on the wheel */
  root.addEventListener('click',e=>{const b=e.target.closest('[data-goto-nak]');if(b){e.preventDefault();select(+b.dataset.gotoNak);const w=root.querySelector('#ch15-wheel');if(w) w.scrollIntoView({behavior:'smooth',block:'start'});}});

  /* ---------- longitude converter ---------- */
  function readLon(prefix){
    const s=root.querySelector(`#${prefix}Sign`),d=root.querySelector(`#${prefix}Deg`),m=root.querySelector(`#${prefix}Min`);
    if(!s||s.value==='') return null;
    const deg=Number(d.value||0),min=Number(m.value||0);
    if(!Number.isFinite(deg)||!Number.isFinite(min)||deg<0||deg>29||min<0||min>59||deg%1||min%1) return NaN;
    return (+s.value)*1800+deg*60+min;
  }
  const conv=root.querySelector('#ch15ConvResult');
  function runConv(){
    if(!conv) return; const m=readLon('ch15Conv');
    if(m===null){conv.textContent='';return;} if(Number.isNaN(m)){conv.textContent=T.badDeg;return;}
    const L=locate(m),q=padaInfo(L.n,L.p),into=L.m%200;
    const ex=EXALT.filter(([l,e,d])=>Math.floor(e/200)===L.k||Math.floor(d/200)===L.k).map(([l,e,d])=>Math.floor(e/200)===L.k?`${T.ex} ${T.lord[l]}`:`${T.deb} ${T.lord[l]}`);
    conv.innerHTML=`<strong>${T.convHead}:</strong> ${T.sign[signOf(L.m)]} ${dm(L.m)} → <strong>${T.nak[L.n]}</strong>, ${T.pada} ${num(L.p+1)} · ${T.lordL} ${T.lord[L.n%9]} · ${T.nav} ${T.sign[q.nav]} · <span class="ch15-el el-${ELK[q.el]}">${T.elem[q.el]}</span>`+
      (q.varg?` · <span class="ch15-tag varg">${T.varg}</span>`:'')+(q.gand?` · <span class="ch15-tag gand">${T.gand}</span>`:'')+
      `<br>${T.moved}: ${num(into)}${T.arcmin} · ${T.left} ${num(200-into)}${T.arcmin}`+(ex.length?`<br>${ex.join(' · ')}`:'')+
      ` <button type="button" class="ch15-link" data-goto-nak="${L.n}">${EN?'Show on the wheel':'चक्रमा हेर्नुहोस्'}</button>`;
  }
  ['Sign','Deg','Min'].forEach(x=>{const el=root.querySelector('#ch15Conv'+x);if(el){el.addEventListener('input',runConv);el.addEventListener('change',runConv);}});
  runConv();

  /* ---------- Sun and Moon: three limbs ---------- */
  const two=root.querySelector('#ch15TwoResult');
  function runTwo(){
    if(!two) return; const s=readLon('ch15Sun'),m=readLon('ch15Moon');
    if(s===null||m===null){two.textContent='';return;} if(Number.isNaN(s)||Number.isNaN(m)){two.textContent=T.badDeg;return;}
    const diff=((m-s)%21600+21600)%21600,sum=(m+s)%21600;
    const ti=Math.floor(diff/720),paksa=ti<15?T.sukla:T.krsna,tn=ti%15;
    const tname=ti===14?T.full:ti===29?T.newm:`${paksa} ${T.tithi[tn]}`;
    const Ln=locate(m),Ls=locate(s),yo=Math.floor(sum/800);
    two.innerHTML=`<table class="ch12-table ch15-two"><tbody>`+
      `<tr><th>${T.two[6]}</th><td>${num(Math.floor(diff/60))}° ${num(String(diff%60).padStart(2,'0'))}′ ÷ ${num(12)}° → ${T.two[2]} ${num(ti+1)}: <strong>${tname}</strong></td></tr>`+
      `<tr><th>${T.two[1]}</th><td>${T.two[3]}: <strong>${T.nak[Ln.n]}</strong>, ${T.pada} ${num(Ln.p+1)} (${T.lordL} ${T.lord[Ln.n%9]})</td></tr>`+
      `<tr><th>${T.two[7]}</th><td>${num(Math.floor(sum/60))}° ÷ ${num('13° 20′')} → ${T.two[4]} ${num(yo+1)}: <strong>${T.yoga[yo]}</strong></td></tr>`+
      `<tr><th>${T.two[0]}</th><td>${T.two[5]}: <strong>${T.nak[Ls.n]}</strong>, ${T.pada} ${num(Ls.p+1)}</td></tr></tbody></table>`;
  }
  ['Sun','Moon'].forEach(b=>['Sign','Deg','Min'].forEach(x=>{const el=root.querySelector(`#ch15${b}${x}`);if(el){el.addEventListener('input',runTwo);el.addEventListener('change',runTwo);}}));
  runTwo();

  /* ---------- tārā ---------- */
  const tRes=root.querySelector('#ch15TaraResult'),tA=root.querySelector('#ch15TaraBirth'),tB=root.querySelector('#ch15TaraOther');
  function runTara(){
    if(!tRes||!tA||!tB||tA.value===''||tB.value===''){if(tRes) tRes.textContent='';return;}
    const a=+tA.value,b=+tB.value,c=((b-a+27)%27)+1,t=(c-1)%9,round=Math.floor((c-1)/9)+1;
    tRes.innerHTML=`${T.taraHead(T.nak[a],T.nak[b],c)} (${num(c)} − ${num(9*(round-1))} = ${num(t+1)}) → <strong>${T.tara[t]}</strong> (${T.taraQ[TQ[t]]})${EN?'.':'।'} <span class="note">${EN?`Round ${round} of 3.`:`तीनमध्ये ${num(round)}औँ ${T.round}।`}</span>`;
  }
  [tA,tB].forEach(el=>el&&el.addEventListener('change',runTara)); runTara();

  window.JyotishaNakLab={locate,padaInfo,select};
})();
