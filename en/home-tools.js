// Homepage quick calculators. The chapter calculators remain the detailed source.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const out=(id,s)=>{$(id).textContent=s;};
const invalidate=id=>out(id,'A value has changed. Please calculate again.');
const changed=id=>$(id).dispatchEvent(new Event('input',{bubbles:true}));
function downstream(ids){for(const id of ids)invalidate(id);}

const digits=n=>String(n).padStart(2,'0');
const number=id=>$(id).value.trim()===''?NaN:Number($(id).value);
const valid=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
const base=$('lsDistrict'),dest=$('htDistrict');
if(base&&dest){for(const child of base.children){if(child.tagName==='OPTGROUP')dest.appendChild(child.cloneNode(true));}}
const sunriseMode=$('htSunriseMode');
function sunriseModeChange(){for(const [mode,id] of [['district','htDistrictFields'],['longitude','htLongitudeFields'],['manual','htManualFields']])$(id).hidden=sunriseMode.value!==mode;invalidate('htSunriseOut');}
sunriseMode.addEventListener('change',sunriseModeChange);
$('htSunriseGo').addEventListener('click',()=>{
 const clock=$('htSunrise').value,mode=sunriseMode.value;
 const t=timeSeconds(clock);
 if(t===null){out('htSunriseOut','Check the almanac sunrise.');return;}
 let correction;
 if(mode==='longitude'){
  const deg=number('htLonDeg'),min=number('htLonMin'),sec=number('htLonSec');
  if(!Number.isInteger(deg)||!valid(deg,0,179)||!Number.isInteger(min)||!valid(min,0,59)||!valid(sec,0,59)){out('htSunriseOut','Check the degrees, arcminutes and arcseconds of the east longitude.');return;}
  correction=Math.round((deg*3600+min*60+sec-(85*3600+19*60))/15);
 }else{
  const v=$(mode==='manual'?'htManualOffset':'htDistrict').value.trim().replace(/[०-९]/g,c=>String('०१२३४५६७८९'.indexOf(c)));
  if(!/^[+-]\d{1,2}:\d{2}$/.test(v)){out('htSunriseOut','Choose a district or enter a signed time difference (+minutes:seconds or −minutes:seconds).');return;}
  const [m,sec]=v.slice(1).split(':').map(Number);
  if(sec>=60){out('htSunriseOut','The seconds of the time difference must be 0–59.');return;}
  correction=(v[0]==='-'?-1:1)*(m*60+sec);
  if(mode==='manual'&&$('htOffsetReference').value==='standard')correction+=224;
 }
 const seconds=t-correction;
 if(seconds<0||seconds>=86400){out('htSunriseOut','The time is outside the valid range.');return;}
 const result=digits(Math.floor(seconds/3600))+':'+digits(Math.floor(seconds%3600/60))+':'+digits(seconds%60);
 const offset=(correction<0?'-':'+')+digits(Math.floor(Math.abs(correction)/60))+':'+digits(Math.abs(correction)%60);
 out('htSunriseOut','Local sunrise: '+result+' (time difference from Kathmandu '+offset+'). A traditional estimate based on longitude.');
 $('htLocalSunrise').value=result;changed('htLocalSunrise');
});
$('htGhadiGo').addEventListener('click',()=>{
 const h=number('htHours'),m=number('htMinutes'),sec=number('htSeconds');
 if(!Number.isInteger(h)||!Number.isInteger(m)||!valid(h,0,23)||!valid(m,0,59)||!Number.isInteger(sec)||!valid(sec,0,59)){out('htGhadiOut','Check the hours, minutes and seconds.');return;}
 const vipala=((h*60+m)*60+sec)*2.5,gh=Math.floor(vipala/3600),pa=Math.floor(vipala%3600/60),vi=vipala%60;
 out('htGhadiOut',gh+' ghaṭī '+pa+' pala '+vi+' vipala');
});
const angle=v=>{v=v.trim().replace(/[०-९]/g,c=>String('०१२३४५६७८९'.indexOf(c)));if(/^\d+(?:\.\d+)?$/.test(v)){const n=Number(v);return n<360?Math.min(1295999999,Math.round(n*3600000)):null;}const p=v.split('/');if(p.length!==4||p.some(x=>!/^\d+$/.test(x)))return null;const [r,d,m,sec]=p.map(Number);return r<12&&d<30&&m<60&&sec<60?((r*30+d)*3600+m*60+sec)*1000:null;};
$('htTithiGo').addEventListener('click',()=>{
 const s=angle($('htSun').value),m=angle($('htMoon').value);
 if(s===null||m===null){out('htTithiOut','Enter decimal degrees or sign/degree/minute/second (sign 0–11).');return;}
 const delta=(m-s+1296000000)%1296000000,idx=Math.floor(delta/43200000),names=['Pratipadā','Dvitīyā','Tṛtīyā','Caturthī','Pañcamī','Ṣaṣṭhī','Saptamī','Aṣṭamī','Navamī','Daśamī','Ekādaśī','Dvādaśī','Trayodaśī','Caturdaśī','Pūrṇimā (full moon)'];
 out('htTithiOut',(idx===29?'Amāvasyā (new moon)':names[idx%15])+', '+(idx<15?'bright fortnight (śukla)':'dark fortnight (kṛṣṇa)')+' · angular distance '+(delta/3600000).toFixed(6)+'°'+(delta%43200000===0?' · exactly at the boundary between lunar days; the new lunar day is taken.':''));
});
$('htNakGo').addEventListener('click',()=>{
 const d=angle($('htNakDegree').value);
 if(d===null){out('htNakOut','Enter the Moon\'s sidereal longitude in decimal degrees or as sign/degree/minute/second (sign 0–11).');return;}
 const part=Math.floor(d/12000000),idx=Math.floor(part/4),p=part%4,r=Math.floor(part/9);
 out('htNakOut',namingData[idx].name+' · quarter '+(p+1)+' · name syllable: '+S(namingData[idx].syll[p])+' · sign: '+namingSigns[r]+' · sign ruler: '+namingLords[r]+' · period lord: '+namingData[idx].lord+(d%12000000===0?' · exactly at a quarter boundary; the new quarter is taken.':''));
});

