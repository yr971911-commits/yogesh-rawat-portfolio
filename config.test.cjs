// Optional developer tests: node tests/config.test.cjs
// Node is not required to run the portfolio. No packages are needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const context = vm.createContext({ window: {}, URL });
vm.runInContext(read('js/config.js'), context);
vm.runInContext(read('js/config-bindings.js'), context);
const { PORTFOLIO_CONFIG: config, PortfolioBindings: bindings } = context.window;

function fakeElement(text = '') {
  return {
    hidden: true,
    textContent: text,
    attributes: {},
    setAttribute(key, value) { this.attributes[key] = value; },
    removeAttribute(key) { delete this.attributes[key]; }
  };
}

function fakeDocument() {
  const groups = new Map();
  const schema = fakeElement('{"@type":"Person","name":"Yogesh Rawat"}');
  const added = [];
  return {
    groups, schema, added,
    querySelectorAll(selector) {
      if (!groups.has(selector)) {
        const count = selector.includes('data-link="github"') ? 3 : 1;
        groups.set(selector, Array.from({ length: count }, () => fakeElement()));
      }
      return groups.get(selector);
    },
    getElementById(id) { return id === 'person-schema' ? schema : null; },
    createElement(tag) { return Object.assign(fakeElement(), { tag }); },
    head: { appendChild(node) { added.push(node); } }
  };
}

// The default config has a real LinkedIn URL, an empty GitHub URL and existing resume.
const initial = fakeDocument();
const initialSettings = bindings.apply(config, initial);
assert.equal(initialSettings.github, '');
assert.ok(initial.groups.get('[data-link="github"]').every(link => link.hidden));
assert.equal(initial.groups.get('[data-link-group="github"]')[0].hidden, true);
assert.equal(initial.groups.get('[data-link="linkedin"]')[0].hidden, false);
assert.equal(initial.groups.get('[data-link="resume"]')[0].attributes.href, config.assets.resume);
assert.ok(fs.existsSync(path.join(root, config.assets.resume)));
assert.deepEqual(JSON.parse(initial.schema.textContent).sameAs, [config.social.linkedin]);

// One setting populates all account links and the contact group.
const edited = {
  ...config,
  social: { ...config.social, github: 'https://github.com/example-user' },
  contact: { email: 'test@example.com', phone: '+91 99999 99999' },
  seo: { siteUrl: 'https://example.com/portfolio/', socialImage: 'https://example.com/preview.png' }
};
const doc = fakeDocument();
bindings.apply(edited, doc);
assert.ok(doc.groups.get('[data-link="github"]').every(link =>
  !link.hidden && link.attributes.href === edited.social.github));
assert.equal(doc.groups.get('[data-link-group="github"]')[0].hidden, false);
assert.equal(doc.groups.get('[data-link="email"]')[0].attributes.href, 'mailto:test@example.com');
assert.equal(doc.groups.get('[data-value="email"]')[0].textContent, 'test@example.com');
assert.equal(doc.groups.get('[data-link="phone"]')[0].attributes.href, 'tel:+919999999999');
assert.equal(doc.added.length, 4);
assert.ok(JSON.parse(doc.schema.textContent).sameAs.includes(edited.social.github));

// Unsafe and incorrectly scoped account URLs never become navigation targets.
for (const github of ['javascript:alert(1)', 'https://github.com.evil.example/foo', 'http://github.com/foo', 'https://user:pass@github.com/foo', '']) {
  assert.equal(bindings.normalize({ ...config, social: { github } }).github, '');
}
assert.equal(bindings.normalize({ assets: { resume: 'assets/../private.pdf' } }).resume, '');
assert.equal(bindings.normalize({ contact: { email: 'test@example.com?bcc=other@example.com' } }).email, '');
const markup = read('index.html');
assert.equal((markup.match(/data-link="github"/g) || []).length, 3);
assert.equal((markup.match(/data-link="resume"/g) || []).length, 3);
assert.ok(!markup.includes(config.social.linkedin));
assert.ok(!markup.includes(config.contact.email));
assert.ok(!markup.includes(config.contact.phone.replace(/[^+\d]/g, '')));
assert.ok(!markup.includes(config.contact.phone));
assert.ok(!read('js/script.js').includes(config.contact.email));
console.log('PASS: shared configuration, GitHub hidden/visible behavior, all three URL bindings, contact/resume, SEO, schema, invalid URL rejection and no hardcoded account data in HTML.');
