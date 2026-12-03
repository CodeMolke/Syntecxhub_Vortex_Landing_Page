import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export function createIgnitionWheel(host,{compact=false}={}){
 const renderer=new T.WebGLRenderer({antialias:!compact,alpha:false,powerPreference:compact?'low-power':'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,compact?1:1.5));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 renderer.shadowMap.enabled=!compact;renderer.shadowMap.type=T.PCFSoftShadowMap;host.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color('#020203');scene.fog=new T.FogExp2('#020203',.07);
 const camera=new T.PerspectiveCamera(38,1,.05,50);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.06);scene.environment=environment.texture;room.dispose();pmrem.dispose();
 const wheelCenter=new T.Group();wheelCenter.position.y=1.06;scene.add(wheelCenter);
 const rotor=new T.Group();rotor.name='rotating-tyre-rim-hub-disc';wheelCenter.add(rotor);
 const rubber=new T.MeshStandardMaterial({color:'#101114',roughness:.88,metalness:.03});
 const forged=new T.MeshStandardMaterial({color:'#30343b',roughness:.23,metalness:1});
 const chrome=new T.MeshStandardMaterial({color:'#8b949f',roughness:.28,metalness:1});
 const discMat=new T.MeshStandardMaterial({color:'#656970',roughness:.48,metalness:.95});
 const red=new T.MeshPhysicalMaterial({color:'#d40818',roughness:.25,metalness:.5,clearcoat:1});
 function add(geometry,material,parent=rotor,x=0,y=0,z=0){const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 const tyre=add(new T.TorusGeometry(.82,.22,compact?12:20,compact?48:80),rubber);
 // Torus lies in XY. Axle is Z; tread, tyre, disc, hub and spokes share this rotor.
 const treadGeometry=new T.BoxGeometry(.065,.012,.27),tread=new T.InstancedMesh(treadGeometry,rubber,96),matrix=new T.Matrix4(),rotation=new T.Quaternion();
 for(let i=0;i<96;i++){const a=i/96*Math.PI*2;rotation.setFromEuler(new T.Euler(0,0,a+Math.PI/2));matrix.compose(new T.Vector3(Math.cos(a)*1.034,Math.sin(a)*1.034,0),rotation,new T.Vector3(1,1,1));tread.setMatrixAt(i,matrix);}rotor.add(tread);
 add(new T.TorusGeometry(.68,.045,10,64),chrome,rotor,0,0,.22);
 add(new T.TorusGeometry(.67,.04,10,64),forged,rotor,0,0,-.18);
 const brakeDisc=add(new T.CylinderGeometry(.54,.54,.045,64),discMat,rotor,0,0,.06);brakeDisc.rotation.x=Math.PI/2;
 const ventGeo=new T.CircleGeometry(.014,6),ventMat=new T.MeshBasicMaterial({color:'#18191b'});
 for(let i=0;i<36;i++){const a=i/36*Math.PI*2;add(ventGeo,ventMat,rotor,Math.cos(a)*.44,Math.sin(a)*.44,.087);}
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const spoke=add(new T.BoxGeometry(.065,.6,.085),forged,rotor,Math.sin(a)*.34,Math.cos(a)*.34,.24);spoke.rotation.z=-a+.12;}
 const hub=add(new T.CylinderGeometry(.17,.17,.1,32),forged,rotor,0,0,.28);hub.rotation.x=Math.PI/2;
 const emblemShape=new T.Shape();emblemShape.moveTo(-.09,.06);emblemShape.lineTo(0,-.09);emblemShape.lineTo(.09,.06);emblemShape.lineTo(.05,.06);emblemShape.lineTo(0,-.025);emblemShape.lineTo(-.05,.06);emblemShape.closePath();add(new T.ShapeGeometry(emblemShape),red,rotor,0,0,.34);
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const lug=add(new T.SphereGeometry(.025,8,6),chrome,rotor,Math.sin(a)*.21,Math.cos(a)*.21,.3);}
 // Caliper attaches to the suspension group, never to the rotating axle.
 const caliper=add(new T.BoxGeometry(.2,.5,.16),red,wheelCenter,.43,.08,.13);caliper.name='stationary-brake-caliper';caliper.rotation.z=-.2;
 const arch=add(new T.TorusGeometry(1.18,.06,8,48,Math.PI),new T.MeshStandardMaterial({color:'#181a1f',metalness:.75,roughness:.45}),wheelCenter,0,0,-.2);arch.rotation.z=0;
 const key=new T.SpotLight(0xe0edff,0,25,.55,.6,1.4);key.position.set(2,5,5);key.target=wheelCenter;key.castShadow=!compact;key.shadow.mapSize.set(512,512);scene.add(key);
 const crimson=new T.PointLight(0xe50914,0,12,1.5);crimson.position.set(-2,1,2);scene.add(crimson);scene.add(new T.HemisphereLight('#656b7d','#050505',.5));
 const floor=add(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:'#08090c',metalness:.75,roughness:.28}),scene,0,.015,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const ctx=shadowCanvas.getContext('2d');const g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const shadowMap=new T.CanvasTexture(shadowCanvas);const shadow=add(new T.PlaneGeometry(2.8,1.2),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),scene,0,.022,0);shadow.rotation.x=-Math.PI/2;
 for(const x of [-2.5,2.5]){const strip=add(new T.BoxGeometry(.025,4,.025),new T.MeshBasicMaterial({color:'#a90615'}),scene,x,2,-1.7);}
 // Soft smoke uses persistent GPU particles, emitted at the ground contact patch.
 const count=compact?48:150,geometry=new T.BufferGeometry(),seeds=new Float32Array(count*3);
 for(let i=0;i<count;i++){seeds[i*3]=(i*.61803398875)%1;seeds[i*3+1]=(i*.38196601125)%1;seeds[i*3+2]=(i*.754877666)%1;}
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));geometry.setAttribute('seed',new T.BufferAttribute(seeds,3));
 const uniforms={time:{value:0},strength:{value:0},pixelRatio:{value:renderer.getPixelRatio()}};
 const smokeMat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`attribute vec3 seed; uniform float time;uniform float strength;uniform float pixelRatio;varying float fade;varying float warmth;
 void main(){float age=mod(time*0.55+seed.x,1.0);float birth=time-age/0.55;float alive=step(1.9,birth);float curl=sin(age*8.0+seed.y*6.28)*sin(age*4.0+seed.z*6.28);vec3 p=vec3((age*3.3+curl*.3)*mix(-1.0,1.0,step(.5,seed.y)),.1+age*1.6+curl*.22,seed.z*.6);vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=min(250.0,(140.0+age*550.0)*pixelRatio/max(1.0,-mv.z));fade=alive*strength*smoothstep(0.0,.12,age)*(1.0-age)*.65;warmth=seed.y;}`,
 fragmentShader:`varying float fade;varying float warmth;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);float cloud=exp(-d*d*12.0)*(1.0-smoothstep(.32,.5,d));float textureNoise=.8+.2*sin(p.x*34.0+sin(p.y*23.0));gl_FragColor=vec4(mix(vec3(.32,.34,.39),vec3(.45,.19,.22),warmth),cloud*fade*textureNoise);}`});
 const smoke=new T.Points(geometry,smokeMat);scene.add(smoke);
 const sparkMat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec3 seed;uniform float time;uniform float strength;varying float opacity;void main(){float age=fract(time*1.4+seed.x);vec3 p=vec3(-age*(.7+seed.y*2.0),.06+sin(age*3.14)*seed.z*.3,seed.z*.3);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);gl_PointSize=2.0;opacity=strength*(1.0-age)*step(.75,seed.y);}`,fragmentShader:`varying float opacity;void main(){gl_FragColor=vec4(1.0,.12,.035,opacity);}`});scene.add(new T.Points(geometry,sparkMat));
 const blurMat=new T.ShaderMaterial({uniforms:{amount:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 point;void main(){point=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`varying vec2 point;uniform float amount;void main(){float r=length(point);float band=smoothstep(.18,.3,r)*(1.0-smoothstep(.61,.68,r));float streak=.5+.5*cos(atan(point.y,point.x)*20.0);gl_FragColor=vec4(vec3(.58,.61,.66),band*amount*(.08+streak*.035));}`});add(new T.PlaneGeometry(1.5,1.5),blurMat,wheelCenter,0,0,.35);
 let disposed=false,frames=0,total=0,last=0;
 function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();}const observer=new ResizeObserver(resize);observer.observe(host);resize();
 const lost=e=>{e.preventDefault();host.dispatchEvent(new CustomEvent('ignitionerror'));};renderer.domElement.addEventListener('webglcontextlost',lost);
 function update(f){if(disposed)return;rotor.rotation.z=-f.angle;wheelCenter.position.x=Math.sin(f.time*31)*f.burn*.006;key.intensity=f.light*24;crimson.intensity=f.light*(12+f.burn*10);uniforms.time.value=f.time;uniforms.strength.value=f.burn;blurMat.uniforms.amount.value=Math.min(1,f.rpm/1800)*f.burn;
 const compactAspect=camera.aspect<.8;const pull=f.pull;const baseDistance=compactAspect?1.22/(Math.tan(19*Math.PI/180)*camera.aspect):3.5;camera.position.set(.12+pull*1.8,1.12+pull*.5,baseDistance+pull*2);camera.lookAt(0,1.05,0);camera.fov=38+f.launch*15;camera.updateProjectionMatrix();renderer.render(scene,camera);
 host.dataset.axle='z';host.dataset.wheelAngle=rotor.rotation.z.toFixed(4);host.dataset.caliperAngle=caliper.rotation.z.toFixed(4);host.dataset.smokeStrength=f.burn.toFixed(3);host.dataset.peakSmoke=Math.max(Number(host.dataset.peakSmoke)||0,f.burn).toFixed(3);host.dataset.cameraDistance=camera.position.z.toFixed(3);
 const now=performance.now();if(last&&now-last<150){total+=now-last;frames++;}last=now;if(frames===35&&total/frames>30){renderer.setPixelRatio(1);uniforms.pixelRatio.value=1;resize();} }
 return {update,dispose(){if(disposed)return;disposed=true;observer.disconnect();renderer.domElement.removeEventListener('webglcontextlost',lost);const materials=new Set(),geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());shadowMap.dispose();environment.dispose();renderer.dispose();renderer.domElement.remove();host.dataset.disposed='true';},stats(){return {frames,averageFrameMs:frames?total/frames:null,particles:count};}};
}
