const $ = selector => document.querySelector(selector);
const hero = $('#home'), header = $('header'), word = $('#word'), spark = $('#spark');
const hand = $('#hand'), dot = $('#dot'), light = $('#light'), role = $('#role');
const homeButton = $('#home-btn'), portraitButton = $('#portrait-btn'), skip = $('#skip');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const field = new ParticlePortrait($('#field'), $('#source'), reduced);
const mix = (a,b,t) => a + (b-a)*t;
const unit = x => Math.max(0, Math.min(1,x));
const ease = x => x*x*(3-2*x);
const tween = (t,a,b) => ease(unit((t-a)/(b-a)));
const back = x => 1 + 2.3*(x-1)**3 + 1.3*(x-1)**2;
const set = (node,props) => { for (const key in props) node.setAttribute(key,props[key]) };
const nameText = "AKSHAY";
const kern = {AK:28,KS:7,SH:40,HA:29,AY:-127};
const letters = [...nameText].map(() => {
  const node = document.createElementNS(word.namespaceURI,'path');
  word.append(node);
  return node;
});
function layout(text) {
  let x=0;
  const glyphs=[...text].map((c,i) => {
    const width=shapes[c][0];
    const center=x+width/2;
    x+=width+(kern[text.slice(i,i+2)] ?? 0);
    return {center,width};
  });
  for (const g of glyphs) g.center-=x/2;
  return {glyphs,width:x};
}
const nameLayout=layout(nameText);
let w,h,scale,landingScale,landingY,started,playing=false,request,focus=false;
const end=6.55;
function resize() {
  w=hero.clientWidth;
  h=hero.clientHeight;
  const tall=unit((1.26-w/h)/.72);
  landingScale=Math.min(w*(.841+.07*tall)/nameLayout.width, h*.228/702);
  scale=landingScale*.75;
  const cap=702*landingScale;
  landingY=h*(.62+.037*tall)+cap/2;
  const titleWidth=nameLayout.width*landingScale;
  const roleSize=Math.max(19,Math.min(titleWidth*.035, h*.046));
  const gap=Math.min(h*.029,Math.max(12,cap*.15));
  Object.assign(role.style,{
    left:(w-titleWidth)/2+titleWidth*.009+'px',
    top:landingY+cap/2+gap+'px', fontSize:roleSize+'px'
  });
  field.resize(w,h,landingY-cap/2);
  render(playing ? Math.max(0,(performance.now()-started)/1000) : end);
}
function drawGlyph(i,c,x,y,s,angle=0,sx=1) {
  const node=letters[i];
  if (!c || sx<.002 || s<=0) {node.style.display='none';return}
  node.style.display='';
  if (node.dataset.letter!==c) {
    node.setAttribute('d',shapes[c][1]);
    node.dataset.letter=c;
  }
  node.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${s*sx} ${s}) translate(${-shapes[c][0]/2} -351)`);
}
function drawName(t) {
  // The left stem of H lands exactly where the hand comes to rest.
  const pivot=nameLayout.glyphs[3].center - shapes.H[0]/2 + 85.5;
  const align=tween(t,1.95,2.5);
  const px=w/2 + pivot*scale*align;
  const py=h/2 + 579*scale;
  const rotation=-68*tween(t,.95,1.40)+131*tween(t,1.4,1.94)-67*tween(t,1.94,2.29)+4*tween(t,2.29,2.49);
  const fall=unit((t-.47)/.42);
  const bounce=fall<1 ? -(1-fall*fall)*h*.66/scale : -65*Math.sin(Math.PI*unit((t-.89)/.18));
  spark.style.opacity=tween(t,0,.12);
  set(spark,{transform:`translate(${px} ${py}) scale(${scale})`});
  set(hand,{transform:`rotate(${rotation}) translate(0 ${bounce})`,opacity:tween(t,.47,.58)*(1-tween(t,2.31,2.44))});
  const pulse=Math.exp(-(((t-.2)/.17)**2))+Math.exp(-(((t-.89)/.09)**2));
  set(light,{r:940+350*pulse,opacity:(.32+.66*pulse)*(1-tween(t,1.9,2.35))});
  set(dot,{r:112*back(unit(t/.27))*(1-tween(t,2.23,2.46))*(1+pulse*.1)});
  const delays=[1.29,1.35,1.46,2.08,1.78,1.89];
  letters.forEach((node,i)=>{
    const u=unit((t-delays[i])/(i===3?.38:.54));
    const g=nameLayout.glyphs[i], side=i<3?-1:1;
    const x=mix(side*880,g.center-pivot,back(u));
    const y=-579-(1-u)*440-380*Math.sin(Math.PI*u);
    if(i===3) {
      drawGlyph(i,'H',px+scale*218.5*u,h/2,scale,0,tween(u,0,1));
    } else {
      drawGlyph(i,nameText[i],px+x*scale,py+y*scale,scale*back(u),-side*(1-u)**2*132);
    }
  });
}
function render(t) {
  const descend=tween(t,4.12,5.04);
  const y=mix(h*.5,landingY,descend);
  if(t<2.58) drawName(t);
  else {
    spark.style.opacity=0;
    // Grow the assembled name into the landing title without swapping glyphs.
    const size=mix(scale,landingScale,tween(t,3.04,4.36));
    nameLayout.glyphs.forEach(({center},i)=>{
      const lift=Math.sin(Math.PI*tween(t,3.04+i*.10,3.76+i*.10));
      drawGlyph(i,nameText[i],w*.5+center*size,y-55*size*lift,size);
    });
  }
  role.style.opacity=tween(t,4.2,4.78);
  role.style.transform='translateY('+(y-landingY+14*(1-descend))+'px)';
  const reveal=tween(t,5.08,5.78);
  header.inert=reveal===0;
  header.style.opacity=reveal;
  header.style.transform='translateY('+((reveal-1)*18)+'px)';
  field.reveal(tween(t,4.56,4.97),unit((t-4.85)/1.60));
}
function finish() {
  if(!playing) return;
  cancelAnimationFrame(request);
  playing=false;
  const moveFocus=document.activeElement===skip;
  skip.hidden=true;
  $("#scroll-down").hidden=false;
  header.inert=false;
  render(end);
  field.settle();
  if(moveFocus) homeButton.focus({preventScroll:true});
}
function tick(now) {
  const t=Math.max(0,(now-started)/1000);
  if(t>=end) return finish();
  render(t);
  request=requestAnimationFrame(tick);
}
function viewPortrait(on) {
  if(focus===on) return;
  focus=on;
  hero.classList.toggle('focus',on);
  const current=on?portraitButton:homeButton;
  (on?homeButton:portraitButton).removeAttribute('aria-current');
  current.setAttribute('aria-current','page');
  field.focus(on);
}
function play() {
  if(playing) return;
  viewPortrait(false);
  field.reset();
  started=performance.now();
  playing=true;
  header.inert=true;
  skip.hidden=false;
  $("#scroll-down").hidden=true;
  tick(started);
}
homeButton.onclick=$('.brand').onclick=()=>viewPortrait(false);
portraitButton.onclick=()=>viewPortrait(true);
$('#replay').onclick=play;
skip.onclick=finish;
// Browser download events don't report whether a preview allowed the save.
const downloadResume=$('.resume-download'), resumeHelp=$('#resume-help');
const openResume=resumeHelp.querySelector('a');
const resumeFile=new URL(downloadResume.href);
// Embedded previews may only allow downloads from an independent browser tab.
if(window.self!==window.top && ['http:','https:'].includes(resumeFile.protocol)){
  downloadResume.href='resume.html';
  downloadResume.target='_blank';
  downloadResume.rel='noopener';
  downloadResume.removeAttribute('download');
}
function closeResumeHelp(){
  resumeHelp.hidden=true;
  downloadResume.setAttribute('aria-expanded','false');
}
downloadResume.addEventListener('click',()=>{
  if(!openResume.href){
    const url=new URL(resumeFile);
    if(url.protocol==='data:'){
      // Standalone HTML embeds the PDF. Browsers block top-level data URLs.
      const bytes=Uint8Array.from(atob(url.href.split(',')[1]),c=>c.charCodeAt(0));
      openResume.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    }else{
      if(url.protocol!=='file:')url.searchParams.set('view','1');
      openResume.href=url.href;
    }
  }
  resumeHelp.hidden=false;
  downloadResume.setAttribute('aria-expanded','true');
});
resumeHelp.querySelector('button').onclick=()=>{
  closeResumeHelp();
  downloadResume.focus({preventScroll:true});
};
document.addEventListener('click',e=>{
  if(!resumeHelp.hidden && !e.target.closest('.resume-download,#resume-help'))closeResumeHelp();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !resumeHelp.hidden){
    closeResumeHelp();
    downloadResume.focus({preventScroll:true});
    return;
  }
  if (playing && ['Escape',' '].includes(e.key)) {e.preventDefault();finish()}
  else if(e.key==='Escape') viewPortrait(false);
});
reduced.addEventListener('change',()=>{ if(reduced.matches) finish();field.refresh() });
window.addEventListener('resize',resize);
resize();
if(reduced.matches) { playing=true;finish() }
else play();
