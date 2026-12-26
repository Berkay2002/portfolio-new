// Everything is measured in CSS pixels from the top left corner, and colours are plain sRGB values.
export const FULL = `
uniform vec2 size; out vec2 px;
void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.); px=vec2(p.x*.5+.5,.5-p.y*.5)*size; gl_Position=vec4(p,0,1); }`

export const NOISE = `
// Whole numbers: with fractions some graphics drivers round the two sides of a cell differently, and the liquid's edge breaks there.
// Only 8 bits in the end: divided by 65535 it is always 0 with Nvidia's Vulkan driver, and the smoke becomes a smooth ball.
float hash(vec2 p){ uvec2 v=uvec2(ivec2(p))*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; return float(v.x>>24u)/255.; }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y)*2.-1.; }
float flow(vec2 p,float t){ vec2 q=vec2(vnoise(p+vec2(0,t)),vnoise(p+vec2(5.2,-t)));
  return vnoise(p+q*.45+vec2(t*.6,0)); }`

// Letters: flat triangles placed on the screen.
export const LETTER_VS = `
layout(location=0) in vec2 pos; uniform vec2 size,at; uniform float cap,depth,spin; out vec2 px;
void main(){ float c=cos(spin),s=sin(spin); vec2 v=mat2(c,s,-s,c)*(pos-vec2(0,.36)); v.y+=.36;
  px=at+cap*vec2(v.x,-v.y); gl_Position=vec4(px.x/size.x*2.-1.,1.-px.y/size.y*2.,depth,1); }`
export const LETTER_FS = `
in vec2 px; out vec4 o; uniform vec3 ink; uniform float alpha,sa; void main(){ o=vec4(ink,sa)*vec4(vec3(1),1); o.a*=alpha; }`

// One moment of the film, blended between two frames. The matte sits under the picture. Beyond its sides the film is mirrored: only a glass
// sees that far. `sharp` is the frame one rests at, cut straight from the 4K master, and `there` is how far it has come.
// `crisp`: on a large screen, how many pixels it has to a point. There the picture is laid on the screen with nothing lost: where it has more pixels
// than the screen each of the screen's is the middle of four places, and where it has as many they are read with a curve and not a straight line.
const FILM = `
uniform sampler2D fa,fb,sharp; uniform float ft,there,crisp; uniform vec4 fbox,sbox;
vec3 look(sampler2D s,vec2 uv,vec2 one){ vec2 n=vec2(textureSize(s,0)); if(crisp==0.) return texture(s,uv).rgb;
  if(one.x*n.x>1.2){ vec2 d=one*.27; return (texture(s,uv+vec2(d.x,d.y)).rgb+texture(s,uv+vec2(-d.x,d.y)).rgb+texture(s,uv+vec2(d.x,-d.y)).rgb+texture(s,uv-vec2(d.x,d.y)).rgb)*.25; }
  vec2 p=uv*n, c=floor(p-.5)+.5, f=p-c, a=f*(-.5+f*(1.-.5*f)), b=1.+f*f*(-2.5+1.5*f), e=f*(.5+f*(2.-1.5*f)), g=f*f*(-.5+.5*f), m=b+e; vec2 q=(c+e/m)/n, u=(c-1.)/n, v=(c+2.)/n;
  vec4 r=vec4(texture(s,vec2(q.x,u.y)).rgb,1)*m.x*a.y+vec4(texture(s,vec2(u.x,q.y)).rgb,1)*a.x*m.y+vec4(texture(s,q).rgb,1)*m.x*m.y+vec4(texture(s,vec2(v.x,q.y)).rgb,1)*g.x*m.y+vec4(texture(s,vec2(q.x,v.y)).rgb,1)*m.x*g.y;
  return clamp(r.rgb/r.a,0.,1.); }
vec3 pic(sampler2D s,vec2 uv,vec2 one){ return look(s,vec2(uv.x,clamp(uv.y,.002,.998)*2./3.),one*vec2(1.,2./3.)); }
float mat(sampler2D s,vec2 uv){ return texture(s,vec2(clamp(uv.x,.002,.997)*.5,2./3.+clamp(uv.y,.003,.997)/3.)).r; }
vec2 fuv(vec2 px){ vec2 u=(px-fbox.xy)/fbox.zw; u.x=abs(mod(u.x+1.,2.)-1.); return u; }
vec3 airAt(vec2 px){ vec2 u=fuv(px), k=vec2(1.)/max(crisp,1.); if(there>=1.) return pic(sharp,(px-sbox.xy)/sbox.zw,k/sbox.zw);
  vec3 c=pic(fa,u,k/fbox.zw); if(ft>0.) c=mix(c,pic(fb,u,k/fbox.zw),ft); return there>0.?mix(c,pic(sharp,(px-sbox.xy)/sbox.zw,k/sbox.zw),there):c; }
float inFront(vec2 px){ vec2 u=fuv(px); float m=mix(mat(fa,u),mat(fb,u),ft); return there>0.?mix(m,mat(sharp,(px-sbox.xy)/sbox.zw),there):m; }
// Less than one step of the screen's own colours, so that a sky has none.
vec3 grain(vec3 c){ uvec2 v=uvec2(gl_FragCoord.xy)*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; return c+(float(v.x>>24u)+float(v.y>>24u)-255.)/255./255.; }`
export const FILM_FS = `in vec2 px; out vec4 o; uniform vec3 floorInk; uniform vec2 rise,size; uniform float lift; ${FILM} // lift: on a phone on its side the ground stands higher on the left, under the links
void main(){ vec3 c=airAt(px); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.16); c=mix(c,floorInk,smoothstep(rise.x,rise.y,px.y+lift*(1.-smoothstep(.2,.42,px.x/size.x)))); o=vec4(grain(c),smoothstep(.15,.85,inFront(px))); }`
// A letter standing in the film: whatever is nearer than the letter covers it.
export const FILM_LETTER_FS = `in vec2 px; out vec4 o; uniform vec3 ink; uniform float alpha; uniform vec2 foot; ${FILM}
void main(){ float far=smoothstep(foot.x,foot.y,px.y); vec3 c=mix(ink,airAt(px),.02+.10*far); o=vec4(grain(c),(1.-smoothstep(.15,.85,inFront(px)))*alpha); }`

