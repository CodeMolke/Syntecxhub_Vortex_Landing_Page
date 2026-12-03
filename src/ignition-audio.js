// Original oscillator/noise synthesis, created only after an explicit sound gesture.
export async function createIgnitionAudio(volume){
 const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw Error('Audio unavailable');
 const context=new Context();await context.resume();const master=context.createGain();master.gain.value=Math.max(0,Math.min(.3,volume));master.connect(context.destination);
 const engine=context.createGain();engine.gain.value=.12;engine.connect(master);
 const oscillators=[1,1.5,3].map((ratio,i)=>{const oscillator=context.createOscillator();oscillator.type=i?'triangle':'sawtooth';const gain=context.createGain();gain.gain.value=1/(i+2);oscillator.connect(gain);gain.connect(engine);oscillator.start();return {oscillator,ratio};});
 const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate),data=buffer.getChannelData(0);let seed=17;for(let i=0;i<data.length;i++){seed=(seed*16807)%2147483647;data[i]=(seed/2147483647*2-1)*.7;}
 const noise=context.createBufferSource();noise.buffer=buffer;noise.loop=true;const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1400;filter.Q.value=.6;const hiss=context.createGain();hiss.gain.value=0;noise.connect(filter);filter.connect(hiss);hiss.connect(master);noise.start();
 let disposed=false;
 return {update(frame){if(disposed)return;const shift=frame.launch>.5?.68:1;const frequency=(45+Math.min(frame.rpm,3000)/12)*shift;oscillators.forEach(({oscillator,ratio})=>oscillator.frequency.setTargetAtTime(frequency*ratio,context.currentTime,.08));hiss.gain.setTargetAtTime(frame.burn*.3,context.currentTime,.12);engine.gain.setTargetAtTime((.08+frame.light*.06)*(1-frame.reveal),context.currentTime,.08);},dispose(){if(disposed)return;disposed=true;oscillators.forEach(({oscillator})=>oscillator.stop());noise.stop();context.close().catch(()=>{});}};
}
