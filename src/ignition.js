import {ignitionFrame} from './ignition-timeline.js';

export function setupIgnition({isReduced,volume}){
 clearTimeout(window.vortexIntroWatchdog);
 const overlay=document.querySelector('#boot'),host=document.querySelector('#ignitionScene'),image=document.querySelector('.hero-art img');
 const headline=document.querySelector('.hero-title h1');
 headline.setAttribute('aria-label',headline.textContent.replace(/V12/,' V12'));
 let letter=0;
 for(const parent of [headline,headline.querySelector('em')]){
  for(const node of [...parent.childNodes]){
   if(node.nodeType!==Node.TEXT_NODE)continue;
   const fragment=document.createDocumentFragment();
   for(const character of node.textContent){const span=document.createElement('span');span.className='ignition-letter';span.setAttribute('aria-hidden','true');span.textContent=character===' '?'\u00a0':character;span.style.setProperty('--letter',letter++);fragment.append(span);}
   node.replaceWith(fragment);
  }
 }
 const content=[...document.querySelectorAll('body>header,body>main,body>footer,body>.skip,body>dialog')];
 let active=false,frame=0,timeout=0,visual=null,sound=null,start=0,run=0,restoreFocus=null,short=false,assets=0,assetFailures=0,cancelAudio=false;
 const $=s=>overlay.querySelector(s);
 function sessionSeen(){try{return sessionStorage.getItem('vortex-ignition-v1')==='seen';}catch{return false;}}
 function markSeen(){try{sessionStorage.setItem('vortex-ignition-v1','seen');}catch{}}
 function close({immediate=false,focus=false}={}){
  if(!active)return;active=false;run++;cancelAnimationFrame(frame);clearTimeout(timeout);
  if(visual){const stats=visual.stats();overlay.dataset.frameMetrics=JSON.stringify(stats);}
  visual?.dispose();visual=null;sound?.dispose();sound=null;cancelAudio=true;
  const animations=overlay.getAnimations({subtree:true});animations.forEach(a=>a.cancel());
  content.forEach(el=>{el.inert=false;});document.documentElement.classList.remove('ignition-pending');document.body.classList.remove('ignition-active');overlay.hidden=true;overlay.setAttribute('aria-hidden','true');markSeen();
  if(!immediate&&!isReduced()){document.body.classList.remove('ignition-entered');void document.body.offsetWidth;document.body.classList.add('ignition-entered');}
  overlay.dataset.running='false';overlay.dispatchEvent(new CustomEvent('ignitioncomplete'));
  if(focus){const target=restoreFocus?.isConnected?restoreFocus:document.querySelector('#home h1');target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
 }
 function fallback(){visual?.dispose();visual=null;overlay.dataset.level='fallback';host.replaceChildren();$('#ignitionFallback').hidden=false;}
 function reportAsset(failed=false){if(!active)return;assets++;if(failed)assetFailures++;$('#bootProgress').value=assets;$('#assetPercent').textContent=`${Math.round(assets/2*100)}%`;$('#assetLabel').textContent=assetFailures?'ASSETS CHECKED / FALLBACK AVAILABLE':'CORE ASSETS READY';}
 function update(now){
  if(!active)return;
  const elapsed=(now-start)/1000;
  if(document.hidden){close({immediate:true});return;}
  if(isReduced()){close({immediate:true,focus:true});return;}
  const duration=short?2.6:6;const f=ignitionFrame(elapsed*(6/duration));
  overlay.dataset.chapter=f.chapter;$('#bootStatus').textContent=f.chapter;$('#introRPM').textContent=f.rpm.toLocaleString('en-US');$('#introRpmBar').style.transform=`scaleX(${Math.min(1,f.rpm/3000)})`;
  overlay.style.setProperty('--burn',f.burn);overlay.style.setProperty('--pull',f.pull);overlay.style.setProperty('--launch',f.launch);overlay.style.setProperty('--reveal',f.reveal);overlay.style.setProperty('--light',f.light);
  const tyre=$('#fallbackRotor');tyre.style.transform=`rotate(${-f.angle}rad)`;
  overlay.dataset.wheelAngle=(-f.angle).toFixed(4);overlay.dataset.caliperAngle='0';
  try{visual?.update(f);}catch{fallback();}
  sound?.update(f);
  if(elapsed>=duration){close({focus:true});return;}
  frame=requestAnimationFrame(update);
 }
 async function play({replay=false}={}){
  if(active)close({immediate:true});
  document.querySelector('#settingsDialog')?.close();restoreFocus=replay?document.querySelector('#settingsOpen'):null;
  if(replay)window.scrollTo({top:0,behavior:'instant'});
  active=true;const token=++run;assets=0;assetFailures=0;cancelAudio=false;overlay.dataset.running='true';delete overlay.dataset.artwork;delete host.dataset.disposed;delete host.dataset.peakSmoke;host.replaceChildren();overlay.dataset.level='fallback';$('#ignitionFallback').hidden=false;overlay.hidden=false;overlay.setAttribute('aria-hidden','false');
  content.forEach(el=>{el.inert=true;});document.body.classList.add('ignition-active');document.documentElement.classList.add('ignition-pending');$('#skipIntro').focus({preventScroll:true});
  $('#introSound').setAttribute('aria-pressed','false');$('#introSound').textContent='ENABLE SOUND';$('#bootProgress').value=0;$('#assetPercent').textContent='0%';$('#assetLabel').textContent='CHECKING CORE ASSETS';
  const reduced=isReduced(),seen=sessionSeen();short=!replay&&seen;
  if(reduced){overlay.dataset.level='reduced';$('#bootStatus').textContent='EXPERIENCE READY';timeout=setTimeout(()=>close({immediate:true,focus:replay}),220);return;}
  const compact=innerWidth<600||(navigator.hardwareConcurrency??8)<=4||(navigator.deviceMemory??8)<=4;
  short=short||compact;start=performance.now();timeout=setTimeout(()=>close({immediate:true,focus:true}),7500);frame=requestAnimationFrame(update);
  (image.decode?image.decode():Promise.resolve()).then(()=>{if(token===run)reportAsset();},()=>{if(token===run){overlay.dataset.artwork='unavailable';reportAsset(true);}});
  // The cinematic begins immediately with independent SVG wheel layers, then upgrades to WebGL.
  try{const {createIgnitionWheel}=await import('./ignition-wheel.js');if(!active||token!==run)return;visual=createIgnitionWheel(host,{compact});overlay.dataset.level=compact?'optimized':'cinematic';visual.update(ignitionFrame((performance.now()-start)/1000*(short?6/2.6:1)));$('#ignitionFallback').hidden=true;reportAsset();}
  catch{if(active&&token===run){fallback();reportAsset(true);}}
 }
 $('#skipIntro').onclick=()=>close({immediate:true,focus:true});
 $('#introSound').onclick=async()=>{
  if(sound){sound.dispose();sound=null;cancelAudio=true;$('#introSound').textContent='ENABLE SOUND';$('#introSound').setAttribute('aria-pressed','false');return;}
  if($('#introSound').disabled)return;
  const token=run;$('#introSound').disabled=true;cancelAudio=false;
  try{const {createIgnitionAudio}=await import('./ignition-audio.js');const audio=await createIgnitionAudio(volume());if(!active||token!==run||cancelAudio){audio.dispose();return;}sound=audio;$('#introSound').setAttribute('aria-pressed','true');$('#introSound').textContent='MUTE SOUND';}
  catch{$('#introSound').textContent='SOUND UNAVAILABLE';}
  finally{$('#introSound').disabled=false;}
 };
 function keyboard(event){if(!active)return;if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close({immediate:true,focus:true});}if(event.key==='Tab'){const buttons=[$('#introSound'),$('#skipIntro')].filter(el=>!el.disabled);const next=event.shiftKey?buttons.at(-1):buttons[0];if(!buttons.includes(document.activeElement)||(event.shiftKey&&document.activeElement===buttons[0])||(!event.shiftKey&&document.activeElement===buttons.at(-1))){event.preventDefault();next.focus();}}}
 document.addEventListener('keydown',keyboard,true);
 host.addEventListener('ignitionerror',fallback);
 document.addEventListener('visibilitychange',()=>{if(active&&document.hidden)close({immediate:true});});
 window.addEventListener('pagehide',()=>close({immediate:true}));
 document.querySelector('#replayIntro').onclick=()=>play({replay:true});
 // A startup failure must still release the site, including its inert state.
 window.addEventListener('ignition-emergency-skip',()=>close({immediate:true,focus:true}));
 if(!sessionSeen())play();else{document.documentElement.classList.remove('ignition-pending');document.body.classList.add('ignition-entered');overlay.hidden=true;}
 return {play,skip:()=>close({immediate:true,focus:true}),get active(){return active;}};
}