const timeSeconds=v=>{const m=/^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(v||'');if(!m)return null;const h=+m[1],mn=+m[2],sc=+(m[3]||0);return h<24&&mn<60&&sc<60?h*3600+mn*60+sc:null;};
$('htIstGo').addEventListener('click',()=>{
 const birth=timeSeconds($('htBirth').value),sun=timeSeconds($('htLocalSunrise').value),prev=$('htPrevious').value==='previous';
 if(birth===null||sun===null){out('htIstOut','Check the time of birth and the local sunrise.');return;}
 if(!prev&&birth<sun){out('htIstOut','If the birth was before sunrise, choose the option for the previous day\'s sunrise.');return;}
 
 const elapsed=birth-sun+(prev?86400:0);
 if(elapsed<0||elapsed>=86400){out('htIstOut','The birth time from sunrise must be less than 24 hours.');return;}
 const halfVipala=elapsed*5,gh=Math.floor(halfVipala/7200),pa=Math.floor((halfVipala%7200)/120),vi=(halfVipala%120)/2;
 out('htIstOut',gh+' ghaṭī '+pa+' pala '+vi+' vipala'+(vi?' · in the notebook\'s whole-pala style: '+gh+'/'+digits(pa):'')+'. The value has been sent to the bhayāta calculator.');$('htBYIshta').value=gh+'/'+digits(pa)+(vi?'/'+vi:'');$('htBYIshta').dispatchEvent(new Event('input',{bubbles:true}));
});
const parseGP=v=>{v=v.replace(/[०-९]/g,c=>String('०१२३४५६७८९'.indexOf(c)));const m=/^\s*(\d+)\s*\/\s*(\d+)(?:\s*\/\s*(\d+(?:\.5)?))?\s*$/.exec(v);if(!m)return null;const g=+m[1],p=+m[2],vi=+(m[3]||0);return g<=120&&p<60&&vi<60&&(g<120||p+vi===0)?g*60+p+vi/60:null;};
const dashaYears={sun:6,moon:10,mars:7,rahu:18,jupiter:16,saturn:19,mercury:17,ketu:7,venus:20};
$('htDashaGo').addEventListener('click',()=>{
 const a=parseGP($('htBhayat').value),b=parseGP($('htBhavog').value),years=dashaYears[$('htLord').value];
 if(a===null||b===null||b<=0||!years){out('htDashaOut','Check the ghaṭī/pala values and the period lord.');return;}
 if(a===b){out('htDashaOut','This is the end boundary of the lunar mansion: confirm the next mansion and its period lord.');return;}
 if(a<0||a>b){out('htDashaOut','The bhayāta cannot be less than zero or greater than the bhabhoga.');return;}
 const remaining=years*(b-a)/b,days=Math.round(remaining*360),y=Math.floor(days/360),mo=Math.floor(days%360/30),d=days%30;
 out('htDashaOut',y+' years '+mo+' months '+d+' days · working: ('+fmtGP(b)+' − '+fmtGP(a)+') ÷ '+fmtGP(b)+' × '+years+' = '+remaining.toFixed(6)+' years. Following the study notes: 12 months to a year and 30 days to a month, rounded to the nearest whole day.');
});


