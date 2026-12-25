(() => {
  const about=$('#about'), stage=$('.about-stage');
  const track=$('.ribbon-track'), skills=$('.skills'), pause=$('#pause-motion');
  // Preserve the accessible heading as a single phrase during the reveal.
  const heading=$('#profile h2');
  heading.setAttribute('aria-label',heading.textContent);
  const characters=[];
  for(const node of [...heading.childNodes]) {
    const group=document.createDocumentFragment();
    for(const char of node.textContent) {
      if(char===' '){group.append(' ');continue}
      const span=document.createElement('span');
      span.setAttribute('aria-hidden','true');
      span.textContent=char;
      group.append(span);
      characters.push(span);
    }
    if(node.nodeType===3)node.replaceWith(group);
    else node.replaceChildren(group);
  }
  const articles=[...about.querySelectorAll('article')];
  const links=[...about.querySelectorAll('.chapters-nav button')];
  const model=new Sculpture($('#sculpture'));
  let active=0, animation, shift=0, timestamp=0, width=0, position=0;
  let userPaused=reduced.matches;
  let previousPosition=0;
  let top=0,distance=0, frame=0, run=0;
  function measure() {
    top=about.offsetTop;
    distance=Math.max(1,about.offsetHeight-stage.offsetHeight);
    width=skills.getBoundingClientRect().width;
    if(width>0){
      const copies=Math.ceil(innerWidth/width)+1;
      while(track.children.length<copies){
        const copy=skills.cloneNode(true);
        copy.setAttribute('aria-hidden','true');
        track.append(copy);
      }
    }
    renderScroll();
  }
  function ticker(now) {
    run=0;
    const dt=Math.min(now-timestamp,50);
    timestamp=now;
    const visible=scrollY+innerHeight>top && scrollY<top+about.offsetHeight;
    if(!visible || !width)return;
    const paused=userPaused;
    if(!paused)shift=(shift+dt*.058+(position-previousPosition)*.31+width)%width;
    previousPosition=position;
    const offset=shift;
    track.style.transform='translate3d('+(-offset)+'px,0,0)';
    if(!paused)run=requestAnimationFrame(ticker);
  }
  function kick() {
    if(!run)run=requestAnimationFrame(ticker);
  }
  function setPaused(value) {
    userPaused=value;
    model.paused=value;
    model.wake();
    const label=value?'Play motion':'Pause motion';
    pause.setAttribute('aria-label',label);
    pause.title=label;
    pause.setAttribute('aria-pressed',String(value));
    pause.querySelector('path').setAttribute('d',value?'M7 4l12 8-12 8z':'M7 5h3v14H7zm7 0h3v14h-3z');
    kick();
  }
  function select(next) {
    if(active===next)return;
    const dir=next>active?1:-1;
    animation?.cancel();
    const previous=articles[active];
    previous.setAttribute('aria-hidden','true');
    links[active].removeAttribute('aria-current');
    active=next;
    const article=articles[next];
    article.removeAttribute('aria-hidden');
    links[next].setAttribute('aria-current','step');
    if(!reduced.matches){
      animation=article.animate([
        {opacity:.05,transform:'translateY('+(dir*32)+'px)',filter:'blur(6px)'},
        {opacity:1,transform:'translateY(0)',filter:'blur(0)'}
      ],{duration:470,easing:'cubic-bezier(.2,.7,.2,1)'});
    }
  }
  function renderScroll() {
    frame=0;
    const y=Math.max(0,scrollY);
    if(playing && y>6)finish();
    const enter=unit(y/top);
    const prog=unit((y-top)/distance);
    position=y;
    const next=Math.min(2,Math.floor(prog*2+.5));
    select(next);
    const slide=reduced.matches?1:tween(enter,.22,.94);
    const scene=reduced.matches ? active : 2*prog;
    if(enter<1 || !heading.dataset.entered) {
      characters.forEach((el,i)=>{
        const amount=reduced.matches ? 1:tween(enter,.27+i*.037,.64+i*.036);
        el.style.transform='translateY('+((1-amount)*82)+'%) rotate('+((amount-1)*13)+'deg)';
        el.style.opacity=amount;
      });
      heading.dataset.entered=enter===1?'yes':'';
    }
    stage.style.setProperty('--rise',((1-slide)*105)+'px');
    stage.style.setProperty('--visible',String(Math.min(1,slide*1.44)));
    stage.style.setProperty('--spin',((1-slide)*-128+scene*135)+'deg');
    hero.style.setProperty('--shade',reduced.matches?0:enter*.86);
    if(reduced.matches) {
      $("#cover").style.translate="none";
      $("#field").style.transform="none";
    } else {
      $('#cover').style.translate='0 '+(-enter*14)+'%';
      $('#field').style.transform='translateY('+(-enter*6)+'%) scale('+(1+enter*.115)+')';
    }
    hero.inert=enter>=.99;
    if(enter>.05 && field.pointer.over) {
      field.pointer.over=false;
      field.refresh();
    }
    model.update(active,1-slide,scene);
    kick();
  }
  function scrollToY(y) {
    window.scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'});
  }
  function goTo(i) {
    if(playing)finish();
    scrollToY(top+distance*i/2);
  }
  links.forEach((a,i)=>a.onclick=()=>goTo(i));
  $('#about-btn').onclick=$('#scroll-down').onclick=()=>{
    goTo(0);
    links[0].focus({preventScroll:true});
  };
  homeButton.addEventListener('return-home',()=>{
    hero.inert=false;
    viewPortrait(false);
    scrollToY(0);
    homeButton.focus({preventScroll:true});
  });
  hero.addEventListener('click',event=>{
    if(event.target.closest('#home-btn,.brand,#portrait-btn,#replay'))scrollToY(0);
  });
  pause.onclick=()=>setPaused(!userPaused);
  window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(renderScroll)},{passive:true});
  window.addEventListener('resize',measure);
  reduced.addEventListener('change',()=>{setPaused(reduced.matches);renderScroll()});
  document.fonts.ready.then(measure);
  setPaused(userPaused);
  measure();
})();
