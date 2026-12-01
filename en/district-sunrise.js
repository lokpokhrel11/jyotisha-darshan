// District-headquarters longitudes transcribed from the user-supplied Jyotish table.
// Time difference is measured against Kathmandu's listed longitude 85°19′ E.
// Values describe the listed headquarters, not every locality within a district.
(function(){
 'use strict';
 const rows=[
 ['Koshi Province',[
 ['Jhapa','Chandragadhi','88:04'],['Taplejung','Taplejung','87:41'],['Panchthar','Phidim','87:46'],['Ilam','Ilam','87:55'],['Morang','Biratnagar','87:17'],['Sunsari','Inaruwa','87:09'],['Dhankuta','Dhankuta','87:20'],['Terhathum','Myanglung','87:32'],['Sankhuwasabha','Khandbari','87:13'],['Bhojpur','Bhojpur','87:04'],['Solukhumbu','Salleri','86:36'],['Khotang','Diktel','86:48'],['Okhaldhunga','Okhaldhunga','86:32'],['Udayapur','Gaighat','86:32']]],
 ['Madhesh Province',[
 ['Rautahat','Gaur','85:16'],['Bara','Kalaiya','85:02'],['Parsa','Birgunj','84:52'],['Saptari','Rajbiraj','86:45'],['Siraha','Siraha','86:13'],['Dhanusha','Janakpurdham','85:56'],['Mahottari','Jaleshwar','85:48'],['Sarlahi','Malangwa','85:33']]],
 ['Bagmati Province',[
 ['Sindhuli','Madhi','85:55'],['Ramechhap','Manthali','86:06'],['Dolakha','Charikot','86:03'],['Sindhupalchok','Chautara','85:43'],['Kavrepalanchok','Dhulikhel','85:34'],['Lalitpur','Patan','85:20'],['Bhaktapur','Bhaktapur','85:26'],['Kathmandu','Kathmandu','85:19'],['Nuwakot','Bidur','85:08'],['Rasuwa','Dhunche','85:18'],['Dhading','Dhading Besi','84:54'],['Makwanpur','Hetauda','85:02'],['Chitwan','Bharatpur','84:26']]],
 ['Gandaki Province',[
 ['Gorkha','Gorkhakali','84:36'],['Lamjung','Besisahar','84:23'],['Manang','Chame','84:15'],['Nawalpur','Kawasoti','83:34'],['Kaski','Pokhara','83:51'],['Tanahun','Damauli','84:17'],['Syangja','Syangja','83:53'],['Parbat','Kushma','83:42'],['Baglung','Baglung','83:36'],['Myagdi','Beni','83:34'],['Mustang','Jomsom','83:44']]],
 ['Lumbini Province',[
 ['Parasi','Ramgram','83:34'],['Palpa','Tansen','83:53'],['Rupandehi','Bhairahawa','83:27'],['Kapilvastu','Taulihawa','83:03'],['Arghakhanchi','Sandhikharka','83:08'],['Gulmi','Tamghas','83:15'],['Rukum East','Rukumkot','82:22'],['Rolpa','Libang','82:38'],['Pyuthan','Khalanga','82:54'],['Dang','Ghorahi','82:29'],['Banke','Nepalgunj','81:38'],['Bardiya','Gulariya','81:20']]],
 ['Karnali Province',[
 ['Dolpa','Dunai','82:54'],['Rukum West','Musikot','82:29'],['Jumla','Khalanga','82:11'],['Kalikot','Manma','81:36'],['Mugu','Gamgadhi','82:10'],['Humla','Simikot','81:41'],['Salyan','Khalanga','82:10'],['Surkhet','Birendranagar','81:39'],['Jajarkot','Jajarkot','82:12'],['Dailekh','Dailekh','81:43']]],
 ['Sudurpashchim Province',[
 ['Bajhang','Chainpur','81:12'],['Bajura','Martadi','81:29'],['Achham','Mangalsen','81:15'],['Doti','Silgadhi','80:59'],['Kailali','Dhangadhi','80:36'],['Kanchanpur','Mahendranagar','80:11'],['Dadeldhura','Dadeldhura','80:35'],['Baitadi','Baitadi','80:16'],['Darchula','Darchula','80:33']]]
 ];
 const detailedDistrict=document.getElementById('lsDistrict');
 const district=detailedDistrict||document.getElementById('htDistrict');
 if(!district)return;
 const format=secs=>(secs<0?'-':'+')+String(Math.floor(Math.abs(secs)/60)).padStart(2,'0')+':'+String(Math.abs(secs)%60).padStart(2,'0');
 let count=0;
 for(const [province,list] of rows){
  const group=document.createElement('optgroup');group.label=province;
  for(const [name,hq,lon] of list){
   const [degrees,minutes]=lon.split(':').map(Number);
   const seconds=((degrees*60+minutes)-(85*60+19))*4;
   const option=document.createElement('option');
   option.value=format(seconds);
   option.textContent=name+' ('+hq+')';
   option.dataset.longitude=lon;
   option.dataset.district=name;
   group.append(option);count++;
  }
  district.append(group);
 }
 if(count!==77)throw new Error('District reference must contain 77 districts; found '+count);
 if(!detailedDistrict)return;
 const offset=document.getElementById('lsOffset');
 const details=document.getElementById('lsDistrictDetails');
 district.addEventListener('change',()=>{
  if(!district.value)return;
  const opt=district.selectedOptions[0];
  offset.value=district.value;
  details.textContent='The tabulated longitude of '+opt.textContent.split('(')[1].replace(')','')+', headquarters of '+opt.dataset.district+' district, is '+opt.dataset.longitude.replace(':','°')+'′ E. Taking Kathmandu\'s tabulated longitude of 85°19′ E as the reference, the time difference is '+district.value+' (minutes:seconds).';
  document.getElementById('lsCalculate').click();
 });
 offset.addEventListener('input',()=>{district.value='';details.textContent='The time difference has been changed by hand. It is no longer the tabulated value for the selected district.';});
})();