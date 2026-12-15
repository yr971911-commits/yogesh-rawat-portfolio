/*
 * Bind the public configuration to the page. Edit config.js, not this file,
 * when account URLs or contact details change.
 */
(function (global) {
  'use strict';

  function httpsUrl(value, hosts) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value.trim());
      if (url.protocol !== 'https:' || url.username || url.password) return '';
      if (hosts && !hosts.includes(url.hostname.toLowerCase())) return '';
      return url.href;
    } catch (_) { return ''; }
  }

  function assetPath(value) {
    // Keep locally served assets within the assets directory.
    if (typeof value !== 'string') return '';
    const path = value.trim();
    return /^assets\/[A-Za-z0-9._/-]+$/.test(path) &&
      !path.split('/').some(part => part === '..' || part === '.') ? path : '';
  }

  function normalize(config) {
    const email = typeof config.contact?.email === 'string' ? config.contact.email.trim() : '';
    const phone = typeof config.contact?.phone === 'string' ? config.contact.phone.trim() : '';
    const validEmail = /^[^\s@?&#\r\n]+@[^\s@?&#\r\n]+\.[^\s@?&#\r\n]+$/.test(email) ? email : '';
    const validPhone = /^\+?[\d ()-]{5,25}$/.test(phone) && /\d{5}/.test(phone.replace(/\D/g, '')) ? phone : '';
    return {
      github: httpsUrl(config.social?.github, ['github.com', 'www.github.com']),
      linkedin: httpsUrl(config.social?.linkedin, ['linkedin.com', 'www.linkedin.com']),
      email: validEmail,
      phone: validPhone,
      resume: assetPath(config.assets?.resume),
      profileImage: assetPath(config.assets?.profileImage),
      showProfileImage: config.assets?.showProfileImage === true,
      siteUrl: httpsUrl(config.seo?.siteUrl),
      socialImage: httpsUrl(config.seo?.socialImage)
    };
  }

  function apply(config, doc) {
    const settings = normalize(config || {});
    const links = {
      github: settings.github,
      linkedin: settings.linkedin,
      email: settings.email ? 'mailto:' + settings.email : '',
      phone: settings.phone ? 'tel:' + settings.phone.replace(/[^+\d]/g, '') : '',
      resume: settings.resume
    };

    Object.entries(links).forEach(([key, href]) => {
      doc.querySelectorAll('[data-link="' + key + '"]').forEach(element => {
        if (href) element.setAttribute('href', href);
        else element.removeAttribute('href');
        element.hidden = !href;
      });
      doc.querySelectorAll('[data-link-group="' + key + '"]').forEach(element => {
        element.hidden = !href;
      });
    });

    ['email', 'phone'].forEach(key => {
      doc.querySelectorAll('[data-value="' + key + '"]').forEach(element => {
        element.textContent = settings[key];
      });
    });

    function addHead(tag, attrs) {
      const element = doc.createElement(tag);
      Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
      doc.head.appendChild(element);
    }
    if (settings.siteUrl) {
      addHead('link', { rel: 'canonical', href: settings.siteUrl });
      addHead('meta', { property: 'og:url', content: settings.siteUrl });
    }
    if (settings.socialImage) {
      addHead('meta', { property: 'og:image', content: settings.socialImage });
      addHead('meta', { name: 'twitter:image', content: settings.socialImage });
    }

    const schema = doc.getElementById('person-schema');
    if (schema) {
      try {
        const person = JSON.parse(schema.textContent);
        person.sameAs = [settings.github, settings.linkedin].filter(Boolean);
        if (settings.siteUrl) person.url = settings.siteUrl;
        schema.textContent = JSON.stringify(person);
      } catch (_) { /* Leave existing valid static metadata intact. */ }
    }
    return settings;
  }

  global.PortfolioBindings = Object.freeze({ normalize, apply });
})(window);
