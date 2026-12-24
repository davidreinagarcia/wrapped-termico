// Arte de fondo: un campo de intensidad borroso pasado por una rampa de 8 colores, con grano a 12 fps.
const KINDS = { arcs: 0, rings: 1, blobs: 2, fan: 3 };
const FS = `precision highp float;
uniform vec2 R;uniform float T,D;uniform int K;uniform vec3 C[8];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 ramp(float f){vec3 g=vec3(.1098),c=mix(g,C[0],smoothstep(.0,.14,f));
 for(int i=1;i<8;i++)c=mix(c,C[i],smoothstep(float(i)*.125-.02,float(i)*.125+.12,f));return c;}
void main(){vec2 p=gl_FragCoord.xy/R.x;float H=R.y/R.x,y=p.y,f=0.;vec2 q=p-vec2(.5,0.);
 float edge=smoothstep(.30,.02,min(y,H-y)/H);
 if(K==0){float a=length(q*vec2(.62,1.)+vec2(0.,.28)),b=length(vec2(q.x*.62,H-y+.28));float d=min(a,b);
  f=(.5+.5*sin(d*21.-T*1.16))*edge;}
 else if(K==1){float a=abs(length(p-vec2(.15,H+.55))-.98-.02*sin(T)),b=length(p-vec2(1.05,-.18))-.42-.02*cos(T);
  f=max(smoothstep(.2,0.,a),smoothstep(.2,-.24,b));}
 else if(K==2){for(int i=0;i<3;i++){float n=float(i);vec2 w=vec2(.06*sin(T*.5+n*2.),.05*cos(T*.6+n));
   f+=exp(-9.*dot(p-vec2(.02+n*.4,H-.02-n*.11)-w,p-vec2(.02+n*.4,H-.02-n*.11)-w));
   f+=exp(-9.*dot(p-vec2(1.-n*.42,.02+n*.09)+w,p-vec2(1.-n*.42,.02+n*.09)+w));}
  f=(1.-exp(-f*.95))*smoothstep(.42,.12,min(y,H-y)/H);}
 else{float x=p.x*3.6+.25*sin(T*.4);float s=abs(fract(x)-.5)*2.;float h=.36+.05*sin(T+floor(x)*1.7);
  f=smoothstep(0.,.62,(1.-s*s)*1.05-y/h);}
 vec3 c=ramp(clamp(f,0.,1.)*D);
 float g=hash(gl_FragCoord.xy+floor(T*12.)*7.13)-.5;gl_FragColor=vec4(c+g*(.02+.05*f*D),1.);}`;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

export function field(cv, calm) {
  const gl = cv.getContext('webgl', { antialias: false });
  if (!gl) return { set() {} };
  const prog = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); gl.useProgram(prog);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(prog, n), R = u('R'), T = u('T'), D = u('D'), K = u('K'), C = u('C[0]');
  let ready = false;
  const draw = t => { if (!ready) return; gl.uniform1f(T, calm ? 2 : t / 1000 % 600); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const size = () => { cv.width = cv.clientWidth; cv.height = cv.clientHeight; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(R, cv.width, cv.height); draw(performance.now()); };
  new ResizeObserver(size).observe(cv); size();
  if (!calm) { let last = 0; const loop = t => { if (t - last > 30) { last = t; draw(t); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  return { set(kind, ramp, dim) { ready = true; gl.uniform1i(K, KINDS[kind]); gl.uniform1f(D, dim); gl.uniform3fv(C, ramp.flatMap(rgb)); draw(performance.now()); } };
}
