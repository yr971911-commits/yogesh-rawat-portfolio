'use strict';
(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const settings = window.PortfolioBindings.apply(window.PORTFOLIO_CONFIG, document);
  const themeToggle = $('#theme-toggle');
  const updateTheme = () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    themeToggle.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    themeToggle.title = 'Switch to ' + next + ' theme';
  };
  updateTheme();
  themeToggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('yr-theme', root.dataset.theme); } catch (_) {}
    updateTheme();
  });

  const menu = $('#menu-toggle');
  const nav = $('#navigation');
  function closeMenu(returnFocus = false) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    if (returnFocus) menu.focus();
  }
  menu.addEventListener('click', () => {
    if (nav.classList.contains('open')) return closeMenu();
    nav.classList.add('open');
    menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Close navigation');
  });
  $$('a', nav).forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) closeMenu(true);
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', () => closeMenu());

  const image = $('#profile-image');
  if (settings.showProfileImage && settings.profileImage) {
    image.addEventListener('load', () => { image.hidden = false; $('.initials').hidden = true; });
    image.addEventListener('error', () => { image.hidden = true; $('.initials').hidden = false; });
    image.src = settings.profileImage;
  }
  const art = $('.hero-art');
  art.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const rect = art.getBoundingClientRect();
    art.style.setProperty('--mx', ((event.clientX - rect.left) / rect.width - .5) * 12);
    art.style.setProperty('--my', ((event.clientY - rect.top) / rect.height - .5) * 12);
  });
  art.addEventListener('pointerleave', () => {
    art.style.setProperty('--mx', 0); art.style.setProperty('--my', 0);
  });

  const roles = ['.NET Full Stack Developer', 'Enterprise Software Engineer', 'AI-Assisted Developer', 'REST API Developer', 'Angular & React Developer', 'Technical Lead – Healthcare Project'];
  const role = $('#role-text');
  let timer, index = 0, letters = roles[0].length, deleting = true;
  function type() {
    if (reduced.matches || document.hidden) return;
    const value = roles[index];
    role.textContent = value.slice(0, letters);
    if (deleting && letters === 0) { index = (index + 1) % roles.length; deleting = false; timer = setTimeout(type, 150); }
    else if (!deleting && letters === value.length) { deleting = true; timer = setTimeout(type, 2300); }
    else { letters += deleting ? -1 : 1; timer = setTimeout(type, deleting ? 27 : 48); }
  }
  function restartTyping() {
    clearTimeout(timer);
    index = 0; letters = roles[0].length; deleting = true; role.textContent = roles[0];
    if (!reduced.matches && !document.hidden) timer = setTimeout(type, 2500);
  }
  restartTyping();
  reduced.addEventListener('change', restartTyping);
  document.addEventListener('visibilitychange', restartTyping);

  const sections = $$('nav a').map(link => ({ link, section: $(link.hash) }));
  let scrollQueued = false;
  const top = $('#back-top');
  function updateScroll() {
    scrollQueued = false;
    const position = window.scrollY;
    const available = document.documentElement.scrollHeight - window.innerHeight;
    $('.progress').style.transform = 'scaleX(' + (available > 0 ? Math.min(1, position / available) : 0) + ')';
    top.hidden = position < 550;
    let current = sections[0];
    for (const item of sections) {
      if (item.section.getBoundingClientRect().top <= 145) current = item;
    }
    if (available > 0 && position >= available - 10) current = sections[sections.length - 1];
    sections.forEach(item => {
      if (item === current) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });
  }
  function queueScroll() {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); }
  }
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll);
  updateScroll();
  top.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' }); });

  let observer;
  if ('IntersectionObserver' in window && !reduced.matches) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.remove('pending'); observer.unobserve(entry.target);
      }
    }, { threshold: .07 });
    $$('.reveal').forEach(element => {
      if (element.getBoundingClientRect().top > window.innerHeight) element.classList.add('pending');
      observer.observe(element);
    });
  }
  $$('.filter').forEach(button => button.addEventListener('click', () => {
    const group = button.dataset.group;
    const key = button.dataset.filter;
    const attribute = group === 'skills' ? 'skill' : 'project';
    $$('[data-group="' + group + '"]').forEach(item => {
      const active = item === button;
      item.classList.toggle('selected', active);
      item.setAttribute('aria-pressed', String(active));
    });
    $$('[data-' + attribute + ']').forEach(card => {
      card.hidden = key !== 'all' && card.dataset[attribute] !== key;
      if (!card.hidden) { card.classList.remove('pending'); observer?.unobserve(card); }
    });
    queueScroll();
  }));

  const dialog = $('#case-dialog');
  const content = $('#case-content');
  let trigger = null;
  $$('.case-btn').forEach(button => button.addEventListener('click', () => {
    const template = $('#case-' + button.dataset.case);
    if (!template) return;
    trigger = button;
    content.replaceChildren(template.content.cloneNode(true));
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    $('#close-dialog').focus();
  }));
  $('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    trigger?.focus(); trigger = null;
    content.replaceChildren();
  });

  $('#copy-email').addEventListener('click', async () => {
    const email = settings.email;
    if (!email) return;
    const status = $('#copy-status');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(email);
      status.textContent = 'Email address copied.';
    } catch (_) {
      const field = document.createElement('textarea');
      field.value = email; field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
      document.body.append(field); field.select();
      try { status.textContent = document.execCommand('copy') ? 'Email address copied.' : 'Copy manually: ' + email; }
      catch (_) { status.textContent = 'Copy manually: ' + email; }
      field.remove(); $('#copy-email').focus();
    }
  });

  const form = $('#contact-form');
  if (!settings.email) {
    form.querySelector('button[type=submit]').disabled = true;
    $('#form-status').textContent = 'Contact email is not configured.';
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!settings.email) return;
    const fields = ['name', 'email', 'subject', 'message'].map(key => form.elements.namedItem(key));
    for (const field of fields) field.setCustomValidity(field.value.trim() ? '' : 'Please enter a value.');
    if (!form.reportValidity()) return;
    const [name, email, subject, message] = fields.map(field => field.value.trim());
    const safeSubject = subject.replace(/[\r\n]+/g, ' ');
    const body = 'Name: ' + name + '\r\nEmail: ' + email + '\r\n\r\n' + message;
    $('#form-status').textContent = 'Opening your email application to prepare a draft. Review and send it from there. No message has been sent by this site.';
    window.location.href = 'mailto:' + settings.email + '?subject=' + encodeURIComponent(safeSubject) + '&body=' + encodeURIComponent(body);
  });
  form.addEventListener('input', event => event.target.setCustomValidity?.(''));
  $('#year').textContent = String(new Date().getFullYear());
})();
