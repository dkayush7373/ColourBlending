import { common } from "./state.glsl";
export const display =
  common +
  `
uniform float time,scale,shine,specular,softbox;
uniform vec2 lightXY;
uniform int style,paper;
uniform vec3 ripples[4],pigment;
uniform bool flatView,dollop,uniformPigment;
uniform vec3 pureKs;
float hash(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
float dome(vec2 p){
 vec2 d=(p-.5)*2.24;
 float r=length(d),a=atan(d.y,d.x);
 float t=1.-r*r+.045*sin(3.*a+2.*r)+.03*cos(a*5.);
 return pow(max(t,0.),.65)*(1.2+.2*sin(2.*a+10.*r)*r+.45*exp(-30.*dot(d-vec2(.08,.17),d-vec2(.08,.17))));
}
float h(vec2 p){return dollop?dome(p):texture(state,p).a;}
float ripple(vec2 p){
 float v=0.;
 for(int i=0;i<4;i++){
 float t=time-ripples[i].z;
 if(t>=0.&&t<.6){float r=length(p-ripples[i].xy);v+=.06*sin(40.*r-18.*t)*exp(-6.*t-5.*r);}
 }
 return v;
}
void main(){
 vec4 s=texture(state,uv);
 if(dollop){s=vec4(pigment,1.)*dome(uv);}
 float T=s.a*(style==2?.45:1.);
 vec3 ks=uniformPigment&&!dollop?pureKs:s.rgb/max(s.a,.0001);
 vec3 sheet=vec3(.93,.91,.87);
 float noise=hash(floor(gl_FragCoord.xy))-.5;
 if(paper==1)sheet*=.94+.04*sin(uv.x*810.)*cos(uv.y*650.);
 if(paper==2)sheet=vec3(.76,.51,.31)*(.91+.055*sin(uv.y*134.+sin(uv.x*12.)+2.*sin(uv.y*45.))+.035*sin(uv.y*480.));
 if(paper==3)sheet=vec3(.018,.013,.037);
 if(paper==4)sheet=vec3(.98,.8,.82);if(paper==5)sheet=vec3(.75,.88,1.);
 float opaque=smoothstep(0.,.35,T);
 vec3 base=mix(sheet,vec3(1.),opaque)*reflectance(ks*opaque);
 if(flatView){outColor=vec4(srgb(base),1.);return;}
 float coverage=smoothstep(.02,.08,T);
 vec2 x=vec2(px,0.),y=x.yx;
 float dl=h(uv-x),dr=h(uv+x),du=h(uv+y),dd=h(uv-y);
 vec2 gradient=.5*vec2(dr-dl,du-dd);
 if(!dollop&&coverage>0.)gradient+=.5*vec2(ripple(uv+x)-ripple(uv-x),ripple(uv+y)-ripple(uv-y));
 float slope=length(gradient);
 float shape=smoothstep(.0001,.02,slope)*coverage;
 vec3 n=normalize(vec3(-gradient*scale+vec2(noise,hash(uv)-.5)*.03*shape,1.));
 vec3 L=normalize(vec3(lightXY,.65)),V=vec3(0.,0.,1.),H=normalize(L+V);
 float d=1.+.9*(dot(n,L)-L.z)*coverage;
 float nh=max(0.,dot(n,H));
 float spec=pow(nh,shine)*specular+pow(nh,14.)*.12;
 vec3 r=reflect(-V,n);
 float env=(1.-smoothstep(.26,.34,length(r.xy-vec2(-.35,.45))))*softbox;
 float rim=pow(1.-n.z,3.)*.22;
 float shadow=dollop?0.:blur9(uv-L.xy*.02,px*1.5).a;
 float shade=1.-.38*smoothstep(0.,.5,shadow)*(1.-coverage);
 float edge=(style==2?.14:.06)*(1.-opaque)*shape;
 vec3 color=base*d*shade*(1.-edge);
 if(T>.03&&style!=2){
 color+=shape*(spec*mix(vec3(1.),base,.08)*(paper==3?1.5:1.)+env+rim*vec3(.76,.9,1.));
 if(style==3)color+=step(.995,hash(floor(uv*600.)+floor(time*8.)))*.8;
 }
 outColor=vec4(srgb(color)+noise/255.*(1.-opaque+shape),dollop?coverage:1.);
}`;
