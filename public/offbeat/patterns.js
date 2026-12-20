export const titles=['Sidewalk','Warehouse','After hours','Acid test']
export const pitches=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']
export const noteName=n=>pitches[n%12]+(Math.floor(n/12)-1)
export const blank=()=>({hits:0,note:36,mods:{},slide:false,tie:false,accent:false,drumAccent:false})
export function make(index){
  const steps=Array.from({length:32},blank)
  const kit=Array.from({length:8},()=>({level:80,tune:0,decay:50,pan:0,mute:false}))
  const s={steps,kit,bpm:[108,128,86,124][index]||120,length:16,swing:0,cutoff:34,res:42,env:55,wave:'sawtooth',drive:9,delay:11,reverb:10,duck:22,feedback:29,accent:52}
  const drums=[
    [20,0,4,2,96,0,4,0,20,0,16,4,96,0,8,1],
    [20,0,8,0,84,0,8,2,20,4,8,0,84,0,8,4],
    [16,0,4,16,36,0,2,4,16,4,0,0,36,1,4,2],
    [20,4,8,0,84,4,8,4,20,2,8,4,84,0,8,4]
  ][index]
  const notes=[
    [36,0,0,43,0,0,36,39,0,0,46,0,0,43,0,0],
    [0,36,36,0,0,36,48,0,0,36,0,39,0,36,43,0],
    [33,0,0,0,0,0,40,0,0,0,36,38,0,0,40,0],
    [36,36,48,0,39,36,0,43,36,0,46,48,36,51,43,39]
  ][index]
  if(drums)drums.forEach((m,i)=>{
    steps[i].hits=m
    if(notes[i])Object.assign(steps[i],{hits:m|128,note:notes[i],accent:i%4===0,slide:!!notes[i+1]&&i%2===1})
  })
  if(index===2){s.swing=20;s.wave='square';s.cutoff=18}
  if(index===3){s.acid=1;s.res=70;s.env=74;s.drive=38;s.delay=22;s.duck=45}
  return s
}
export const defaults=()=>({vel:100,chance:100,repeat:1})
export function duration(s,i){
  // Preserve the bar length even if the last step is an unpaired sixteenth.
  return 15/s.bpm*(1+(i%2?-1:i===s.length-1?0:1)*s.swing/100)
}
export function randomise(s,part){
  const scale=[36,36,39,41,43,46,48]
  for(let i=0;i<s.length;i++){
    const step=s.steps[i]
    delete step.mods[part]
    if(part===7){
      delete step.voice;step.tie=false;step.slide=Math.random()<.29;step.accent=Math.random()<.35
      step.note=scale[Math.floor(Math.random()*scale.length)]
    }
    const chance=part===7?.74:part===4?(i%4?.1:.93):part===5||part===6?(i%8===4?.98:.09):part===2?.62:.19
    if(Math.random()<chance)step.hits|=1<<part
    else step.hits&=~(1<<part)
  }
}
