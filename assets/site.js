(() => {
  'use strict';
  const header = document.getElementById('site-header');
  const menu = document.querySelector('.menu-toggle');
  const mobile = document.getElementById('mobile-nav');
  const setMenu = open => {
    if (!menu || !mobile) return;
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    mobile.hidden = !open;
  };
  if (menu && mobile) {
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 990) setMenu(false); });
  }
  if (header) window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 10), { passive: true });
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // On-scroll numbers; keep the actual figures in the HTML for non-JS and reduced-motion users.
  const numbers = document.querySelectorAll('.proof-number[data-count-to]');
  if (numbers.length && 'IntersectionObserver' in window &&
      !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    const numberObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target;
        const total = Number(node.getAttribute('data-count-to'));
        observer.unobserve(node);
        if (!Number.isFinite(total) || total < 0) continue;
        node.textContent = '0';
        let started = null;
        const tick = now => {
          if (started === null) started = now;
          const t = Math.min(1, (now - started) / 1550);
          const eased = 1 - Math.pow(1 - t, 3);
          node.textContent = Math.round(total * eased).toLocaleString('en-US');
          if (t < 1) requestAnimationFrame(tick);
          else node.textContent = total.toLocaleString('en-US');
        };
        requestAnimationFrame(tick);
      }
    }, {threshold:0.25, rootMargin:'0px 0px -6% 0px'});
    numbers.forEach(node => numberObserver.observe(node));
  }
  const form = document.getElementById('enquiry-form');
  if (!form) return;
  const emailBtn = form.querySelector('[type="submit"]');
  const whatsBtn = document.getElementById('whatsapp-enquiry');
  const copyBtn = document.getElementById('copy-enquiry');
  const result = document.getElementById('form-result');
  let draft = '';
  function buildMessage() {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('telephone') || '').trim();
    const practice = String(data.get('practice') || '').trim();
    const city = String(data.get('city') || '').trim();
    const summary = String(data.get('summary') || '').trim();
    const checked = form.elements.namedItem('acknowledge').checked;
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!name || !emailValid || !practice || !summary || !checked) {
      result.textContent = 'Please complete the required fields, enter a valid email and confirm the acknowledgement.';
      result.classList.add('error');
      form.reportValidity();
      return null;
    }
    result.classList.remove('error');
    draft = `Preliminary enquiry — ${practice}\n\nName: ${name}\nEmail: ${email}\nTelephone: ${phone || 'Not provided'}\nCity / forum: ${city || 'Not specified'}\nMatter area: ${practice}\n\nBrief summary:\n${summary}\n\nI understand that this is an initial enquiry and does not create an advocate–client relationship.`;
    copyBtn.hidden = false;
    return { draft, subject: `Professional enquiry: ${practice} — ${name}` };
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const message = buildMessage(); if (!message) return;
    result.textContent = 'Your email app should open with a prepared draft. You must review and send it yourself. If it does not open, use “Copy prepared message” below.';
    window.location.href = 'mailto:thenaumansuhail065@gmail.com?subject=' + encodeURIComponent(message.subject) + '&body=' + encodeURIComponent(message.draft);
  });
  if (whatsBtn) whatsBtn.addEventListener('click', () => {
    const message = buildMessage(); if (!message) return;
    result.textContent = 'WhatsApp should open with your prepared message. Please review it before sending.';
    window.open('https://wa.me/923483996102?text=' + encodeURIComponent(message.draft), '_blank', 'noopener,noreferrer');
  });
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    if (!draft) return;
    try { await navigator.clipboard.writeText(draft); result.textContent = 'Enquiry copied. Paste it into your email or messaging app to send it.'; }
    catch { result.textContent = 'Clipboard access was unavailable. Please select and copy the text from your email draft.'; }
  });
})();

(() => {
 const hero=document.querySelector('.showcase'), motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(hero){
  const slides=hero.querySelectorAll('.slide'), architecture=hero.querySelector('.architecture'), images=architecture.querySelectorAll('img');
  let current=0, start=null;
  function move(delta){
   current=(current+delta+slides.length)%slides.length;
   slides.forEach((el,i)=>{el.hidden=i!==current;images[i].classList.toggle('selected',i===current)});
   hero.querySelector('.position').textContent=String(current+1).padStart(2,'0');
   hero.style.setProperty('--at',current*100+'%')
  }
  hero.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>move(i?1:-1))
  hero.onkeydown=e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)};
  hero.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0],dx=end.clientX-start.clientX;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.8)move(dx<0?1:-1)
    start=null
  });
  let x=0,y=0,tx=0,ty=0,raf=0;
  function draw(){
   raf=0;
   if(motion.matches){architecture.style.transform='';return}
   x+=(tx-x)*.1;y+=(ty-y)*.1
   architecture.style.transform='translate3d('+x+'px,'+y+'px,0)';
   if(Math.abs(x-tx)+Math.abs(y-ty)>.2)raf=requestAnimationFrame(draw)
  }
  function request(){if(!raf)raf=requestAnimationFrame(draw)}
  hero.onpointermove=e=>{if(e.pointerType==='mouse'){tx=(.5-e.clientX/innerWidth)*14;request()}}
  hero.onpointerleave=()=>{tx=0;request()}
  window.addEventListener('scroll',()=>{if(scrollY<=hero.offsetHeight){ty=scrollY*.14;request()}},{passive:true})
 }
 if(motion.matches||!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(entries=>entries.forEach(({target:t,isIntersecting})=>{
   if(!isIntersecting)return;
   observer.unobserve(t);
   t.classList.add('draw')
   const panel=t.matches('.service-card,.person-card,.insight-card,.principles>div,.client-tile');
   const delay=panel?Math.floor(t.getBoundingClientRect().left/t.offsetWidth)*85:0;
   const frames=t.matches('figure')?[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}]:[{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}];
   t.animate(frames,{duration:t.matches('figure')?1300:800,delay,fill:'backwards',easing:'cubic-bezier(.2,.72,.18,1)'})
 }),{threshold:.05});
 document.querySelectorAll('.section-top,.service-card,.inside figure,.inside>div,.client-tile,.person-card,.principles>div,.insight-card,.footer-top,.detail-body h2,.topic-list li,.article-body h2').forEach(el=>observer.observe(el));
 document.querySelectorAll('.service-card').forEach(el=>el.onpointermove=e=>{
  const r=el.getBoundingClientRect();el.style.setProperty('--x',e.clientX-r.left+'px');el.style.setProperty('--y',e.clientY-r.top+'px')
 })
})();
