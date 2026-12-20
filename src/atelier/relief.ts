// Coordinates are in viewport heights, measured from the centre of the stage.
// A camera at z=2 projects a relief back onto its original painting at rest.
export const vertex = `
uniform vec2 size,offset,eye;
uniform float clock,progress,kind,mobile,chapter,entrance;
varying vec2 tex;
varying vec2 point;
varying float depth;
float mound(vec2 p,vec2 centre,vec2 radius){
 vec2 d=(p-centre)/radius;
 return exp(-dot(d,d));
}
void main(){
 tex=uv;
 vec2 q=vec2(uv.x,1.-uv.y);
 vec2 p=position.xy*size+offset;
 float t=progress, z=0.;
 float arrive=smoothstep(0.,.26,t);
 float fly=smoothstep(.32,.67,t);
 if(kind==0.){
   // Horizon, cloud banks, near trees.
   z=-.64+.39*smoothstep(.68,1.,q.y)+.17*abs(2.*q.x-1.);
   // The valley appears first. The two nearer figures travel farther.
   p*=1.078+.1*fly+.62*(1.-smoothstep(.09,.91,entrance));
   p.y+=.004*sin(clock*.31);
 }else if(kind==3.){
   // Layer the desk, marble maquette and sculpted head in front of the loggia.
   z=-.19+.35*smoothstep(.5,.91,q.y)
      +.39*mound(q,vec2(.71,.31),vec2(.168,.25))
      +.24*mound(q,vec2(.28,.65),vec2(.115,.21))
      +.32*mound(q,vec2(.49,.68),vec2(.1,.11));
   float settle=1.-smoothstep(.47,.98,t);
   vec2 focus=vec2(.1,.06);
   p=focus+(p-focus)*(1.04+.32*settle);
   p.x-=.06*settle;
   // Follow the dividers down to the vellum before the drawing fills the frame.
   float push=smoothstep(.367,.563,chapter);
   vec2 hinge=offset+size*vec2(-.016,-.287);
   vec2 pivot=vec2(0.,-.045);
   p=(p-hinge)*(1.+push*1.95)+mix(hinge,pivot,push);
 }else{
   float dir=kind==1.?-1.:1.;
   float a=abs(q.x-.5)*2.;
   // Curved shoulder, head, arm and knee volumes. The closest point is the hand.
   float face=mound(q,kind==1.?mix(vec2(.237,.27),vec2(.21,.42),mobile):mix(vec2(.71,.21),vec2(.75,.41),mobile),mix(vec2(.06,.11),vec2(.078,.047),mobile));
   float knee=mound(q,vec2(dir<0.?.18:.85,mix(.64,.58,mobile)),vec2(.13,.125));
   float hand=1.-smoothstep(0.,.48,a);
   float cloth=smoothstep(.66,1.,a);
   float phase=clock*.92+dir*1.7;
   z=.13+.18*face+.37*hand+.16*knee+.08*sin(phase+q.y*4.)*cloth;
   float atRest=1.-arrive;
   vec2 anchor=offset+vec2(0.,mix(.143,.536-.5,mobile)*size.y);
   vec2 v=p-anchor;
   // Articulated drift about the shoulder, falling to zero at contact.
   float rot=dir*(.016*sin(phase)+.025)*atRest;
   v=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*v;
   v*=1.028+.055*arrive+.38*fly;
   p=anchor+v;
   p.x+=dir*size.x*(mix(.021,.012,mobile)*atRest-mix(.0084,.0046,mobile)*arrive+.0045*cos(phase)*atRest+.18*fly);
   p.y+=.016*sin(phase)*atRest+dir*.01*atRest;
   p.y+=cloth*.009*sin(phase*1.3+q.y*6.2);
   p.y+=dir*fly*.11;
   float glide=1.-smoothstep(kind==1.?.34:.285,1.,entrance);
   p=anchor+(p-anchor)*(1.+.37*glide);
   p.x+=dir*size.x*(.59*glide+.042*sin(arrive*3.14159));
   p.y+=dir*(.18*glide+.053*sin(arrive*3.14159));
 }
 point=p;
 depth=z;
 vec3 world=vec3(p*(1.-z*.5),z);
 // Off-axis viewing keeps the title plane stable as the viewer leans.
 world.xy-=eye*z*.5*(1.-smoothstep(.07,.24,t)+smoothstep(.62,.92,t));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
}`;