const fmtGP=n=>{const v=Math.round(n*120)/2;return Math.floor(v/3600)+' ghaṭī '+digits(Math.floor(v%3600/60))+' pala'+(v%60?' '+digits(v%60)+' vipala':'');};
const inputGP=id=>{const v=$(id)?parseGP($(id).value):null;return v!==null&&v<=3600?v:null;};
function initNakCalculator(prefix,which){
 const mode=$(prefix+'Case'),result=prefix+'Out',use=$(prefix+'Use');
 let last=null;
 function change(){
  for(const [v,id] of [['one','One'],['two','Two'],['three','Three'],['four','Four']])$(prefix+id).hidden=mode.value!==v;
  last=null;use.hidden=true;out(result,'Enter the lunar mansion\'s end time, as given in the almanac, in ghaṭī/pala.');
 }
 mode.addEventListener('change',change);
 mode.closest('.home-tool-card').addEventListener('input',()=>{last=null;use.hidden=true;invalidate(result);});
 $(prefix+'Go').addEventListener('click',()=>{
  last=null;use.hidden=true;
  const kind=mode.value,ist=which==='a'?inputGP(prefix+'Ishta'):null;
  if(which==='a'&&(ist===null||ist>=3600)){out(result,'The birth time from sunrise must be at least 0 and less than 60 ghaṭī.');return;}
  let a,b,formula;
  if(kind==='one'){
   const prev=inputGP(prefix+'Prev'),today=inputGP(prefix+'Today');
   if(prev===null||today===null){out(result,'Check the mansion end times for the previous day and the same day.');return;}
   if(which==='a'&&ist>today){out(result,'In case 1 the birth time cannot be later than the same day\'s mansion end time.');return;}
   a=which==='a'?3600-prev+ist:0;b=3600-prev+today;
   formula=which==='a'?'(60 − end time of previous mansion) + birth time':'(60 − end time of previous mansion) + end time of birth mansion';
  }else if(kind==='two'){
   const today=inputGP(prefix+'Current'),next=inputGP(prefix+'Next');
   if(today===null||(which==='b'&&next===null)){out(result,'Check the mansion end time for the relevant day.');return;}
   if(which==='a'&&ist<today){out(result,'In case 2 the birth time must not be earlier than the same day\'s mansion end time.');return;}
   a=which==='a'?ist-today:0;b=which==='a'?3600:3600-today+next;
   formula=which==='a'?'birth time − same day\'s mansion end time':'(60 − same day\'s mansion end time) + next day\'s end time';
  }else if(kind==='three'){
   const ak=inputGP(prefix+'Akshaya'),ksh=inputGP(prefix+'Kshaya');
   if(ak===null||ksh===null){out(result,'Check the end times of the preceding mansion and the skipped mansion.');return;}
   if(which==='a'&&!(ak<=ist&&ist<ksh)){out(result,'For a birth in a skipped mansion, the birth time must fall after the preceding mansion ends and before the skipped mansion ends.');return;}
   a=which==='a'?ist-ak:0;b=ksh-ak;
   formula=which==='a'?'birth time − end time of preceding mansion':'end time of skipped mansion − end time of preceding mansion';
  }else{
   const prev=inputGP(prefix+'GrowthPrev'),ending=inputGP(prefix+'GrowthEnd'),day=which==='a'?$(prefix+'GrowthDay').value:'first';
   if(prev===null||ending===null){out(result,'Check the end time before the extended mansion and its final end time.');return;}
   a=which==='a'?3600-prev+ist+(day==='second'?3600:0):0;
   b=7200-prev+ending;
   formula=which==='a'?'(60 − end time of previous mansion) + birth time'+(day==='second'?' + 60':''):'(60 − end time of previous mansion) + 60 + end time after the second sunrise';
  }
  a=Math.round(a*120)/120;b=Math.round(b*120)/120;
  if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<=0||(which==='b'&&a>b)||(which==='a'&&kind!=='two'&&a>b)){
   out(result,'The result is not valid: it must satisfy 0 ≤ bhayāta < bhabhoga. Check the mansion end times, the case of the birth and the birth time.');return;
  }
  if(which==='a'&&(a===0||a===b)){out(result,'This is exactly the boundary where the lunar mansion changes. Do not send it to the period balance until the almanac and the birth mansion are confirmed.');return;}
  last=which==='a'?a:b;
  const working=which==='a'?(kind==='one'?'(60/00 − '+$(prefix+'Prev').value+') + '+$(prefix+'Ishta').value:kind==='two'?$(prefix+'Ishta').value+' − '+$(prefix+'Current').value:kind==='three'?$(prefix+'Ishta').value+' − '+$(prefix+'Akshaya').value:'(60/00 − '+$(prefix+'GrowthPrev').value+') + '+$(prefix+'Ishta').value+($(prefix+'GrowthDay').value==='second'?' + 60/00':'')):(kind==='one'?'(60/00 − '+$(prefix+'Prev').value+') + '+$(prefix+'Today').value:kind==='two'?'(60/00 − '+$(prefix+'Current').value+') + '+$(prefix+'Next').value:kind==='three'?$(prefix+'Kshaya').value+' − '+$(prefix+'Akshaya').value:'(60/00 − '+$(prefix+'GrowthPrev').value+') + 60/00 + '+$(prefix+'GrowthEnd').value);
  out(result,(which==='a'?'Bhayāta: ':'Bhabhoga: ')+fmtGP(last)+'. Formula: '+formula+'.'+(working?' Working: '+working+' = '+fmtGP(last)+'.':''));
  use.hidden=false;
 });
 use.addEventListener('click',()=>{
  if(last===null||use.hidden)return;
  const target=which==='a'?'htBhayat':'htBhavog';
  const v=Math.round(last*120)/2;$(target).value=Math.floor(v/3600)+'/'+digits(Math.floor(v%3600/60))+(v%60?'/'+digits(v%60):'');$(which==='a'?'htNameA':'htNameB').value=$(target).value;invalidate('htNameOut');invalidate('htDashaOut');
  out(result,(which==='a'?'The bhayāta':'The bhabhoga')+' has been sent to the period-balance and name-syllable calculators.');
 });
}
initNakCalculator('htBY','a');
initNakCalculator('htBG','b');


