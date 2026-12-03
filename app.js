import {setupIgnition} from './src/ignition.js';
﻿import {colors,defaults,choices,normalize,price,money,encode,decode,safeLoad,safeSave,telemetry,modes,validateContact,createHistory} from './src/state.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
$('#formNext').disabled=false;
let storage;try{storage=localStorage;}catch{storage={getItem(){return null;},setItem(){throw Error('Storage unavailable');}};}
const savedRaw=safeLoad(storage,'vortex-builds',[]);let saved=Array.isArray(savedRaw)?savedRaw.slice(0,8).filter(x=>x&&typeof x==='object').map(normalize):[];
let state=location.search?decode(location.search):normalize(safeLoad(storage,'vortex-current',defaults));
const history=createHistory(state),systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
let prefs={quality:'Auto',reduced:false,rotate:false,sensitivity:1,volume:.08,...safeLoad(storage,'vortex-preferences',{})};
if(!['Auto','Ultra','High','Balanced','Performance'].includes(prefs.quality))prefs.quality='Auto';prefs.sensitivity=Math.max(.2,Math.min(2,Number(prefs.sensitivity)||1));prefs.volume=Math.max(0,Math.min(.3,Number(prefs.volume)||0));
let scene=null,audio=null,mode='STRADA';
function announce(message){$('#configStatus').textContent=message;}
function download(blob,name){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function summary(s){return `${colors[s.color][0]} / ${s.finish}\n${s.wheel} wheels / ${s.caliper} calipers\n${s.interior}\nCarbon aero: ${s.aero?'Included':'Not selected'}\nFictional estimate: ${money(price(s))} USD`;}
function fillSelect(id,items){items.forEach(value=>{const option=document.createElement('option');option.value=value;option.textContent=value;$(id).append(option);});}
for(const [key,values] of Object.entries(choices))fillSelect('#'+key,values);
colors.forEach(([name,color],index)=>{const button=document.createElement('button');button.style.setProperty('--swatch',color);button.setAttribute('aria-label',name);button.title=name;button.addEventListener('click',()=>update({...state,color:index}));$('#colors').append(button);});
function render(){
 $('#finishName').textContent=colors[state.color][0];$$('#colors button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.color)));
 for(const key of Object.keys(choices))$('#'+key).value=state[key];$('#aeroPackage').checked=state.aero;$('#price').textContent=money(price(state));$('#reservationConfig').textContent=summary(state);$('#reservationConfig').style.whiteSpace='pre-line';
 $('#undo').disabled=!history.canUndo;$('#redo').disabled=!history.canRedo;
 const interiorColors=['#151515','#54171c','#b4a38c','#25282c','#14223e'];$('#cockpitPreview').style.setProperty('--interior',interiorColors[choices.interior.indexOf(state.interior)]);
 scene?.apply(state);if(scene)scene.view($('#viewMode').value);
}
function update(next){state=normalize(next);history.set(state);render();if(!safeSave(storage,'vortex-current',state))announce('Changes applied. Browser storage is unavailable.');}
for(const key of Object.keys(choices))$('#'+key).addEventListener('change',e=>update({...state,[key]:e.target.value}));
$('#aeroPackage').addEventListener('change',e=>update({...state,aero:e.target.checked}));
$('#undo').onclick=()=>{state=history.undo();render();safeSave(storage,'vortex-current',state);};$('#redo').onclick=()=>{state=history.redo();render();safeSave(storage,'vortex-current',state);};
$('#resetConfig').onclick=()=>{update(defaults);announce('Configuration reset to the GODMODE signature build.');};
$('#randomize').onclick=()=>{const next={...state,color:Math.floor(Math.random()*colors.length),aero:Math.random()>.5};for(const [key,options]of Object.entries(choices))next[key]=options[Math.floor(Math.random()*options.length)];update(next);};
function renderSaved(){const select=$('#savedBuilds');select.replaceChildren(new Option('Select a saved build',''));saved.forEach((s,i)=>select.add(new Option(`${i+1}. ${colors[s.color][0]} / ${money(price(s))}`,String(i))));}
$('#saveConfig').onclick=()=>{if(saved.length>=8)saved.shift();saved.push({...state});renderSaved();announce(safeSave(storage,'vortex-builds',saved)?'Build saved in this browser.':'Build available for this visit; storage is unavailable.');};
$('#savedBuilds').onchange=e=>{if(e.target.value!=='')update(saved[Number(e.target.value)]);};
$('#compare').onclick=()=>{const host=$('#comparison');if(!saved.length){announce('Save a build first to compare it with your current selection.');return;}host.replaceChildren();const table=document.createElement('table');const caption=document.createElement('caption');caption.textContent='Current configuration compared with your latest saved build';table.append(caption);for(const [label,a,b] of [['Build','Current','Last saved'],['Color',colors[state.color][0],colors[saved.at(-1).color][0]],...Object.keys(choices).map(k=>[k,state[k],saved.at(-1)[k]]),['Carbon aero',state.aero?'Yes':'No',saved.at(-1).aero?'Yes':'No'],['Fictional price',money(price(state)),money(price(saved.at(-1)))]]){const row=table.insertRow();[label,a,b].forEach(value=>{const cell=row.insertCell();cell.textContent=value;});}host.append(table);host.hidden=false;host.scrollIntoView({behavior:motionReduced()?'instant':'smooth',block:'center'});};
$('#share').onclick=async()=>{const url=new URL(location.href);url.search=encode(state);url.hash='configure';try{await navigator.clipboard.writeText(url.href);announce('Configuration link copied.');}catch{prompt('Copy your configuration link',url.href);}};
$('#downloadConfig').onclick=()=>download(new Blob([`VORTEX V12 / GODMODE\nFICTIONAL CONCEPT CONFIGURATION\n\n${summary(state)}\n\nNot a quotation or a vehicle available for sale.`],{type:'text/plain'}),'vortex-configuration.txt');
renderSaved();render();

function motionReduced(){return systemMotion.matches||prefs.reduced;}
function applyPrefs(){document.body.classList.toggle('reduced',motionReduced());$('#quality').value=prefs.quality;$('#reduceMotion').checked=prefs.reduced;$('#autoRotate').checked=prefs.rotate;$('#sensitivity').value=prefs.sensitivity;$('#volume').value=prefs.volume;scene?.setQuality(prefs.quality);scene?.settings({...prefs,reduced:motionReduced()});audio?.setVolume(prefs.volume);safeSave(storage,'vortex-preferences',prefs);}
for(const [id,key]of [['quality','quality'],['reduceMotion','reduced'],['autoRotate','rotate'],['sensitivity','sensitivity'],['volume','volume']])$('#'+id).addEventListener('input',e=>{prefs[key]=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?Number(e.target.value):e.target.value;applyPrefs();});
$('#resetPreferences').onclick=()=>{prefs={quality:'Auto',reduced:false,rotate:false,sensitivity:1,volume:.08};applyPrefs();};systemMotion.addEventListener('change',applyPrefs);applyPrefs();
$('#settingsOpen').onclick=()=>$('#settingsDialog').showModal();
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
let loadingScene=false;
async function loadScene(){
 if(scene||loadingScene)return;
 loadingScene=true;
 $('#loadScene').disabled=true;
 $('#renderStatus').textContent='Preparing original 3D scene…';
 try{
  const {createShowroom}=await import('./src/showroom.js');
  scene=createShowroom($('#sceneHost'),text=>$('#renderStatus').textContent=text);
  scene.apply(state);
  scene.view($('#viewMode').value);
  scene.setEnvironment($('#environment').value);
  applyPrefs();
  // Confirm a real frame before removing the image fallback.
  scene.render();
  $('#fallbackCar').hidden=true;
  $('#loadScene').hidden=true;
  $('#renderStatus').textContent='3D ready · original procedural concept';
 }catch(error){
  scene?.dispose();
  scene=null;
  $('#sceneHost').replaceChildren();
  $('#fallbackCar').hidden=false;
  $('#renderStatus').textContent=/webgl|context/i.test(error.message)
   ?'3D unavailable: WebGL 2 could not start. Static artwork and configuration controls remain usable.'
   :'3D unavailable: engine files could not load. Run npm install once, then restart Live Server or use npm run dev.';
  $('#loadScene').textContent='RETRY 3D';
  $('#loadScene').disabled=false;
 }finally{loadingScene=false;}
}
$('#loadScene').onclick=loadScene;
$('#sceneHost').addEventListener('sceneerror',()=>{scene?.dispose();scene=null;$('#fallbackCar').hidden=false;$('#loadScene').hidden=false;$('#loadScene').disabled=false;$('#loadScene').textContent='RETRY 3D';});
$('#environment').onchange=e=>{scene?.setEnvironment(e.target.value);if(!scene)announce('Activate 3D to preview this environment.');};$('#viewMode').onchange=e=>{scene?.view(e.target.value);if(!scene)announce('Activate 3D to explore engineering views.');};
$('#orbitLeft').onclick=()=>scene?scene.rotate(-.3):announce('Activate 3D to rotate the vehicle.');$('#orbitRight').onclick=()=>scene?scene.rotate(.3):announce('Activate 3D to rotate the vehicle.');$('#distance').oninput=e=>scene?.distance(e.target.value);$('#exposure').oninput=e=>scene?.exposure(e.target.value);$('#cameraReset').onclick=()=>{scene?.reset();$('#distance').value=9;$('#exposure').value=1.2;scene?.exposure(1.2);};
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('#showroom').requestFullscreen();}catch{announce('Fullscreen is unavailable in this browser.');}};
const photoFilters={Original:'none',Cinematic:'contrast(1.15) saturate(.8)',Noir:'grayscale(1) contrast(1.2)','Golden Hour':'sepia(.35) saturate(1.3)',Titanium:'grayscale(.7) contrast(1.1)'};
$('#photoFilter').onchange=e=>$('#sceneHost').style.filter=photoFilters[e.target.value];
$('#capture').onclick=()=>{try{if(!scene){announce('Activate the 3D showroom before capturing a photo.');return;}const source=scene.capture(false),output=document.createElement('canvas');output.width=source.width;output.height=source.height;const ctx=output.getContext('2d');ctx.filter=photoFilters[$('#photoFilter').value];ctx.drawImage(source,0,0);ctx.filter='none';if($('#watermark').checked){ctx.fillStyle='white';ctx.font=`bold ${Math.max(14,output.width*.025)}px Arial`;ctx.fillText('VORTEX / GODMODE — FICTIONAL CONCEPT',20,output.height-25);}output.toBlob(blob=>{if(blob)download(blob,'vortex-godmode.png');else announce('Image export unavailable.');});}catch{announce('Unable to export this image. Try another browser.');}};

