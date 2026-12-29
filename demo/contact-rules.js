// What makes a name, an email or a profile address wrong, in words that say how to put it right.
// One set of rules for the guide, My CV and the CV review: the page loads it as a script, the engine requires it.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.contactRules = make(); }(typeof self === 'object' ? self : this, function () {
  'use strict';
  // Slips of the finger on the big mail services. A whole list, so a real but rare address is never called wrong.
  const SLIPS = { 'gmail.com': 'gmial.com gmai.com gmal.com gmil.com gamil.com gmaill.com gmaio.com gnail.com gmali.com gimail.com gmail.co gmail.cm gmail.om gmail.con gmail.comm gmail.co.uk', 'hotmail.com': 'hotmial.com hotmal.com hotmai.com hotmil.com hotamil.com homail.com hotmail.con hotmail.cm hotmaill.com', 'outlook.com': 'outlok.com outloook.com outllok.com outlock.com outook.com outlook.con outlook.cm', 'yahoo.com': 'yaho.com yahooo.com yhoo.com yahho.com yahoo.con yahoo.cm', 'icloud.com': 'iclod.com icoud.com iclould.com icluod.com icloud.con icloud.cm' };
  const MEANT = {}; for (const right of Object.keys(SLIPS)) for (const slip of SLIPS[right].split(' ')) MEANT[slip] = right;

  function name(text) {
    const t = String(text || '').trim();
    if (!t) return 'Add your name.';
    if (/[<>{}[\]\\|@#$%^*_=~+?!]|\d|https?:/i.test(t)) return 'Use only your name here, with no symbols or numbers.';
    if (/^\p{L}(?:\s\p{L}){2,}$/u.test(t)) return 'Take out the spaces between the letters.';
    return '';
  }
  // Worth a look, but some people do write theirs this way.
  const nameHint = text => { const t = String(text || '').trim(); return t && /\p{Ll}/u.test(t) && !/[\p{Lu}\p{Lt}\p{Lo}]/u.test(t) ? 'Start each name with a capital.' : ''; };
  function email(text) {
    const t = String(text || '').trim(), at = t.indexOf('@'), host = t.slice(at + 1).toLowerCase();
    if (!t) return 'Add your email.';
    if (/\s/.test(t)) return 'Take the space out of your email.';
    if (at < 1) return 'Your email needs a name, then @, like alex@gmail.com.';
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>.]{2,}$/.test(t) || /\.\./.test(t)) return 'Finish your email, like alex@gmail.com.';
    const meant = MEANT[host] || (/\.con$/.test(host) ? host.replace(/con$/, 'com') : '');
    return meant ? `Did you mean @${meant}?` : '';
  }
  // The address of one person's page, not of a company, a post or another site.
  function site(text, host, path, ask) {
    const t = String(text || '').trim(); if (!t) return '';
    const m = new RegExp(`^(?:https?://)?(?:[\\w-]+\\.)?${host}/${path}([^\\s/?#]+)/?(?:[?#].*)?(?:[a-z]{2}/?)?$`, 'i').exec(t);
    return m && /^[\p{L}\d%_-]+$/u.test(m[1]) ? '' : ask;
  }
  const linkedin = text => (/^(?:https?:\/\/)?(?:[\w-]+\.)?linkedin\.com\/pub\/[^\s/]/i.test(String(text || '').trim()) ? '' : site(text, 'linkedin\\.com', 'in/', 'Use your own page: linkedin.com/in/your-name.'));
  const github = text => site(text, 'github\\.com', '', 'Use your own page: github.com/your-name.');
  const website = text => { const t = String(text || '').trim(); return !t || (/^(https?:\/\/)?[^\s/$.?#@][^\s@]*\.[^\s@.]{2,}$/i.test(t)) ? '' : 'Try yourname.com.'; };
  return { name, nameHint, email, linkedin, github, website };
}));
