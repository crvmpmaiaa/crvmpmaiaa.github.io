// Optional note input. This never opens an output or requests SysEx access.
const percussion={35:4,36:4,37:1,38:5,39:6,40:5,41:0,42:2,43:0,44:2,45:0,46:3,47:0,48:0,50:0}
export function wireMidi(button,perform,say){
  let access
  if(!navigator.requestMIDIAccess){button.hidden=true;return}
  function receive(e){
    const [status,note,velocity]=e.data
    if((status&240)!==144||!velocity||document.hidden)return
    const part=(status&15)===9?percussion[note]:7
    if(part!=null)perform(part,Math.max(12,Math.min(note,95)),velocity)
  }
  function connect(){
    let count=0
    for(const input of access.inputs.values()){
      input.onmidimessage=receive;count++
    }
    say(count?'MIDI in · Channel 10 plays drums. Other channels play bass.':'MIDI on · Connect a keyboard or drum controller.')
  }
  button.onclick=async()=>{
    if(access){
      access.onstatechange=null
      for(const input of access.inputs.values())input.onmidimessage=null
      access=null;button.setAttribute('aria-pressed','false');say('MIDI off.')
      return
    }
    button.disabled=true
    try{
      access=await navigator.requestMIDIAccess({sysex:false})
      access.onstatechange=connect;connect()
      button.setAttribute('aria-pressed','true')
    }catch{say('MIDI input unavailable. Use the pads or your computer keyboard.')}
    finally{button.disabled=false}
  }
}
