(() => {
  const menu=$('#menu'), viewer=$('#viewer'), scrollBox=$('.viewer-scroll');
  const number=n=>String(n).padStart(2,'0');
  const wrap=(x,n)=>(x%n+n)%n;
  const motion=(el,keys,duration=500)=>{
    if (!reduced.matches) el.animate(keys,{duration,easing:'cubic-bezier(.16,.85,.28,1)'});
  };

  menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target)) menu.setAttribute('aria-expanded','false');
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){
      menu.setAttribute('aria-expanded','false');
      menu.focus();
    }
  });
  document.querySelectorAll('[data-jump]').forEach(button=>button.onclick=()=>{
    const target=document.getElementById(button.dataset.jump);
    if(target===hero) return homeButton.dispatchEvent(new Event('return-home'));
    target.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    target.querySelector('h2').focus({preventScroll:true});
  });

  // The dialog owns its own scroll area. The source ring stays frozen behind it.
  let current, index, opener;
  const poster=$('.poster'), caption=$('.caption'),workflow=$('.workflow');
  const workflowButton=$('.see-steps');
  const original=$('#original'), stage=$('.image-stage'), zoom=$('.image-zoom');
  const fullImage=zoom.querySelector('img'), toggle=$('.toggle-zoom'), swap=$('.switch-image');
  let attachments=[], selected=0, enlarged=false;
  function sizeImage(large=false,x=.5,y=.5){
    if(!original.open || !fullImage.naturalWidth)return;
    const ratio=fullImage.naturalWidth/fullImage.naturalHeight;
    const width=Math.min(stage.clientWidth,stage.clientHeight*ratio);
    enlarged=large;
    const size=large?Math.max(width*2,Math.min(fullImage.naturalWidth*1.3,width*3)):width;
    zoom.style.width=size+'px';
    zoom.style.height=size/ratio+'px';
    zoom.classList.toggle('enlarged',large);
    toggle.textContent=large?'−  Zoom out':'+  Zoom in';
    zoom.setAttribute('aria-label',(large?'Zoom out of ':'Zoom in on ')+attachments[selected].name);
    stage.scrollLeft=size*x-stage.clientWidth/2;
    stage.scrollTop=size/ratio*y-stage.clientHeight/2;
  }
  function changeZoom(event){
    const before=zoom.getBoundingClientRect();
    const point=event.currentTarget===zoom && event.detail>0;
    sizeImage(!enlarged,point?(event.clientX-before.x)/before.width:.5,
      point?(event.clientY-before.y)/before.height:.5);
    const after=zoom.getBoundingClientRect();
    motion(fullImage,[
      {transformOrigin:'0 0',transform:'translate('+(before.x-after.x)+'px,'+(before.y-after.y)+'px) scale('+before.width/after.width+')'},
      {transformOrigin:'0 0',transform:'none'}
    ],360);
  }
  function showOriginal(n){
    selected=n;
    const media=attachments[n];
    $('#original-title').textContent=media.name;
    swap.hidden=attachments.length<2;
    swap.textContent=attachments[1-n]?.name || '';
    fullImage.alt=media.alt;
    fullImage.src=media.url;
    if(!original.open)original.showModal();
    sizeImage();
    motion(fullImage,[{opacity:0,transform:'scale(.91)'},{opacity:1,transform:'none'}],350);
  }
  fullImage.onload=()=>sizeImage();
  zoom.onclick=toggle.onclick=changeZoom;
  swap.onclick=()=>showOriginal(1-selected);
  $('.close-image').onclick=()=>original.close();
  stage.onclick=e=>{if(e.target===stage)original.close()};
  original.onkeydown=e=>{
    if(!swap.hidden && !enlarged && ['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      swap.click();
    }
  };
  new ResizeObserver(()=>{if(original.open)sizeImage(enlarged)}).observe(stage);

  function displayPoster(item){
    attachments=[];
    poster.classList.toggle('documents',!!item.facts);
    if(!item.facts){
      const image=new Image();
      image.alt='';
      image.src=item.image;
      poster.replaceChildren(image);
      return;
    }
    attachments.push({name:'Certificate',url:item.image,alt:item.imageAlt});
    if(item.photo)attachments.push({name:'Team photo',url:item.photo,alt:item.photoAlt});
    poster.replaceChildren(...attachments.map((media,n)=>{
      const button=document.createElement('button'),image=new Image(),label=document.createElement('span');
      button.className=n?'photo-link':'certificate-link';
      button.setAttribute('aria-haspopup','dialog');
      button.setAttribute('aria-label','View '+media.name.toLowerCase()+' full screen');
      image.src=media.url;
      image.alt=media.alt;
      label.textContent='View '+media.name.toLowerCase();
      label.append($('#showcase .open svg').cloneNode(true));
      button.append(image,label);
      button.onclick=()=>showOriginal(n);
      return button;
    }));
  }
  workflowButton.onclick=()=>scrollBox.scrollTo({
    top:workflowButton.dataset.end==='true'?0:scrollBox.scrollHeight,
    behavior:reduced.matches?'instant':'smooth'
  });
  function preview(deck,i,source){
    const dir=i-index<0?-1:1;
    current=deck;
    index=wrap(i,deck.items.length);
    const item=deck.items[index];
    $('#viewer .eyebrow').textContent=deck.heading;
    $('#item-title').textContent=item.title;
    const concept=deck.items===projectCards && !item.facts;
    $('.category').textContent=concept?'Project concept · '+item.category:item.category;
    $('.lead').textContent=item.lead;
    $('.details').textContent=item.detail;
    displayPoster(item);
    $('.tags').replaceChildren(...item.tags.map(label=>{
      const span=document.createElement('span');
      span.textContent=label;
      return span;
    }));
    const facts=$('.award-facts');
    facts.hidden=!item.facts;
    facts.replaceChildren(...(item.facts||[]).map(([label,value])=>{
      const group=document.createElement('div');
      const term=document.createElement('dt'),description=document.createElement('dd');
      term.textContent=label;
      description.textContent=value;
      group.append(term,description);
      return group;
    }));
    workflow.hidden=workflowButton.hidden=!!item.facts;
    workflow.replaceChildren(...(item.steps||[]).map((line,j)=>{
      const row=document.createElement('li');
      const label=document.createElement('span');
      label.textContent=number(j+1);
      row.append(label,line);
      return row;
    }));
    $('.viewer-foot span').textContent=number(index+1)+' / '+number(deck.items.length);
    if(source){
      opener=source;
      viewer.showModal();
      motion(viewer,[{backgroundColor:'#02020500'},{backgroundColor:'#020205'}],400);
    }
    scrollBox.scrollTop=0;
    parallax();
    if(source){
      const a=source.getBoundingClientRect(),b=poster.getBoundingClientRect();
      const dx=a.x+a.width/2-b.x-b.width/2,dy=a.y+a.height/2-b.y-b.height/2;
      motion(poster,[{transform:'translate('+dx+'px,'+dy+'px) scale('+Math.min(1,a.width/b.width)+')'},{transform:'none'}],690);
    }else{
      motion(poster,[{opacity:0,transform:'translateX('+dir*12+'%) scale(.94)'},{opacity:1,transform:'none'}]);
    }
    [...caption.children].forEach((child,j)=>motion(child,[
      {opacity:0,transform:'translateY(32px)'},{opacity:0,transform:'translateY(32px)',offset:.1+j*.055},
      {opacity:1,transform:'none'}
    ],630+j*50));
  }
  function parallax(){
    const amount=reduced.matches?0:unit(scrollBox.scrollTop/Math.max(1,poster.offsetHeight));
    if(!attachments.length)poster.firstElementChild.style.transform='translateY('+amount*6+'%) scale('+(1+amount*.13)+')';
    const remaining=scrollBox.scrollHeight-scrollBox.scrollTop-scrollBox.clientHeight;
    const show=unit(1-remaining/Math.max(1,workflow.offsetHeight));
    scrollBox.style.setProperty('--fade',Math.min(48,scrollBox.scrollTop)+'px');
    if(workflowButton.dataset.end!==String(remaining<6)){
      workflowButton.dataset.end=String(remaining<6);
      workflowButton.firstChild.nodeValue=remaining<6?'Overview ':'Workflow ';
      workflowButton.lastElementChild.textContent=remaining<6?'↑':'↓';
    }
    [...workflow.children].forEach((el,j)=>{
      const progress=reduced.matches?1:tween(show,j*.19,.48+j*.19);
      el.style.transform='translateY('+(1-progress)*28+'px)';
      el.style.opacity=progress;
    });
  }
  scrollBox.addEventListener('scroll',parallax,{passive:true});
  new ResizeObserver(()=>{if(viewer.open)parallax()}).observe(scrollBox);
  $('.close-card').onclick=()=>viewer.close();
  $('.before').onclick=()=>preview(current,index-1);
  $('.after').onclick=()=>preview(current,index+1);
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      preview(current,index+(e.key==='ArrowRight'?1:-1));
    }
  });
  viewer.addEventListener('close',()=>{
    opener.focus({preventScroll:true});
    current.resume();
    current=null;
  });

  function makeDeck(id,items){
    const section=document.getElementById(id);
    const find=s=>section.querySelector(s);
    const stage=find('.gallery-stage'), orbit=find('.orbit');
    const controls=$('#controls').content.cloneNode(true);
    find('.gallery-head').append(controls.querySelector('.redeal'));
    find('.gallery-foot').append(controls);
    const pause=find('.pause');
    const deck={items,heading:find('h2').textContent.replace(/\.$/,''),resume(){
      hold=performance.now()+2200;
      wake();
    }};
    // Repeat complete sets around the circumference, presenting one continuous strip.
    let count=Math.ceil(16/items.length)*items.length;
    if(count%2)count*=2;
    const step=2*Math.PI/count;
    const tiles=Array.from({length:count},(_,i)=>{
      const j=wrap(count/2-i,items.length),item=items[j],tile=document.createElement('button');
      tile.className='tile';
      if(item.facts)tile.classList.add('award-tile');
      tile.setAttribute('aria-label','Preview '+item.title);
      tile.setAttribute('aria-haspopup','dialog');
      tile.innerHTML='<span class="tile-face"><img alt="" draggable="false"><b></b><span class="open"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></span><small></small><strong></strong></span>';
      if(item.photo)tile.classList.add('photo-tile');
      tile.querySelector('img').src=item.photo || item.image;
      tile.querySelector('b').textContent=number(j+1);
      tile.querySelector('small').textContent=item.category;
      tile.querySelector('strong').textContent=item.title;
      tile.onclick=e=>{
        if(!blocked || !e.detail) preview(deck,j,tile);
      };
      orbit.append(tile);
      return tile;
    });
    let width,height,top,travel,lens,small;
    let paused=reduced.matches,frame=0,last=0,hold=0,hover=false;
    let replayAt=0,drag=null,blocked=false,elapsed=0,active=false,offset=0,position=0,progress=0;
    function measure(){
      width=stage.clientWidth;height=stage.clientHeight;
      top=section.offsetTop;travel=Math.max(1,section.offsetHeight-height);
      small=width<=height;
      lens=small?Math.min(width*1.87,height*.95):Math.min(width*.45,height*.96);
      wake();
    }
    function wake(){
      if(!frame)frame=requestAnimationFrame(draw);
    }
    function draw(now){
      frame=0;
      const dt=last?Math.min(.18,(now-last)/1000):.016;
      last=now;
      if(viewer.open||document.hidden)return;
      const distance=scrollY-top;
      const visible=distance>-innerHeight && distance<travel+height;
      if(!visible){
        if(distance<=-innerHeight) {active=false;elapsed=replayAt=0;offset=position=0}
        return;
      }
      // With reduced motion there is no pinned scroll range. Keep the
      // selected card steady while the visitor scrolls past the gallery.
      progress=reduced.matches?0:unit(distance/travel);
      if(distance>-height*.48)active=true;
      if(!active)return;
      if(reduced.matches)elapsed=4;
      else elapsed=Math.max(elapsed+dt,3.32*tween(Math.abs(progress-replayAt),0,.32));
      // Deal, briefly hold the completed ring, then move through its centre.
      const zoom=tween(elapsed,1.95,3.32);
      const sky=tween(elapsed,1.52,2.85);
      const turning=!paused && !hover && !drag && now>hold && zoom===1 &&
        distance>-height*.4 && distance<travel+height*.45;
      if(turning)offset+=dt*.31;
      const goal=offset+progress*(items.length-1);
      position=mix(position,goal,(drag||reduced.matches)?1:1-Math.exp(-dt*10));
      const theta=mix(2.72+.47*tween(elapsed,0,1.96),Math.PI,zoom)-position*step;
      const start=Math.min(width*.342,height*.377);
      const radius=mix(start,lens*1.16,zoom);
      const f=mix(start*3.15,lens,zoom);
      const pitch=(1-zoom)*-.42,roll=(1-zoom)*-.34;
      const scale=2*Math.tan(step/2)*radius*.89/360;
      const advance=f*zoom;
      stage.style.setProperty('--sky',sky);
      stage.style.setProperty('--depth',1+(1-sky)*.38+progress*.13);
      for(let i=0;i<count;i++){
        const tile=tiles[i];
        const reveal=tween(elapsed,i*1.56/count,i*1.56/count+.36);
        const rot=theta-i*step+.36*(1-reveal);
        const cos=Math.cos(rot),sin=Math.sin(rot);
        const depth=f-advance+radius*cos*Math.cos(pitch);
        // Cull planes behind the camera, and those beyond the viewport.
        const outside=zoom===1 && (cos<=0 || Math.abs(sin)*f>(width*.5*cos+f*.26));
        if(!reveal || depth<radius*.19 || outside){
          tile.style.visibility='hidden';
          tile.tabIndex=-1;
          continue;
        }
        const face=cos*(f-advance)*Math.cos(pitch)+radius;
        const flip=face<0?-1:1;
        const size=scale*(.36+.64*reveal);
        tile.style.visibility='visible';
        tile.style.opacity=reveal*(1-tween(radius*.19/depth,.58,1));
        tile.style.zIndex=Math.round(10000-depth);
        tile.tabIndex=cos>=Math.cos(step/2)?0:-1;
        tile.style.transform='perspective('+f+'px) translateZ('+advance+'px) rotateZ('+roll+'rad) rotateX('+pitch+'rad) rotateY('+(-rot)+'rad) translateZ('+(-radius)+'px) scale('+flip*size+','+size+')';
      }
      if(zoom<1||Math.abs(goal-position)>.001||turning||now<=hold)wake();
    }
    function setPause(value){
      paused=value;
      const label=paused?'Play rotation':'Pause rotation';
      pause.setAttribute('aria-label',label);
      pause.title=label;
      pause.querySelector('path').setAttribute('d',paused?'M7 5v14l11-7z':'M8 5v14m8-14v14');
      wake();
    }
    function move(dir){
      elapsed=4;active=true;
      const target=Math.round(offset+progress*(items.length-1))+dir;
      offset=target-progress*(items.length-1);
      hold=performance.now()+3400;
      wake();
      return target;
    }
    pause.onclick=()=>{hold=0;setPause(!paused)};
    find('.prev').onclick=()=>move(-1);
    find('.next').onclick=()=>move(1);
    find('.redeal').onclick=()=>{
      elapsed=0;active=true;hold=0;replayAt=progress;
      offset=-progress*(items.length-1);position=0;
      wake();
    };
    section.addEventListener('keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        const dir=e.key==='ArrowRight'?1:-1;
        const target=move(dir);
        if(orbit.contains(e.target)){
          const next=tiles[wrap(count/2-target,count)];
          next.focus({preventScroll:true});
        }
      }
    });
    orbit.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))setPause(true)});
    orbit.addEventListener('pointerover',e=>{
      hover=e.pointerType==='mouse'&&!!e.target.closest('.tile');
      wake();
    });
    orbit.addEventListener('pointerleave',()=>{hover=false;wake()});
    orbit.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      blocked=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:position};
    });
    orbit.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!blocked){
        if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
        blocked=true;
        orbit.setPointerCapture(e.pointerId);
        orbit.classList.add('dragging');
        elapsed=4;
      }
      offset=drag.base-dx/(step*lens)-progress*(items.length-1);
      wake();
    });
    function release(e){
      if(!drag||e.pointerId!==drag.id)return;
      if(blocked && e.type!=='pointercancel'){
        const delta=(drag.x-e.clientX)/(step*lens);
        const target=Math.abs(e.clientX-drag.x)>42 && Math.abs(delta)<1?
          Math.round(drag.base)+Math.sign(delta):drag.base+delta;
        offset=Math.round(target)-progress*(items.length-1);
        hold=performance.now()+2600;
      }
      drag=null;
      orbit.classList.remove('dragging');
      wake();
    }
    window.addEventListener('pointerup',release);
    window.addEventListener('pointercancel',release);
    window.addEventListener('scroll',wake,{passive:true});
    window.addEventListener('resize',measure);
    document.addEventListener('visibilitychange',wake);
    reduced.addEventListener('change',()=>{setPause(reduced.matches);measure()});
    setPause(paused);
    measure();
  }
  makeDeck('showcase',projectCards);
  makeDeck('skills',skillCards);
})();