const namingData=window.JyotishaNakshatra.data;
const IAST_C={'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ','ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h'},IAST_V={'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ए':'e','ऐ':'ai','ओ':'o','औ':'au'},IAST_M={'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','े':'e','ै':'ai','ो':'o','ौ':'au'};
function iast(s){const c=[...s];let o='';for(let i=0;i<c.length;i++){const ch=c[i];if(IAST_V[ch])o+=IAST_V[ch];else if(IAST_C[ch]){o+=IAST_C[ch];if(!IAST_M[c[i+1]])o+='a';}else if(IAST_M[ch])o+=IAST_M[ch];}return o}
const S=x=>iast(x)+' ('+x+')';
const namingSigns=window.JyotishaNakshatra.signs;
const namingLords=window.JyotishaNakshatra.lords;
function namingResult(i,a,b){
 if(!Number.isInteger(i)||i<0||i>=27||a===null||b===null||a<0||b<=0||a>=b)return null;
 const A=Math.round(a*120),B=Math.round(b*120),p=Math.max(0,Math.ceil(4*A/B)-1),r=Math.floor((4*i+p)/9);
 return {p,r,sy:namingData[i].syll[p],boundary:A>0&&4*A%B===0};
}
$('htNameLoad').addEventListener('click',()=>{$('htNameA').value=$('htBhayat').value;$('htNameB').value=$('htBhavog').value;out('htNameOut','The values have been copied. Confirm the birth lunar mansion, then calculate.');});
$('htNameGo').addEventListener('click',()=>{
 const i=Number($('htNameNak').value),a=parseGP($('htNameA').value),b=parseGP($('htNameB').value),r=namingResult(i,a,b);
 if(!r){out('htNameOut','Check the values: the bhayāta must be zero or more and less than the bhabhoga.');return;}
 const lordKeys={Ketu:'ketu',Venus:'venus',Sun:'sun',Moon:'moon',Mars:'mars','Rāhu':'rahu',Jupiter:'jupiter',Saturn:'saturn',Mercury:'mercury'};
 $('htBhayat').value=$('htNameA').value;$('htBhavog').value=$('htNameB').value;$('htLord').value=lordKeys[namingData[i].lord];
 out('htDashaOut','The bhayāta, bhabhoga and period lord have been copied from the name-syllable tool. Calculate the period balance.');
 const limits=[1,2,3,4].map(k=>k+' = '+fmtGP(b*k/4)).join(' · ');
 out('htNameOut','Cumulative quarter boundaries (to the nearest half vipala): '+limits+'. Length of one quarter: '+fmtGP(b/4)+' (shown to the nearest half vipala). Bhayāta: '+fmtGP(a)+'. '+namingData[i].name+' · quarter '+(r.p+1)+' · name syllable: '+S(r.sy)+' · Moon sign: '+namingSigns[r.r]+' · sign ruler: '+namingLords[r.r]+' · period lord at birth: '+namingData[i].lord+'.'+(r.boundary?' Exactly at a quarter boundary: by the method of the study notes this is taken as the end of the current quarter. By the angular method the next quarter would begin.':'')+' The bhayāta, bhabhoga and period lord have been sent to the period-balance calculator.');
});