// The engine. Steel and brass in a room the colour of its own field.
export const ENGINE_VS = `
layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in vec4 mat;
uniform mat4 vp,model,part; uniform float scale; out vec3 N,P; out vec4 M;
void main(){ vec4 w=model*part*vec4(pos*scale,1); P=w.xyz; N=mat3(model)*mat3(part)*nor; M=mat; gl_Position=vp*w; }`
export const ENGINE_FS = `
in vec3 N,P; in vec4 M; out vec4 o; uniform vec3 eye,field,deep;
vec3 room(vec3 r){ // floor in the old colour, walls in the field, one long soft lamp overhead and one strip at the side
  vec3 c=mix(deep*.5,field*.8,smoothstep(-.8,.3,r.y)); c=mix(c,vec3(.93,.9,.95),smoothstep(.25,1.,r.y)*.8);
  c+=vec3(1.,.97,.92)*(smoothstep(.72,.97,dot(r,normalize(vec3(-.35,.9,.45))))*.7+smoothstep(.95,.99,dot(r,normalize(vec3(.92,.2,.3))))*.3);
  return c; }
void main(){ vec3 n=normalize(N),v=normalize(eye-P); if(dot(n,v)<0.) n=-n; vec3 r=reflect(-v,n);
  vec3 base=pow(M.rgb,vec3(2.2)); base=mix(base,base*vec3(.86,.95,1.22),.8); float metal=M.a;
  float key=max(dot(n,normalize(vec3(-.45,.85,.55))),0.),rim=max(dot(n,normalize(vec3(.95,-.1,-.2))),0.),low=max(-n.y,0.);
  vec3 F=pow(field,vec3(2.2)),D=pow(deep,vec3(2.2));
  vec3 lit=base*(mix(D*1.6,vec3(.36,.36,.44),n.y*.5+.5)+vec3(1.,.97,.93)*key*.95+F*(rim*.8+low*.55));
  float fr=.04+.55*pow(1.-max(dot(n,v),0.),4.); vec3 env=pow(clamp(room(r),0.,1.6),vec3(2.2));
  lit+=env*mix(vec3(fr*.55),base*.6+fr*.8,metal*.75+.06);
  lit=lit/(1.+lit*.45)*1.12;
  o=vec4(pow(clamp(lit,0.,1.),vec3(1./2.2)),1); }`

// Upstage: the real screenshot, whose own background is the field, so it has no edge. The artists' pictures aren't faded: from pics.w and
// down their column (from pics.x on the first row, which ends at pics.z, and pics.y on the others) has the row's own colour instead.
export const SHOT_FS = `in vec2 px; out vec4 o; uniform sampler2D shot; uniform vec4 box,pics; uniform vec3 field; uniform float top,drawn,there; uniform vec2 fade;
void main(){ vec2 uv=(px-box.xy)/box.zw; if(uv.y>pics.w) uv.x=min(uv.x,uv.y<pics.z?pics.x:pics.y); vec3 c=texture(shot,clamp(uv,0.,1.)).rgb; float a=step(0.,uv.x)*step(uv.x,1.)*step(top,uv.y)*step(uv.y,1.);
  o=vec4(c,a*(1.-smoothstep(drawn-.16,drawn,uv.x))*smoothstep(.02,.06,distance(c,field))*(1.-smoothstep(fade.x,fade.y,px.y))*there); }`