const menu=$('#menu'),nav=$('#nav');function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
menu.onclick=()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));if(open)nav.querySelector('a').focus();};
nav.querySelectorAll('a').forEach(a=>a.onclick=closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}if(e.key==='Tab'&&nav.classList.contains('open')){const items=[menu,...nav.querySelectorAll('a')],first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
matchMedia('(min-width:801px)').addEventListener('change',closeMenu);
let pending=false;function scrollUpdate(){const full=document.documentElement.scrollHeight-innerHeight;$('.progress').style.transform=`scaleX(${full?scrollY/full:0})`;$('header').classList.toggle('scrolled',scrollY>30);let active;$$('nav a').forEach(a=>{if($(a.hash).getBoundingClientRect().top<180)active=a;});$$('nav a').forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));pending=false;}
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(scrollUpdate);}},{passive:true});addEventListener('resize',scrollUpdate);scrollUpdate();
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pending');observer.unobserve(e.target);}}),{threshold:.08});$$('.editorial,.lab-section,.gallery').forEach(el=>{el.classList.add('reveal');if(!motionReduced())el.classList.add('pending');observer.observe(el);});const engineObserver=new IntersectionObserver(entries=>$('.engine-diagram').classList.toggle('paused',!entries[0].isIntersecting));engineObserver.observe($('.engine-diagram'));}

