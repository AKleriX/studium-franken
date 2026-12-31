// A photograph that keeps living: water, foliage by season, light by the real height of the sun.
// One photo and one small map of it. Gives null without WebGL, then the cover keeps the plain picture.
// The map is gray, as wide as the photo (1000 or 800) and 1702 high. One plane lies below the other: sky, glass and lamps (567 high each),
// then in quarters of half the size water, ground for snow / foliage, lamplight on walls and streets.
async function livingPhoto(canvas, photo, maskImg, opts = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, failIfMajorPerformanceCaveat: true });
  if (!gl || maskImg.naturalHeight !== 1702) return null;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
  const HEAD = `precision highp float;
varying vec2 v;uniform sampler2D ph,mk;uniform vec2 crop0,crop1,px,at;uniform float T,snow,frost,leafAmt,br,eg,w8,R0;
uniform vec3 top0,low0,tint0,top1,low1,tint1,leafA,leafB;uniform vec4 l0,l1;uniform vec2 moon,mo;uniform vec3 rip[6];
vec3 top,low,tint;float mixSky,stars,lamps,sun,moonOn;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.5+n(p*2.03+7.)*.27+n(p*4.1+3.)*.15+n(p*8.3)*.08;}
vec3 skyCol(vec2 u,float rf){
  float y=clamp(u.y/HZ,0.,1.);
  vec3 c=mix(top,low,pow(y,1.55));
  float cl=smoothstep(.47,.78,fbm(vec2(u.x*3.2+T*.006,u.y*8.5-1.3)));
  c=mix(c,mix(low,vec3(1.),.42*sun+.05),cl*(.18+.5*sun)*(1.-.35*y));
  vec2 g=u*vec2(92.,52.);vec2 id=floor(g);float r=h(id);
  if(r>.905){vec2 o=vec2(h(id+3.1),h(id+7.7))*.6+.2;float d=length(fract(g)-o);
    float tw=.62+.38*sin(T*(1.+r*2.5)+r*90.);c+=stars*tw*smoothstep(.16,.0,d)*(.45+3.6*(r-.905)*vec3(1.,.93,.98))*(1.-.75*y);}
  vec2 m=(u-moon)*vec2(AR,1.);float md=length(m);
  float disc=(1.-rf)*smoothstep(.034,.0315,md)*(1.-.92*smoothstep(.0345,.0325,length(m-vec2(.0125,-.006))));
  c+=moonOn*(disc*vec3(1.,.95,.86)+exp(-md*13.)*.23*vec3(1.,.8,.9));
  return c;}
// held up to the light: inside the growing circle the same picture is a night with a lamp behind the paper
float hold(){
  float k0=R0>0.?1.-smoothstep(R0-.34,R0,length((v-at)*vec2(px.x/px.y,1.))):0.;
  top=mix(top0,top1,k0);low=mix(low0,low1,k0);tint=mix(tint0,tint1,k0);
  vec4 l2=mix(l0,l1,k0);mixSky=l2.x;stars=l2.y;lamps=l2.z;sun=l2.w;moonOn=mix(mo.x,mo.y,k0);
  return k0;}
vec3 flakes(vec3 col){
  vec2 s=vec2(v.x*px.x/px.y,v.y);float f=0.;
  for(int i=0;i<5;i++){float k=float(i),sc=7.+k*5.5;vec2 p=s*sc;p.y-=T*(.95-.10*k);p.x+=sin(T*.35+k*1.7+p.y*.35)*.42+k*3.7;
    vec2 id=floor(p);float r=h(id+k*17.);if(r>.62){vec2 o=.28+.44*vec2(h(id+1.3),h(id+5.9));f+=smoothstep(.055+.075*r,.0,length(fract(p)-o))*(.95-.13*k);}}
  return mix(col,vec3(1.,.985,.995)*(.55+.45*clamp(sun+.35,0.,1.)),clamp(f,0.,1.)*snow*.93);}
float full(vec2 u,float row){return texture2D(mk,vec2(u.x,(row+clamp(u.y,.002,.998))*567./1702.)).r;}
float quad(vec2 u,vec2 at){return texture2D(mk,vec2((at.x+clamp(u.x,.004,.996))*.5,(1134.+(at.y+clamp(u.y,.006,.994))*284.)/1702.)).r;}
`;
  const NUE = `// The house across the river: one more floor is lit after every step, the tower and full light come with the eighth.
// Windows go on floor by floor, the light on the wall fades out upwards (soft: how far). edge: left edge of the tower, in front of it the small roof.
float house(vec2 p,float soft){
  float ins=smoothstep(.378,.388,p.x)*(1.-smoothstep(.586,.598,p.x)),edge=.4792+smoothstep(.483,.486,p.y)*(.008+.23*clamp(p.y-.4845,0.,.0375)),e=.001+.03*smoothstep(.55,.575,p.y),tw=smoothstep(-e,e,p.x-edge);
  return mix(1.,mix(.06,1.+.2*w8,mix(smoothstep(eg-soft,eg+.007,p.y),w8,tw)),ins);}
// the blue of the day in the photo; it is taken out of pixels that are partly sky, or it would shine around the trees at night
vec3 daySky(vec2 p){return vec3(vec2(.691,.861)+p.x*(vec2(-1.112,-.493)+p.x*vec2(.724,.295)+p.y*vec2(.688,.341))+p.y*(vec2(-.932,-.464)+p.y*vec2(2.571,1.464)),.986);}
void main(){
  float k0=hold();vec2 u=mix(crop0,crop1,v);
  float w=quad(u,vec2(0.)),dep=clamp((u.y-.58)/.42,0.,1.);
  vec2 q=vec2(u.x*AR,u.y);
  vec2 d=vec2(0.);float cr=0.;
  if(w>.01){
    float s=T*.55;
    float a1=n(vec2(q.x*9.+s*.35,q.y*(66.-34.*dep)-s*1.7)),a2=n(vec2(q.x*23.-s*.6,q.y*(120.-66.*dep)+s*1.25));
    d=vec2((a1-.5)*.0085+(a2-.5)*.004,(a2-.5)*.007)*(.45+1.5*dep);
    for(int i=0;i<6;i++){vec3 r=rip[i];if(r.z<0.)continue;
      vec2 e=(u-r.xy)*vec2(AR,2.1);float L=length(e),R=r.z*.17;
      float k=sin((L-R)*105.)*exp(-pow((L-R)*17.,2.))*exp(-r.z*1.15);
      d+=normalize(e+1e-5)*k*.0125;cr+=k*(L<R+.05?1.:0.);}
    d*=smoothstep(0.,.55,w);
    if(w>.4&&quad(u+d,vec2(0.))<.5)d*=.15;
  }
  // On the water a light is a column of short strokes. Two patterns drift towards us, one slower than the other, so the strokes join and part and nothing blinks.
  float dash=1.,wave=0.,row=0.,wet=step(.01,w)*step(.01,lamps);
  if(wet>.5){
    row=62.*log(max(q.y-.30,.05))-T*1.2;
    wave=n(vec2(q.x*20.,row))*.55+n(vec2(q.x*34.-T*.2,row*1.6+T*1.7))*.45;dash=smoothstep(.42,.62,wave+.16*(1.-.8*dep)*smoothstep(.04,.6,full(u,1.))-.04);}
  vec2 u2=u+d;vec3 p=texture2D(ph,u2).rgb;
  float s=full(u2,0.);vec3 c=clamp((p-s*daySky(u2))/max(1.-s,.1),0.,1.),air=p-(1.-s)*c;
  float L=dot(c,vec3(.3,.59,.11));
  float lf=quad(u2,vec2(0.,1.))*leafAmt*(1.-w);
  // trees mirrored in the water: greener than red and not blue, so houses, bridge and sky stay as they are
  float rl=w*leafAmt*smoothstep(-.035,.02,c.g-c.r)*smoothstep(-.02,.07,c.g-c.b);
  c=mix(c,mix(leafA,leafB,smoothstep(.06,.74,L)),max(lf*.94,rl*.8));
  float top=quad(u2,vec2(1.,0.)),gr=top*frost;
  c=mix(c,vec3(.80,.85,.94)*(.52+.62*smoothstep(.02,.72,L)),gr*.9);
  c=mix(c,vec3(L)*vec3(.98,1.,1.06),frost*.26);
  air=mix(air,dot(air,vec3(.3,.59,.11))*vec3(.98,1.,1.06),frost*.26);
  // what the sun lit is not brighter than the rest when the sun is gone, and it no longer reaches into the water; leaves and roofs keep their own light and shade
  float dark=1.-smoothstep(.0,.75,sun);
  vec3 lit=c*tint*(1.-dark*(.20+mix(.24*smoothstep(.3,.95,L),.14,max(max(lf,rl),top))))*(1.-dark*.36*w);
  // water: the blue part of it is reflected sky
  float bl=smoothstep(.03-.16*dark,.30-.20*dark,c.b-c.r)*w;
  vec2 ur=vec2(u2.x,clamp((1.02-u2.y)*1.18,0.,.55));
  vec3 rs=skyCol(ur,1.)*(.50+.34*(1.-dep));
  lit=mix(lit,rs,bl*mixSky*.93);
  lit+=w*cr*(.10+.10*sun)*mix(vec3(1.),low,.4);
  // glints: thin bright cores by day
  float g1=n(vec2(q.x*52.+T*.45,q.y*(330.-150.*dep)-T*1.3))*n(vec2(q.x*21.-T*.3,q.y*(130.-50.*dep)+T*.7));
  float gl1=pow(clamp(g1*1.28,0.,1.),4.5);
  lit+=w*gl1*(.42*sun+.06)*mix(vec3(1.),low,.45);
  // the moon at night: moving water does not show the sickle, only a broken path of its light
  vec2 mp=vec2((u.x-moon.x)*AR/(.014+.028*dep),(u.y-1.02+moon.y*.85)/.10);
  lit+=bl*moonOn*exp(-dot(mp,mp))*(.05+.42*smoothstep(.48,.74,wave))*vec3(1.,.94,.97);
  vec3 sky=air*tint*(1.-mixSky)+skyCol(u,0.)*s*mixSky,col=lit*(1.-s)+sky;
  if(lamps>.01){
    // the covered bridge has one lantern per finished step, the nearest one first; the water shows the same upside down
    vec2 up=w>.5?vec2(u2.x+.0025,1.155-u2.y):u2,ug=u;
    float e=.003+.05*max(u2.x-.63,0.),on=smoothstep(br-e,br+e,u2.x),wide=on;
    if(u2.x<.625){on=house(up,.007);wide=house(up,.05);}
    if(wet>.5)ug+=w*vec2(d.x*.2+(n(vec2(q.x*5.,row*1.2+40.))-.5)*(.0025+.009*dep),d.y*.5);
    float fall=quad(u2,vec2(1.,1.))*wide*mix(1.,(.65+.7*dash)*(1.-bl),w),glow=full(ug,1.)*on;
    // sums of light are made with squares, near enough to how light really adds up
    col=sqrt(lit*lit+c*c*fall*lamps*vec3(1.28,.82,.42)*1.12+fall*fall*lamps*vec3(.060,.034,.013))*(1.-s)+sky;
    vec3 sum=col*col,room=mix(vec3(.85,.33,.07),vec3(1.12,.76,.38),smoothstep(.1,.95,glow))*(.12+1.05*glow);
    sum=mix(sum,max(room*max(lamps,1.),sum*(.7+.3*s)),(1.-w)*smoothstep(.05,.34,glow)*min(lamps,1.));
    col=sqrt(sum+w*glow*lamps*vec3(1.05,.56,.20)*(.16+1.05*dash));
  }
  if(snow>.01)col=flakes(col);
  col+=k0*(1.-k0)*vec3(1.,.70,.32)*1.1;
  gl_FragColor=vec4(col,1.);}`;
  // Erlangen and Bamberg: at night every surface keeps its own colour and gets the light that falls on it.
  const TOWN = `void main(){
  float k0=hold();vec2 u=mix(crop0,crop1,v),q=vec2(u.x*AR,u.y),d=vec2(0.);
  float w=0.,cr=0.,dep=0.;
#ifdef RIVER
  w=quad(u,vec2(0.));dep=clamp((u.y-.46)/.3,0.,1.);
  if(w>.01){
    float s=T*.5,a1=n(vec2(q.x*15.+s*.35,q.y*(150.-80.*dep)-s*1.7)),a2=n(vec2(q.x*38.-s*.6,q.y*(250.-130.*dep)+s*1.25));
    d=vec2((a1-.5)*.0052+(a2-.5)*.0026,(a2-.5)*.0042)*(.4+1.1*dep);
    for(int i=0;i<6;i++){vec3 r=rip[i];if(r.z<0.)continue;
      vec2 e=(u-r.xy)*vec2(AR,2.4);float L=length(e),R=r.z*.075;
      float k=sin((L-R)*230.)*exp(-pow((L-R)*38.,2.))*exp(-r.z*1.3);
      d+=normalize(e+1e-5)*k*.006;cr+=k*(L<R+.025?1.:0.);}
    d*=smoothstep(0.,.55,w);
    if(quad(u+d,vec2(0.))<.5&&w>.4)d*=.15;
  }
#endif
  vec2 u2=u+d;vec3 c=texture2D(ph,u2).rgb;
  float L=dot(c,vec3(.3,.59,.11));
  c=mix(c,mix(leafA,leafB,smoothstep(.06,.70,L)),quad(u,vec2(0.,1.))*leafAmt*.94);
  float ground=quad(u,vec2(1.,0.));   // white on roofs; where the map is whitest lies the lawn, it is dark in the photo and white under snow
  c=mix(c,vec3(.80,.85,.94)*(.52+.62*smoothstep(.02,SNOWY,L+LAWN*smoothstep(.88,.98,ground))),ground*frost*.94);
  c=mix(c,vec3(L)*vec3(.98,1.,1.06),frost*.26);
  // the sunny side of a house is not brighter than the other one when the sun is gone
  float dark=1.-smoothstep(.0,.75,sun);
  c*=1.-dark*.34*smoothstep(.35,.95,L);
  vec3 light=vec3(tint.x,mix(tint.y,(tint.x+tint.z)*.5,NOSKY),tint.z);   // without the coloured sky above it the snow is blue, not violet
  vec3 lit=c*light;
#ifdef RIVER
  float bl=smoothstep(.02,.24,c.b-c.r)*w;
  lit=mix(lit,skyCol(vec2(u2.x,clamp((.92-u2.y)*.9,0.,HZ)),1.)*(.46+.30*(1.-dep)),bl*mixSky*.93);
  lit+=w*cr*(.10+.10*sun)*mix(vec3(1.),low,.4);
  float g1=n(vec2(q.x*80.+T*.45,q.y*(460.-200.*dep)-T*1.3))*n(vec2(q.x*30.-T*.3,q.y*(190.-70.*dep)+T*.7));
  lit+=w*pow(clamp(g1*1.28,0.,1.),4.5)*(.34*sun+.05)*mix(vec3(1.),low,.45);
#endif
  // sums of light are made with squares, near enough to how light really adds up
  vec3 sum=lit*lit;
  float fall=quad(u,vec2(1.,1.)),glow=full(u2,1.),on=min(lamps,1.);
  sum+=c*c*fall*lamps*vec3(1.28,.82,.42)*1.12+fall*fall*lamps*vec3(.060,.034,.013);
  vec3 room=mix(vec3(.85,.33,.07),vec3(1.12,.76,.38),smoothstep(.1,.95,glow))*(.12+1.05*glow);
  sum=mix(sum,room,(1.-w)*smoothstep(.05,.34,glow)*on);
#ifdef RIVER
  sum+=w*glow*lamps*vec3(1.05,.56,.20)*(.35+.75*n(vec2(q.x*26.,q.y*210.-T*1.6)));
#endif
  vec3 col=sqrt(sum);
#ifdef RIVER
  col=mix(col,skyCol(u,0.),full(u,0.)*mixSky);
#endif
  if(snow>.01)col=flakes(col);
  col+=k0*(1.-k0)*vec3(1.,.70,.32)*1.1;
  gl_FragColor=vec4(col,1.);}`;
  const nue = !opts.town, FS = `#define AR ${nue ? '1.764' : '1.411'}\n#define HZ ${nue ? '.56' : opts.horizon}\n#define SNOWY ${opts.snowy || '.72'}\n#define LAWN ${opts.lawn || '0.'}\n#define NOSKY ${opts.river ? '0.' : '.55'}\n${opts.river ? '#define RIVER\n' : ''}` + HEAD + (nue ? NUE : TOWN);
  const pr = gl.createProgram(), parts = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); return o; });
  gl.linkProgram(pr);
  // Where the browser can build the shader beside the page, nothing stands still meanwhile.
  const beside = gl.getExtension('KHR_parallel_shader_compile');
  if (beside) while (!gl.isContextLost() && !gl.getProgramParameter(pr, beside.COMPLETION_STATUS_KHR)) await new Promise(ok => setTimeout(ok, 30));
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(parts.map(o => gl.getShaderInfoLog(o)).join('') || 'shader');
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const loc = {}, U = k => loc[k] ??= gl.getUniformLocation(pr, k);
  // One picture after the other, with a moment for the page in between.
  for (const [i, im] of [photo, maskImg].entries()) {
    await new Promise(ok => setTimeout(ok, 20));
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
  }
  await new Promise(ok => setTimeout(ok, 20));
  if (gl.isContextLost()) return null;
  gl.uniform1i(U('ph'), 0); gl.uniform1i(U('mk'), 1);

  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
  const lerp = (a, b, t) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * t) : a + (b - a) * t;
  // Palette by the height of the sun in degrees: night, blue hour, pink edge, gold, day.
  const LIGHT = [
    { e: -16, top: hex('#160f33'), low: hex('#54305f'), tint: [.25, .24, .44], sky: 1, stars: 1, lamps: 1, sun: 0 },
    { e: -8, top: hex('#2a2160'), low: hex('#b4568f'), tint: [.40, .34, .58], sky: 1, stars: .55, lamps: 1, sun: .06 },
    { e: -1.5, top: hex('#6257a8'), low: hex('#ff94ae'), tint: [.74, .56, .70], sky: 1, stars: .08, lamps: .8, sun: .32 },
    { e: 5, top: hex('#7f9fe0'), low: hex('#ffc9a4'), tint: [1.04, .86, .76], sky: .92, stars: 0, lamps: .18, sun: .72 },
    { e: 15, top: hex('#4f9df0'), low: hex('#d5ecff'), tint: [1, .985, .96], sky: .42, stars: 0, lamps: 0, sun: 1 },
    { e: 30, top: hex('#2f86ec'), low: hex('#bfe3ff'), tint: [1, 1, 1], sky: .16, stars: 0, lamps: 0, sun: 1 },
  ];
  const SEASON = {
    winter: { decl: -23, noon: 12.27, amt: 1, a: [.33, .36, .46], b: [.97, .98, 1], snow: 1, frost: 1 },
    spring: { decl: 6, noon: 13.2, amt: 1, a: [.47, .17, .30], b: [1, .85, .92], snow: 0, frost: 0 },
    summer: { decl: 23, noon: 13.35, amt: 0, a: [.2, .3, .1], b: [.8, .9, .4], snow: 0, frost: 0 },
    autumn: { decl: -7, noon: 13.0, amt: 1, a: [.38, .11, .03], b: [1, .72, .20], snow: 0, frost: 0 },
  };
  const LAT = 49.45 * Math.PI / 180;
  const elevation = (hour, s) => { const d = s.decl * Math.PI / 180, H = (hour - s.noon) * 15 * Math.PI / 180; return Math.asin(Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(H)) * 180 / Math.PI; };
  const lightAt = e => { if (e <= LIGHT[0].e) return LIGHT[0]; for (let i = 1; i < LIGHT.length; i++) if (e < LIGHT[i].e) { const a = LIGHT[i - 1], b = LIGHT[i], t = (e - a.e) / (b.e - a.e), o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); return o; } return LIGHT[LIGHT.length - 1]; };
  const state = { hour: 12, season: 'summer' }; let cur = null, run = false, rv = 0, at = [.5, .46];
  const sunOf = () => ({ ...SEASON[state.season], ...(opts.seasons?.[state.season] || {}), ...(state.live || {}) });
  // What the paper hides until there is a lamp behind it.
  const LAMP = { top: hex('#2c2069'), low: hex('#c8629a'), tint: [.47, .385, .60], sky: 1, stars: .95, lamps: 1.35, sun: .08 };
  const FLOOR = [.585, .541, .515, .491, .469, .447, .42, .40, .40], moonOf = e => Math.max(0, Math.min(1, (-e - 4) / 6));
  const css = c => `rgb(${c.map(x => Math.round(Math.min(1, x) * 255)).join(' ')})`;
  const target = () => { const s = sunOf(), high = elevation(state.hour, s), { e, ...l } = lightAt(high); return { ...l, amt: s.amt, a: s.a, b: s.b, snow: s.snow, frost: s.frost, moon: moonOf(high), lit: state.lit ?? 8 }; };
  const POST = [.615, .656, .6785, .702, .732, .767, .8, .836, .95], edge = l => { const i = Math.min(7, Math.floor(l)); return POST[i] + (POST[i + 1] - POST[i]) * (l - i); };
  const apart = (a, b) => Array.isArray(a) ? Math.max(...a.map((x, i) => Math.abs(x - b[i]))) : Math.abs(a - b);
  // T: how long the water has been running. busy: light, season or lamp are not yet where they should be.
  const rips = []; let T = 20, busy = true, paused = false, shown = 0, raf = 0, seen = true, last = 0;
  function crop() { // object-fit: cover
    const ar = canvas.width / canvas.height, ir = photo.naturalWidth / photo.naturalHeight, fx = opts.focusX ?? .5, fy = opts.focusY ?? .5;
    let w = 1, h = 1; if (ar > ir) h = ir / ar; else w = ar / ir;
    return [(1 - w) * fx, (1 - h) * fy, (1 - w) * fx + w, (1 - h) * fy + h];
  }
  function size() { const d = Math.min(devicePixelRatio || 1, opts.maxDpr || 1.5), r = canvas.getBoundingClientRect(), w = Math.max(2, Math.round(canvas.clientWidth * d)), h = Math.max(2, Math.round(canvas.clientHeight * d)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
  function draw(now = performance.now()) {
    size(); const t = target(), dt = Math.max(0, Math.min(.2, (now - last) / 1000)); last = now;
    if (!cur || calm()) cur = t; else { const k = 1 - Math.exp(-dt * 5.5), o = {}; for (const i in t) o[i] = lerp(cur[i], t[i], k); if (run) { o.lit = Math.min(t.lit, cur.lit + dt * 5); run = o.lit < t.lit; } cur = o; }
    rv = still() ? +!!state.hold : Math.max(0, Math.min(1, rv + (state.hold ? dt / 1.25 : -dt / .75)));
    busy = run || rv !== +!!state.hold || Object.keys(t).some(i => apart(cur[i], t[i]) > .004);
    if (!busy) cur = t;
    if (!paused && !still()) T += dt;
    const c = crop();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U('crop0'), c[0], c[1]); gl.uniform2f(U('crop1'), c[2], c[3]); gl.uniform2f(U('px'), canvas.width, canvas.height);
    const ar = canvas.width / canvas.height, far = Math.hypot(Math.max(at[0], 1 - at[0]) * ar, Math.max(at[1], 1 - at[1]));
    gl.uniform1f(U('T'), T); gl.uniform2f(U('at'), at[0], at[1]); gl.uniform1f(U('R0'), rv * rv * (3 - 2 * rv) * (far + .34));
    [cur, LAMP].forEach((l, i) => { gl.uniform3fv(U('top' + i), l.top); gl.uniform3fv(U('low' + i), l.low); gl.uniform3fv(U('tint' + i), l.tint); gl.uniform4f(U('l' + i), l.sky, l.stars, l.lamps, l.sun); });
    gl.uniform2f(U('mo'), cur.moon, 1);
    gl.uniform1f(U('snow'), cur.snow); gl.uniform1f(U('frost'), cur.frost); gl.uniform1f(U('leafAmt'), cur.amt); gl.uniform3fv(U('leafA'), cur.a); gl.uniform3fv(U('leafB'), cur.b);
    const lit = Math.max(0, Math.min(8, cur.lit)), br = edge(8 - lit), floor = Math.min(7, Math.floor(lit)); gl.uniform1f(U('eg'), lerp(FLOOR[floor], FLOOR[floor + 1], lit - floor)); gl.uniform1f(U('w8'), Math.max(0, lit - 7)); gl.uniform1f(U('br'), br);
    gl.uniform2f(U('moon'), ...(opts.moon || [.36, .15]));
    const R = new Float32Array(18).fill(-1); while (rips.length && now - rips[0][2] > 4200) rips.shift(); rips.slice(-6).forEach((r, i) => { R[i * 3] = r[0]; R[i * 3 + 1] = r[1]; R[i * 3 + 2] = (now - r[2]) / 1000; });
    gl.uniform3fv(U('rip[0]'), R); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => mq.matches || opts.still, still = () => calm() || state.still;
  // A photo that lies under another one stands still, but its light and season change together with the one on top.
  // A change gets every frame, for the water alone thirty are enough.
  const loop = now => {
    raf = 0; const flows = !paused && !still();
    if (!seen || document.hidden || !busy && !flows) return;
    if (busy || state.hold || now - shown > 30) { shown = now; draw(now); }
    if (busy || flows) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf) { last = performance.now(); shown = 0; raf = requestAnimationFrame(loop); } }, change = () => { busy = true; wake(); };
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) wake(); }).observe(canvas);
  document.addEventListener('visibilitychange', wake); addEventListener('resize', change); mq.addEventListener?.('change', change); wake();
  return {
    state, elevation: (hour = state.hour) => elevation(hour, sunOf()), wake, draw,
    skyAt: hour => css(lightAt(elevation(hour, sunOf())).low),
    set(o) { Object.assign(state, o); change(); },
    pause(on) { paused = on; wake(); },
    hold(on, from = at) { state.hold = on; if (on) { at = from; run = !still(); if (cur && run) cur.lit = 0; } change(); },
    touch(fx, fy) { const c = crop(), u = c[0] + (c[2] - c[0]) * fx, v = c[1] + (c[3] - c[1]) * fy; const [x0, y0, x1, y1] = opts.water || [0, .58, 1, 1]; if (u < x0 || u > x1 || v < y0 || v > y1 || still()) return false; rips.push([u, v, performance.now()]); if (rips.length > 6) rips.shift(); wake(); return true; },
  };
}
