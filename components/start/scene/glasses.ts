// From his face into the film: the camera leans in, one glass of his glasses comes at it, and it flies through.
type Vec = [number, number]
export type Layer = { k: number; o: Vec } // a point P of the first screen lies at o + k * P
export type Frame = { grid: number[]; cells: Vec; lens: [number, number, number, number][] } // the middle of each glass and its size, in photo pixels

// The first screen is four sheets of paper at different distances. His face is at 1.
const FAR = 1.3, NEAR = 0.84
export const RIM = 0.985 // how near the front of the frame is

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t)

/** Where every sheet stands when the camera has come `t` of the way (0 to 1) to the point `aim`, and further until it is `most` times as large. */
export function sheets(t: number, aim: Vec, mid: Vec, most: number, sway: Vec) {
  const size = Math.exp(Math.log(most) * Math.pow(t, 1.3)), c = 1 - 1 / size
  // The glass drifts to the middle of the screen while it grows, and never overshoots.
  const turn = 1 - Math.pow(1 - c, 1.75), cam = [(aim[0] - mid[0]) * turn + sway[0], (aim[1] - mid[1]) * turn + sway[1]] as Vec
  const at = (d: number): Layer => {
    const z = Math.max(d - c, 0.004), k = d / z
    return { k, o: [0, 1].map((i) => mid[i]! * (1 - k) - cam[i]! / z) as Vec }
  }
  return { size, c, far: at(FAR), face: at(1), rim: at(RIM), near: at(NEAR), nearGone: c > NEAR - 0.03 }
}
export { clamp, ease, mix }

export const FACE_FS = `
in vec2 px; out vec4 o; uniform sampler2D photo; uniform vec4 box; uniform vec3 field,deep,light;
// Smooth between the photo's own pixels when it is enlarged: out of focus, never in squares.
vec4 soft(vec2 uv,int l){ vec2 n=vec2(textureSize(photo,l)); float m=float(l); vec2 p=uv*n-.5, f=fract(p); p-=f; vec2 f2=f*f,f3=f2*f;
  vec2 a=(1.-3.*f+3.*f2-f3)/6., b=(4.-6.*f2+3.*f3)/6., c=(1.+3.*f+3.*f2-3.*f3)/6., d=f3/6., s=a+b, r=c+d;
  vec2 u=(p-.5+b/s)/n, v=(p+1.5+d/r)/n;
  return (textureLod(photo,vec2(u.x,u.y),m)*s.x+textureLod(photo,vec2(v.x,u.y),m)*r.x)*s.y+(textureLod(photo,vec2(u.x,v.y),m)*s.x+textureLod(photo,vec2(v.x,v.y),m)*r.x)*r.y; }
void main(){ vec2 uv=(px-box.xy)/box.zw; if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) discard;
  float big=box.z/1024.; float far=clamp(log2(big*.7),0.,2.99); int l=int(far); vec4 t=mix(texture(photo,uv),mix(soft(uv,l),soft(uv,min(l+1,3)),fract(far)),smoothstep(.9,1.6,big));
  float L=smoothstep(.03,.86,t.r); L=pow(L,.92);
  // Near him the photo is larger than its own pixels. It is a print in one ink, and a print has a grain.
  L=clamp(L+(fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9898,78.233)))*43758.5453)-.5)*.055*smoothstep(1.,3.,big)*(.3+L),0.,1.);
  vec3 c=L<.42?mix(deep,field*1.12,L/.42):mix(field*1.12,light,(L-.42)/.58);
  float body=smoothstep(.0,.16,uv.x)*smoothstep(1.,.84,uv.x)*(1.-smoothstep(.72,1.,uv.y));
  o=vec4(c,smoothstep(.35,.85,t.g)*mix(1.,body,smoothstep(.52,.66,uv.y))); }`

// The glasses. frame: distance to the nearest glass and to the frame's outer edge. lay: how the photo lies on the screen, x y and size,
// for the glass itself and for the front of the frame, which is a little nearer: between the two one sees the inside of the frame.
const COMMON = `in vec2 px; out vec4 o; uniform sampler2D frame,film,photo; uniform vec2 size,focus; uniform vec4 grid,box,eyes; uniform vec3 glass,rim; uniform vec3 deep,light,rose;
uniform float dpr,time,world,view,near,pass,solid; uniform vec2 eyeL,eyeR,mid;
vec2 cell(vec2 q){ return texture(frame,q).rg; }
vec2 dist(vec2 p){ vec2 n=vec2(textureSize(frame,0)); vec2 q=clamp((p-grid.xy)/grid.zw,.5/n,1.-.5/n)*n-.5, f=fract(q); q-=f; vec2 f2=f*f,f3=f2*f;
  vec2 a=(1.-3.*f+3.*f2-f3)/6., b=(4.-6.*f2+3.*f3)/6., c=(1.+3.*f+3.*f2-3.*f3)/6., d=f3/6., s=a+b, r=c+d; vec2 u=(q-.5+b/s)/n, v=(q+1.5+d/r)/n;
  return (cell(vec2(u.x,u.y))*s.x+cell(vec2(v.x,u.y))*r.x)*s.y+(cell(vec2(u.x,v.y))*s.x+cell(vec2(v.x,v.y))*r.x)*r.y; }
vec3 see(vec2 p){ p=clamp((p-size*.5)/view+size*.5,vec2(1.),size-1.); return texture(film,vec2(p.x,size.y-p.y)/size).rgb; }`