for(let i=0;i<12;i++){const cylinder=document.createElement('div');cylinder.className='cylinder';cylinder.style.setProperty('--i',i);cylinder.setAttribute('aria-hidden','true');$('#cylinders').append(cylinder);}
Object.keys(modes).forEach(name=>{const button=document.createElement('button');button.textContent=name;button.setAttribute('aria-pressed',String(name===mode));button.onclick=()=>{mode=name;$$('#driveModes button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));updateTelemetry();};$('#driveModes').append(button);});
function updateTelemetry(){const t=telemetry($('#rpm').value,mode);$('#rpmOutput').textContent=`${t.rpm} RPM`;$('#speed').textContent=t.speed;$('#power').textContent=`${t.power} HP`;$('#torque').textContent=`${t.torque} Nm`;$('#temp').textContent=`${t.temp} °C`;$('#gear').textContent=`GEAR ${t.gear} / 8`;$('#modeText').textContent=mode;$('#cockpitMode').textContent=mode;$('#cockpitSpeed').textContent=t.speed;$('#rpmBar').style.width=`${t.rpm/9000*100}%`;$('.engine-diagram').style.setProperty('--rpm-duration',`${60/t.rpm*16}s`);audio?.rpm(t.rpm);const points=[];for(let r=900;r<=9000;r+=300)points.push(telemetry(r,mode));for(const [id,key,max]of [['powerCurve','power',1050],['torqueCurve','torque',950]])$('#'+id).setAttribute('d',points.map((p,i)=>`${i?'L':'M'}${(p.rpm-900)/8100*500},${130-p[key]/max*120}`).join(' '));}
$('#rpm').oninput=updateTelemetry;updateTelemetry();
$('#audioToggle').onclick=async()=>{try{if(!audio){const {createAudio}=await import('./src/audio.js');audio=await createAudio(prefs.volume);audio.rpm($('#rpm').value);$('#audioToggle').textContent='MUTE ENGINE SOUND';$('#audioToggle').setAttribute('aria-pressed','true');}else{audio.dispose();audio=null;$('#audioToggle').textContent='ENABLE SYNTHESIZED ENGINE SOUND';$('#audioToggle').setAttribute('aria-pressed','false');}}catch{$('#audioToggle').textContent='AUDIO UNAVAILABLE';}};
$('#ambient').oninput=e=>$('#cockpitPreview').style.setProperty('--ambient',e.target.value);
function updateAir(){const speed=Number($('#airSpeed').value);$('#airOutput').textContent=`${speed} km/h`;$('.air-lines').style.setProperty('--air-duration',`${Math.max(.3,4-speed/110)}s`);$('.air-lines').style.animationPlayState=speed===0?'paused':'running';}$('#airSpeed').oninput=updateAir;$('#airDensity').onchange=e=>$('.air-lines').style.setProperty('--density',e.target.value+'px');$('#airToggle').onclick=()=>{const off=$('#airStage').classList.toggle('off');$('#airToggle').setAttribute('aria-pressed',String(!off));$('#airToggle').textContent=off?'AIRFLOW OFF':'AIRFLOW ON';};updateAir();

const shots=$$('[data-gallery]');let galleryIndex=0;function galleryShow(i){galleryIndex=(i+shots.length)%shots.length;const shot=shots[galleryIndex],source=shot.querySelector('img'),image=$('#galleryDialog>img');$('#galleryCaption').textContent=shot.dataset.gallery;image.src=source.currentSrc||source.src;image.alt=source.alt;image.width=source.width;image.height=source.height;$('#galleryDialog').classList.remove('titanium','noir','zoomed');$('#galleryZoom').setAttribute('aria-pressed','false');}shots.forEach((shot,i)=>shot.onclick=()=>{galleryShow(i);$('#galleryDialog').showModal();});$('#galleryPrev').onclick=()=>galleryShow(galleryIndex-1);$('#galleryNext').onclick=()=>galleryShow(galleryIndex+1);$('#galleryZoom').setAttribute('aria-pressed','false');$('#galleryZoom').onclick=()=>{const zoomed=$('#galleryDialog').classList.toggle('zoomed');$('#galleryZoom').setAttribute('aria-pressed',String(zoomed));};$('#galleryDialog').onkeydown=e=>{if(e.key==='ArrowLeft'){e.preventDefault();galleryShow(galleryIndex-1);}if(e.key==='ArrowRight'){e.preventDefault();galleryShow(galleryIndex+1);}};
let stage=0,request=null;const form=$('#interest');form.addEventListener('submit',event=>{event.preventDefault();if(stage===2)return;if(stage===0){const data=Object.fromEntries(new FormData(form));const errors=validateContact(data);for(const name of ['name','email','phone']){$('#'+name+'Error').textContent=errors[name]??'';form.elements[name].setAttribute('aria-invalid',String(Boolean(errors[name])));}if(Object.keys(errors).length){form.elements[Object.keys(errors)[0]].focus();return;}request={...data,build:{...state}};$('#reviewDetails').textContent=`${data.name}\n${data.email}\nContact by ${data.contact}${data.contact==='Phone'?' / '+data.phone:''}\n\n${summary(request.build)}`;$('#contactStep').hidden=true;$('#reviewStep').hidden=false;$('#stepLabel').textContent='STEP 2 / REVIEW';$('#formNext').textContent='CONFIRM FICTIONAL REQUEST';stage=1;$('#editDetails').focus();}else{stage=2;$('#reviewStep').hidden=true;$('#formNext').hidden=true;$('#stepLabel').textContent='DEMO COMPLETE';$('#status').textContent='Your fictional request is complete. No data was sent or stored. Download a local summary if you wish.';$('#downloadReservation').hidden=false;$('#downloadReservation').focus();}});
$('#editDetails').onclick=()=>{stage=0;$('#contactStep').hidden=false;$('#reviewStep').hidden=true;$('#stepLabel').textContent='STEP 1 / YOUR DETAILS';$('#formNext').textContent='REVIEW DEMO REQUEST';form.elements.name.focus();};
$('#downloadReservation').onclick=()=>{if(request)download(new Blob([`FICTIONAL DEMO REQUEST — NO RESERVATION CREATED\n${request.name}\n${request.email}\n${request.phone}\nContact preference: ${request.contact}\n\n${summary(request.build)}`],{type:'text/plain'}),'vortex-demo-request.txt');};
let drive;$('#driveOpen').onclick=async()=>{$('#driveDialog').showModal();try{if(!drive){const {createDrive}=await import('./src/drive.js');drive=createDrive($('#driveHost'));}drive.resume();}catch{$('#driveHost').textContent='Arcade demo unavailable. The core experience remains usable.';}};$('#driveDialog').addEventListener('close',()=>drive?.pause());$('#drivePause').onclick=()=>{if(drive){const paused=drive.toggle();$('#drivePause').textContent=paused?'RESUME':'PAUSE';}};$('#driveReset').onclick=()=>drive?.reset();$$('[data-drive]').forEach(b=>{b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);drive?.input(b.dataset.drive,true);});for(const name of ['pointerup','pointercancel'])b.addEventListener(name,()=>drive?.input(b.dataset.drive,false));});
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('page-hidden',document.hidden);if(document.hidden){audio?.suspend();drive?.pause();}else audio?.resume();});
addEventListener('pagehide',event=>{if(event.persisted){audio?.suspend();drive?.pause();return;}scene?.dispose();audio?.dispose();drive?.dispose();});
// A dedicated lifecycle owns the cinematic and releases all GPU/audio resources.
const ignition=setupIgnition({isReduced:motionReduced,volume:()=>prefs.volume});
