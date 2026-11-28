window.addEventListener('DOMContentLoaded',()=>{
 const $=(s)=>document.querySelector(s), $$=(s)=>Array.from(document.querySelectorAll(s));
 const nav=$('.nav'), progress=$('.progress'), menu=$('.mobile-menu'), toggle=$('.menu-toggle'), shade=$('.menu-shade'), links=$$('.navlinks a');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 document.documentElement.dataset.scrollEngine='native';
 let menuOpen=false, active='', sections=[], maxScroll=0, vh=innerHeight, lastY=-1, frame=0, measureFrame=0, navScrolled=null, galleryIndex=0,lastWidth=innerWidth;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));


 function setGallery(index){
  const slides=$$('.visual-slide');if(!slides.length)return;
  index=(index+slides.length)%slides.length;
  galleryIndex=index;
  slides.forEach((s,i)=>s.classList.toggle('is-current',i===index));
  const label=$('.visual-count');if(label)label.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  const caption=$('.visual-caption');if(caption)caption.textContent=index===0?'01 / STRUCTURE':'02 / PRINCIPLE';
 }

 $('.visual-prev')?.addEventListener('click',()=>setGallery(galleryIndex-1,true));
 $('.visual-next')?.addEventListener('click',()=>setGallery(galleryIndex+1,true));

 function mark(id){if(id===active)return;active=id;[...links,...$$('.mobile-menu a'),...$$('.chapter-rail a')].forEach(a=>{if(a.getAttribute('href')===id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
 function measure(){measureFrame=0;vh=innerHeight;const y=scrollY;maxScroll=Math.max(0,document.documentElement.scrollHeight-vh);sections=['home','about','practice','people','contact'].map(id=>({id:'#'+id,top:id==='home'?0:$('#'+id).getBoundingClientRect().top+y}));lastY=-1;schedule();}
 function scheduleMeasure(){if(!measureFrame)measureFrame=requestAnimationFrame(measure);}
 function render(){frame=0;const y=scrollY;if(y===lastY)return;lastY=y;const scrolled=y>45;if(scrolled!==navScrolled){nav.classList.toggle('scrolled',scrolled);navScrolled=scrolled;}progress.style.transform=`scaleX(${maxScroll?clamp(y/maxScroll,0,1):0})`;let id='#home';for(const s of sections){if(y+vh*.32>=s.top)id=s.id;}if(maxScroll>0&&y>=maxScroll-4)id='#contact';mark(id);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',()=>{if(innerWidth>1000&&menuOpen)setMenu(false);if(Math.abs(innerHeight-vh)>40||innerWidth!==lastWidth){lastWidth=innerWidth;scheduleMeasure();}},{passive:true});
 reduced.addEventListener('change',()=>{if(reduced.matches)document.documentElement.classList.remove('motion-v12');scheduleMeasure();});
 if('ResizeObserver'in window)new ResizeObserver(scheduleMeasure).observe(document.querySelector('main'));if(document.fonts)document.fonts.ready.then(scheduleMeasure);window.addEventListener('orientationchange',scheduleMeasure,{passive:true});
 function setMenu(open,restoreFocus=false){menuOpen=open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu');menu.classList.toggle('open',open);shade.classList.toggle('open',open);nav.classList.toggle('menu-open',open);menu.inert=!open;$('main').inert=open;$('.footer').inert=open;$('.chapter-rail').inert=open;document.body.style.overflow=open?'hidden':'';if(open)menu.querySelector('a')?.focus({preventScroll:true});if(restoreFocus)toggle.focus({preventScroll:true});}
 toggle.addEventListener('click',()=>setMenu(!menuOpen));shade.addEventListener('click',()=>setMenu(false,true));window.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen)setMenu(false,true);if(e.key==='Tab'&&menuOpen){const items=[toggle,...menu.querySelectorAll('a')],i=items.indexOf(document.activeElement);if((e.shiftKey&&i===0)||(!e.shiftKey&&i===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0].focus();}}});
 function navigateTo(target,{updateHistory=false,focus=false,instant=false}={}){
  if(!target)return;
  const href='#'+target.id;
  const offset=Math.ceil(nav.getBoundingClientRect().bottom)+14;
  const y=(href==='#home'||href==='#main')?0:Math.max(0,target.getBoundingClientRect().top+window.scrollY-offset);
  if(updateHistory&&location.hash!==href){try{history.pushState(null,'',href);}catch(error){/* scrolling remains available on restricted hosts */}}
  if(focus){if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
  window.scrollTo({top:y,behavior:instant||reduced.matches?'instant':'smooth'});
 }
 $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const target=document.getElementById(a.getAttribute('href').slice(1));if(!target)return;
  e.preventDefault();
  const wasMenuOpen=menuOpen;if(menuOpen)setMenu(false);
  if(a.dataset.area)$('#subject').value=a.dataset.area;
  navigateTo(target,{updateHistory:true,focus:wasMenuOpen||a.classList.contains('skip')||e.detail===0});
 }));

 const services=$$('.service'), runningServices=new Map();
 const wantsOpen=item=>runningServices.has(item)?runningServices.get(item).open:item.open;
 function finishService(item,open){
  const current=runningServices.get(item);
  if(current){current.animation.onfinish=null;current.animation.cancel();runningServices.delete(item);}
  item.open=open;item.style.removeProperty('height');item.style.removeProperty('overflow');
  delete item.dataset.opening;delete item.dataset.closing;
  const content=item.querySelector('.service-content');if(content)content.inert=false;
  scheduleMeasure();
 }
 function animateService(item,open){
  if(wantsOpen(item)===open)return;
  const summary=item.querySelector('summary'), content=item.querySelector('.service-content');
  if(!open&&content?.contains(document.activeElement))summary.focus({preventScroll:true});
  if(reduced.matches||typeof item.animate!=='function'){finishService(item,open);return;}
  const from=item.getBoundingClientRect().height;
  const previous=runningServices.get(item);
  if(previous){previous.animation.onfinish=null;previous.animation.cancel();runningServices.delete(item);}
  item.style.removeProperty('height');item.style.overflow='hidden';
  item.open=true;
  delete item.dataset.opening;delete item.dataset.closing;
  if(open){item.dataset.opening='';if(content)content.inert=false;}
  else{item.dataset.closing='';if(content)content.inert=true;}
  const style=getComputedStyle(item), px=k=>parseFloat(style[k])||0;
  const to=open?item.getBoundingClientRect().height:summary.getBoundingClientRect().height+px('paddingTop')+px('paddingBottom')+px('borderTopWidth')+px('borderBottomWidth');
  if(Math.abs(from-to)<1){finishService(item,open);return;}
  const duration=matchMedia('(max-width:700px)').matches?340:440;
  const animation=item.animate([{height:from+'px'},{height:to+'px'}],{duration,easing:'cubic-bezier(.25,.65,.3,1)',fill:'both'});
  const entry={open,animation};runningServices.set(item,entry);
  animation.onfinish=()=>{if(runningServices.get(item)===entry)finishService(item,open);};
 }
 services.forEach(item=>{
  const summary=item.querySelector('summary');
  summary.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0)return;
   e.preventDefault();
   const open=!wantsOpen(item);
   if(open)services.forEach(other=>{if(other!==item&&wantsOpen(other))animateService(other,false);});
   animateService(item,open);
  });
  item.addEventListener('toggle',()=>{
   // Honour native/programmatic expansion too, without interfering with our own animation.
   if(item.open&&!runningServices.has(item))services.forEach(other=>{if(other!==item&&wantsOpen(other))animateService(other,false);});
   scheduleMeasure();
  });
 });
 reduced.addEventListener('change',()=>{if(reduced.matches)for(const [item,state] of [...runningServices])finishService(item,state.open);});

 // Direct fragment URLs open the relevant expertise panel before positioning it.
 function restoreFragment(){
  let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(error){return;}
  if(!id)return;
  const target=document.getElementById(id);if(!target)return;
  if(services.includes(target))services.forEach(item=>finishService(item,item===target));
  navigateTo(target,{instant:true});
 }
 window.addEventListener('hashchange',restoreFragment);
 if(location.hash){restoreFragment();window.addEventListener('load',restoreFragment,{once:true});}
 $('#year').textContent=new Date().getFullYear();
 const enquiry=$('#enquiry'),status=enquiry.querySelector('.form-status'),fallback=enquiry.querySelector('.enquiry-fallback'),copyText=enquiry.querySelector('.enquiry-copy-text'),retry=enquiry.querySelector('.retry-enquiry');
 let prepared='';
 enquiry.addEventListener('submit',e=>{
  e.preventDefault();
  if(!enquiry.reportValidity())return;
  const d=new FormData(enquiry);
  const subject=String(d.get('subject')).trim(),body='Name: '+String(d.get('name')).trim()+'\nEmail: '+String(d.get('email')).trim()+'\n\n'+String(d.get('message')).trim();
  prepared='Subject: '+subject+'\n\n'+body;
  const mail='mailto:info@nmlaw.co.bw?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  retry.href=mail;copyText.value=prepared;fallback.hidden=false;copyText.hidden=true;
  status.textContent='Your enquiry is prepared. Review and send it in your email application. Nothing has been sent yet.';
  window.location.href=mail;
 });
 enquiry.querySelector('.copy-enquiry').addEventListener('click',async()=>{
  if(!prepared)return;
  try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(prepared);status.textContent='Enquiry copied. Paste it into your email and send it to info@nmlaw.co.bw.';}
  catch(error){copyText.hidden=false;copyText.focus();copyText.select();status.textContent='Select and copy your prepared enquiry below.';}
 });

 // Start core functionality first. Text is always visible, with or without JS.
 measure();
 if(!reduced.matches&&'IntersectionObserver'in window){
  try{
   $$('.hero-anim').forEach((el,i)=>el.style.setProperty('--hero-i',i));
   const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('v12-arrived');observer.unobserve(entry.target);}}
   },{threshold:0.01});
   $('.about-copy p,.practice-head p').forEach(el=>observer.observe(el));
   // Use a single observer on touch screens. Trigger slightly before entering
   // the visible area; reset only once safely outside it, preventing edge flicker.
   const mobileMotion=matchMedia('(max-width:700px), (max-width:1000px) and (pointer:coarse)').matches;
   function motionClass(el){return el.classList.contains('heading-slide')?'slide-enter':el.classList.contains('principle-animated')?'tile-enter':'row-enter';}
   if(mobileMotion){
    const mobileObserver=new IntersectionObserver(entries=>{
     for(const entry of entries){
      const cls=motionClass(entry.target);
      if(!entry.isIntersecting)entry.target.classList.remove(cls);
      else if(!reduced.matches)entry.target.classList.add(cls);
     }
    },{rootMargin:'65px 0px 65px 0px',threshold:0});
    $$('.heading-slide,.principle-animated,.poster-animated').forEach(el=>mobileObserver.observe(el));
   }else{
    const headingObserver=new IntersectionObserver(entries=>{
     for(const entry of entries){
      if(!entry.isIntersecting){entry.target.classList.remove('slide-enter');continue;}
      if(entry.intersectionRatio>=.01&&!reduced.matches)entry.target.classList.add('slide-enter');
     }
    },{threshold:[0,.01]});
    $$('.heading-slide').forEach(el=>headingObserver.observe(el));
    const tileObserver=new IntersectionObserver(entries=>{
     for(const entry of entries){
      if(!entry.isIntersecting){entry.target.classList.remove('tile-enter');continue;}
      if(entry.intersectionRatio>=.08&&!reduced.matches)entry.target.classList.add('tile-enter');
     }
    },{threshold:[0,.08]});
    $$('.principle-animated').forEach(el=>tileObserver.observe(el));
    const peopleObserver=new IntersectionObserver(entries=>{
     for(const entry of entries){
      if(!entry.isIntersecting){entry.target.classList.remove('row-enter');continue;}
      if(entry.intersectionRatio>=.12&&!reduced.matches)entry.target.classList.add('row-enter');
     }
    },{threshold:[0,.12]});
    $$('.poster-animated').forEach(el=>peopleObserver.observe(el));
   }
   const contactStages=$('.contact-form-stage,.contact-details-stage');
   if(contactStages.length){
    const contactObserver=new IntersectionObserver(entries=>{
     for(const entry of entries){
      if(!entry.isIntersecting){entry.target.classList.remove('contact-enter');continue;}
      if(!reduced.matches&&!entry.target.contains(document.activeElement))entry.target.classList.add('contact-enter');
     }
    },{threshold:0,rootMargin:mobileMotion?'28px 0px 28px 0px':'0px'});
    contactStages.forEach(stage=>contactObserver.observe(stage));
    reduced.addEventListener('change',()=>{if(reduced.matches)contactStages.forEach(stage=>stage.classList.remove('contact-enter'));});
   }
   document.documentElement.classList.add('motion-v12');
  }catch(error){document.documentElement.classList.remove('motion-v12');console.warn('Optional text motion disabled.',error);}
 }
});
