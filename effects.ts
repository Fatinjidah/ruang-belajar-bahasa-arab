export type Effect='correct'|'wrong'|'level'|'chest'|'record';
let context:AudioContext|undefined;
const tones:Record<Effect,number[]>={correct:[523,659,784],wrong:[294,196],level:[523,659,784,1047],chest:[392,523,659,784,1047],record:[440,660,880]};
export function playEffect(effect:Effect,sound:boolean,vibration:boolean){
 if(typeof window==='undefined')return;
 if(vibration)try{navigator.vibrate?.(effect==='wrong'?[35,25,35]:effect==='level'||effect==='chest'?[25,35,25]:20);}catch{/* Tidak didukung. */}
 if(!sound)return;
 try{if(!context||context.state==='closed')context=new AudioContext();const ctx=context;void ctx.resume().catch(()=>{});const start=ctx.currentTime;tones[effect].forEach((hz,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();const t=start+i*.085;osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.09,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.13);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.14);osc.onended=()=>{osc.disconnect();gain.disconnect();};});}catch{/* Audio tidak boleh menghalangi permainan. */}
}
export function stopEffects(){if(context){void context.close().catch(()=>{});context=undefined;}}
