// Loaded with `defer`: the DOM is parsed before this runs.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============ Scroll progress bar + nav border ============
const progress = document.getElementById('scrollProgress');
const nav = document.getElementById('nav');
function updateProgress(){
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  if (progress) progress.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
  if (nav) nav.classList.toggle('scrolled', h.scrollTop > 10);
}
document.addEventListener('scroll', updateProgress, {passive:true});
updateProgress();

// ============ Mobile menu ============
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
if (hamburger && mobileMenu){
  const setMenu = (open) => {
    mobileMenu.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };
  hamburger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')){ setMenu(false); hamburger.focus(); }
  });
}

// ============ Reveal on scroll ============
const revealEls = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)){
  revealEls.forEach(el => el.classList.add('in'));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {threshold:0.15});
  revealEls.forEach(el => revealObserver.observe(el));
}

// ============ Typewriter (decorative; static text with reduced motion) ============
const twEl = document.getElementById('typewriter');
if (twEl){
  const roles = [
    'Building Scalable Web Applications',
    'Django + DRF · React + Next.js',
    'Multi-Tenant SaaS Architecture',
    'Web3 & AI-Integrated Platforms'
  ];
  if (reduceMotion){
    twEl.textContent = roles[0];
  } else {
    let twRole = 0, twChar = 0, twDeleting = false;
    const typeLoop = () => {
      const current = roles[twRole];
      if (!twDeleting){
        twChar++;
        if (twChar > current.length){ twDeleting = true; setTimeout(typeLoop, 1400); return; }
      } else {
        twChar--;
        if (twChar < 0){ twDeleting = false; twRole = (twRole+1) % roles.length; twChar = 0; }
      }
      twEl.textContent = current.slice(0, twChar);
      setTimeout(typeLoop, twDeleting ? 28 : 55);
    };
    typeLoop();
  }
}

// ============ Count-up stats ============
const counters = document.querySelectorAll('.num[data-count]');
const finalCount = (el) => el.getAttribute('data-count') + (el.getAttribute('data-suffix') || '');
if (reduceMotion || !('IntersectionObserver' in window)){
  counters.forEach(el => { el.textContent = finalCount(el); });
} else {
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      let cur = 0;
      const step = Math.max(1, Math.ceil(target/40));
      const iv = setInterval(() => {
        cur += step;
        if (cur >= target){ cur = target; clearInterval(iv); }
        el.textContent = cur + suffix;
      }, 30);
      countObserver.unobserve(el);
    });
  }, {threshold:0.5});
  counters.forEach(el => countObserver.observe(el));
}

// ============ Timeline fill on scroll ============
const timeline = document.querySelector('.timeline');
const timelineLine = document.getElementById('timelineLine');
if (timeline && timelineLine){
  if (reduceMotion){
    timelineLine.style.setProperty('--fill', '100%');
  } else {
    const updateTimelineFill = () => {
      const rect = timeline.getBoundingClientRect();
      const total = rect.height;
      const visible = Math.min(Math.max(window.innerHeight * 0.75 - rect.top, 0), total);
      timelineLine.style.setProperty('--fill', (total > 0 ? visible/total*100 : 0) + '%');
    };
    document.addEventListener('scroll', updateTimelineFill, {passive:true});
    updateTimelineFill();
  }
}

// ============ Active nav link on scroll ============
const navLinks = document.querySelectorAll('[data-nav]');
const navTargets = [...new Set([...navLinks].map(l => l.getAttribute('href')))]
  .map(href => document.getElementById(href.slice(1))).filter(Boolean);
if (navTargets.length && 'IntersectionObserver' in window){
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(l => {
        const active = l.getAttribute('href') === '#' + entry.target.id;
        l.classList.toggle('active', active);
        if (active) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
      });
    });
  }, {threshold:0.3});
  navTargets.forEach(s => sectionObserver.observe(s));
}

// ============ Contact form via Formspree ============
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');
if (form) form.addEventListener('submit', async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  statusEl.textContent = '';
  try{
    const res = await fetch(form.action, {
      method:'POST',
      body:new FormData(form),
      headers:{'Accept':'application/json'}
    });
    if (res.ok){
      statusEl.textContent = '✓ Message sent — I\'ll get back to you soon.';
      statusEl.style.color = 'var(--cyan)';
      form.reset();
    } else {
      statusEl.textContent = 'Something went wrong — please email me directly at nomikk08@gmail.com';
      statusEl.style.color = '#ff8a8a';
    }
  } catch(err){
    statusEl.textContent = 'Network error — please email me directly at nomikk08@gmail.com';
    statusEl.style.color = '#ff8a8a';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message';
  }
});
