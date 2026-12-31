// Light passing through the window: soft shafts, a pool of colour below, and dust in the air.
const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `precision highp float;
uniform vec2 uRes,uSun;uniform vec4 uWin;uniform float uT,uScale,uGain,uDay;uniform sampler2D uTex;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 glass(vec2 p,float blur){vec2 q=(p-uWin.xy)/uWin.zw;vec2 e=step(vec2(0.),q)*step(q,vec2(1.));
 return texture2D(uTex,clamp(q,0.,1.),blur).rgb*e.x*e.y;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y*uScale-gl_FragCoord.y)/uScale;
 vec2 d=uSun-p;float j=hash(gl_FragCoord.xy+fract(uT)*7.);vec3 c=vec3(0.);
 for(int i=0;i<34;i++){float t=(float(i)+j)/34.*.82;vec2 q=p+d*t;
  float drift=.35+1.1*noise(q*.014+vec2(uT*.09,-uT*.05));
  c+=glass(q,1.)*drift*exp(-t*2.1);}
 c*=.115*uGain;
 float y0=uWin.y+uWin.w+6.,fy=p.y-y0,cx=uWin.x+uWin.z*.5;
 float lean=(cx-uSun.x)*.0011;
 vec2 f=vec2(cx+(p.x-cx-lean*fy)/(1.08+fy*.0007),uWin.y+uWin.w-24.-fy*1.25);
 float fade=smoothstep(0.,40.,fy)*(1.-smoothstep(120.,330.,fy));
 float w=.55+.7*noise(p*.011+vec2(-uT*.07,uT*.06));
 c+=(glass(f,2.6)*.55+glass(f+vec2(9.,5.),3.4)*.45)*fade*w*.42*uGain;
 c*=1.-.55*smoothstep(-10.,70.,fy);
 float l=max(c.r,max(c.g,c.b));
 for(int k=0;k<3;k++){float s=46.+float(k)*27.;vec2 g=p+vec2(sin(uT*.13+float(k)*2.)*30.,-uT*(3.+float(k)*2.));
  vec2 id=floor(g/s),o=fract(g/s)-.5;float h=hash(id+float(k)*17.);
  vec2 at=(vec2(hash(id+3.1),hash(id+7.7))-.5)*.7;float r=length(o-at)*s;
  c+=vec3(1.,.93,.78)*smoothstep(1.5,.2,r)*step(.45,h)*(.5+.5*sin(uT*.8+h*40.))*l*1.7*(1.-uDay*.4);}
 c=1.-exp(-c*1.25);
 float a=max(c.r,max(c.g,c.b));
 gl_FragColor=vec4(c,a);
}`;

export function startLight(canvas, { still }) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.log("Light:", gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const u = (n) => gl.getUniformLocation(prog, n);
  const U = { res: u("uRes"), sun: u("uSun"), win: u("uWin"), t: u("uT"), scale: u("uScale"), gain: u("uGain"), day: u("uDay") };

  const s = { w: 1, h: 1, win: [0, 0, 1, 1], sun: 0.5, pull: 0, want: 0, flare: 0, day: 0, painted: false };
  const SCALE = 0.7, began = performance.now();
  let frame = 0, last = 0, awake = true, lost = false;
  const draw = (now) => {
    if (lost || !s.painted) return;
    const t = (now - began) / 1000 + 20;
    s.pull += (s.want - s.pull) * 0.07;
    s.flare *= 0.965;
    const [x, y, w, h] = s.win;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.res, s.w, s.h);
    gl.uniform4f(U.win, x, y, w, h);
    gl.uniform2f(U.sun, x + w * (s.sun + Math.sin(t * 0.11) * 0.09 + s.pull), y - h * 0.3);
    gl.uniform1f(U.t, t); gl.uniform1f(U.scale, SCALE);
    gl.uniform1f(U.day, s.day);
    gl.uniform1f(U.gain, (s.day ? 1.05 : 1) * Math.min(1, (now - began) / 2200) * (1 + s.flare));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    if (now - last < 32) return; // 30 frames a second is plenty for drifting light
    last = now; draw(now);
  };
  const run = () => { cancelAnimationFrame(frame); if (still) draw(began + 9000); else if (awake && !document.hidden) frame = requestAnimationFrame(loop); };
  const seen = new IntersectionObserver(([e]) => { awake = e.isIntersecting; run(); });
  seen.observe(canvas);
  document.addEventListener("visibilitychange", run);
  const onLost = (e) => { e.preventDefault(); lost = true; canvas.style.opacity = 0; };
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    size(w, h, win) { s.w = w; s.h = h; s.win = win; canvas.width = Math.round(w * SCALE); canvas.height = Math.round(h * SCALE); if (still) run(); },
    paint(image, { sun, day }) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      s.sun = sun; s.day = day ? 1 : 0; s.painted = true; run();
    },
    from(x) { s.sun = x; },
    lean(x) { s.want = x; },
    flare() { s.flare = 1.6; },
    stop() { cancelAnimationFrame(frame); seen.disconnect(); document.removeEventListener("visibilitychange", run); canvas.removeEventListener("webglcontextlost", onLost); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
