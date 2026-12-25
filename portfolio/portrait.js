class ParticlePortrait {
  constructor(canvas,source,reduced) {
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d');
    this.source=source;
    this.reduced=reduced;
    this.buffer=document.createElement('canvas');
    this.photo=document.createElement('canvas');
    this.lens=document.querySelector('#lens');
    this.detail=this.lens.querySelector('canvas');
    this.progress=0;
    this.reset();
    this.points=[];
    this.zoom=this.target=0;
    this.frame=this.frame.bind(this);
    source.addEventListener('load',()=>this.resize(this.w,this.h,this.top));
    const move=e=>{
      if(window.scrollY>4)return;
      if(this.progress<1) return;
      const p=this.pointer;
      p.x=e.clientX;
      p.y=e.clientY;
      p.until=performance.now()+(e.type==='pointerdown'?430:150);
      const reach=this.size*(this.target ? .40 : .315);
      const onFace=Math.abs(p.x-this.w/2)<reach && p.y>this.y &&
        p.y<(this.target?this.y+this.size*.94:this.top);
      p.over=onFace;
      if(onFace && this.clarity===1) this.demo=false;
      if(e.pointerType==='touch' && onFace && this.clarity===1) {
        canvas.setPointerCapture(e.pointerId);
      }
      this.refresh();
    };
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerdown',move);
    const leave=e=>{
      if(e.type==='pointerup' && e.pointerType==='mouse') return;
      this.pointer.over=false;
      this.refresh();
    };
    for(const event of ['pointerup','pointerleave','pointercancel']) canvas.addEventListener(event,leave);
  }
  reset() {
    clearTimeout(this.hold);
    clearTimeout(this.colorTimer);
    this.colorAt=Infinity;
    this.color=0;
    this.waiting=false;
    this.clearAt=Infinity;
    this.clarity=0;
    this.demo=true;
    this.pointer={x:-1000,y:-1000,over:false,weight:0,until:0};
    this.hideLens();
  }
  settle() {
    // The hold starts only when both the intro and the image are ready.
    if(!this.points.length) {
      this.waiting=true;
      return;
    }
    this.waiting=false;
    clearTimeout(this.hold);
    this.clearAt=performance.now()+3000;
    this.colorAt=this.clearAt+900+3000;
    clearTimeout(this.colorTimer);
    this.colorTimer=setTimeout(()=>{
      this.colorTimer=null;
      this.refresh();
    },6900);
    this.hold=setTimeout(()=>{
      this.hold=null;
      this.refresh();
    },3000);
    this.refresh();
  }
  hideLens() {
    this.lens.style.opacity='0';
    this.lensAmount=0;
    this.canvas.classList.remove('clear');
  }
  drawLens(time,dt,zoom) {
    const {w,top,size,pointer:p}=this;
    const t=(time-this.clearAt-900)/1000;
    const demo=this.demo && !this.reduced.matches && t>=0 && t<2.05;
    const active=p.over || demo;
    const show=demo ? tween(t,0,.34)*(1-tween(t,1.57,2.05)) : Number(active);
    const k=this.reduced.matches?1:1-Math.exp(-dt/70);
    const amount=this.lensAmount=mix(this.lensAmount,show,k);
    if(demo || Math.abs(show-amount)>.002) this.refresh();
    if(amount<.003) {
      this.lens.style.opacity='0';
      return;
    }
    const u=tween(t,0,2.05);
    const x=demo?w/2+size*(u*.32-.165):p.x;
    const y=demo?this.y+size*(.42-.11*u-.028*Math.sin(u*Math.PI)):p.y;
    if(active) {
      const follow=(amount<.12 || demo)?1:k;
      this.lx=mix(this.lx??x,x,follow);
      this.ly=mix(this.ly??y,y,follow);
      if(Math.abs(this.lx-x)+Math.abs(this.ly-y)>.25) this.refresh();
    }
    const r=this.lensRadius;
    const glassScale=.72+.28*amount;
    this.lens.style.opacity=String(amount);
    this.lens.style.transform='translate3d('+(this.lx-r)+'px,'+(this.ly-r)+'px,0) scale('+glassScale+')';
    // Correct for the full portrait view before mapping the glass to image pixels.
    const px=(this.lx-w/2)/zoom+w/2;
    const py=(this.ly-top*.57)/zoom+top*.57;
    const magnification=1+.68*amount;
    const side=(r-9)*2*glassScale/(zoom*magnification)*this.photo.width/w;
    const c=this.detail.getContext('2d');
    c.fillStyle='#020205';
    c.fillRect(0,0,this.detail.width,this.detail.height);
    c.drawImage(this.photo,px*this.photo.width/w-side/2,py*this.photo.height/this.h-side/2,
      side,side,0,0,this.detail.width,this.detail.height);
    // Apply the wave in portrait coordinates, including inside the moving lens.
    c.save();
    c.translate(this.detail.width/2,this.detail.height/2);
    const scale=this.detail.width*this.photo.width/(side*w);
    c.scale(scale,scale);
    c.translate(-px,-py);
    this.lightWave(c);
    c.restore();
  }
  lightWave(c) {
    const {color,size,w,h,y}=this;
    if(color===1) return;
    c.save();
    c.globalAlpha=1;
    // A soft expanding front uncovers the image's own colour. Its thin,
    // silver rim fades away before the final frame.
    const x0=w*.5-size*.135, y0=y+size*.217;
    const radius=size*(.01+.91*color);
    const width=size*.115;
    c.globalCompositeOperation='saturation';
    c.fillStyle='black';
    if(color>0) {
      const mask=c.createRadialGradient(x0,y0,Math.max(0,radius-width),x0,y0,radius+width);
      mask.addColorStop(0,'transparent');
      mask.addColorStop(.3,'rgba(0,0,0,.08)');
      mask.addColorStop(.7,'rgba(0,0,0,.94)');
      mask.addColorStop(1,'black');
      c.fillStyle=mask;
    }
    c.fillRect(0,0,w,h);
    if(color>0) {
      const intensity=tween(color,0,.1)*(1-tween(color,.5,.92));
      c.globalAlpha=intensity;
      c.globalCompositeOperation='screen';
      const halo=c.createRadialGradient(x0,y0,0,x0,y0,radius+width);
      const stop=radius/(radius+width);
      halo.addColorStop(0,'transparent');
      halo.addColorStop(stop*.72,'rgba(190,200,210,0)');
      halo.addColorStop(stop*.945,'rgba(190,197,206,.12)');
      halo.addColorStop(stop*.991,'rgba(226,232,240,.23)');
      halo.addColorStop(stop,'rgba(246,250,255,.64)');
      halo.addColorStop(stop*1.007,'rgba(215,233,255,.19)');
      halo.addColorStop(stop*1.035,'rgba(177,213,255,.06)');
      halo.addColorStop(1,'transparent');
      c.fillStyle=halo;
      c.fillRect(0,0,w,h);
      // A few grains ride the rim, echoing the original particle reveal.
      c.fillStyle='#ecf1fa';
      for(let i=0;i<168;i++) {
        const a=i*2.39996;
        const wave=(i*.6187+color*3)%1;
        const r=radius+width*(wave-.6)*.85;
        const sparkle=Math.sin(wave*Math.PI)**4;
        c.globalAlpha=intensity*sparkle*.85;
        const dot=(.6+(i%5)*.35)*sparkle;
        c.fillRect(x0+r*Math.cos(a),y0+r*Math.sin(a),dot,dot);
      }
    }
    c.restore();
  }
  resize(w,h,top) {
    if(!w || !h) return;
    Object.assign(this,{w,h,top});
    const d=this.dpr=Math.min(2,window.devicePixelRatio||1,2400/Math.max(w,h));
    for(const c of [this.canvas,this.buffer]) {
      c.width=Math.round(w*d);c.height=Math.round(h*d);
      c.getContext('2d').scale(d,d);
    }
    this.size=Math.min(w*1.58,(top-h*.074)/.667);
    this.y=top-this.size*.672;
    this.x=(w-this.size)/2;
    const r=this.lensRadius=Math.round(Math.min(146,Math.max(54,this.size*.155),w*.21));
    this.lens.style.width=this.lens.style.height=2*r+'px';
    this.detail.width=this.detail.height=Math.ceil((r-9)*2*d);
    this.radius=Math.min(112,Math.max(52,this.size*.109));
    if(this.source.naturalWidth) this.build();
    if(this.waiting && this.points.length) this.settle();
    this.refresh();
  }
  build() {
    const {size,x,y,w,h}=this;
    const points=this.points=[];
    let seed=9701;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const count=Math.round(Math.min(548,Math.max(275,size/1.62)));
    const sampler=document.createElement('canvas');
    sampler.width=sampler.height=count;
    const sc=sampler.getContext('2d');
    sc.imageSmoothingQuality='high';
    sc.drawImage(this.source,0,0,count,count);
    const data=sc.getImageData(0,0,count,count).data;
    const step=size/count;
    const add=(px,py,r,a)=>{
      const u=rand(),v=rand(),z=rand();
      points.push({x:px,y:py,r,a,dx:u*w-px,dy:v*h-py,z,phase:rand()*6.28});
    };
    for(let j=0;j<count;j++) {
      const v=j/count;
      const edge=1-tween(v,.90,1);
      for(let i=0;i<count;i++) {
        const u=i/count;
        const offset=(j*count+i)*4;
        let value=(.30*data[offset]+.59*data[offset+1]+.11*data[offset+2])/255;
        // Pick up fine dark strands against black in the particle pass only.
        const strands=(1-tween(v,.22,.39))*(1-tween(value,.13,.36));
        value=mix(unit((value-.083)*1.25),unit((value-.012)*3.35),strands);
        const tone=value**1.36*edge*(1-tween(Math.abs(u-.5),.386,.50));
        if(tone<.006 || rand()>Math.min(1,tone**.61*1.48)) continue;
        const jitter=.58-.20*tone;
        const px=x+(i+.5+(rand()-.5)*jitter)*step;
        const py=y+(j+.5+(rand()-.5)*jitter)*step;
        const r=step*(.42+rand()*.58+tone*.4);
        const a=unit(.38+tone*.7+rand()*.41);
        add(px,py,r,a);
      }
    }
    const starStart=points.length;
    // Loose grains outside the silhouette and a diffuse light above the hair.
    for(let i=0;i<Math.min(2200,w*h/620);i++) {
      add(rand()*w,rand()*h,.42+rand()**3*1.48,.1+rand()**2*.63);
    }
    const mist=Math.max(h*.16,y+size*.08);
    for(let i=0;i<Math.min(42000,size*size*.060);i++) {
      const u=rand()-.5,v=rand();
      const px=w*.5+u*size*.85, py=v*mist;
      const strength=Math.exp(-u*u*37-v*v*3.6);
      if(rand()<strength) add(px,py,rand()*1.26+.48,strength*rand()*.59);
    }
    // Retain the background grains. Use a higher resolution for the magnifier.
    const d=Math.min(2800/Math.max(w,h),Math.max(this.dpr,this.source.naturalWidth/size));
    this.photo.width=Math.round(w*d);
    this.photo.height=Math.round(h*d);
    const photo=this.photo.getContext('2d');
    photo.scale(d,d);
    photo.drawImage(this.source,x,y,size,size);
    photo.globalCompositeOperation='destination-in';
    const mask=photo.createRadialGradient(w/2,y+size*.47,size*.32,w/2,y+size*.47,size*.50);
    mask.addColorStop(0,'black');
    mask.addColorStop(1,'transparent');
    photo.fillStyle=mask;
    photo.fillRect(0,0,w,h);
    photo.globalCompositeOperation='destination-over';
    photo.fillStyle='#f4f6ff';
    for(let i=starStart;i<points.length;i++) {
      const q=points[i];
      photo.globalAlpha=q.a*.86;
      photo.fillRect(q.x-q.r*.5,q.y-q.r*.5,q.r,q.r);
    }
    const ctx=this.buffer.getContext('2d');
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#f4f6ff';
    for (const p of points) {
      ctx.globalAlpha=p.a;
      ctx.fillRect(p.x-p.r*.5,p.y-p.r*.5,p.r,p.r);
    }
  }
  reveal(alpha,progress) {
    this.canvas.style.opacity=alpha;
    this.progress=progress;
    if(alpha) this.refresh();
  }
  focus(enabled) {
    this.target=enabled?1:0;
    this.refresh();
  }
  refresh() {
    if(!this.pending) this.pending=requestAnimationFrame(this.frame);
  }
  frame(time) {
    this.pending=0;
    const {ctx,w,h,progress,points,pointer:p,radius,top}=this;
    const dt=Math.min(50,time-(this.last||0));
    this.last=time;
    const still=this.reduced.matches;
    const clarity=this.clarity=!Number.isFinite(this.clearAt) ? 0 :
      still ? 1 : tween(time,this.clearAt,this.clearAt+900);
    if(!this.hold && Number.isFinite(this.clearAt) && clarity<1) this.refresh();
    if(clarity===1) this.canvas.classList.add('clear');
    this.color=!Number.isFinite(this.colorAt) ? 0 :
      still ? 1 : tween(time,this.colorAt,this.colorAt+1650);
    if(!this.colorTimer && Number.isFinite(this.colorAt) && this.color<1) this.refresh();
    const hover=!still&&time<p.until&&progress===1&&clarity===0;
    p.weight=mix(p.weight,hover?1:0,still?1:1-Math.exp(-dt/(hover?60:160)));
    this.zoom=mix(this.zoom,this.target,still?1:1-Math.exp(-dt/160));
    if(Math.abs(this.target-this.zoom)<.001) this.zoom=this.target;
    if(this.zoom!==this.target || hover || p.weight>.004) this.refresh();
    ctx.clearRect(0,0,w,h);
    if(!points.length) return;
    const zoom=1+this.zoom*.077;
    ctx.save();
    ctx.translate(w/2,top*.57);
    ctx.scale(zoom,zoom);
    ctx.translate(-w/2,-top*.57);
    ctx.fillStyle='#f4f6ff';
    if(progress<1) {
      // Give each grain its own arrival time, with a small arc across the screen.
      for(let i=0;i<points.length;i++) {
        const q=points[i];
        // Fade in the finer grains as the cloud condenses.
        const opacity=(i%4===0) ? 1 : tween(progress,.12+.07*q.phase,.45+.07*q.phase);
        if(!opacity) continue;
        const k=1-tween(progress,.29*q.z,.74+q.z*.26);
        const drift=k*(1-k)*(q.z-.5)*h*.67;
        const x=q.x+q.dx*k+drift;
        const y=q.y+q.dy*k+drift*(q.phase*.38-1);
        const r=q.r*(1-.23*k);
        ctx.globalAlpha=q.a*opacity*(1-.49*k);
        ctx.fillRect(x-r*.5,y-r*.5,r,r);
      }
    } else if(clarity>0) {
      ctx.fillStyle="#020205";
      ctx.fillRect(0,0,w,h);
      if(clarity<1) {
        ctx.globalAlpha=1-clarity;
        ctx.drawImage(this.buffer,0,0,w,h);
      }
      ctx.globalAlpha=clarity;
      ctx.drawImage(this.photo,0,0,w,h);
      this.lightWave(ctx);
      if(clarity===1) this.drawLens(time,dt,zoom);
    } else if(p.weight>.004) {
      const x=(p.x-w/2)/zoom+w/2,y=(p.y-top*.57)/zoom+top*.57;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0,0,w,h);
      ctx.moveTo(x+radius,y);
      ctx.arc(x,y,radius,0,Math.PI*2);
      ctx.clip('evenodd');
      ctx.drawImage(this.buffer,0,0,w,h);
      ctx.restore();
      for(const q of points) {
        const dx=q.x-x,dy=q.y-y;
        const d2=dx*dx+dy*dy;
        if(d2>radius*radius) continue;
        const d=Math.sqrt(d2);
        const force=p.weight*(1-d/radius)**2;
        const angle=Math.atan2(dy,dx)+force*(q.phase-2)*.5;
        const spread=d+force*radius*(.25+q.z*.64);
        ctx.globalAlpha=q.a;
        ctx.fillRect(x+Math.cos(angle)*spread-q.r*.5,y+Math.sin(angle)*spread-q.r*.5,q.r,q.r);
      }
    } else ctx.drawImage(this.buffer,0,0,w,h);
    ctx.restore();
  }
}
