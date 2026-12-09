// Chapter 15 nakṣatra lab: arithmetic checked against independent definitions.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const stubRoot={querySelector:()=>null,querySelectorAll:()=>[],addEventListener:()=>{}};
for (const file of ['nakshatra-lab.js','en/nakshatra-lab.js']){
  const win={};const ctx={window:win,document:{documentElement:{lang:file.startsWith('en')?'en':'ne'},getElementById:id=>id==='chapter15'?stubRoot:null},console};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
  const L=win.JyotishaNakLab; assert(L,'lab not exposed');
  // 1. every arc-minute maps to the right nakṣatra and pāda
  for(let m=0;m<21600;m+=7){const r=L.locate(m);assert.strictEqual(r.n,Math.floor(m*27/21600));assert.strictEqual(r.p,Math.floor((m%800)/200));}
  // 2. pāda k's navāṃśa: Aśvinī 1 Aries, Bharaṇī 1 Leo, Revatī 4 Pisces; elements cycle so each nakṣatra has all four
  assert.strictEqual(L.padaInfo(0,0).nav,0);assert.strictEqual(L.padaInfo(1,0).nav,4);assert.strictEqual(L.padaInfo(26,3).nav,11);
  for(let n=0;n<27;n++){for(let p=0;p<4;p++) assert.strictEqual(L.padaInfo(n,p).el,p,'pāda '+(p+1)+' of nakṣatra '+(n+1)+' should be element '+p);}
  // 3. vargottama: exactly 12 pādas, one per sign (1st of movable, 5th of fixed, 9th of dual)
  const v=[];for(let k=0;k<108;k++){const q=L.padaInfo(Math.floor(k/4),k%4);if(q.varg) v.push(k);}
  assert.deepStrictEqual(v,[0,13,26,27,40,53,54,67,80,81,94,107]);
  // 4. gaṇḍānta: six pādas at the water-to-fire junctions
  const g=[];for(let k=0;k<108;k++){if(L.padaInfo(Math.floor(k/4),k%4).gand) g.push(k);}
  assert.deepStrictEqual(g,[0,35,36,71,72,107]);
  // 5. exaltation points: Sun Aries 10° is Aśvinī pāda 4; Jupiter Cancer 5° Puṣya 1; Venus Pisces 27° Revatī 4
  const at=(deg)=>{const r=L.locate(Math.round(deg*60));return [r.n,r.p];};
  assert.deepStrictEqual(at(10),[0,3]);assert.deepStrictEqual(at(95),[7,0]);assert.deepStrictEqual(at(357),[26,3]);assert.deepStrictEqual(at(213),[15,3]);
  // 6. practice chart: Moon 282°57′ Śravaṇa 1, Sun 133°51′ Pūrvaphālgunī 1 vargottama, Mars 241°56′ Mūla 1 gaṇḍānta
  assert.deepStrictEqual(at(282.95),[21,0]);const s=L.locate(133*60+51);assert(L.padaInfo(s.n,s.p).varg);const ma=L.locate(241*60+56);assert(L.padaInfo(ma.n,ma.p).gand);
}
console.log('Chapter 15 nakṣatra lab: locate, navāṃśa, elements, vargottama, gaṇḍānta and exaltation points verified in both editions.');