for(const [ids,result] of [[['htSunrise','htDistrict','htSunriseMode','htLonDeg','htLonMin','htLonSec','htManualOffset','htOffsetReference'],'htSunriseOut'],[['htHours','htMinutes','htSeconds'],'htGhadiOut'],[['htBirth','htLocalSunrise','htPrevious'],'htIstOut'],[['htBhayat','htBhavog','htLord'],'htDashaOut'],[['htSun','htMoon'],'htTithiOut'],[['htNakDegree'],'htNakOut'],[['htNameNak','htNameA','htNameB'],'htNameOut']])for(const id of ids){$(id).addEventListener('input',()=>invalidate(result));$(id).addEventListener('change',()=>invalidate(result));}
// Preserve manual inputs but mark dependent results as requiring recalculation.
for(const id of ['htSunrise','htDistrict','htSunriseMode','htLonDeg','htLonMin','htLonSec','htManualOffset','htOffsetReference','htBirth','htLocalSunrise','htPrevious']){
 for(const event of ['input','change'])$(id).addEventListener(event,()=>{
 downstream(['htIstOut','htBYOut','htNameOut','htDashaOut']);
 $('htBYUse').hidden=true;
 });
}
for(const prefix of ['htBY','htBG']){
 const card=$(prefix+'Case').closest('.home-tool-card');
 for(const event of ['input','change'])card.addEventListener(event,()=>downstream(['htNameOut','htDashaOut']));
}
for(const id of ['htNameNak','htNameA','htNameB'])for(const event of ['input','change'])$(id).addEventListener(event,()=>invalidate('htDashaOut'));

})();
