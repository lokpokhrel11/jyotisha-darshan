// Run: node tests/calculators-en.cjs  (English edition of the quick calculators)
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const nodes={};
for(const m of read('en/index.html').matchAll(/id="([^"]+)"/g))nodes[m[1]]={value:'',textContent:'',hidden:false,children:[],handlers:{},addEventListener(k,f){(this.handlers[k]??=[]).push(f)},dispatchEvent(e){for(const f of this.handlers[e.type]||[])f(e)},closest(){return this}};
const w={};
new Function('window',read('en/nakshatra-data.js'))(w);
new Function('document','window','Event',read('en/home-tools.js'))({getElementById:id=>nodes[id]||null},w,class{constructor(type){this.type=type}});
let count=0;
function test(vals,btn,out,expected){for(const [k,v] of Object.entries(vals))nodes[k].value=String(v);nodes[btn].dispatchEvent({type:'click'});const t=nodes[out].textContent;for(const x of expected)assert.ok(t.includes(x),JSON.stringify({vals,expected:x,actual:t}));assert.doesNotMatch(t.replace(/\([ऀ-ॿ]+\)/g,''),/[ऀ-ॿ]/,t);count++}
const rows='चु चे चो ला|ली लु ले लो|अ इ उ ए|ओ वा वी वु|वे वो का की|कु घ ङ छ|के को हा ही|हु हे हो डा|डी डु डे डो|मा मी मु मे|मो टा टी टु|टे टो पा पी|पु ष ण ठ|पे पो रा री|रु रे रो ता|ती तु ते तो|ना नी नु ने|नो या यी यु|ये यो भा भी|भु धा फा ढा|भे भो जा जी|खी खु खे खो|गा गी गु गे|गो सा सी सु|से सो दा दी|दु थ झ ञ|दे दो चा ची'.split('|').map(x=>x.split(' '));
const signs='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
const angle=s=>[Math.floor(s/108000),Math.floor(s%108000/3600),Math.floor(s%3600/60),s%60].join('/');
for(let j=0;j<108;j++){const i=Math.floor(j/4),p=j%4;for(const k of [0,6000,11999])test({htNakDegree:angle(j*12000+k)},'htNakGo','htNakOut',['quarter '+(p+1),'('+rows[i][p]+')','sign: '+signs[Math.floor(j/9)]]);test({htNameNak:i,htNameA:(p*15+7)+'/30',htNameB:'60/00'},'htNameGo','htNameOut',['quarter '+(p+1),'('+rows[i][p]+')'])}
const names='Pratipadā Dvitīyā Tṛtīyā Caturthī Pañcamī Ṣaṣṭhī Saptamī Aṣṭamī Navamī Daśamī Ekādaśī Dvādaśī Trayodaśī Caturdaśī Pūrṇimā'.split(' ');
for(let j=0;j<30;j++)for(const k of [0,43199])test({htSun:'0',htMoon:angle(j*43200+k)},'htTithiGo','htTithiOut',[(j===29?'Amāvasyā':names[j%15]),(j<15?'bright fortnight':'dark fortnight')]);
for(const [k,y] of Object.entries({ketu:7,venus:20,sun:6,moon:10,mars:7,rahu:18,jupiter:16,saturn:19,mercury:17}))test({htLord:k,htBhayat:'30/00',htBhavog:'60/00'},'htDashaGo','htDashaOut',[Math.floor(y/2)+' years '+(y%2?6:0)+' months 0 days']);
for(const v of [{htSunriseMode:'district',htDistrict:'+01:00'},{htSunriseMode:'longitude',htLonDeg:85,htLonMin:34,htLonSec:0},{htSunriseMode:'manual',htManualOffset:'-02:44',htOffsetReference:'standard'}])test({htSunrise:'05:24',...v},'htSunriseGo','htSunriseOut',['05:23:00']);
test({htBirth:'11:00',htPrevious:'current'},'htIstGo','htIstOut',['14 ghaṭī 2 pala 30 vipala']);
test({htBYCase:'two',htBYCurrent:'8/33'},'htBYGo','htBYOut',['5 ghaṭī 29 pala 30 vipala']);nodes.htBYUse.dispatchEvent({type:'click'});
test({htBGCase:'two',htBGCurrent:'8/33',htBGNext:'15/05'},'htBGGo','htBGOut',['66 ghaṭī 32 pala']);nodes.htBGUse.dispatchEvent({type:'click'});
test({htNameNak:18},'htNameGo','htNameOut',['(ये)','Moon sign: Sagittarius','16 ghaṭī 38 pala','33 ghaṭī 16 pala','49 ghaṭī 54 pala']);
test({},'htDashaGo','htDashaOut',['6 years 5 months 2 days']);
test({htHours:0,htMinutes:0,htSeconds:1},'htGhadiGo','htGhadiOut',['2.5 vipala']);
console.log(count+' English calculator cases passed (simulated DOM).');
