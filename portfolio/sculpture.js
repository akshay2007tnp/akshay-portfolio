// Parametric surfaces. The same rings form a continuous knot, a layered
// sphere and a twisted loop. All three use the same vertex ordering.
class Sculpture {
  constructor(canvas) {
    this.canvas=canvas;
    this.drag=[0,0];
    this.pointer=[0,0];
    this.smooth=[0,0];
    this.scene=0;
    this.goal=0;
    this.turn=0;
    this.enter=1;
    this.tick=this.tick.bind(this);
    this.down=null;
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary)return;
      this.down={id:e.pointerId,x:e.clientX,y:e.clientY,start:this.drag.slice()};
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add('held');
    });
    canvas.addEventListener('pointermove',e=>{
      const box=canvas.getBoundingClientRect(), cx=e.clientX,cy=e.clientY;
      if(this.down && this.down.id===e.pointerId) {
        this.drag=[this.down.start[0]+(cx-this.down.x)*6/box.width,this.down.start[1]+(cy-this.down.y)*4/box.height];
      } else this.pointer=[((cx-box.left)/box.width-.5)*.42,((cy-box.top)/box.height-.5)*.32];
      this.wake();
    });
    canvas.addEventListener('lostpointercapture',()=>{this.down=null;canvas.classList.remove('held')});
    canvas.addEventListener('pointerleave',()=>{this.pointer=[0,0]});
    canvas.addEventListener('keydown',e=>{
      const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
      const i=keys.indexOf(e.key);
      if(i<0)return;
      e.preventDefault();
      this.drag[i>>1]+=i%2 ? .36 : -.36;
      this.wake();
    });
    this.active=false;
    this.paused=reduced.matches;
    new IntersectionObserver(([e])=>{
      this.active=e.isIntersecting;
      if(this.active)this.wake();
    },{rootMargin:'120px'}).observe(canvas);
    new ResizeObserver(()=>{this.dirty=true;this.wake()}).observe(canvas);
    this.dirty=true;
  }
  update(chapter,enter,turn) {
    // Scroll steers the rotation. A shape change always finishes, even if
    // the user stops scrolling just past a chapter boundary.
    if(chapter!==this.goal) {
      this.from=this.scene;
      this.changeAt=performance.now();
      this.goal=chapter;
    }
    this.turn=turn;
    this.enter=enter;
    this.wake();
  }
  wake() {
    if(!this.active || this.pending)return;
    this.pending=requestAnimationFrame(this.tick);
  }
  tick(now) {
    this.pending=0;
    if(!this.active)return;
    if(!this.initialized) {
      this.initialized=true;
      this.init();
    }
    const {canvas,gl}=this;
    const moving=!this.paused;
    if(moving)this.wake();
    if(this.scene!==this.goal) {
      const f=moving ? tween(now,this.changeAt,this.changeAt+810) : 1;
      this.scene=mix(this.from,this.goal,f);
      if(f===1)this.scene=this.goal;
    }
    const dt=Math.max(0,now-(this.last||0));
    if(!this.dirty && moving && !this.down && dt<31 && this.scene===this.prev)return;
    this.last=now;
    if(this.dirty) {
      const d=Math.min(1.8,devicePixelRatio||1,980/canvas.clientWidth);
      canvas.width=Math.round(canvas.clientWidth*d);
      canvas.height=Math.round(canvas.clientHeight*d);
      this.dirty=false;
    }
    if(moving)this.clock=(this.clock||0)+Math.min(60,dt)/1000;
    const t=this.clock||0;
    for(let i=0;i<2;i++) {
      const goal=this.drag[i]+(moving?this.pointer[i]:0);
      this.smooth[i]=mix(this.smooth[i],goal,moving ? 1-Math.exp(-Math.min(dt,80)/88):1);
    }
    const s=this.scene, steering=this.turn-s;
    const angle=[
      .17+this.smooth[1]+Math.sin(.49*t)*.135+s*.38,
      -.19+this.smooth[0]+Math.sin(.32*t)*.24+s*1.73+steering*.75-this.enter*1.82,
      -.22+Math.cos(.39*t)*.09+s*.64+steering*.33+this.enter*.74
    ];
    this.prev=s;
    if(!gl) return this.wireframe(angle);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(this.u.rot,angle);
    gl.uniform1f(this.u.stage,s);
    gl.uniform1f(this.u.t,t*.34+s*2.9);
    gl.uniform1f(this.u.aspect,canvas.height/canvas.width);
    gl.uniform1f(this.u.scale,(1-this.enter*.24)*(.476+.027*Math.sin(Math.PI*s/2)));
    for(const mesh of this.meshes){
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.index);
      for(let i=0;i<7;i++) gl.vertexAttribPointer(i,i===6?2:3,gl.FLOAT,false,80,i*12);
      gl.uniform1f(this.u.kind,mesh.kind);
      gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
    }
  }
  init(){
    const gl=this.gl=this.canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false});
    if(!gl)return;
    const program=gl.createProgram();
    const compile=(type,src)=>{
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    };
    compile(gl.VERTEX_SHADER,Sculpture.vertex);
    compile(gl.FRAGMENT_SHADER,Sculpture.fragment);
    ['a','b','c','na','nb','nc','uv'].forEach((key,i)=>{
      gl.bindAttribLocation(program,i,key);
      gl.enableVertexAttribArray(i);
    });
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    this.u={};
    for(const name of ['rot','stage','kind','t','scale','aspect'])this.u[name]=gl.getUniformLocation(program,name);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    this.meshes=[this.mesh(264,52,0),this.mesh(256,8,1),this.mesh(32,32,2)];
  }
  point(u,v,k) {
    const {sin,cos,PI}=Math;
    const t=u*PI*2,f=v*PI*2;
    if(k===1){
      const p=PI*(u-.5),r=1.72*cos(p)*(1+.052*cos(7*p+f*3));
      return [r*cos(f),1.67*sin(p)+.115*cos(p)*sin(3*f+4*p),r*sin(f)];
    }
    const curve=q=> k===0?
      [.433*(1.36*sin(q)+2.21*sin(2*q)),.433*(1.36*cos(q)-2.21*cos(2*q)),-.59*sin(3*q)] :
      [1.12*cos(q),1.12*sin(q),.57*sin(3*q)];
    const pos=curve(t);
    const [x,y,z]=Sculpture.unit(Sculpture.diff(curve(t+.001),curve(t-.001)));
    const n=Sculpture.unit([y,-x,0]);
    const h=[-z*n[1],z*n[0],x*n[1]-y*n[0]];
    const r=k===0 ? .372 : .515+.112*cos(3*f-4*t);
    return pos.map((p,i)=>p+r*(n[i]*cos(f)+h[i]*sin(f)));
  }
  static unit(a){const l=Math.hypot(...a)||1;return a.map(x=>x/l)}
  static diff(a,b){return a.map((x,i)=>x-b[i])}
  mesh(rows,cols,kind) {
    const gl=this.gl;
    const data=new Float32Array((rows+1)*(cols+1)*20);
    const idx=new Uint16Array(rows*cols*6);
    let ptr=0,count=0;
    const grid=[0,1,2].map((_,k)=>Array.from({length:rows+1},(_,i)=>Array.from({length:cols},(_,j)=>{
      const a=i/rows*Math.PI*2,b=j/cols*Math.PI*2;
      if(!kind)return this.point(i/rows,j/cols,k);
      if(kind===1)return [(2.268+.0065*Math.cos(b))*Math.cos(a),(2.268+.0065*Math.cos(b))*Math.sin(a),.0065*Math.sin(b)];
      return [.084*Math.cos(a/2)*Math.cos(b),.084*Math.sin(a/2),.084*Math.cos(a/2)*Math.sin(b)];
    })));
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++) {
      const pos=[],norm=[];
      for(let k=0;k<3;k++) {
        const g=grid[k],q=j%cols;
        const closed=kind===1 || (!kind && k!==1);
        const du=Sculpture.diff(g[i===rows?(closed?1:rows):i+1][q],g[i===0?(closed?rows-1:0):i-1][q]);
        const dv=Sculpture.diff(g[i][(q+1)%cols],g[i][(q+cols-1)%cols]);
        const n=du.map((_,h)=>du[(h+1)%3]*dv[(h+2)%3]-du[(h+2)%3]*dv[(h+1)%3]);
        pos.push(...g[i][q]);
        norm.push(...Sculpture.unit(kind===2?g[i][q]:n));
      }
      data.set([...pos,...norm,i/rows,j/cols],ptr);
      ptr+=20;
      if(i<rows&&j<cols) {
        const a=i*(cols+1)+j,b=a+cols+1;
        idx.set([a,b,a+1,a+1,b,b+1],count);count+=6;
      }
    }
    const upload=(type,values)=>{
      const b=gl.createBuffer();
      gl.bindBuffer(type,b);gl.bufferData(type,values,gl.STATIC_DRAW);return b;
    };
    return {buffer:upload(gl.ARRAY_BUFFER,data),index:upload(gl.ELEMENT_ARRAY_BUFFER,idx),count,kind};
  }
  wireframe(angle) {
    const canvas=this.canvas,ctx=canvas.getContext('2d'),s=canvas.height/4.3;
    const {sin,cos}=Math;
    ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();
    ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(s,s);ctx.rotate(angle[2]);
    for(let i=0;i<108;i++) {
      ctx.beginPath();
      for(let j=0;j<=40;j++) {
        const a=this.point(i/108,j/40,Math.floor(this.scene));
        const b=this.point(i/108,j/40,Math.ceil(this.scene));
        const [x,y,z]=a.map((x,k)=>mix(x,b[k],this.scene%1));
        ctx.lineTo(x*cos(angle[1])+z*sin(angle[1]),y*cos(angle[0])+z*sin(angle[0]));
      }
      ctx.lineWidth=.007;ctx.strokeStyle=i%40<3?'#ff4146':'#c2cde0ca';ctx.stroke();
    }
    ctx.restore();
  }
}
Sculpture.vertex=`
precision highp float;
attribute vec3 a,b,c,na,nb,nc;
attribute vec2 uv;
uniform vec3 rot;
uniform float stage,aspect,scale,t,kind;
varying vec3 pos,normal;
varying vec2 coord;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  float f=min(1.,stage),g=max(0.,stage-1.);
  vec3 p=mix(mix(a,b,f),c,g);
  vec3 n=mix(mix(-na,nb,f),-nc,g);
  coord=uv;
  if(kind<.5){
    p*=1.+.25*pow(abs(sin(stage*3.14159265)),2.);
    p.yz=turn(rot.x)*p.yz; n.yz=turn(rot.x)*n.yz;
    p.xz=turn(rot.y)*p.xz; n.xz=turn(rot.y)*n.xz;
    p.xy=turn(rot.z)*p.xy; n.xy=turn(rot.z)*n.xy;
  }else{
    n=na;
    if(kind>1.5) p+=2.268*vec3(cos(t),sin(t),0.);
    p.yz=turn(1.23+.08*sin(t))*p.yz; n.yz=turn(1.23+.08*sin(t))*n.yz;
    p.xy=turn(.39+.18*sin(stage*2.))*p.xy; n.xy=turn(.39+.18*sin(stage*2.))*n.xy;
  }
  pos=p; normal=n;
  p.y+=.052*sin(t*2.3);
  gl_Position=vec4(p.xy*vec2(aspect,1.)*scale,-p.z*.22,1.);
}`;
Sculpture.fragment=`
precision highp float;
varying vec3 pos,normal;
varying vec2 coord;
uniform float stage,t,kind;
float band(float d,float w,float blur){return 1.-smoothstep(w,w+blur,abs(d));}
vec3 studio(vec3 r){
  // A reflected, curved cyclorama and banks of studio strip lights.
  float horizon=r.y+.16*r.x+.11*sin(5.*r.x+2.*r.z);
  float lum=.03+.09*pow(1.-abs(r.y),4.);
  lum+=.86*smoothstep(-.12,.21,horizon)*(.65+.35*r.y);
  lum*=1.-.96*band(r.x+.3*r.z-.16,.16,.13);
  lum*=1.-.87*band(horizon-.57,.053,.064);
  lum+=.87*band(horizon+.42,.14,.25);
  lum*=1.-.94*band(r.x-.64*r.z+.11,.15,.135);
  lum+=.87*band(r.x+.48*r.z+.61,.096,.042);
  lum+=.95*band(horizon+.16,.019,.028);
  lum+=.79*band(r.y-.8*r.x+.18,.034,.063);
  vec3 col=vec3(.91,.946,1.)*lum;
  float bounce=band(horizon+.67,.027,.17)*smoothstep(-.1,.81,r.x);
  return mix(col,vec3(.88,.025,.052),bounce*.85);
}
void main(){
  vec3 n=normalize(normal);
  if(n.z<0.)n=-n;
  vec3 eye=normalize(vec3(.07*pos.xy,-1.));
  float facing=max(0.,dot(n,-eye));
  vec3 r=reflect(eye,n);
  vec3 col=studio(r);
  float glint=pow(max(0.,dot(r,normalize(vec3(-.5,.63,.68)))),33.);
  if(kind<.5){
    float ribs=mix(168.,58.,1.-abs(1.-stage));
    float ridge=fract(coord.x*ribs);
    float gap=.5+.5*cos(6.283185*ridge);
    float shadow=smoothstep(-1.42,.67,pos.z);
    col*=.53+.47*shadow;
    col*=.86+.14*facing;
    col*=1.-.82*pow(gap,4.);
    col+=.28*pow(.5+.5*sin(6.283185*ridge),9.)*(.22+.78*shadow);
    col+=.3*pow(1.-facing,4.)+glint*.6;
    float accent=band(coord.x-.495,.019,.002);
    col=mix(col,vec3(.62,.008,.04)+vec3(.66,.19,.19)*col.r+glint*.5,accent);
  } else if(kind<1.5) col=vec3(1.,.20,.225);
  else col=vec3(.49,.002,.014)+vec3(.68,.12,.12)*max(0.,dot(n,normalize(vec3(-.47,.75,.39))))+glint;
  col=col/(1.+.35*max(vec3(0.),col-.76));
  gl_FragColor=vec4(col,1.);
}`;
