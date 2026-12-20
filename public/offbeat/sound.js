import {acidBass} from './acid.js'
import {duration,defaults} from './patterns.js'
let live,clock,position,nextTime,settings
let tone=.38,level=.68
const timers=new Set(), scheduled=new Set()
export function adjust(t,l){
  tone=t;level=l
  if(live)tune(live,settings,.012)
}
export function update(s){
  settings=s
  if(live)tune(live,s,.018)
}
function tune(m,s,ramp){
  const set=(param,value)=>ramp?param.setTargetAtTime(value,m.ctx.currentTime,ramp):param.setValueAtTime(value,0)
  set(m.filter.frequency,380*48**(tone**.43))
  set(m.volume.gain,level*1.05)
  set(m.echo.delayTime,45/s.bpm)
  set(m.feedback.gain,s.feedback*.007)
  set(m.delay.gain,s.delay*.006)
  set(m.reverb.gain,s.reverb*.006)
  set(m.drive.gain,1+s.drive*.07)
  set(m.trim.gain,1/(1+s.drive*.027))
  m.channels.forEach(({gain,pan},i)=>{
    set(gain.gain,s.kit[i].level/80)
    set(pan.pan,s.kit[i].pan/100)
  })
}
function mixer(ctx,s){
  const master=ctx.createDynamicsCompressor(),filter=ctx.createBiquadFilter(),volume=ctx.createGain()
  const drive=ctx.createGain(),clip=ctx.createWaveShaper(),trim=ctx.createGain()
  clip.curve=Float32Array.from({length:2049},(_,j)=>Math.tanh((j-1024)/1024))
  drive.connect(clip).connect(trim).connect(master)
  const echo=ctx.createDelay(3),feedback=ctx.createGain(),delay=ctx.createGain()
  trim.connect(echo).connect(feedback).connect(echo)
  echo.connect(delay).connect(master)
  const reverb=ctx.createGain(),room=ctx.createConvolver()
  const seedNoise=(length,stereo=false)=>{
    const buffer=ctx.createBuffer(stereo?2:1,Math.floor(ctx.sampleRate*length),ctx.sampleRate)
    let seed=240685
    for(let channel=0;channel<buffer.numberOfChannels;channel++){
      const data=buffer.getChannelData(channel)
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0
        data[i]=(seed/2147483648-1)*(stereo?(1-i/data.length)**3:1)
      }
    }
    return buffer
  }
  room.buffer=seedNoise(1.6,true)
  trim.connect(room).connect(reverb).connect(master)
  master.connect(filter).connect(volume).connect(ctx.destination)
  const channels=s.kit.map(()=>{
    const gain=ctx.createGain(),pan=ctx.createStereoPanner()
    gain.connect(pan).connect(drive)
    return {gain,pan}
  })
  const duck=ctx.createGain()
  duck.connect(channels[7].gain)
  const mix={ctx,master,noise:seedNoise(1.8),filter,volume,drive,trim,echo,delay,feedback,reverb,channels,duck}
  tune(mix,s,0)
  return mix
}
function start(){
  if(!live)live=mixer(new AudioContext(),settings)
  if(live.ctx.state==='suspended')live.ctx.resume()
  return live
}
function launch(source,at,end,track){
  if(track){scheduled.add(source);source.onended=()=>scheduled.delete(source)}
  source.start(at);source.stop(end)
}
export function hit(i,note=36,velocity=1,voice){
  const mix=start(),t=mix.ctx.currentTime
  if(i===7)bass(mix,settings,t,{note,voice},voice===4?.52:.32,null,velocity,false)
  else drum(mix,settings,i,t,velocity,false)
}
function drum(mix,s,i,t,vel,track){
  const {ctx,noise}=mix,part=s.kit[i],pitch=2**(part.tune/12)
  const master=mix.channels[i].gain
  if(i===4){
    const duck=mix.duck.gain
    duck.cancelScheduledValues(t)
    duck.setValueAtTime(1-s.duck*.0098,t)
    duck.linearRampToValueAtTime(1,t+Math.min(.3,25/s.bpm))
  }
  if((i===2||i===3)&&mix.hat){
    const amp=mix.hat
    amp.cancelScheduledValues(t)
    amp.setTargetAtTime(.0001,t,.004)
  }
  function voice(hz,end,time,level,type='sine',delay=0){
    hz*=pitch;end*=pitch
    time*=2**((part.decay-50)/42)
    level*=vel
    const at=t+delay,g=ctx.createGain(),source=type==='noise'?ctx.createBufferSource():ctx.createOscillator()
    if(type==='noise'){
      source.buffer=noise
      const f=ctx.createBiquadFilter()
      f.type='highpass';f.frequency.value=Math.min(17000,hz)
      source.connect(f).connect(g)
    }else{
      source.type=type
      source.frequency.setValueAtTime(hz,at)
      source.frequency.exponentialRampToValueAtTime(end,at+time*.36)
      source.connect(g)
    }
    if(i===3)mix.hat=g.gain
    g.gain.setValueAtTime(.0001,at)
    g.gain.linearRampToValueAtTime(Math.max(.0001,level),at+.002)
    g.gain.exponentialRampToValueAtTime(.0001,at+time)
    g.connect(master)
    launch(source,at,at+time+.01,track)
  }
  switch(i){
    case 0: voice(330,142,.33,.46);break
    case 1: voice(1550,820,.16,.22,'triangle');voice(903,900,.095,.16);break
    case 2: voice(6450,0,.084,.28,'noise');break
    case 3: voice(5200,0,.52,.23,'noise');break
    case 4: voice(164,47,.46,.84);voice(720,0,.025,.2,'noise');break
    case 5: voice(235,125,.19,.36);voice(1300,0,.32,.44,'noise');break
    case 6: for(let j=0;j<3;j++)voice(940,0,j===2?.28:.06,.31,'noise',.014*j);break
  }
}
function bass(mix,s,t,step,gate,previous,velocity,track){
  if(step.voice??s.acid)return acidBass(mix,s,t,step,gate,previous,velocity,track,launch)
  const {ctx}=mix,part=s.kit[7],osc=ctx.createOscillator(),lp=ctx.createBiquadFilter(),amp=ctx.createGain()
  const pitch=note=>440*2**((note+part.tune-69)/12)
  osc.type=s.wave
  const hz=pitch(step.note)
  osc.frequency.setValueAtTime(previous==null?hz:pitch(previous),t)
  if(previous!=null)osc.frequency.exponentialRampToValueAtTime(hz,t+Math.min(.09,gate*.75))
  const accent=step.accent?s.accent/100:0
  const base=55*2**(s.cutoff/14)
  const peak=Math.min(16000,base*(1+s.env*.14+accent*5))
  lp.type='lowpass';lp.Q.value=s.res*.172
  lp.frequency.setValueAtTime(peak,t)
  lp.frequency.exponentialRampToValueAtTime(base,t+.03+part.decay*.005)
  const level=.27*velocity*(1+accent*.58)/(1+s.res*.012)
  amp.gain.setValueAtTime(.0001,t)
  amp.gain.linearRampToValueAtTime(level,t+.004)
  amp.gain.exponentialRampToValueAtTime(Math.max(.0001,level*(.22+part.decay*.007)),t+gate)
  amp.gain.exponentialRampToValueAtTime(.0001,t+gate+.015)
  osc.connect(lp).connect(amp).connect(mix.duck)
  launch(osc,t,t+gate+.02,track)
}
function schedule(mix,s,idx,t,track,fill=false,cycle=0){
  const step=s.steps[idx],span=duration(s,idx)
  let mask=0
  for(let i=0;i<8;i++){
    const extra=fill&&idx>=s.length-4&&(i===5||i===0&&idx%2)
    if(s.kit[i].mute||(!(step.hits&(1<<i))&&!extra))continue
    const mod=step.mods[i]||defaults()
    const roll=((Math.imul(1+cycle*101+i*71+idx*37,2654435761)>>>0)%100)
    if(roll>=mod.chance)continue
    mask|=1<<i
    if(i===7){
      if(step.tie&&mix.heldUntil>t+.001)continue
      let gate=span,k=1
      while(k<s.length){
        const next=(idx+k)%s.length,linked=s.steps[next]
        if(!(linked.hits&128)||!linked.tie)break
        gate+=duration(s,next);k++
      }
      mix.heldUntil=t+gate
      const prior=mix.slide
      bass(mix,s,t,step,gate*(step.slide||k>1?1:.57+s.kit[7].decay*.004),prior&&Math.abs(prior.end-t)<.002?prior.note:null,mod.vel/100,track)
      mix.slide=step.slide?{note:step.note,end:t+gate}:null
    }else{
      const count=extra?2:mod.repeat
      for(let j=0;j<count;j++){
        const offset=count===5?j*.025:j*span/count
        drum(mix,s,i,t+offset,mod.vel/100*(step.drumAccent?1+s.accent*.009:1)*(j?.76:1),track)
        if(count===5&&j===1)break
      }
    }
  }
  return mask
}
export function loop(enabled,readState,onStep,performanceState){
  clearInterval(clock)
  for(const timer of timers)clearTimeout(timer)
  timers.clear()
  for(const src of scheduled)src.stop()
  scheduled.clear()
  if(!enabled)return
  const mix=start(),ctx=mix.ctx
  mix.heldUntil=0;mix.slide=null
  nextTime=ctx.currentTime+.035
  position=0
  let cycle=0
  const tick=()=>{
    if(nextTime<ctx.currentTime)nextTime=ctx.currentTime
    while(nextTime<ctx.currentTime+.075){
      const s=readState()
      const step=performanceState.hold==null?position%s.length:performanceState.hold%s.length
      const mask=schedule(mix,s,step,nextTime,true,performanceState.fill,cycle)
      const at=nextTime
      const timer=setTimeout(()=>{
        timers.delete(timer);onStep(step,mask,at)
      },Math.max(0,(at-ctx.currentTime)*1000))
      timers.add(timer)
      nextTime+=duration(s,step)
      position=(step+1)%s.length
      if(!position)cycle++
    }
  }
  tick()
  clock=setInterval(tick,20)
}
export function currentTime(){return live?.ctx.currentTime||0}
export async function bounce(s){
  const rate=44100,bar=Math.round(rate*s.length*15/s.bpm)
  const warm=Math.max(1,Math.ceil(rate*2/bar))
  const ctx=new OfflineAudioContext(2,bar*(warm+1),rate),mix=mixer(ctx,s)
  for(let j=0;j<=warm;j++){
    let time=j*bar/rate
    for(let i=0;i<s.length;i++){
      schedule(mix,s,i,time,false)
      time+=duration(s,i)
    }
  }
  const result=await ctx.startRendering()
  const left=result.getChannelData(0).subarray(bar*warm),right=result.getChannelData(1).subarray(bar*warm)
  const wav=new DataView(new ArrayBuffer(44+bar*4))
  function tag(at,s){for(const c of s)wav.setUint8(at++,c.charCodeAt(0))}
  function word(at,v){wav.setUint16(at,v,true)}
  function dword(at,v){wav.setUint32(at,v,true)}
  tag(0,'RIFF');dword(4,36+bar*4);tag(8,'WAVEfmt ');dword(16,16)
  word(20,1);word(22,2);dword(24,rate);dword(28,rate*4);word(32,4);word(34,16)
  tag(36,'data');dword(40,bar*4)
  for(let i=0;i<bar;i++)for(const [ch,v] of [[0,left[i]],[2,right[i]]])
    wav.setInt16(44+i*4+ch,Math.max(-1,Math.min(1,v))*32767,true)
  return new Blob([wav],{type:'audio/wav'})
}
