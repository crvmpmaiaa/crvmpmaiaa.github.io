// Draw a field of gold at the leading edge of the paint. Coordinates are in
// viewport heights, so the flecks stay the same size on ultrawide displays.
export const openingVeil = `
uniform float entrance,aspect;
uniform sampler2D grain;
varying vec2 v;
float speck(vec2 p) {
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
void main(){
  vec2 p=(v-.5)*vec2(aspect,1.);
  vec2 q=p;
  q.x/=max(1.,aspect*.68);
  q.y-=.036;
  float a=entrance;
  float reach=length(vec2(q.x*.89,q.y))+.022*sin(q.y*20.+q.x*6.);
  // Long ripples follow the grain. Shorter ones break into individual flecks.
  float cloud=texture2D(grain,p*.47+vec2(.31,.17)).r;
  float flake=texture2D(grain,p*1.73).r;
  float tooth=texture2D(grain,p*4.6).g;
  float boundary=reach+.24*(cloud-.42)+.085*(flake-.42)+.022*(tooth-.5);
  float radius=-.19+1.43*smoothstep(.02,.86,a);
  float d=boundary-radius;
  float fleck=speck(floor(p*610.));
  float dust=speck(floor(p*287.+1.8*a));
  float mist=exp(-15.*abs(d));
  float burn=exp(-72.*abs(d))*(.4+fleck);
  float sparks=step(.981,dust)*step(.62,fleck)*exp(-13.*abs(d));
  float veil=smoothstep(-.044,.035,d+.026*(fleck-.5));
  float edge=(burn+sparks*4.+.14*mist)*smoothstep(.04,.24,a)*(1.-smoothstep(.74,.93,a));
  vec3 soot=vec3(.014,.012,.013)+vec3(.033,.026,.021)*cloud;
  vec3 gold=mix(vec3(1.,.66,.31),vec3(1.,.98,.86),min(edge,1.));
  gl_FragColor=vec4(mix(soot,gold,clamp(edge*1.52,0.,1.)),max(veil,min(1.,edge*1.65)));
}`;