export const fragment = `
uniform sampler2D art,cut,land,grain;
uniform float progress,clock,kind,mobile,contact;
varying vec2 tex;
varying vec2 point;
varying float depth;
float luma(vec3 c){return dot(c,vec3(.25,.62,.13));}
float flame(vec2 p,vec2 centre){
 vec2 d=(p-centre)*vec2(1.77,1.);
 float power=.85+.11*sin(clock*5.8)+.04*sin(clock*17.);
 return power*(.23*exp(-45.*length(d))+.038*exp(-9.*length(d)));
}
void main(){
 float t=progress;
 float alpha=1.;
 if(kind==1.||kind==2.){
   if((kind==1.)!=(tex.x<.5))discard;
   alpha=texture2D(cut,tex).r;
   if(alpha<.005)discard;
 }
 vec3 c=texture2D(art,tex).rgb;
 if(kind==0.&&mobile>.5){
   // Keep the original city and tree line in the portrait composition.
   float top=1.-tex.y;
   c=mix(texture2D(land,vec2(.28+tex.x*.44,.64*tex.y+.135)).rgb,c,
      1.-smoothstep(.24,.30,top)+smoothstep(.76,.80,top));
 }
 if(kind==3.){
   float candles=flame(tex,vec2(.39,.595))+flame(tex,vec2(.047,.32))+flame(tex,vec2(.33,.375));
   c+=vec3(1.,.49,.099)*candles;
   c*=1.+.03*sin(clock*4.3+tex.x*4.);
 }else{
   float light=sin(tex.x*18.+clock*.52-tex.y*3.);
   c*=1.+.075*light+.046*sin(clock*1.24+depth*6.);
   if(kind==0.)c*=.84;
 }
 vec2 delta=point-vec2(0.,contact);
 // At contact, the paint separates into bright veins of metal, then ink.
 if(t>.19&&t<.88){
   float spark=smoothstep(.19,.263,t)*(1.-smoothstep(.27,.43,t));
   if(kind!=3.){
     float radius=length(delta);
     c+=vec3(1.,.69,.26)*spark*(.00084/(.00009+radius*radius)+1.9*exp(-abs(delta.y)*430.-abs(delta.x)*6.)+.93*exp(-abs(delta.x)*380.-abs(delta.y)*13.));
   }
   if(t>.25){
     vec2 uv=point*vec2(1.55,2.3);
     float mist=texture2D(grain,uv*.32).r;
     float grainy=texture2D(grain,uv*1.1).g;
     float cloud=.86*mist+.14*grainy;
     float wave=.45-.91*length(delta*vec2(.78,1.))+.045*sin(11.*point.y+point.x*5.)+cloud*.39;
     float phase=(t-.423)*4.35+wave-.275;
     vec2 gx=dFdx(tex)*1.45, gy=dFdy(tex)*1.45;
     float edge=abs(luma(texture2D(art,tex+gx).rgb)-luma(texture2D(art,tex-gx).rgb))+
       abs(luma(texture2D(art,tex+gy).rgb)-luma(texture2D(art,tex-gy).rgb));
     vec3 dark=vec3(.004,.009,.022);
     vec3 metal=vec3(1.,.59,.19);
     vec3 ink=dark+.045*c+metal*(min(1.,edge*2.7)*(.65+grainy)+.022*mist);
     if(kind==3.){
       float front=(t-.65)*4.4+wave-.275;
       c=mix(dark,ink,smoothstep(-.55,-.15,front));
       c=mix(c,c+metal*.4,exp(-54.*abs(front)));
       c=mix(c,texture2D(art,tex).rgb,smoothstep(-.02,.27,front));
     }else{
       float burn=min(smoothstep(-.63,-.11,phase),smoothstep(.25,.38,t));
       c=mix(c,ink,burn);
       float cutline=phase-.22;
       c+=metal*exp(-42.*abs(cutline))*(.7+grainy);
       alpha*=1.-smoothstep(-.02,.06,cutline);
     }
   }
 }
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`;
