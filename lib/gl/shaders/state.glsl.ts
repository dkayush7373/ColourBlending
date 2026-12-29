import { margin } from "../../color/km";
export const common = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 outColor;
uniform sampler2D state;
uniform float px;
vec3 reflectance(vec3 k){
 return clamp((1.+k-sqrt(k*k+2.*k)-${margin})/(1.-2.*${margin}),0.,1.);
}
vec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
vec4 blur9(vec2 point,float stepSize){
 vec4 sum=vec4(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)sum+=texture(state,point+vec2(i,j)*stepSize);
 return sum/9.;
}
vec4 cap(vec4 s){return s*min(1.,4./max(.0001,s.a));}
`;
export const splat =
  common +
  `
uniform vec2 center;
uniform vec3 ks;
void main(){
 vec2 d=(uv-center)/.077;
 float p=2.*pow(max(0.,1.-dot(d,d)),1.5);
 outColor=cap(texture(state,uv)+vec4(ks,1.)*p);
}`;
export const relax =
  common +
  `
uniform float rate;
void main(){
 vec4 s=texture(state,uv),b=blur9(uv,px);
 vec4 next=mix(s,b,rate);
 float height=mix(next.a,b.a,.03);
 outColor=vec4(next.a>.0001?next.rgb*(height/next.a):b.rgb*(rate+.03),height);
}`;
export const knife =
  common +
  `
uniform vec2 prev,now,drag;
uniform float radius,speed,mixRate;
void main(){
 vec2 seg=now-prev;
 float d=length(uv-prev-seg*clamp(dot(uv-prev,seg)/max(1e-9,dot(seg,seg)),0.,1.))/radius;
 if(d>=1.){outColor=texture(state,uv);return;}
 float w=1.-smoothstep(.35,1.,d);
 vec4 s=texture(state,uv-drag*w);
 s=mix(s,blur9(uv,px*1.5*(1.+2.*speed)),w*mixRate*speed);
 float ridge=smoothstep(.6,.8,d)*(1.-smoothstep(.8,1.,d));
 outColor=cap(s*(1.-.22*(1.-smoothstep(0.,.45,d))+.10*ridge));
}`;
export const sample =
  common +
  `
void main(){
 vec4 s=texture(state,uv);
 outColor=vec4(srgb(reflectance(s.rgb/max(.0001,s.a))),s.a);
}`;
export const copy = common + `void main(){outColor=texture(state,uv);}`;
