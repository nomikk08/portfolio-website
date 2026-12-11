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
    'checking SPF, DKIM & DMARC…',
    'measuring Core Web Vitals…',
    'crawling for broken links…',
    'reviewing security headers…'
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

// ============ Forms (Formspree, submitted without a page reload) ============
const FALLBACK_EMAIL = 'hello@nomanaijaz.site';

// Small-business owners type "mybusiness.com"; type=url needs a scheme.
function normaliseUrl(input){
  const v = input.value.trim();
  if (v && !/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) input.value = 'https://' + v;
}

function fieldMessage(el){
  const v = el.validity;
  if (v.valueMissing){
    if (el.type === 'checkbox') return 'Please tick this box so I can contact you.';
    return 'This field is required.';
  }
  if (v.typeMismatch && el.type === 'email') return 'Please enter a valid email address, like you@business.com.';
  if (v.typeMismatch && el.type === 'url') return 'Please enter your website address, like yourbusiness.com.';
  return el.validationMessage;
}

function setFieldError(el, msg){
  const err = document.getElementById(el.id + '-err');
  if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  if (err) err.textContent = msg || '';
}

function validateForm(form){
  let firstBad = null;
  form.querySelectorAll('input[required], textarea[required]').forEach(el => {
    if (el.type === 'url') normaliseUrl(el);
    const ok = el.checkValidity();
    setFieldError(el, ok ? '' : fieldMessage(el));
    if (!ok && !firstBad) firstBad = el;
  });
  if (firstBad) firstBad.focus();
  return !firstBad;
}

document.querySelectorAll('form.js-form').forEach(form => {
  form.noValidate = true; // we show our own inline messages; without JS the browser validates
  const statusEl = form.querySelector('.form-status');
  const btn = form.querySelector('button[type="submit"]');
  const btnLabel = btn.textContent;
  const success = document.getElementById(form.dataset.success);

  form.querySelectorAll('input[type="url"]').forEach(el => el.addEventListener('blur', () => normaliseUrl(el)));
  form.querySelectorAll('input[required], textarea[required]').forEach(el => {
    const evt = el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(evt, () => { if (el.getAttribute('aria-invalid') === 'true' && el.checkValidity()) setFieldError(el, ''); });
  });

  const showError = (msg) => {
    statusEl.classList.add('is-error');
    statusEl.textContent = msg;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = '';
    statusEl.classList.remove('is-error');
    if (!validateForm(form)) return;

    btn.disabled = true;
    btn.textContent = 'Sending…';
    try{
      const res = await fetch(form.action, {
        method:'POST',
        body:new FormData(form),
        headers:{'Accept':'application/json'}
      });
      if (res.ok){
        form.reset();
        form.hidden = true;
        if (success){ success.hidden = false; success.focus(); }
      } else {
        let detail = '';
        try{
          const data = await res.json();
          if (data && Array.isArray(data.errors)) detail = data.errors.map(x => x.message).join(' ');
        } catch(_){ /* non-JSON error */ }
        showError((detail ? detail + ' ' : 'Something went wrong. ') + 'You can also email me at ' + FALLBACK_EMAIL + '.');
      }
    } catch(err){
      showError('Network error, nothing was sent. Please try again or email me at ' + FALLBACK_EMAIL + '.');
    } finally {
      btn.disabled = false;
      btn.textContent = btnLabel;
    }
  });

  if (success){
    const again = success.querySelector('.js-reset');
    if (again) again.addEventListener('click', () => {
      success.hidden = true;
      form.hidden = false;
      const first = form.querySelector('input:not([type="hidden"]):not([tabindex="-1"])');
      if (first) first.focus();
    });
  }
});

// ============ Footer year ============
document.querySelectorAll('.js-year').forEach(el => { el.textContent = new Date().getFullYear(); });

// ============ Report: save as PDF ============
document.querySelectorAll('.js-print').forEach(b => b.addEventListener('click', () => window.print()));
