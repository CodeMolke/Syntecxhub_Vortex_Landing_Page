export const clamp01=value=>Math.max(0,Math.min(1,value));
export const smooth=value=>{const t=clamp01(value);return t*t*(3-2*t);};
// Axle velocity integrates to angle; the wheel never resets at chapter boundaries.
export function ignitionFrame(seconds){const t=Math.max(0,seconds);const spinTime=Math.max(0,Math.min(t,4.5)-.9);const velocity=2+spinTime*spinTime*22;const angle=spinTime*2+Math.pow(spinTime,3)*22/3;return {time:t,angle,rpm:Math.round(velocity*60/(Math.PI*2)),light:smooth(t/.9),burn:smooth((t-1.9)/.8)*(1-smooth((t-3.5)/1)),pull:smooth((t-3.35)/1.05),launch:smooth((t-4.45)/1.05),reveal:smooth((t-5.45)/.55),chapter:t<1?'SYSTEM INITIALIZING':t<2?'ENGINE ONLINE':t<3.5?'V12 IGNITION':t<4.5?'PERFORMANCE SYSTEM READY':t<5.5?'BREAK THE LIMIT':'EXPERIENCE LOADED'};}
