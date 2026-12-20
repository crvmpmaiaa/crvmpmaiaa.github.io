// Filter and pitch envelopes for Offbeat's four performance keys.
// The same signal path is used for live notes, recorded steps and stereo bounces.
export const voices=['Classic','Squelch','Zap','Bubble','Melt']
export const acidKeys='ZXCV'
export const roots=[36,36,48,43,39]
const shape=Float32Array.from({length:1025},(_,i)=>Math.tanh(2.5*(i/512-1)))

export function acidBass(mix,s,t,step,gate,previous,velocity,track,launch){
  const {ctx}=mix,part=s.kit[7],voice=step.voice??s.acid
  const osc=ctx.createOscillator(),lp=ctx.createBiquadFilter(),pole=ctx.createBiquadFilter()
  const pre=ctx.createGain(),amp=ctx.createGain(),clip=ctx.createWaveShaper()
  const accent=step.accent?s.accent/100:0
  const hz=n=>Math.min(10000,440*2**((n+part.tune-69)/12))
  const root=hz(step.note),glide=previous!=null
  const duration=Math.max(.05,gate)
  osc.type=s.wave
  osc.frequency.setValueAtTime(glide?hz(previous):voice===2?Math.min(16000,root*6):root,t)
  if(glide||voice===2)osc.frequency.exponentialRampToValueAtTime(root,t+duration*(glide?.58:.28))
  if(voice===2||voice===4)osc.frequency.exponentialRampToValueAtTime(root*(voice===2?.25:.5),t+duration)
  const low=Math.min(5200,65*2**(s.cutoff/16))
  const high=Math.min(13800,low*(1+s.env*.145+accent*4)*(voice===2?1.8:1))
  const fall=Math.min(duration*.93,.055+.0039*part.decay)
  const contour=[
    null,
    [[0,high],[fall*.35,Math.sqrt(low*high)],[fall,low]],
    [[0,high],[fall*.3,low*1.5],[fall,low*.42]],
    [[0,low],[fall*.35,high*.65],[fall*.68,low],[fall,high],[duration,low]],
    [[0,low],[duration*.65,high],[duration,low*.7]]
  ][voice]
  lp.type=pole.type='lowpass'
  lp.Q.value=6+s.res*.175+accent*2
  pole.Q.value=-4
  for(const [offset,f] of contour){
    const method=offset===0?'setValueAtTime':'exponentialRampToValueAtTime'
    lp.frequency[method](f,t+offset)
    pole.frequency[method](Math.min(17500,f*1.6),t+offset)
  }
  // Saturate the resonant peaks locally so the kick stays clear.
  pre.gain.value=.55+s.drive*.008
  clip.curve=shape
  const gain=.235*velocity*(1+accent*.38)
  amp.gain.setValueAtTime(.0001,t)
  amp.gain.linearRampToValueAtTime(gain,t+.003)
  amp.gain.exponentialRampToValueAtTime(gain*(voice===2?.08:.58),t+duration)
  amp.gain.exponentialRampToValueAtTime(.0001,t+duration+.018)
  osc.connect(lp).connect(pole).connect(pre).connect(clip).connect(amp).connect(mix.duck)
  launch(osc,t,t+duration+.022,track)
}
