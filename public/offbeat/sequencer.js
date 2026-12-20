import {voices,acidKeys,roots} from './acid.js'
import {wireMidi} from './midi.js'
import {loop,bounce,update,currentTime,hit} from './sound.js'
import {titles,make,blank,defaults,duration,randomise,noteName} from './patterns.js'
const $=s=>document.querySelector(s)
const clone=s=>JSON.parse(JSON.stringify(s))
const bound=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const key='offbeat.02.'
function read(k){
  try{return JSON.parse(localStorage.getItem(k))}catch{return null}
}
const slotKey=i=>key+'pattern.'+i
function load(i){
  const saved=read(slotKey(i))
  if(saved?.steps?.length===32&&saved.kit?.length===8)return saved
  return make(i)
}
let slot=bound(parseInt(read(key+'last'))||0,0,63),state=load(slot)
const old=read('offbeat.session.v1')
if(old?.pattern?.length===16&&!read(slotKey(4))&&read(key+'last')==null){
  slot=4;state=make(4);state.bpm=old.bpm
  old.pattern.forEach((hits,i)=>state.steps[i].hits=hits)
}
let playing=false,head=-1,headTime=0,record=false,octave=2,note=36,page=0,tab='kit',part=4,focus=0,drum=4
const performanceState={fill:false,hold:null}
export const transport={get bpm(){return state.bpm},get playing(){return playing},get step(){return head}}
const put=(parent,tag,cls='',text='')=>{
  const el=document.createElement(tag)
  el.className=cls;el.textContent=text;parent.append(el);return el
}
const btn=(parent,label,fn,cls='')=>{
  const b=put(parent,'button',cls,label)
  b.onclick=fn;return b
}
const pressed=(el,v)=>el.setAttribute('aria-pressed',!!v)
export function setup(names,trigger,flash){
  const narrow=matchMedia('(max-width:540px)')
  const width=()=>narrow.matches?8:16
  const pageButtons=[...document.querySelectorAll('#pages button')]
  const grid=$('#steps'),undo=$('#undo'),save=$('#save'),clear=$('#clear'),hint=$('#hint'),preset=$('#preset'),tempo=$('#bpm'),length=$('#length'),strip=$('#strip'),piano=$('#piano')
  const order=[4,5,6,2,3,1,0,7],rows=[],mutes=[],history=[],cells=[],columns=[],memory=new Set()
  const say=text=>hint.textContent=text
  const title=i=>String(i+1).padStart(2,'0')+'  '+(titles[i]|| (memory.has(i)?'My beat':'Empty'))
  for(let i=0;i<64;i++){
    if(read(slotKey(i)))memory.add(i)
    preset.add(new Option(title(i),i))
  }
  preset.value=slot
  function persist(){
    update(state)
    try{
      localStorage.setItem(slotKey(slot),JSON.stringify(state))
      localStorage.setItem(key+'last',slot)
      memory.add(slot);preset.options[slot].textContent=title(slot)
    }catch{say('Storage unavailable. Save a WAV before closing.')}
    undo.disabled=!history.length
  }
  function remember(){
    history.push(clone(state))
    if(history.length>40)history.shift()
    undo.disabled=false
  }
  function parameter(target,key,label,min=0,max=100,unit=''){
    const el=put(strip,'label','dial')
    const knob=put(el,'span','knob')
    knob.tabIndex=0;knob.setAttribute('role','slider')
    knob.setAttribute('aria-label',label);knob.setAttribute('aria-valuemin',min);knob.setAttribute('aria-valuemax',max)
    const val=put(el,'span','readout')
    put(el,'span','caption',label)
    function paint(){
      val.textContent=target[key]+unit
      knob.setAttribute('aria-valuenow',target[key])
      knob.style.setProperty('--angle',(-140+280*(target[key]-min)/(max-min))+'deg')
    }
    function set(v){target[key]=bound(Math.round(v),min,max);paint();persist()}
    let drag
    knob.onpointerdown=e=>{
      e.preventDefault();knob.focus({preventScroll:true});knob.setPointerCapture(e.pointerId)
      remember();drag={v:target[key],x:e.clientX,y:e.clientY}
    }
    knob.onlostpointercapture=()=>drag=null
    knob.onpointermove=e=>{if(drag)set(drag.v+(e.clientX-drag.x+drag.y-e.clientY)*(max-min)/160)}
    knob.onkeydown=e=>{
      const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key]
      if(!d)return
      e.preventDefault();remember();set(target[key]+d*(e.shiftKey?5:1))
    }
    paint()
  }
  function toggle(object,k,label){
    const el=btn(strip,label,()=>{remember();object[k]=!object[k];pressed(el,object[k]);persist();repaint()})
    pressed(el,object[k])
  }
  function keyboard(){
    piano.replaceChildren()
    const down=btn(piano,'Oct −',()=>{octave--;note-=12;keyboard()})
    down.disabled=octave<=0
    for(let j=0;j<12;j++){
      const n=12*(octave+1)+j
      const b=btn(piano,noteName(n),()=>{
        note=n;hit(7,n);flash(7);capture(7,n)
        if(tab==='edit'&&!record){remember();const step=state.steps[focus];step.hits|=128;step.note=n;step.tie=false;persist();repaint();controls()}
        else keyboard()
      },[1,3,6,8,10].includes(j)?'accidental':'')
      pressed(b,n===note)
    }
    btn(piano,'Oct +',()=>{octave++;note+=12;keyboard()}).disabled=octave>=6
  }
  const bank=$('#acidBank')
  function acidHit(i){
    const n=roots[i]
    hit(7,n,1,i);flash(7);capture(7,n,undefined,i)
    const el=$('#acidPads').children[i-1]
    el.classList.add('on')
    clearTimeout(el.release)
    el.release=setTimeout(()=>el.classList.remove('on'),190)
  }
  voices.forEach((name,i)=>{
    if(i){
      const key=btn($('#acidPads'),acidKeys[i-1],()=>acidHit(i))
      put(key,'span','',name)
      key.setAttribute('aria-keyshortcuts',acidKeys[i-1])
    }
    btn(bank,name,()=>{
      remember()
      if(tab==='edit'){
        const step=state.steps[focus]
        step.voice=i;step.hits|=128;step.tie=false
      }else state.acid=i
      persist();repaint();controls()
      hit(7,tab==='edit'?state.steps[focus].note:note,1,i);flash(7)
      say(tab==='edit'?name+' on step '+(focus+1)+'.':name+' selected. Turn Cutoff and Resonance as the pattern plays.')
    })
  })
  function controls(){
    strip.replaceChildren()
    document.querySelectorAll('[data-tab]').forEach(el=>pressed(el,el.dataset.tab===tab))
    const instrument=state.kit[part]
    piano.hidden=!(tab==='bass'||tab==='edit'&&part===7)
    bank.hidden=piano.hidden
    if(!piano.hidden){
      keyboard()
      const tone=(tab==='edit'?state.steps[focus].voice:undefined)??state.acid??0
      Array.from(bank.children).forEach((el,i)=>pressed(el,i===tone))
    }
    if(tab==='fx'){
      for(const [key,title] of [['drive','Drive'],['delay','Delay'],['feedback','Feedback'],['reverb','Reverb'],['duck','Ducking'],['accent','Accent']])parameter(state,key,title)
    }else if(tab==='edit'){
      const s=state.steps[focus]
      const mod=s.mods[part]??=defaults()
      put(strip,'b','trackTitle',names[part]+' · '+(focus+1))
      const on=btn(strip,'Hit',()=>change(part,focus,true))
      pressed(on,s.hits&(1<<part))
      parameter(mod,'vel','Velocity',1,127)
      parameter(mod,'chance','Chance',0,100,'%')
      if(part===7){
        toggle(s,'accent','Accent');toggle(s,'slide','Slide');toggle(s,'tie','Tie')
      }else{
        toggle(s,'drumAccent','Accent')
        const roll=put(strip,'select')
        roll.ariaLabel='Sub-steps'
        ;['Single','Double','Triple','Four','Flam'].forEach((v,i)=>roll.add(new Option(v,i+1)))
        roll.value=mod.repeat
        roll.onchange=()=>{remember();mod.repeat=+roll.value;persist();repaint()}
      }
    }else{
      if(tab==='kit')put(strip,'b','trackTitle',names[part])
      else{
        const wave=btn(strip,state.wave==='square'?'Square':'Saw',()=>{
          remember();state.wave=state.wave==='square'?'sawtooth':'square';persist();controls()
        })
        wave.ariaLabel='Bass waveform '+wave.textContent
      }
      parameter(instrument,'level','Level',0,120)
      parameter(instrument,'tune',tab==='kit'?'Tune':'Pitch',-24,24)
      parameter(instrument,'decay','Decay')
      if(tab==='bass'){
        parameter(state,'cutoff','Cutoff');parameter(state,'res','Resonance');parameter(state,'env','Env mod')
      }else{
        parameter(instrument,'pan','Pan',-100,100)
        parameter(state,'swing','Swing',-45,45,'%')
      }
    }
  }
  function select(i,k=focus){
    part=i;focus=k
    if(i!==7)drum=i
    if(tab!=='edit')tab=i===7?'bass':'kit'
    else if(i===7&&state.steps[k].hits&128){note=state.steps[k].note;octave=Math.floor(note/12)-1}
    controls();repaint()
  }
  for(const el of document.querySelectorAll('[data-tab]'))el.onclick=()=>{
    tab=el.dataset.tab
    if(tab==='bass')part=7
    if(tab==='kit')part=drum
    controls();repaint()
    say(({edit:'Select a square to edit it. Use Hit to turn the step on or off.',bass:'Pick a pitch below, then tap an empty bass step. Edit step adds slides and ties.',fx:'Drag dials up to add effects. Ducking lowers the bass with each kick.',kit:'Tap a track name to adjust its sound. M mutes the track.'})[tab])
  }
  function change(i,k,force=false){
    if(k>=state.length)return
    if(tab==='edit'&&!force){select(i,k);return}
    remember()
    const step=state.steps[k]
    step.hits^=1<<i
    if(step.hits&(1<<i)){
      if(i===7&&!force){step.note=note;delete step.voice}
      if(!playing){hit(i,step.note,1,step.voice);flash(i)}
    }
    focus=k
    if(tab!=='fx')select(i,k)
    else repaint()
    persist()
  }
  grid.append(document.createElement('span'))
  for(let s=0;s<16;s++)columns.push([put(grid,'span','index',s+1)])
  for(const i of order){
    const label=put(grid,'div','rowLabel')
    const preview=btn(label,names[i],()=>{select(i);trigger(i)},'row')
    preview.ariaLabel='Play and select '+names[i];rows[i]=preview
    const mute=btn(label,'M',()=>{remember();state.kit[i].mute=!state.kit[i].mute;persist();repaint()},'mute')
    mute.ariaLabel='Mute '+names[i];mutes[i]=mute
    for(let s=0;s<16;s++){
      const cell=btn(grid,'',()=>change(i,page+s),'cell'+(s%8>=4?' alt':''))
      cell.tabIndex=cells.length?-1:0
      cell.onfocus=()=>{for(const el of cells)el.tabIndex=el===cell?0:-1}
      cell.oncontextmenu=e=>{e.preventDefault();if(!cell.disabled){tab='edit';select(i,page+s)}}
      columns[s].push(cell);cells.push(cell)
    }
  }
  grid.onkeydown=e=>{
    const index=cells.indexOf(e.target)
    const diff={ArrowLeft:-1,ArrowRight:1,ArrowDown:16,ArrowUp:-16}[e.key]
    if(!diff||index<0)return
    e.preventDefault()
    const col=index%16
    if((diff===1&&col===width()-1)||(diff===-1&&col===0)){
      const dest=page+diff*width()
      if(dest>=0&&dest<state.length){
        setPage(dest);cells[index-col+(diff===1?0:width()-1)].focus()
      }
    }else cells[index+diff]?.focus()
  }
  function repaint(){
    const n=state.length
    for(let j=0;j<16;j++){
      columns[j][0].textContent=page+j+1
      for(const el of columns[j])el.hidden=j>=width()
    }
    for(const i of order){
      pressed(mutes[i],state.kit[i].mute)
      rows[i].classList.toggle('selected',part===i)
    }
    cells.forEach((cell,k)=>{
      if(k%16>=width()){cell.tabIndex=-1;return}
      const i=order[k>>4],idx=page+k%16,s=state.steps[idx],on=!!(s.hits&(1<<i))
      cell.ariaLabel=names[i]+', step '+(idx+1)
      cell.disabled=idx>=n
      cell.classList.toggle('muted',state.kit[i].mute)
      cell.classList.toggle('focused',tab==='edit'&&part===i&&idx===focus)
      cell.classList.toggle('accent',on&&(i===7?s.accent:s.drumAccent))
      pressed(cell,on)
      const sub=s.mods[i]?.repeat||1
      cell.textContent=!on?'':i===7?(s.tie?'Tie':noteName(s.note)+(s.slide?'↗':'')):sub===1?'':sub===5?'Fl':'×'+sub
    })
    if(!cells.some(el=>!el.disabled&&el.tabIndex===0))cells[0].tabIndex=0
    tempo.value=state.bpm;length.value=n
    $('#slower').disabled=state.bpm<=40;$('#faster').disabled=state.bpm>=300
    pageButtons.forEach((button,i)=>{
      const start=width()*i
      button.hidden=start>=32
      button.disabled=start>=n
      button.textContent=(start+1)+'–'+(start+width())
      pressed(button,start===page)
    })
    undo.disabled=!history.length
    clear.disabled=!state.steps.some(s=>s.hits)
    save.disabled=!state.steps.slice(0,n).some(s=>s.hits)
    highlight()
  }
  function setPage(v){
    page=Math.floor(Math.min(v,state.length-1)/width())*width()
    focus=bound(focus,page,Math.min(page+width()-1,state.length-1))
    controls();repaint()
  }
  pageButtons.forEach((el,i)=>el.onclick=()=>setPage(i*width()))
  narrow.addEventListener('change',()=>setPage(page))
  function setTempo(v){
    const next=bound(Math.round(v||state.bpm),40,300)
    if(next===state.bpm){tempo.value=next;return}
    remember();state.bpm=next;persist();repaint()
  }
  tempo.onchange=()=>setTempo(tempo.valueAsNumber)
  length.onchange=()=>{
    const n=bound(Math.round(length.valueAsNumber||state.length),1,32)
    remember();state.length=n;persist();setPage(n-1)
    say('Playing steps 1–'+n+'. Shortening the loop keeps later steps in memory.')
  }
  tempo.onkeydown=length.onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
  $('#slower').onclick=()=>setTempo(state.bpm-1)
  $('#faster').onclick=()=>setTempo(state.bpm+1)
  function swap(i,data){
    slot=i;state=data;preset.value=i
    history.length=0;performanceState.hold=null;pressed($('#hold'),false)
    update(state);setPage(0)
    try{localStorage.setItem(key+'last',slot)}catch{}
    if(playing)run()
  }
  preset.onchange=()=>{const i=+preset.value;swap(i,load(i));say('Changes save automatically in this browser.')}
  $('#copy').onclick=()=>{
    const dest=Array.from({length:60},(_,i)=>i+4).find(i=>!memory.has(i)&&i!==slot)
    if(dest==null){say('All 64 pattern memories are in use.');return}
    swap(dest,clone(state));persist();say('Copied to slot '+(dest+1)+'. You are now editing the copy.')
  }
  undo.onclick=()=>{
    state=history.pop();persist();setPage(page)
    say('Last edit undone.')
  }
  clear.onclick=()=>{remember();state.steps=Array.from({length:32},blank);persist();setPage(0);say('Pattern cleared. Undo restores it.')}
  $('#reset').onclick=()=>{remember();state=make(slot);persist();setPage(0);say('Original pattern restored. Undo to recover your changes.')}
  $('#random').onclick=()=>{remember();randomise(state,part);persist();controls();repaint();say(names[part]+' randomised. Undo to restore.')}
  function shift(d){
    remember()
    const steps=state.steps.splice(0,state.length)
    if(d===1)steps.unshift(steps.pop())
    else steps.push(steps.shift())
    state.steps.unshift(...steps);persist();controls();repaint()
    say('Shifted all tracks one step '+(d===1?'right.':'left.'))
  }
  $('#shiftLeft').onclick=()=>shift(-1);$('#shiftRight').onclick=()=>shift(1)
  $('#help').onclick=()=>$('#guide').showModal()
  save.onclick=async()=>{
    save.disabled=true
    const snap=clone(state)
    try{
      const file=await bounce(snap)
      const a=document.createElement('a')
      a.download='Offbeat-'+(slot+1)+'-'+snap.bpm+'bpm.wav'
      a.href=URL.createObjectURL(file)
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
      say('Stereo WAV ready · '+snap.length+' steps at '+snap.bpm+' BPM.')
    }catch{say('Couldn’t render audio. Try saving again.')}
    finally{repaint()}
  }
  function highlight(){
    columns.forEach((col,i)=>{for(const el of col)el.classList.toggle('active',page+i===head)})
  }
  function mark(step,mask,at){
    head=step;headTime=at;highlight()
    for(let i=0;i<8;i++)if(mask&(1<<i))flash(i)
  }
  function run(){
    mark(-1,0,0);loop(playing,()=>state,mark,performanceState)
    $('#play').setAttribute('aria-pressed',playing)
    $('#play span').textContent=playing?'Stop loop':'Play loop'
  }
  $('#play').onclick=()=>{
    playing=!playing;run()
    if(record)say(playing?'Recording · Play pads or bass keys to add hits.':'Recording armed. Press Play loop to resume.')
  }
  $('#rec').onclick=()=>{
    record=!record;pressed($('#rec'),record)
    say(record?(playing?'Recording pad and keyboard hits.':'Armed. Press Play loop, then play the pads or bass keys.'):'Recording off.')
  }
  $('#fill').onclick=()=>{
    performanceState.fill=!performanceState.fill;pressed($('#fill'),performanceState.fill)
    say('End-of-pattern drum fill '+(performanceState.fill?'on.':'off.'))
  }
  $('#hold').onclick=()=>{
    performanceState.hold=performanceState.hold===null?(head<0?focus:head):null
    pressed($('#hold'),performanceState.hold!==null)
    say(performanceState.hold===null?'Full pattern playing.':'Repeating step '+(performanceState.hold+1)+'. Tap Step loop again to release.')
  }
  wireMidi($('#midi'),(i,n,vel)=>{
    hit(i,n,vel/100);flash(i);capture(i,n,vel)
  },say)
  function capture(i,n,vel,voice){
    if(!record||!playing)return
    const advance=head>=0&&currentTime()-headTime>duration(state,head)/2
    const idx=(performanceState.hold??(head<0?0:(head+Number(advance))))%state.length
    remember()
    const s=state.steps[idx]
    s.hits|=1<<i
    if(vel){s.mods[i]??=defaults();s.mods[i].vel=vel}
    if(i===7){s.note=n;s.tie=false;s.voice=voice}
    persist();repaint()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)$('#play').click()})
  update(state);controls();repaint()
  say('Tap a square to add a hit. Drag a dial to shape the sound.')
  return {rows,acidHit,play(i){hit(i,note);capture(i,note)}}
}
