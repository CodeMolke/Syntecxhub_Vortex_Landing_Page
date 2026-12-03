import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {colors,choices} from './state.js';

export function createShowroom(host,onStatus){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 host.appendChild(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,150);scene.background=new T.Color('#08090b');scene.fog=new T.FogExp2('#08090b',.025);
 camera.position.set(7,3.3,7);const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,.8,0);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=6;controls.maxDistance=15;controls.maxPolarAngle=Math.PI/2.03;controls.saveState();
 const generator=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=generator.fromScene(room,.04);scene.environment=env.texture;room.dispose();generator.dispose();
 scene.add(new T.HemisphereLight(0xc3d9fa,0x282025,2));
 const key=new T.DirectionalLight(0xffffff,5);key.position.set(3,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:22});key.shadow.bias=-.001;scene.add(key);
 const rim=new T.DirectionalLight(0xe50914,4);rim.position.set(-5,3,-4);scene.add(rim);
 const paint=new T.MeshPhysicalMaterial({color:0xe50914,metalness:.85,roughness:.25,clearcoat:1,clearcoatRoughness:.15});
 const carbon=new T.MeshStandardMaterial({color:'#222429',metalness:.6,roughness:.5});
 // Original woven carbon shader: standard PBR lighting retained with a small UV weave modulation.
 carbon.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float weave = step(0.5, fract(vMapUv.x * 90.0)) * step(0.5, fract(vMapUv.y * 90.0)); diffuseColor.rgb *= 0.65 + weave * 0.35;');};
 const weaveCanvas=document.createElement('canvas');weaveCanvas.width=weaveCanvas.height=32;const weaveContext=weaveCanvas.getContext('2d');
 weaveContext.fillStyle='#35383c';weaveContext.fillRect(0,0,32,32);for(let y=0;y<4;y++)for(let x=0;x<4;x++){weaveContext.fillStyle=(x+y)%2?'#1a1c20':'#777b81';weaveContext.fillRect(x*8,y*8,7,7);weaveContext.fillStyle='#494c52';weaveContext.fillRect(x*8,y*8,2,7);}
 const weaveMap=new T.CanvasTexture(weaveCanvas);weaveMap.wrapS=weaveMap.wrapT=T.RepeatWrapping;weaveMap.repeat.set(10,10);carbon.map=weaveMap;
 const glass=new T.MeshPhysicalMaterial({color:'#10202a',metalness:.45,roughness:.1,clearcoat:1});
 const rubber=new T.MeshStandardMaterial({color:'#08090a',roughness:.95}),alloy=new T.MeshStandardMaterial({color:'#a5aab2',metalness:1,roughness:.22}),caliperMat=new T.MeshStandardMaterial({color:'#e50914',metalness:.5,roughness:.3});
 const headlight=new T.MeshStandardMaterial({color:'#d6f5ff',emissive:'#b0e5ff',emissiveIntensity:3});
 const car=new T.Group();scene.add(car);const movable=[],paintMeshes=[],rimMeshes=[],spokes=[],aero=new T.Group();car.add(aero);
 function mesh(geometry,material,x=0,y=0,z=0,parent=car){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function box(w,h,d,x,y,z,mat,parent=car){return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent);}
 function profile(points,depth,material){const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:3,steps:1});g.translate(0,0,-depth/2);const m=mesh(g,material);paintMeshes.push(m);return m;}
 // Front is +X. This is deliberately stylized, with individually assembled wheels and aero.
 profile([[-2.65,.38],[-2.4,.85],[-1.1,1],[.55,.9],[2.6,.56],[2.65,.34]],1.95,paint);
 profile([[-1.35,.99],[-.62,1.57],[.28,1.54],[1.05,.94]],1.43,glass);
 paintMeshes.pop();
 paintMeshes.push(box(1.02,.065,1.49,-.2,1.59,0,paint));
 box(5.25,.11,2.2,0,.29,0,carbon);box(.12,.22,2.2,2.63,.4,0,carbon);
 [-.77,.77].forEach(z=>{box(.045,.065,.58,2.68,.64,z,headlight);box(.05,.06,.67,-2.67,.68,z,new T.MeshStandardMaterial({color:'#ff122d',emissive:'#ff122d',emissiveIntensity:2}));box(.37,.14,.23,.55,1.08,z*1.3,paint);box(.7,.2,.035,-.85,.74,z*1.31,carbon);box(.13,.38,.09,-2.12,1.01,z,carbon,aero);});
 box(.5,.08,2.25,-2.16,1.24,0,carbon,aero);
 [-.77,.77].forEach(z=>box(3.4,.09,.15,0,.32,z*1.4,carbon,aero));
 [-1.65,1.65].forEach(x=>[-1.08,1.08].forEach(z=>{const wheel=new T.Group();wheel.position.set(x,.5,z);car.add(wheel);movable.push({object:wheel,base:wheel.position.clone(),offset:new T.Vector3(x*.25,0,Math.sign(z)*.8)});
 const tire=mesh(new T.CylinderGeometry(.49,.49,.31,40),rubber,0,0,0,wheel);tire.rotation.x=Math.PI/2;
 const disk=mesh(new T.CylinderGeometry(.29,.29,.32,32),alloy,0,0,0,wheel);disk.rotation.x=Math.PI/2;rimMeshes.push(disk);
 const brake=box(.12,.32,.07,.18,0,Math.sign(z)*.18,caliperMat,wheel);brake.rotation.z=.2;
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const spoke=box(.065,.65,.06,0,0,Math.sign(z)*.18,alloy,wheel);spoke.rotation.z=a;spokes.push(spoke);}
 const hub=mesh(new T.CylinderGeometry(.095,.095,.4,16),carbon,0,0,0,wheel);hub.rotation.x=Math.PI/2;
 }));
 const engineBlock=box(.9,.3,1,-1.3,.99,0,carbon);movable.push({object:engineBlock,base:engineBlock.position.clone(),offset:new T.Vector3(0,.8,0)});
 const floor=mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:'#16171b',roughness:.28,metalness:.65}),0,-.01,0,scene);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.castShadow=false;
 const architecture=new T.Group();scene.add(architecture);
 function strip(x,z,length,color=0xbfc5cc){const m=box(.035,.025,length,x,.012,z,new T.MeshBasicMaterial({color}),architecture);m.castShadow=false;}
 [-4,4].forEach(x=>strip(x,0,25));
 const envShapes=new T.Group();scene.add(envShapes);let environment='Black Void';
 function clearEnvironment(){for(const child of [...envShapes.children]){child.geometry.dispose();child.material.dispose();envShapes.remove(child);}}
 function setEnvironment(name){environment=name;clearEnvironment();const presets={'Black Void':['#08090b','#17171b',0xffffff,0xe50914],'Neon Tokyo':['#100a23','#191227',0x89beff,0xff3388],'Alpine Pass':['#708496','#414953',0xe5f5ff,0xb0d1e3],'Desert Infinity':['#9d6a46','#76513b',0xffd4a0,0xf19b42],'Private Garage':['#151515','#252525',0xffffff,0xbfc5cc],'Racing Circuit':['#151c21','#262a2b',0xffffff,0xe50914]};const [bg,ground,k,r]=presets[name]??presets['Black Void'];scene.background.set(bg);scene.fog.color.set(bg);floor.material.color.set(ground);key.color.set(k);rim.color.set(r);
 for(let i=0;i<12;i++){let geo,pos,mat=new T.MeshStandardMaterial({color:ground,roughness:.8});if(name==='Alpine Pass'||name==='Desert Infinity'){geo=new T.ConeGeometry(5+i%3,5+i%4,4);pos=[Math.sin(i)*22,1,Math.cos(i)*22];}else if(name==='Neon Tokyo'||name==='Private Garage'){geo=new T.BoxGeometry(1.5,4+i%5,1.5);pos=[Math.sin(i)*17,2,Math.cos(i)*17];if(name==='Neon Tokyo'){mat.emissive.set(i%2?'#34235f':'#132c4c');mat.emissiveIntensity=.6;}}else if(name==='Racing Circuit'){geo=new T.BoxGeometry(1,.35,.8);pos=[Math.sin(i)*8,.18,Math.cos(i)*8];mat.color.set(i%2?'#ddd':'#ad0a14');}else break;mesh(geo,mat,...pos,envShapes);}
 dirty=true;}
 let state,mode='Solid',explode=0,targetExplode=0,visible=true,dirty=true,last=0,frames=0,total=0,quality='Auto',dpr=Math.min(devicePixelRatio,1.5),motion=false,disposed=false;
 function apply(config){state=config;paint.color.set(colors[config.color][1]);paint.roughness=({Gloss:.12,Matte:.85,Satin:.48,Metallic:.25,Carbon:.5})[config.finish];paint.metalness=config.finish==='Matte'?.2:.85;paint.map=config.finish==='Carbon'||config.color===9?weaveMap:null;paint.needsUpdate=true;
 alloy.color.set(['#36383c','#bfc5cc','#15161b','#6e737b','#ece9de'][choices.wheel.indexOf(config.wheel)]);spokes.forEach((s,i)=>{s.visible=config.wheel!=='Motorsport Lightweight'||i%2===0;s.scale.x=config.wheel==='Carbon Sport'?1.6:1;});caliperMat.color.set({Red:'#e50914',Gold:'#ba8c30',Yellow:'#e5c92e',Black:'#171717',Silver:'#bfc5cc'}[config.caliper]);aero.visible=config.aero;dirty=true;}
 function view(value){mode=value;targetExplode=value==='Exploded concept'?1:0;[paint,glass,carbon,alloy].forEach(m=>{m.wireframe=value==='Wireframe'||value==='Blueprint';m.transparent=value==='Transparent';m.opacity=value==='Transparent'?.28:1;});if(value==='Blueprint'){paint.color.set('#2c80be');scene.background.set('#071e35');}else{if(state)apply(state);setEnvironment(environment);}dirty=true;}
 function setQuality(value){quality=value;dpr=Math.min(devicePixelRatio,({Ultra:2,High:1.75,Balanced:1.25,Performance:1})[value]??1.5);renderer.setPixelRatio(dpr);renderer.shadowMap.enabled=value!=='Performance';resize();}
 function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();dirty=true;}
 const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(host);renderer.setPixelRatio(dpr);
 const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;dirty=true;});intersection.observe(host);
 controls.addEventListener('change',()=>{dirty=true;});
 const contextLost=e=>{e.preventDefault();onStatus('Graphics interrupted. Static fallback restored.');host.dispatchEvent(new CustomEvent('sceneerror'));};renderer.domElement.addEventListener('webglcontextlost',contextLost);
 renderer.setAnimationLoop(now=>{if(disposed||!visible||document.hidden){last=0;return;}const delta=last?now-last:16;last=now;controls.update();const moving=Math.abs(explode-targetExplode)>.001;if(moving){explode=motion?targetExplode:T.MathUtils.lerp(explode,targetExplode,.08);movable.forEach(({object,base,offset})=>object.position.copy(base).addScaledVector(offset,explode));dirty=true;}if(dirty||controls.autoRotate){renderer.render(scene,camera);dirty=false;}if(quality==='Auto'&&delta<200){total+=delta;frames++;if(frames===90){if(total/frames>27&&dpr>1){dpr=Math.max(1,dpr-.25);renderer.setPixelRatio(dpr);resize();onStatus('3D ready · Auto / adaptive quality');}frames=0;total=0;}}});
 setEnvironment('Black Void');resize();
 return {render(){renderer.render(scene,camera);},apply,view,setEnvironment,setQuality,settings(p){motion=p.reduced;controls.autoRotate=p.rotate&&!motion;controls.rotateSpeed=p.sensitivity;dirty=true;},rotate(angle){const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new T.Vector3(0,1,0),angle);camera.position.copy(controls.target).add(offset);controls.update();dirty=true;},distance(value){const direction=camera.position.clone().sub(controls.target).normalize();camera.position.copy(controls.target).addScaledVector(direction,Number(value));dirty=true;},exposure(value){renderer.toneMappingExposure=Number(value);dirty=true;},reset(){controls.reset();dirty=true;},capture(watermark){renderer.render(scene,camera);const canvas=document.createElement('canvas');canvas.width=renderer.domElement.width;canvas.height=renderer.domElement.height;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas export unavailable');ctx.drawImage(renderer.domElement,0,0);if(watermark){ctx.fillStyle='#fff';ctx.font=`bold ${Math.max(14,canvas.width*.025)}px Arial`;ctx.fillText('VORTEX / GODMODE — FICTIONAL CONCEPT',20,canvas.height-25);}return canvas;},dispose(){disposed=true;renderer.setAnimationLoop(null);sizeObserver.disconnect();intersection.disconnect();controls.dispose();renderer.domElement.removeEventListener('webglcontextlost',contextLost);const materials=new Set(),geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());weaveMap.dispose();env.dispose();renderer.dispose();renderer.domElement.remove();}};
}