export const GLASS_FS = `${COMMON}
void main(){ vec2 pg=(px-glass.xy)/glass.z, pf=(px-rim.xy)/rim.z; float ug=1./(glass.z*dpr), uf=mix(1./(rim.z*dpr),16./rim.z,pass*pass);
  vec2 g=dist(pg), f=dist(pf); float inGlass=1.-smoothstep(-ug*.6,ug*.6,g.x);
  // the world behind the glass: far away, so it grows much slower than the glass does
  vec2 lens=pg.x<eyes.x?eyeL:eyeR; vec2 along=normalize(vec2(dist(pg+vec2(1.5,0)).x-dist(pg-vec2(1.5,0)).x,dist(pg+vec2(0,1.5)).x-dist(pg-vec2(0,1.5)).x)+1e-5);
  float edge=smoothstep(-13.,0.,g.x); vec2 p=focus+(px-lens)*world; p-=along*edge*edge*13.*world*near; // glass is thicker by its edge
  float R=length(px-mid)/length(size), ring=pass*.9, wave=exp(-pow((R-ring)/.09,2.))*sin((R-ring)*34.)*(1.-pass)*smoothstep(0.,.12,pass); // the camera touches it
  p+=normalize(px-mid+1e-3)*wave*min(size.x,size.y)*.022;
  vec3 c=see(p); vec3 ab=vec3(see(p+along*edge*1.4*near).r,c.g,see(p-along*edge*1.4*near).b); c=mix(c,ab,near);
  float ph=texture(photo,(px-box.xy)/box.zw).r; c=mix(c,c*(.62+.75*ph)+pow(ph,6.)*.5,.8*(1.-near)); // at rest his eyes are just there
  c=mix(c,rose,.30*edge*edge*near); float sh=dot(pg-eyes.xy*vec2(1.,1.),vec2(.8,-.6)); c+=vec3(1.,.93,.9)*(smoothstep(9.,0.,abs(sh-18.))*.10+smoothstep(4.,0.,abs(sh-36.))*.07)*near*(1.-pass);
  c+=light*max(wave,0.)*.12;
  // the frame: black plastic with round edges and the city's light on its inside
  float front=(1.-smoothstep(-uf*.6,uf*.6,f.y))*smoothstep(-uf*.6,uf*.6,f.x), tube=(1.-smoothstep(-uf*.6,uf*.6,f.x))*(1.-inGlass);
  vec2 e=vec2(.8,0); vec2 gi=vec2(dist(pf+e).x-dist(pf-e).x,dist(pf+e.yx).x-dist(pf-e.yx).x), go=vec2(dist(pf+e).y-dist(pf-e).y,dist(pf+e.yx).y-dist(pf-e.yx).y);
  float bi=1.-smoothstep(0.,2.6,f.x), bo=1.-smoothstep(0.,2.4,-f.y); vec2 n=-normalize(gi+1e-5)*bi*bi+normalize(go+1e-5)*bo*bo; float nz=sqrt(max(.0,1.-min(dot(n,n),1.)));
  vec3 N=vec3(n,nz); float key=pow(max(dot(N,normalize(vec3(-.25,-.80,.42))),0.),22.), low=pow(max(dot(N,normalize(vec3(.1,.85,.45))),0.),26.);
  vec3 body=deep*.42+light*(key*.85+low*.40)+rose*bi*bi*.10*near;
  float in_=clamp(g.x/max(g.x-f.x,.01),0.,1.); vec3 wall=mix(mix(deep*.35,c,.42),deep*.22,smoothstep(.0,.5,in_))+light*.30*exp(-pow((in_-.62)/.05,2.))*(.35+.65*smoothstep(.3,-.9,along.y));
  vec4 r=vec4(0); r=mix(r,vec4(wall,1),tube*solid); r=mix(r,vec4(body,1),front*solid);
  for(int i=0;i<4;i++){ vec2 s=i==0?vec2(294.,621.6):i==1?vec2(294.,630.):i==2?vec2(748.4,632.1):vec2(748.4,641.4); float d=length(pf-s); r.rgb=mix(r.rgb,mix(light*.55,light,smoothstep(1.6,-1.6,dot(pf-s,vec2(.5,.8)))),(1.-smoothstep(2.1-uf,2.1+uf,d))*front*solid); }
  float a=max(inGlass*(1.-front*solid),r.a); o=vec4(mix(c,r.rgb,r.a),a); }`
