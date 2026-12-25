"use client";
import { useRef } from "react";
import { gsap, reduced, useGSAP } from "@/lib/gsap";
import Sprite from "./Sprite";

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
/* Real flowing liquid rather than a stretched photo. Streamlines follow the stream function of flow around a
   cylinder, so the sauce parts around the suspended sushi. p: 0-1 pour, 1-2 curtain closes, 2-3 curtain falls away. */
const FRAG = `precision highp float;
uniform vec2 r;uniform float t,p;
float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 v){return n(v)*.6+n(v*2.1+7.)*.28+n(v*4.3+3.)*.12;}
float body(vec2 q,float a){
  float R=.235*min(1.,a*1.15)*(1.-smoothstep(1.,1.75,p));
  vec2 e=vec2(q.x/1.3,q.y);float d2=dot(e,e)+1e-4;
  float x=q.x*(1.-R*R/d2);
  float inside=smoothstep(R*R*.98,R*R*1.12,d2+step(R,.001));
  float close=smoothstep(.95,1.9,p);
  float wob=(fb(vec2(q.y*2.2+t*1.5,x*2.))-.5)*.05;
  float w=mix(.10*min(1.,a*1.3),a*.75,close*close);
  float s=smoothstep(w,w-min(.075,w*.6),abs(x+wob));
  float side=smoothstep(.028*min(1.,a),.004,abs(abs(x)-(.30*a)+wob*1.4))*step(.15,p);
  float s2=smoothstep(.016,.002,abs(abs(x)-(.205*a)-wob))*step(.3,p)*step(1.,a);
  s=max(s,max(side*.8,s2*.7));
  float fing=(n(vec2(x*4.5+4.,1.))-.5)*.42+(n(vec2(x*13.,3.))-.5)*.16;
  float front=.5-p*1.75+fing;
  s*=smoothstep(front-.015,front+.05,q.y);
  float top=.5-(p-2.)*1.7+(n(vec2(x*2.2+9.,1.))-.5)*.45+(n(vec2(x*6.,t*.25))-.5)*.10;
  if(p>2.)s*=smoothstep(top+.02,top-.06,q.y);
  // Broad folds sway sideways as they fall; the warp keeps them from reading as straight grain.
  float warp=(n(vec2(x*1.7,q.y*1.1+t*.45))-.5)*.34+(n(vec2(x*4.+5.,q.y*2.6+t*1.1))-.5)*.07;
  float fold=n(vec2((x+warp)*5.2,q.y*.55+t*.75))*.72+n(vec2((x+warp*.6)*12.,q.y*1.5+t*1.6))*.2+n(vec2(x*20.,q.y*6.+t*3.4))*.05;
  return s*inside*(.5+fold);
}
void main(){
  float a=r.x/r.y;vec2 q=vec2((gl_FragCoord.x/r.x-.5)*a,gl_FragCoord.y/r.y-.5);
  float b=body(q,a);if(b<.05){gl_FragColor=vec4(0.);return;}
  float e=.005;vec3 nn=normalize(vec3(b-body(q+vec2(e,0.),a),(b-body(q+vec2(0.,e),a))*1.6,e*6.));
  vec3 thin=vec3(.60,.24,.05),deep=vec3(.075,.022,.010);
  vec3 c=mix(thin,deep,smoothstep(.10,.62,b));
  // Highlights rise smoothly towards the light, so they read as sheen along each fold rather than outlines.
  float lit=max(dot(nn,normalize(vec3(-.62,.30,.72))),0.),back=max(dot(nn,normalize(vec3(.72,.05,.62))),0.);
  c+=vec3(.15,.052,.016)*(.5+.5*nn.x)+vec3(1.,.86,.72)*(pow(lit,22.)*.72+pow(lit,6.)*.06)+vec3(.80,.31,.07)*pow(back,12.)*.38;
  float al=smoothstep(.05,.16,b);gl_FragColor=vec4(c*al,al);
}`;

export default function Waterfall() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = root.current!, cv = el.querySelector("canvas")!;
    const gl = reduced() ? null : cv.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) { el.classList.add("still"); return; }
    const pr = gl.createProgram()!;
    for (const [ty, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(ty)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr); gl.useProgram(pr);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uP = gl.getUniformLocation(pr, "p");
    const size = () => { const k = Math.min(1, 1280 / window.innerWidth); cv.width = cv.clientWidth * k; cv.height = cv.clientHeight * k; gl.viewport(0, 0, cv.width, cv.height); };
    size();
    const ro = new ResizeObserver(size); ro.observe(cv);
    const st = { p: 0 };
    let on = false;
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; }); io.observe(el);
    const draw = (t: number) => {
      if (!on) return;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t % 600); gl.uniform1f(uP, st.p);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    gsap.ticker.add(draw);
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "+=300%", pin: true, scrub: 0.5 } })
      .to(st, { p: 1, duration: 1 }, 0)
      .to(".wf-word", { opacity: 0, duration: 0.3 }, 1.15)
      .to(st, { p: 2, duration: 1 }, 1.1)
      .set(".wf-under", { autoAlpha: 1 }, 2.1).set(".wf-sushi", { autoAlpha: 0 }, 2.1)
      .to(st, { p: 3.1, duration: 1 }, 2.15)
      .fromTo(".wf-under h2", { y: 90 }, { y: 0, duration: 0.9, ease: "power2.out" }, 2.2);
    gsap.fromTo(".wf-sushi img", { y: -12, rotation: -5 }, { y: 12, rotation: 4, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return () => { gsap.ticker.remove(draw); ro.disconnect(); io.disconnect(); };
  }, { scope: root });

  return (
    <section ref={root} className="waterfall" id="pour">
      <h2 className="wf-word"><span>The</span> <span>pour</span></h2>
      <div className="wf-sushi"><Sprite n="nigiri" /></div>
      <div className="wf-under"><h2>Six compositions</h2></div>
      <canvas aria-hidden />
    </section>
  );
}
