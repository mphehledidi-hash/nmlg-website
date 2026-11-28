window.addEventListener('DOMContentLoaded',()=>{
 const $=(s)=>document.querySelector(s), $$=(s)=>Array.from(document.querySelectorAll(s));
 const nav=$('.nav'), progress=$('.progress'), menu=$('.mobile-menu'), toggle=$('.menu-toggle'), shade=$('.menu-shade'), navlinks=$('.navlinks'), indicator=$('.nav-indicator'), links=$$('.navlinks a');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(pointer: fine)');
 let locomotiveScroll=null, fallbackScroll=null;

 // A lightweight on-demand wheel controller only when Locomotive is unavailable.
 function makeFallbackScroll(){
  let target=window.scrollY, value=target, raf=0, stopped=false, stamp=0;
  function cancel(){if(raf)cancelAnimationFrame(raf);raf=0;target=value=window.scrollY;stamp=0;}
  function tick(t){
   raf=0;if(stopped||reduced.matches){cancel();return;}
   const elapsed=stamp?Math.min(50,t-stamp):16.67;stamp=t;
   value+=(target-value)*(1-Math.pow(0.84,elapsed/16.67));
   if(Math.abs(target-value)<.5)value=target;
   window.scrollTo(0,value);
   if(value!==target)raf=requestAnimationFrame(tick);else stamp=0;
  }
  function go(y){if(!raf)value=window.scrollY;target=Math.max(0,Math.min(y,Math.max(0,document.documentElement.scrollHeight-innerHeight)));if(!raf){stamp=0;raf=requestAnimationFrame(tick);}}
  function wheel(e){
   if(stopped||reduced.matches||e.ctrlKey||e.shiftKey||!e.cancelable||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.target.closest?.('textarea,select,input,[data-lenis-prevent]'))return;
   if(!e.deltaY)return;
   e.preventDefault();if(!raf)target=window.scrollY;
   go(target+e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1));
  }
  window.addEventListener('wheel',wheel,{passive:false});
  window.addEventListener('pointerdown',cancel,{passive:true});
  window.addEventListener('keydown',cancel);
  return {scrollTo:go,stop(){stopped=true;cancel();},start(){stopped=false;cancel();},destroy(){cancel();window.removeEventListener('wheel',wheel);window.removeEventListener('pointerdown',cancel);window.removeEventListener('keydown',cancel);}};
 }
 function configureScroll(){
  if(locomotiveScroll){locomotiveScroll.destroy();locomotiveScroll=null;}
  if(fallbackScroll){fallbackScroll.destroy();fallbackScroll=null;}
  document.documentElement.dataset.scrollEngine='native';
  if(reduced.matches||!fine.matches)return;
  try{
   if(typeof window.LocomotiveScroll==='function'){
    locomotiveScroll=new window.LocomotiveScroll({lenisOptions:{lerp:0.105,smoothWheel:true,syncTouch:false,wheelMultiplier:1,anchors:false}});
    if(typeof locomotiveScroll.scrollTo!=='function'){locomotiveScroll.destroy?.();locomotiveScroll=null;throw new Error('Invalid Locomotive instance');}
    document.documentElement.dataset.scrollEngine='locomotive';
   }
  }catch(error){console.warn('Locomotive Scroll initialization failed; using local controller.',error);locomotiveScroll=null;}
  if(!locomotiveScroll){fallbackScroll=makeFallbackScroll();document.documentElement.dataset.scrollEngine='local';}
  if(menuOpen)(locomotiveScroll||fallbackScroll)?.stop();
 }
 let menuOpen=false, active='', hoverLink=null, sections=[], maxScroll=0, vh=innerHeight, lastY=-1, frame=0, measureFrame=0, navMetrics=new Map(), navScrolled=null, motionLayers=[], heroBounds=null, visualBounds=null, galleryIndex=0, galleryOverride=false;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

 const motionSpec=[
  ['.hero-photo','.hero-stage','heroPhoto'],['.hero-content','.hero-stage','heroText'],['.hero-frame','.hero-stage','heroFrame'],['.hero-orbit','.hero-stage','orbit'],
  ['.firm-visual-photo','.firm-visual','firmPhoto'],['.firm-visual-secondary','.firm-visual','firmPanel'],['.firm-visual-secondary img','.firm-visual','firmImage'],
  ['.manifesto-bg','.manifesto-stage','manifesto'],['.manifesto-inner','.manifesto-stage','manifestoText'],
  ['.poster-bigword','.poster-person','posterWord']
 ];
 function cacheMotion(y){
  motionLayers=[];
  for(const [selector,ancestor,kind] of motionSpec){
   for(const el of $$(selector)){
    const parent=el.closest(ancestor)||$(ancestor);if(!parent)continue;
    const rect=parent.getBoundingClientRect();
    motionLayers.push({el,kind,top:rect.top+y,h:rect.height,reverse:parent.classList.contains('poster-reverse'),last:''});
   }
  }
  const visual=$('.firm-visual');
  if(visual){const r=visual.getBoundingClientRect();visualBounds={top:r.top+y,h:r.height};}
 }
 function setGallery(index,manual=false){
  const slides=$$('.visual-slide');if(!slides.length)return;
  if(manual)galleryOverride=true;
  index=(index+slides.length)%slides.length;
  galleryIndex=index;
  slides.forEach((s,i)=>s.classList.toggle('is-current',i===index));
  const label=$('.visual-count');if(label)label.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  const caption=$('.visual-caption');if(caption)caption.textContent=index===0?'01 / STRUCTURE':'02 / PRINCIPLE';
 }
 function paintMotion(y){
  if(reduced.matches){
   motionLayers.forEach(m=>{if(m.last){m.el.style.transform='';m.last='';}});
   return;
  }
  const strength=innerWidth<=700?.45:1;
  for(const m of motionLayers){
   if(y+vh<m.top-50||y>m.top+m.h+50)continue;
   const p=clamp((y+vh-m.top)/(m.h+vh),0,1), q=p*2-1;
   const hero=clamp((y-m.top)/Math.max(vh*.6,m.h-vh),0,1);
   let transform='';
   switch(m.kind){
    case 'heroPhoto':transform='translate3d(0,'+(hero*100*strength).toFixed(1)+'px,0) scale('+(1.045+hero*.09).toFixed(3)+')';break;
    case 'heroText':transform='translate3d(0,'+(-hero*55*strength).toFixed(1)+'px,0)';break;
    case 'heroFrame':transform='translate3d(0,'+(hero*36*strength).toFixed(1)+'px,0)';break;
    case 'orbit':transform='rotate('+(hero*190-15).toFixed(1)+'deg)';break;
    case 'firmPhoto':transform='translate3d(0,'+(q*70*strength).toFixed(1)+'px,0) scale(1.05)';break;
    case 'firmPanel':transform='translate3d(0,'+(-q*42*strength).toFixed(1)+'px,0)';break;
    case 'firmImage':transform='translate3d(0,'+(q*36*strength).toFixed(1)+'px,0)';break;
    case 'manifesto':transform='translate3d(0,'+(q*85*strength).toFixed(1)+'px,0) scale(1.05)';break;
    case 'manifestoText':transform='translate3d(0,'+(-q*22*strength).toFixed(1)+'px,0)';break;
    case 'posterWord':transform='translate3d('+((m.reverse?-1:1)*q*72*strength).toFixed(1)+'px,-50%,0)';break;
   }
   if(transform&&transform!==m.last){m.el.style.transform=transform;m.last=transform;}
  }
  if(visualBounds&&!galleryOverride&&y+vh>visualBounds.top&&y<visualBounds.top+visualBounds.h){
   const p=clamp((y+vh-visualBounds.top)/(visualBounds.h+vh),0,1), next=p>.57?1:0;
   if(next!==galleryIndex)setGallery(next);
  }
 }
 $('.visual-prev')?.addEventListener('click',()=>setGallery(galleryIndex-1,true));
 $('.visual-next')?.addEventListener('click',()=>setGallery(galleryIndex+1,true));

 function movePill(){const a=hoverLink||links.find(el=>el.getAttribute('href')===active), m=navMetrics.get(a);links.forEach(el=>el.classList.toggle('pill-lit',el===a&&!!m));indicator.classList.toggle('visible',!!m);if(m){indicator.style.width=m.w+'px';indicator.style.transform=`translate3d(${m.x}px,0,0)`;}}
 function mark(id){if(id===active)return;active=id;[...links,...$$('.mobile-menu a'),...$$('.chapter-rail a')].forEach(a=>{if(a.getAttribute('href')===id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});movePill();}
 function measure(){measureFrame=0;vh=innerHeight;const y=scrollY;maxScroll=Math.max(0,document.documentElement.scrollHeight-vh);sections=['home','about','practice','people','contact'].map(id=>({id:'#'+id,top:id==='home'?0:$('#'+id).getBoundingClientRect().top+y}));navMetrics=new Map(links.filter(a=>a.offsetWidth>0).map(a=>[a,{x:a.offsetLeft,w:a.offsetWidth}]));movePill();cacheMotion(y);lastY=-1;schedule();}
 function scheduleMeasure(){if(!measureFrame)measureFrame=requestAnimationFrame(measure);}
 function render(){frame=0;const y=scrollY;if(y===lastY)return;lastY=y;const scrolled=y>45;if(scrolled!==navScrolled){nav.classList.toggle('scrolled',scrolled);navScrolled=scrolled;}progress.style.transform=`scaleX(${maxScroll?clamp(y/maxScroll,0,1):0})`;let id='#home';for(const s of sections){if(y+vh*.32>=s.top)id=s.id;}if(maxScroll>0&&y>=maxScroll-4)id='#contact';mark(id);paintMotion(y);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',()=>{if(innerWidth>1000&&menuOpen)setMenu(false);scheduleMeasure();},{passive:true});
 reduced.addEventListener('change',()=>{configureScroll();scheduleMeasure();if(reduced.matches){$('.reveal').forEach(el=>el.classList.add('revealed'));$('.kinetic-title').forEach(el=>el.classList.add('kinetic-in'));$('.poster-person').forEach(el=>el.classList.add('row-in'));}});
 fine.addEventListener('change',configureScroll);
 if('ResizeObserver'in window)new ResizeObserver(scheduleMeasure).observe(document.querySelector('main'));if(document.fonts)document.fonts.ready.then(scheduleMeasure);
 links.forEach(a=>{a.addEventListener('pointerenter',()=>{hoverLink=a;movePill();});a.addEventListener('focus',()=>{hoverLink=a;movePill();});a.addEventListener('blur',()=>{hoverLink=null;movePill();});});navlinks.addEventListener('pointerleave',()=>{hoverLink=null;movePill();});
 function setMenu(open,restoreFocus=false){menuOpen=open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu');menu.classList.toggle('open',open);shade.classList.toggle('open',open);menu.inert=!open;$('main').inert=open;$('.footer').inert=open;$('.chapter-rail').inert=open;document.body.style.overflow=open?'hidden':'';const engine=locomotiveScroll||fallbackScroll;if(engine){if(open)engine.stop();else engine.start();}if(open)menu.querySelector('a')?.focus({preventScroll:true});if(restoreFocus)toggle.focus({preventScroll:true});}
 toggle.addEventListener('click',()=>setMenu(!menuOpen));shade.addEventListener('click',()=>setMenu(false,true));window.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen)setMenu(false,true);if(e.key==='Tab'&&menuOpen){const items=[toggle,...menu.querySelectorAll('a')],i=items.indexOf(document.activeElement);if((e.shiftKey&&i===0)||(!e.shiftKey&&i===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0].focus();}}});
 $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const href=a.getAttribute('href'),target=document.getElementById(href.slice(1));if(!target)return;e.preventDefault();if(menuOpen)setMenu(false);if(a.dataset.area)$('#subject').value=a.dataset.area;if(a.hasAttribute('data-practice-jump')&&target.tagName==='DETAILS'){services.forEach(s=>{s.open=s===target;});scheduleMeasure();}const y=href==='#home'||href==='#main'?0:Math.max(0,target.getBoundingClientRect().top+window.scrollY-90);if(locomotiveScroll){locomotiveScroll.scrollTo(y,{lerp:0.10,lock:false});}else if(fallbackScroll){fallbackScroll.scrollTo(y);}else{window.scrollTo({top:y,behavior:reduced.matches?'auto':'smooth'});}history.replaceState(null,'',href);if(href==='#main'){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}}));
 const services=$$('.service'),chapter=$('.chapter-number'); services.forEach(item=>item.addEventListener('toggle',()=>{if(item.open){services.forEach(other=>{if(other!==item&&other.open)other.open=false;});if(chapter)chapter.textContent=item.querySelector('.num').textContent;}scheduleMeasure();}));
 $('#year').textContent=new Date().getFullYear();$('#enquiry').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);const subject=encodeURIComponent(String(d.get('subject')));const body=encodeURIComponent('Name: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+d.get('message'));e.currentTarget.querySelector('.form-status').textContent='Your email application should open with the message prepared. Review and send it there.';window.location.href='mailto:info@nmlaw.co.bw?subject='+subject+'&body='+body;});
 if(!reduced.matches&&'IntersectionObserver'in window){$$('.hero-anim').forEach((el,i)=>el.style.setProperty('--hero-i',i));document.documentElement.classList.add('motion-ready');const reveal=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('revealed');reveal.unobserve(e.target);}},{rootMargin:'0px 0px -4% 0px',threshold:0.02});$('.reveal').forEach(el=>reveal.observe(el));const kinetic=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add(e.target.classList.contains('poster-person')?'row-in':'kinetic-in');kinetic.unobserve(e.target);}},{threshold:0.08,rootMargin:'0px 0px -3% 0px'});$('.kinetic-title,.poster-person').forEach(el=>kinetic.observe(el));}
 
 configureScroll();
 measure();
});