// Under the words of the bar the picture falls into the field's own colour, slowly.
export const SHADE_FS = `in vec2 px; out vec4 o; uniform vec3 ink; uniform float deep,there; void main(){ float t=clamp((px.y-deep*.34)/(deep*.66),0.,1.); t=1.-t*t*t*(t*(t*6.-15.)+10.); o=vec4(ink,t*.94*there); }`
export const COPY_FS = `in vec2 px; out vec4 o; uniform sampler2D a; uniform vec2 size; void main(){ o=vec4(texture(a,vec2(px.x,size.y-px.y)/size).rgb,1); }`
export const FADE_FS = `in vec2 px; out vec4 o; uniform sampler2D a,b; uniform vec2 size; uniform float t; void main(){ vec2 u=vec2(px.x,size.y-px.y)/size; o=vec4(mix(texture(a,u).rgb,texture(b,u).rgb,t),1); }`

// 2. Out of the sun: a plain round disc, nearer than the clouds and the tower. Only when it is larger than the screen does its edge
// begin to move. When it has filled the screen the engine comes, and then the word.
export const SUN_FS = `in vec2 px; out vec4 o; uniform sampler2D a,b; uniform vec2 size,sun; uniform float R,time,show; uniform vec3 field,hot;
${NOISE}
void main(){ vec2 uv=vec2(px.x,size.y-px.y)/size; vec3 A=texture(a,uv).rgb; float unit=min(size.x,size.y);
  float d=length(px-sun), e=R-d; float soft=1.5+min(R*.03,unit*.02); float m=smoothstep(-soft,soft,e);
  float reach=exp(-max(-e,0.)/(unit*.16))*smoothstep(0.,unit*.3,R); vec3 sky=mix(A,mix(field,hot,.35),reach*.6);
  float skin=exp(-max(e,0.)/(unit*.13)); vec3 inside=mix(mix(field,texture(b,uv).rgb,show),mix(field,hot,skin),skin*.7);
  float cool=smoothstep(unit*.03,unit*.22,R); inside=mix(vec3(1.,.97,.9),inside,cool); sky=mix(A,sky,cool); // it begins as the film's own white sun
  o=vec4(mix(sky,inside,m),1); }`

// 3. Out of the exhaust: soft puffs that leave the mouth of the pipe one after the other, grow and roll into each other until they fill the
// screen. Then the smoke thins, and the chart stands behind it. `reach`: how far the stream has come, `swell`: how much every puff has
// grown on top of that, `thin`: how much of the smoke has gone again.
export const SMOKE_FS = `in vec2 px; out vec4 o; uniform sampler2D a,b; uniform vec2 size,pipe,dir; uniform float reach,swell,thin,time; uniform vec3 field,fold;
${NOISE}
vec2 side; float fold1;
float puffs(vec2 p){ float D=-1.; // how much smoke there is before the noise eats at it
  for(int i=0;i<9;i++){ float f=float(i), s=(f+.2)/9.;
    vec2 c=pipe+reach*(dir*s*(1.-.4*s)+side*sin(f*2.4+time*.1)*.13*s+vec2(.1,-.6)*s*s); float r=reach*(.03+.3*s*s+.13*s)+swell*(.7+.3*s);
    float l=length(p-c)/(r+1.); D=max(D,1.15-l)+.12*max(0.,1.-l); }
  return D; }
float smoke(vec2 p,float unit){ float D=puffs(p); if(D<=-.45) return 0.;
  float grow=mix(6.5,2.1,smoothstep(0.,unit*.7,reach*.5+swell)); vec2 q=(p-pipe)/unit*grow-dir*time*.16+vec2(0.,time*.07);
  float n=flow(q,time*.07); float m=flow(q*2.2+n*.7+4.,time*.1); fold1=n*.6+m*.55; float f=vnoise(q*5.1+m*.9), g=vnoise(q*11.3+f*.8);
  return smoothstep(-.06,.62,D-.34+n*.34+m*.22+f*.11+g*.05-thin*1.75); }
void main(){ vec2 uv=vec2(px.x,size.y-px.y)/size; float unit=min(size.x,size.y); side=vec2(-dir.y,dir.x);
  float lit=smoke(px+vec2(-.35,-.94)*unit*.035,unit), above=fold1, here=smoke(px,unit), roll=above-fold1; // thinner towards the light means lighter
  vec3 col=mix(field,vec3(1),.42); col=mix(col,field,smoothstep(.05,.75,lit)); col=mix(col,fold,.62*smoothstep(-.02,.5,lit-here+.12)*smoothstep(.1,.6,here)); col=mix(col,fold,.5*smoothstep(.03,.4,roll)*here); col=mix(col,vec3(1),.42*smoothstep(.03,.4,-roll)*here); // the billows inside it

  vec3 back=mix(texture(a,uv).rgb,texture(b,uv).rgb,step(.0001,thin)); // the picture changes where nobody sees it
  o=vec4(mix(back,col,1.-pow(1.-here,1.6)),1); }`
