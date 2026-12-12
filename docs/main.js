(() => {
 'use strict';const d=window.PORTFOLIO;if(!d)return;
 const root=document.documentElement,motion=matchMedia('(prefers-reduced-motion: reduce)');root.classList.add('js');
 requestAnimationFrame(()=>{root.classList.add('entered');window.loaderReleaseMs=performance.now()});
 // Short, one-time content entrances. Text is visible even before the script runs.
 const observed=document.querySelectorAll('.section-heading,.about-heading,.toolkit-section>.section-intro,.project-card,.info-card,.closing-section');
 document.querySelectorAll('.project-card,.about-grid .info-card,.toolkit-grid .info-card').forEach((n,i)=>n.style.setProperty('--reveal-delay',(i%4)*55+'ms'));
 if('IntersectionObserver'in window){const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');reveal.unobserve(e.target)}}),{threshold:.06});observed.forEach(n=>reveal.observe(n));const activity=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('motion-active',e.isIntersecting)),{rootMargin:'30px'});activity.observe(document.querySelector('.hero'));}else observed.forEach(n=>n.classList.add('visible'));
 const menu=document.getElementById('mobile-nav'),menuButton=document.querySelector('.menu-button');
 const closeMenu=()=>{menu.hidden=true;menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Open navigation')};
 menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();menuButton.focus()}});document.addEventListener('click',e=>{if(!menu.hidden&&!e.target.closest('.site-header'))closeMenu()});matchMedia('(min-width:681px)').addEventListener('change',e=>{if(e.matches)closeMenu()});
 // Persist three themes; a short colour transition, never a full-screen wash.
 const picker=document.getElementById('theme-select'),themeButton=document.querySelector('.theme-button');
 const setTheme=t=>{root.dataset.theme=t;picker.value=t;themeButton.setAttribute('aria-label','Switch to '+(t==='light'?'dark':'light')+' theme');try{localStorage.setItem('portfolio-theme',t)}catch{}};
 setTheme(['light','dark','devil'].includes(root.dataset.theme)?root.dataset.theme:'light');picker.addEventListener('change',()=>setTheme(picker.value));themeButton.addEventListener('click',()=>setTheme(root.dataset.theme==='light'?'dark':'light'));
 // One scheduled scroll read updates both progress and the active-section underline.
 const scrollLight=document.createElement('div');scrollLight.className='scroll-glass-light';scrollLight.setAttribute('aria-hidden','true');document.body.append(scrollLight);let scrollDim=0;const scene=document.querySelector('.depth-scene');
 const nav=document.querySelector('.desktop-nav'),indicator=nav.querySelector('.nav-indicator'),navLinks=[...nav.querySelectorAll('a')],sections=[...document.querySelectorAll('main>section[id]')];let queued=false,active='';
 function syncNav(){queued=false;const y=scrollY+150;let id='';sections.forEach(s=>{if(s.offsetTop<=y)id=s.id});if(id==='top')id='';if(innerHeight+scrollY>=document.documentElement.scrollHeight-8)id='contact';if(id!==active){active=id;document.querySelectorAll('.desktop-nav a,.mobile-nav a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}const a=navLinks.find(a=>a.hash==='#'+id);indicator.style.opacity=a?'1':'0';if(a){indicator.style.width=a.offsetWidth+'px';indicator.style.transform=`translateX(${a.offsetLeft}px)`}const max=root.scrollHeight-innerHeight;document.querySelector('.scroll-progress').style.transform=`scaleX(${max>0?scrollY/max:0})`;}
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{syncNav();syncVisualParallax();if(!motion.matches&&!document.hidden){scrollLight.classList.add('scrolling');scrollLight.style.transform=`translate3d(0,${Math.min(100,scrollY*.035)}px,0)`;if(document.querySelector('.hero').classList.contains('motion-active'))scene.style.setProperty('--scroll-depth',Math.min(12,scrollY*.025)+'px');clearTimeout(scrollDim);scrollDim=setTimeout(()=>scrollLight.classList.remove('scrolling'),170)}})}},{passive:true});addEventListener('resize',()=>{syncNav();syncVisualParallax()});document.fonts.ready.then(()=>{syncNav();syncVisualParallax()});syncNav();
 // Filters work locally and announce results; without JavaScript all projects stay visible.
 const filters=document.querySelectorAll('[data-filter]'),cards=[...document.querySelectorAll('[data-project]')];
 // Subtle image parallax follows card position as it crosses the viewport.
 const visualParallaxItems=cards.map(card=>({card,visual:card.querySelector('.project-visual')})).filter(item=>item.visual);
 const canVisualParallax=()=>!motion.matches&&!ambientPaused&&!document.hidden;
 function resetVisualParallax(){visualParallaxItems.forEach(({visual})=>visual.style.setProperty('--image-shift','0px'))}
 function syncVisualParallax(){if(!canVisualParallax()){resetVisualParallax();return}const limit=innerWidth<680?5:8;visualParallaxItems.forEach(({card,visual})=>{if(card.hidden)return;const r=card.getBoundingClientRect();if(r.bottom<-100||r.top>innerHeight+100)return;const ratio=(r.top+r.height/2-innerHeight/2)/(innerHeight/2),shift=Math.max(-limit,Math.min(limit,-ratio*limit));visual.style.setProperty('--image-shift',`${shift.toFixed(2)}px`)})}
 filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;cards.forEach(card=>{const show=button.dataset.filter==='all'||card.dataset.categories.split(' ').includes(button.dataset.filter);card.hidden=!show;if(show)count++});document.getElementById('filter-status').textContent=`${count} project${count===1?'':'s'} shown.`;syncNav();syncVisualParallax()}));
 document.querySelectorAll('[data-case]').forEach(a=>a.addEventListener('click',()=>{document.getElementById('case-'+a.dataset.case).open=true}));
 // On-demand previews: actual pinned web build for Lecture, actual screenshot for Agent.
 const preview=document.getElementById('project-preview'),content=document.getElementById('preview-content');let previewSource;
 const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
 document.querySelectorAll('[data-preview]').forEach(button=>button.addEventListener('click',()=>{previewSource=button;const p=d.projects.find(p=>p.id===button.dataset.preview);document.getElementById('preview-title').textContent=p.title;content.replaceChildren();const note=node('p','preview-note',p.previewNote||(p.demo?'20 October 2026 web snapshot, not the newer native Android APK. Try a sample transcript, search and save a note. Personal files stay in this preview’s memory; export notes before closing. No Android transcription here.':'20 October 2026 screenshot of the local Python web studio; it does not show the Android app, flashcards or 3D orb component. This image is inspectable, not a running assistant. The full application runs locally; there is no hosted agent backend.'));content.append(note);if(p.demo){const frame=document.createElement('iframe');frame.title='Interactive lecture-slide-finder web preview';frame.src=p.demo;frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads allow-modals');content.append(frame)}else{const img=document.createElement('img');img.src=p.image;img.alt=p.alt;img.className='preview-image';const button=node('button','preview-zoom',p.previewLabel==='View project illustration'?'Enlarge illustration':'Enlarge screenshot');button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{const on=content.classList.toggle('image-enlarged');button.textContent=on?'Fit image':p.previewLabel==='View project illustration'?'Enlarge illustration':'Enlarge screenshot';button.setAttribute('aria-pressed',String(on))});content.append(button,img)}const links=node('div','preview-links');const a=node('a','button secondary',p.demo?'Open full web demo ↗':'Open GitHub project ↗');a.href=p.demo||p.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);content.append(links);preview.showModal();root.classList.add('previewing');preview.querySelector('.preview-close').focus()}));
 preview.querySelector('.preview-close').addEventListener('click',()=>preview.close());preview.addEventListener('close',()=>{content.replaceChildren();content.classList.remove('image-enlarged');root.classList.remove('previewing');previewSource?.focus({preventScroll:true})});
 // Shared 3D module powers the visible home orb and the detailed explorer.
 const orbOpenButtons=[...document.querySelectorAll('.orb-open')];let orbModule;
 const mountHeroOrb=()=>requestAnimationFrame(()=>{orbModule ||= import('./orb.js');orbModule.then(m=>m.mountHeroOrb()).catch(()=>{orbModule=null})});if(root.classList.contains('entry-playing'))document.addEventListener('portfolio:entry-end',mountHeroOrb,{once:true});else mountHeroOrb();orbOpenButtons.forEach(button=>button.addEventListener('click',async()=>{orbOpenButtons.forEach(item=>item.disabled=true);try{orbModule ||= import('./orb.js');(await orbModule).openOrb()}catch{orbModule=null;orbOpenButtons.forEach(item=>item.textContent='Retry orb explorer')}finally{orbOpenButtons.forEach(item=>item.disabled=false)}}));
 // Compositor-driven glass wallpaper: actual perspective faces, no render loop or eager WebGL.
 const backdrop=document.querySelector('.ambient');
 const wallpaper=node('div','glass-wallpaper');wallpaper.setAttribute('aria-hidden','true');
 for(let i=0;i<3;i++){const drift=node('div','wallpaper-drift drift-'+i),prism=node('div','wallpaper-prism');for(const face of ['front','back','left','right','top','bottom'])prism.append(node('i','prism-face face-'+face));drift.append(prism);wallpaper.append(drift)}
 backdrop.append(wallpaper);
 const motionToggle=node('button','ambient-toggle','Pause ambient motion');motionToggle.type='button';motionToggle.setAttribute('aria-pressed','false');motionToggle.setAttribute('aria-label','Pause ambient motion');document.body.append(motionToggle);
 let ambientPaused=false;try{ambientPaused=localStorage.getItem('portfolio-ambient-paused')==='true'}catch{}
 const syncMotion=()=>{root.classList.toggle('ambient-paused',ambientPaused);motionToggle.disabled=motion.matches;motionToggle.textContent=motion.matches?'Motion reduced':ambientPaused?'Resume ambient motion':'Pause ambient motion';motionToggle.setAttribute('aria-label',motionToggle.textContent);motionToggle.setAttribute('aria-pressed',String(ambientPaused||motion.matches));};syncMotion();
 const heroArt=document.querySelector('.hero-art'),tiltPointer=matchMedia('(hover: hover) and (pointer: fine)');let tiltFrame=0,pointerPoint=null;
 function setHeroTilt(x,y){scene.style.setProperty('--tilt-x',`${x.toFixed(2)}deg`);scene.style.setProperty('--tilt-y',`${y.toFixed(2)}deg`);const stage=heroArt.querySelector('.hero-neural-stage');if(stage){stage.dataset.tiltX=x.toFixed(2);stage.dataset.tiltY=y.toFixed(2)}}
 function resetHeroTilt(){cancelAnimationFrame(tiltFrame);tiltFrame=0;pointerPoint=null;setHeroTilt(0,0)}
 const canTilt=()=>tiltPointer.matches&&!motion.matches&&!ambientPaused&&!document.hidden;
 // A single pointer-driven frame gives the project cards a small, inspectable 3D tilt.
 const cardTiltPointer=matchMedia('(hover: hover) and (pointer: fine)');let cardTiltFrame=0,cardPointerPoint=null;
 const canCardTilt=()=>cardTiltPointer.matches&&!motion.matches&&!ambientPaused&&!document.hidden;
 function resetCardTilt(card){if(cardPointerPoint?.card===card){cancelAnimationFrame(cardTiltFrame);cardTiltFrame=0;cardPointerPoint=null}card.style.setProperty('--card-rx','0deg');card.style.setProperty('--card-ry','0deg');card.style.setProperty('--card-light-x','50%');card.style.setProperty('--card-light-y','50%');card.classList.remove('card-tilting','card-lighting')}
 function resetCardTilts(){cards.forEach(resetCardTilt)}
 cards.forEach(card=>{
  card.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch')return;
   if(!canCardTilt()){resetCardTilt(card);return}
   cardPointerPoint={card,x:e.clientX,y:e.clientY};if(cardTiltFrame)return;
   cardTiltFrame=requestAnimationFrame(()=>{
    cardTiltFrame=0;const point=cardPointerPoint;
    if(!point||!canCardTilt()){resetCardTilts();return}
    const r=point.card.getBoundingClientRect(),nx=Math.max(-1,Math.min(1,(point.x-r.left-r.width/2)/(r.width/2))),ny=Math.max(-1,Math.min(1,(point.y-r.top-r.height/2)/(r.height/2)));
    point.card.style.setProperty('--card-rx',`${(-ny*3.5).toFixed(2)}deg`);point.card.style.setProperty('--card-ry',`${(nx*4.5).toFixed(2)}deg`);point.card.classList.add('card-tilting');
    const visual=point.card.querySelector('.project-visual'),v=visual?.getBoundingClientRect();
    if(v&&v.width>0&&v.height>0&&point.x>=v.left&&point.x<=v.right&&point.y>=v.top&&point.y<=v.bottom){point.card.style.setProperty('--card-light-x',`${(point.x-v.left).toFixed(1)}px`);point.card.style.setProperty('--card-light-y',`${(point.y-v.top).toFixed(1)}px`);point.card.classList.add('card-lighting')}else point.card.classList.remove('card-lighting')
   });
  },{passive:true});
  card.addEventListener('pointerleave',()=>resetCardTilt(card));
 });
 cardTiltPointer.addEventListener('change',()=>{if(!canCardTilt())resetCardTilts()});
 if(tiltPointer.matches){
  heroArt.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'||!canTilt()){if(!canTilt())resetHeroTilt();return}
   pointerPoint={x:e.clientX,y:e.clientY};if(tiltFrame)return;
   tiltFrame=requestAnimationFrame(()=>{
    tiltFrame=0;if(!canTilt()||!pointerPoint){resetHeroTilt();return}
    const b=heroArt.getBoundingClientRect(),nx=Math.max(-1,Math.min(1,(pointerPoint.x-b.left-b.width/2)/(b.width/2))),ny=Math.max(-1,Math.min(1,(pointerPoint.y-b.top-b.height/2)/(b.height/2)));
    setHeroTilt(-ny*2.4,nx*3.5)
   });
  },{passive:true});
  heroArt.addEventListener('pointerleave',resetHeroTilt)
 }
 motionToggle.addEventListener('click',()=>{ambientPaused=!ambientPaused;try{localStorage.setItem('portfolio-ambient-paused',String(ambientPaused))}catch{}syncMotion();if(ambientPaused){resetHeroTilt();resetCardTilts();resetVisualParallax()}else syncVisualParallax()});motion.addEventListener('change',syncMotion);motion.addEventListener('change',()=>{if(!canTilt())resetHeroTilt();if(!canCardTilt())resetCardTilts();if(!canVisualParallax())resetVisualParallax()});tiltPointer.addEventListener('change',()=>{if(!canTilt())resetHeroTilt()});document.addEventListener('visibilitychange',()=>{if(document.hidden){resetHeroTilt();resetCardTilts();resetVisualParallax()}});
 const calmEffects=()=>motion.matches||ambientPaused;
 const springControl=control=>{if(!control||calmEffects()||control.disabled)return;control.getAnimations().filter(a=>a.id==='touch-spring').forEach(a=>a.cancel());const animation=control.animate([{scale:'1'},{scale:'.94',offset:.24},{scale:'1.035',offset:.52},{scale:'.99',offset:.75},{scale:'1'}],{duration:420,easing:'cubic-bezier(.2,.75,.25,1)'});animation.id='touch-spring';};
 // Two nonblocking glass lenses and viewport-spanning wave fronts, cleaned up after each tap.
 const showTouch=(event,offsetX=0,offsetY=0)=>{if(event.isPrimary===false||event.button>0)return;const x=event.clientX+offsetX,y=event.clientY+offsetY,dialog=document.querySelector('dialog[open]');
 while(document.querySelectorAll('.tap-glow').length>=2)document.querySelector('.tap-glow').remove();
 const glow=node('span','tap-glow'+(calmEffects()?' calm':''));glow.setAttribute('aria-hidden','true');glow.style.left=x+'px';glow.style.top=y+'px';const host=dialog||document.body;let layer=host.querySelector(':scope > .touch-wave-layer');if(!layer){layer=node('div','touch-wave-layer');layer.setAttribute('aria-hidden','true');host.append(layer)}layer.append(glow);
 if(!calmEffects()&&!event.target.closest?.('.orb-stage')){const wave=node('i','screen-wave');wave.style.setProperty('--wave-scale',String(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))/70+1));glow.append(wave)}
 setTimeout(()=>glow.remove(),calmEffects()?160:1150);springControl(event.target.closest?.('a,button,summary,select'));
 };
 document.addEventListener('pointerdown',showTouch,{passive:true});
 document.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))springControl(e.target.closest?.('a,button,summary'))});
 // The embedded demo is same-origin; relay pointer coordinates without preventing its controls.
 preview.addEventListener('close',()=>document.querySelectorAll('.tap-glow').forEach(n=>n.remove()));
 new MutationObserver(()=>{const iframe=content.querySelector('iframe');if(iframe&&!iframe.dataset.touchRelay){iframe.dataset.touchRelay='bound';iframe.addEventListener('load',()=>{try{iframe.contentDocument.addEventListener('pointerdown',e=>{const r=iframe.getBoundingClientRect();showTouch(e,r.left,r.top)},{passive:true})}catch{}})}}).observe(content,{childList:true});
 document.addEventListener('visibilitychange',()=>{root.classList.toggle('page-asleep',document.hidden);if(document.hidden){scrollLight.classList.remove('scrolling');document.querySelectorAll('.tap-glow').forEach(n=>n.remove())}});motion.addEventListener('change',()=>{if(motion.matches){document.querySelectorAll('.tap-glow').forEach(n=>n.remove());scrollLight.classList.remove('scrolling');scene.style.removeProperty('--scroll-depth')}});
})();
