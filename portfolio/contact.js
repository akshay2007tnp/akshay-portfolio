(() => {
  const email='akshay2007tnp@gmail.com';
  const contact=$('#contact'),footer=$('#footer');
  $('#year').textContent=new Date().getFullYear();
  $('#footer-about').onclick=()=>$('#about-btn').click();
  $('#gmail').onclick=()=>{
    const compose=new URL('https://mail.google.com/mail/');
    compose.search=new URLSearchParams({view:'cm',fs:'1',to:email});
    window.open(compose.href,'_blank','noopener,noreferrer');
  };

  const form=$('#contact-form'),send=$('#send-message'),submitLabel=send.querySelector('span'),status=$('#send-status');
  const endpoint=form.getAttribute('action');
  const idle=endpoint?'Send Message':'Open Email Draft';
  submitLabel.textContent=idle;
  function notify(text,error=false){
    status.textContent=text;
    status.classList.toggle('failed',error);
  }
  form.addEventListener('input',e=>{
    e.target.setCustomValidity('');
    notify('');
  });
  form.onsubmit=async e=>{
    e.preventDefault();
    if(send.disabled)return;
    const data=Object.fromEntries(new FormData(form));
    for(const key of ['name','email','message']){
      data[key]=data[key].trim();
      const control=form.elements.namedItem(key);
      if(!data[key])control.setCustomValidity('Please fill in this field.');
      else if(key==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))control.setCustomValidity('Please enter a valid email address.');
    }
    if(!form.reportValidity()||data.trap)return;
    if(!endpoint){
      const subject=encodeURIComponent('Portfolio message from '+data.name);
      const body=encodeURIComponent(data.message+'\n\n'+data.name+'\n'+data.email);
      notify('Send the draft in your email app. If it doesn’t open, use the Gmail button below.');
      const draft=document.createElement('a');
      draft.href='mailto:'+email+'?subject='+subject+'&body='+body;
      draft.target='_blank';
      draft.rel='noopener noreferrer';
      draft.click();
      return;
    }
    send.disabled=true;
    submitLabel.textContent='Sending…';
    notify('');
    const fields=form.querySelectorAll('input,textarea');
    fields.forEach(field=>field.readOnly=true);
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
      const result=await response.json();
      if(response.ok&&result.ok){
        form.reset();
        notify('Message received. Thank you for reaching out!');
        burst();
      }else notify(result.error||'Could not save your message. Please try again.',true);
    }catch{
      notify('Couldn’t confirm delivery. Please try again or use the Gmail button below.',true);
    }finally{
      fields.forEach(field=>field.readOnly=false);
      send.disabled=false;
      submitLabel.textContent=idle;
    }
  };

  const canvas=$('#earth'),ctx=canvas.getContext('2d',{alpha:false});
  const spin=$('.rotate-earth'),pause=$('#globe-motion');
  const DEG=Math.PI/180,TAU=2*Math.PI;
  let width,height,dpr,radius,centerX,centerY,skyline;
  let angle=76*DEG,velocity=0,dragging=null,paused=reduced.matches;
  let raf=0,visible=false,last=0,seconds=0,intro=0,flash=-10;
  let scrollAmount=0,needsLayout=true,stars=[],points=[];
  const invite=$('.invitation'),title=$('#contact-title');
  const revealNodes=[$('.contact-kicker'),title,form,$('.contact-actions'),$('.signoff')];

  // Points on a unit sphere. Reduce longitude samples toward the poles to
  // keep the ground spacing of the lights close to constant.
  function buildLand(){
    points=[];
    const stride=radius>930?1:2;
    for(let row=0;row<coastlines.length;row+=stride){
      const bounds=coastlines[row],latitude=(row*.5-65)*DEG;
      const c=Math.cos(latitude),s=Math.sin(latitude);
      const n=Math.round(720*c/stride);
      let k=0;
      const line=[];
      for(let i=0;i<n;i++){
        const lng=(i+.5*(row/stride%2))*360/n-180;
        while(k<bounds.length&&lng>bounds[k])k++;
        const land=k%2!==0;
        if(!land&&(i%2||row%(2*stride)))continue;
        const a=lng*DEG;
        line.push(c*Math.sin(a),c*Math.cos(a),land ? .58+.42*Math.sin(i*33.117+row*19.72)**2:.18);
      }
      points.push({s,c,line:new Float32Array(line)});
    }
  }
  function measure(){
    width=contact.clientWidth;height=contact.clientHeight;
    dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    radius=Math.max(width*.828,height*.79);
    centerX=width/2;
    skyline=invite.offsetTop+form.offsetTop+form.offsetHeight*(width<700?1.015:.785);
    stars=Array.from({length:Math.round(width*height/1420)},()=>({
      x:Math.random()*width,y:Math.random()*height,z:Math.random(),phase:Math.random()*TAU
    }));
    buildLand();
    needsLayout=false;
  }

  // Geographic endpoints for the animated routes. The links are decorative.
  const cities=[[77,23],[55,25],[103,1],[121,31],[139,36],[37,56],[2,49],[-.1,51],
    [-74,41],[-118,34],[-122,48],[-99,19],[-46,-23],[18,-34],[31,30],[151,-34],
    [114,22],[13,52],[90,24],[-3,40],[72.9,19],[106,48],[69,41],[126,38],[-79,44],
    [-158,21],[-150,61],[159,53],[145,43],[-22,64],[-122,38],[-81,28],[-99,45]];
  function unitVector([lon,lat]){
    const c=Math.cos(lat*DEG);
    return [Math.sin(lon*DEG)*c,Math.sin(lat*DEG),Math.cos(lon*DEG)*c];
  }
  const sites=cities.map(unitVector);
  // Interpolate along great circles and raise the midpoint above the surface.
  const routes=[[0,1],[1,6],[0,4],[0,16],[5,18],[5,17],[14,20],[1,22],[2,4],[21,23],
    [4,10],[7,8],[8,11],[6,24],[8,9],[9,10],[11,12],[14,19],[12,13],[2,15],[3,23],[22,5],
    [25,30],[25,28],[28,27],[27,26],[10,26],[30,32],[32,24],[31,8],[25,26],[29,7],[24,29]]
    .map(([a,b],i)=>{
      const from=sites[a],to=sites[b];
      const dot=from.reduce((sum,v,k)=>sum+v*to[k],0);
      const arc=Math.acos(dot);
      const lift=Math.min(.22,.24*arc);
      const line=Array.from({length:65},(_,j)=>{
        const t=j/64,scale=(1+lift*Math.sin(Math.PI*t))/Math.sin(arc);
        return from.map((v,k)=>scale*(v*Math.sin((1-t)*arc)+to[k]*Math.sin(t*arc)));
      });
      return {line,speed:.14+.085*(i%4),phase:i*.317};
    });

  function halo(x,y,rx,ry,colors){
    ctx.save();
    ctx.translate(x,y);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    for(const [at,color] of colors)g.addColorStop(at,color);
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function sky(t,arrival){
    ctx.fillStyle='#020205';ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#e4e9ff';
    const zoom=1+(1-arrival)*.36;
    for(const star of stars){
      const x=(star.x-centerX)*zoom+centerX+Math.sin(.15*t+star.phase)*9*star.z;
      const y=star.y*zoom+Math.cos(.2*t+star.phase)*5;
      const size=.5+star.z*star.z*1.3;
      ctx.globalAlpha=(.36+.22*Math.sin(star.phase+t*.8))*star.z;
      ctx.fillRect(x,y,size,size);
    }
    ctx.globalAlpha=1;
    const top=centerY-radius;
    const g=ctx.createRadialGradient(centerX,centerY,radius*.82,centerX,centerY,radius*1.26);
    for(const [n,c] of [
      [-.18,'#020205'],[-.05,'#100409'],[-.015,'#4c0712'],[-.002,'#fc2633'],
      [0,'#fff2e3'],[.0017,'#ff6663'],[.006,'#ff1b31'],[.022,'#b90b21cc'],[.055,'#80051b88'],
      [.12,'#58071b33'],[.26,'#66001700']
    ])g.addColorStop((n+.18)/.44,c);
    ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    const sun=centerX+Math.sin(.25*t)*width*.08;
    const sy=top+radius-Math.sqrt(radius**2-(sun-centerX)**2);
    halo(sun,sy,width*.28,radius*.093,[[0,'#fff5c9'],[.09,'#ff7459'],[.29,'#ff310dad'],[.71,'#db141025'],[1,'#ad000000']]);
    halo(sun,sy,width*.27,2.4,[[0,'#ffe5c3'],[.45,'#ff573596'],[1,'#ff250000']]);
    ctx.globalCompositeOperation='source-over';
  }
  function planet(t,spinAngle,arrival){
    const sin=Math.sin(spinAngle),cos=Math.cos(spinAngle);
    const tilt=.53+(1-arrival)*.27;
    const up=Math.sin(tilt),front=Math.cos(tilt);
    const size=Math.min(3.4,Math.max(1.3,radius*(radius>930?.00245:.0043)));
    ctx.fillStyle='#ff5b58';
    for(const {s,c,line} of points){
      // Entire parallels may fall below the visible cap of the planet.
      if(centerY-radius*(s*front+c*up)>height)continue;
      for(let i=0;i<line.length;i+=3){
        const depth=line[i+1]*cos+line[i]*sin;
        const z=depth*front-s*up;
        if(z<0)continue;
        const x=centerX+radius*(line[i]*cos-line[i+1]*sin);
        if(x<0||x>width)continue;
        const y=centerY-radius*(s*front+depth*up);
        if(y>height)continue;
        ctx.globalAlpha=line[i+2]*Math.min(1,z*5);
        ctx.fillRect(x,y,size,size*Math.max(.52,z));
      }
    }
    ctx.globalAlpha=1;
    const project=([x,y,z])=>{
      const depth=z*cos+x*sin;
      return [centerX+radius*(x*cos-z*sin),centerY-radius*(y*front+depth*up),depth*front-y*up];
    };
    ctx.lineCap='round';
    const pulse=t-flash;
    for(const {line,speed,phase} of routes){
      const start=project(line[0]),end=project(line[64]);
      if(start[2]<0 || end[2]<0 || Math.min(start[0],end[0])>width || Math.max(start[0],end[0])<0)continue;
      const u=(t*speed+phase)%1;
      const head=pulse<1.2?unit(pulse/1.2):u;
      const first=Math.floor(head*64),tail=Math.max(0,first-11);
      ctx.beginPath();
      const path=line.map(project);
      for(let j=0;j<path.length;j++)ctx.lineTo(path[j][0],path[j][1]);
      ctx.strokeStyle='#ff857d8a';ctx.lineWidth=.86;ctx.stroke();
      const [x,y]=path[first];
      if(first>tail){
        const trace=ctx.createLinearGradient(path[tail][0],path[tail][1],x,y);
        trace.addColorStop(0,'#ff301900');trace.addColorStop(1,'#ffe2cb');
        ctx.strokeStyle=trace;ctx.lineWidth=1.6;ctx.beginPath();
        for(let j=tail;j<=first;j++)ctx.lineTo(path[j][0],path[j][1]);
        ctx.stroke();
      }
      const p=path[Math.min(64,first+1)],q=head*64-first;
      beacon(mix(x,p[0],q),mix(y,p[1],q),1.75,false);
    }
    sites.forEach((site,i)=>{
      const [x,y,z]=project(site);
      if(z>0 && x>=0 && x<=width && y<height)beacon(x,y,2.3+Math.sin(t*1.7+i)*.7,true);
    });
    const fade=ctx.createLinearGradient(0,skyline,0,height);
    fade.addColorStop(0,'#02020500');fade.addColorStop(.62,'#02020559');fade.addColorStop(1,'#020205');
    ctx.fillStyle=fade;ctx.fillRect(0,skyline,width,height-skyline);
  }
  function beacon(x,y,r,ring){
    halo(x,y,r*5,r*5,[[0,'#fff1d1'],[.16,'#ff6457'],[.53,'#f91c2855'],[1,'#ef111100']]);
    ctx.fillStyle='#fff2e5';ctx.beginPath();ctx.arc(x,y,r*.78,0,TAU);ctx.fill();
    if(ring){
      ctx.strokeStyle='#ff706884';ctx.lineWidth=.95;ctx.beginPath();ctx.arc(x,y,r*3,0,TAU);ctx.stroke();
    }
  }

  function requestDraw(){
    if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw);
  }
  function draw(now){
    raf=0;
    if(!visible||document.hidden)return;
    if(needsLayout)measure();
    const still=paused;
    const delta=last?Math.min((now-last)/1000,.09):.016;
    if(last&&delta<.025&&!still&&!dragging){requestDraw();return}
    last=now;
    if(!still){
      intro=Math.min(1,intro+delta/1.42);
      seconds+=delta;
      if(!dragging){
        angle+=delta*(velocity+.019);
        velocity*=Math.exp(-3.5*delta);
      }
    }else intro=1;
    const arrival=still||reduced.matches?1:tween(scrollAmount,.11,.98)*(1-(1-intro)**3);
    centerY=skyline+radius+height*(1-arrival)*.28;
    sky(seconds,arrival);
    planet(seconds,angle-(1-arrival)*.82,arrival);
    if(!still)requestDraw();
  }
  function updateView(){
    const rect=contact.getBoundingClientRect();
    const wasVisible=visible;
    visible=rect.top<innerHeight && rect.bottom>0;
    if(!visible){intro=0;last=0;return}
    if(!wasVisible)last=0;
    scrollAmount=unit((innerHeight-rect.top)/Math.min(innerHeight,rect.height));
    const still=paused||reduced.matches;
    revealNodes.forEach((node,i)=>{
      const p=still||node.contains(document.activeElement)?1:tween(scrollAmount,.06+i*.078,.43+i*.09);
      node.style.opacity=p;
      node.style.translate='0 '+((1-p)*52)+'px';
      node.style.filter=p===1?'none':'blur('+((1-p)*6)+'px)';
      if(node===form)node.style.transform='perspective(1200px) rotateX('+((1-p)*12)+'deg)';
    });
    invite.style.setProperty('--twist',still?'0deg':scrollAmount*175+'deg');
    footer.style.setProperty('--rule',still?1:tween(scrollAmount,.7,1));
    requestDraw();
  }
  function burst(){
    flash=seconds;
    requestDraw();
  }
  function setPause(value){
    paused=value;
    if(paused)velocity=0;
    const label=paused?'Play globe':'Pause globe';
    pause.title=label;pause.setAttribute('aria-label',label);
    pause.querySelector('path').setAttribute('d',paused?'M7 5v14l11-7z':'M8 5v14M16 5v14');
    updateView();
  }
  function readAngle(){
    spin.setAttribute('aria-valuenow',Math.round((angle/DEG%360+360)%360)%360);
  }
  for(const area of [canvas,spin]){
    area.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      area.setPointerCapture(e.pointerId);
      dragging={id:e.pointerId,x:e.clientX,time:e.timeStamp};
      area.classList.add('held');velocity=0;
      burst();
    });
    area.addEventListener('pointermove',e=>{
      if(dragging?.id!==e.pointerId)return;
      const diff=(dragging.x-e.clientX)*2/radius;
      angle+=diff;
      velocity=Math.max(-2,Math.min(2,1000*diff/Math.max(8,e.timeStamp-dragging.time)));
      dragging.x=e.clientX;dragging.time=e.timeStamp;
      readAngle();requestDraw();
    });
    area.addEventListener('lostpointercapture',e=>{
      if(dragging?.id!==e.pointerId)return;
      if(e.timeStamp-dragging.time>90)velocity=0;
      dragging=null;area.classList.remove('held');
    });
  }
  spin.onfocus=readAngle;
  spin.onkeydown=e=>{
    const keys={ArrowRight:15,ArrowUp:15,ArrowLeft:-15,ArrowDown:-15};
    if(e.key==='Home')angle=0;
    else if(e.key==='End')angle=359*DEG;
    else if(keys[e.key])angle+=keys[e.key]*DEG;
    else return;
    e.preventDefault();velocity=0;readAngle();requestDraw();
  };
  pause.onclick=()=>setPause(!paused);
  reduced.addEventListener('change',()=>setPause(reduced.matches));
  document.addEventListener('visibilitychange',()=>{last=0;updateView()});
  window.addEventListener('scroll',updateView,{passive:true});
  const observer=new ResizeObserver(()=>{needsLayout=true;updateView()});
  observer.observe(contact);observer.observe(invite);observer.observe(form);
  setPause(paused);
})();
