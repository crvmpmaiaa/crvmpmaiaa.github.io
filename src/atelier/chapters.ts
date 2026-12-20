// Full-frame materials for the second half of the story. Both paintings use
// the same coordinate space as the maquette, measured in viewport heights.
export const chapterVertex = `
varying vec2 v;
void main(){
 v=vec2(uv.x,1.-uv.y);
 gl_Position=vec4(position.xy*2.,0.,1.);
}`;
export const chapterFragment = `
uniform sampler2D paper,water,grain,room;
uniform float passage;
uniform float mobile,chapter,clock,aspect;
uniform vec2 eye;
uniform vec4 portal;
varying vec2 v;
float value(vec3 col){return dot(col,vec3(.27,.62,.11));}
float inkEdge(sampler2D map,vec2 p){
 vec2 d=vec2(.001,.00178);
 return abs(value(texture2D(map,p+d).rgb)-value(texture2D(map,p-d).rgb))+
        abs(value(texture2D(map,p+vec2(-d.x,d.y)).rgb)-value(texture2D(map,p+vec2(d.x,-d.y)).rgb));
}
float hill(vec2 p,vec2 centre,vec2 radius){
 vec2 d=(p-centre)/radius;return exp(-dot(d,d));
}
// Distance from the inside of the painted bezel in original image pixels.
// The bottom right corner sits behind the maker's cloak.
float glassEdge(vec2 xy){
  vec2 px=xy*vec2(1672.,941.);
  float u=(px.x-640.)/518.;
  float t=(px.y-334.)/266.;
  float side=min(px.x-mix(639.5,642.4,t),mix(1157.6,1159.,t)-px.x);
  float cap=min(px.y-mix(334.,338.,u),mix(600.6,596.7,u)-px.y);
  float shoulder=mix(1130.,1159.,clamp((590.-px.y)/30.,0.,1.));
  return min(min(side,cap),shoulder-px.x);
}
vec3 displayGlass(vec3 paint,vec2 q){
  float edge=glassEdge(q);
  float aa=max(.55,fwidth(edge)*.75);
  float mask=smoothstep(-aa,aa,edge);
  if(mask<=0.)return paint;
  // Read the live view in framebuffer space. Only the bezel clips it.
  vec2 uv=vec2(v.x,1.-v.y);
  vec3 color=texture2D(room,uv).rgb;
  float glass=1.-smoothstep(.035,.85,passage);
  if(glass>0.){
    // Draw luminous construction lines from the actual cornices and ribs.
    vec2 d=1./vec2(textureSize(room,0));
    float gx=value(texture2D(room,uv+vec2(d.x,0)).rgb)-value(texture2D(room,uv-vec2(d.x,0)).rgb);
    float gy=value(texture2D(room,uv+vec2(0,d.y)).rgb)-value(texture2D(room,uv-vec2(0,d.y)).rgb);
    float line=smoothstep(.022,.46,length(vec2(gx,gy)));
    vec3 blueprint=vec3(.005,.018,.055)+vec3(.05,.085,.14)*value(color)+vec3(1.16,.71,.295)*line;
    color=mix(color,blueprint,.95*glass);
    float rim=1.-smoothstep(0.,9.,edge);
    float streak=exp(-55.*pow(abs(q.x+.46*q.y-.74),2.));
    float light=exp(-72.*abs(q.y-.491-.112*sin(clock*.82)));
    color+=glass*vec3(.073,.136,.23)*(.45*streak+.26*rim+.33*light);
    color*=1.-.42*rim*glass;
  }
  return mix(paint,color,mask);
}
void main(){
 float p=chapter;
 vec2 frame=v*vec2(aspect,1.);
 vec2 offset=vec2(eye.x,-eye.y);
 float dust=texture2D(grain,frame*.46).r;
 float fibre=texture2D(grain,frame*vec2(.8,3.6)).g;
 float grainMix=dust*.21+fibre*.06;
 // Ink follows the point of the dividers out across the drawing.
 float wash=1.51*smoothstep(.39,.555,p)-.42-length((v-vec2(.5,.61))*vec2(.92,1.1))+grainMix;
 if(wash<-.12)discard;
 vec3 c=vec3(0.);
 float alpha=smoothstep(-.12,.02,wash);
 float crossing=smoothstep(.684,.867,p);
 vec2 centre=mix(vec2(.536,.5),vec2(.389,.34),mobile);
 float streak=length((v-centre)*vec2(1.02,1.08))+.022*sin(9.*v.x+4.*v.y);
 float reveal=1.62*crossing-.31-streak+grainMix;
 if(reveal<.18){
   vec2 palm=mix(vec2(.468,.64),vec2(.284,.477),mobile);
   vec2 photo=vec2(max(1.15*aspect,1.46),max(1.01,aspect*.64));
   if(mobile>.5)photo=vec2(max(.845,aspect*1.53),max(.535,aspect*.866));
   float zoom=1.+.45*(1.-smoothstep(.39,.57,p))+.09*crossing;
   vec2 q=(v-palm)*vec2(aspect,1.)/(photo*zoom)+vec2(.41,.634);
   float z=.25*hill(q,vec2(.81,.24),vec2(.21,.3))+.19*hill(q,vec2(.42,.67),vec2(.2,.1));
   q+=offset*z*.28;
   vec2 uv=vec2(q.x,1.-q.y);
   c=texture2D(paper,uv).rgb;
   float endPaper=max(smoothstep(.87,1.,q.y),1.-smoothstep(0.,.12,q.y));
   vec3 stock=vec3(.93,.782,.58)*(.932+.14*dust+.035*fibre);
   c=mix(c,stock,endPaper);
   if(wash<.33){
      float s=inkEdge(paper,uv);
      vec3 under=stock*(1.-min(.87,s*2.8));
      c=mix(under,c,smoothstep(.015,.31,wash));
   }
   c*=1.-.17*hill(v,palm-vec2(.0,.012),vec2(.095,.018))*(1.-crossing);
 }
 if(reveal>-.17){
   vec2 q=(v-portal.xy)/portal.zw+vec2(.536,.5);
   float depth=.4*hill(q,vec2(.866,.498),vec2(.112,.31))+.3*smoothstep(.685,.96,q.y)
        +.24*(1.-smoothstep(.1,.32,q.x))-.19*hill(q,vec2(.62,.22),vec2(.24,.1));
   q+=offset*depth*.43*(1.-smoothstep(.95,1.,p))*smoothstep(.0,.07,-glassEdge(q)/940.);
   vec2 uv=vec2(q.x,1.-q.y);
   vec3 art=texture2D(water,uv).rgb;
   // A reflection follows the embankment. Only the water and lights catch it.
   float river=smoothstep(.36,.389,q.y)*(1.-smoothstep(.471,.511,q.y))*
        smoothstep(.264,.292,q.x)*(1.-smoothstep(.357,.376,q.x));
   float glint=sin(q.x*160.+sin(q.y*424.+clock*2.6)*2.+clock);
   art*=1.+river*.62*glint+.12*sin(clock*2.5+q.x*176.)*smoothstep(.34,.75,art.r);
   art=displayGlass(art,q);
   if(reveal<.18){
     vec3 lines=vec3(.007,.021,.055)+vec3(.99,.62,.26)*inkEdge(water,uv)*1.8;
     art=mix(lines,art,smoothstep(-.012,.18,reveal));
     c=mix(c,art,smoothstep(-.17,-.065,reveal));
   }else c=art;
   if(mobile>.5){
     float border=max(smoothstep(.803,.995,q.y),1.-smoothstep(.0,.05,q.y));
     c=mix(c,vec3(.008,.004,.002),border*smoothstep(-.17,-.065,reveal));
   }
 }
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`;
