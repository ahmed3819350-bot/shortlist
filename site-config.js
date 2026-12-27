// Download settings for the Shortlist website: change these values for each release.
// The link names the version, so the file downloaded is always the one whose checksum is shown.
window.SHORTLIST_SITE = {
  downloadUrl: 'https://github.com/ahmed3819350-bot/shortlist/releases/download/v0.4.0/Shortlist-Setup-0.4.0.exe',
  version: '0.4.0',
  size: '144 MB',
  interviewPrep: false, // only true when the version above has it; the try-out must match (scripts/web-demo.js --prep)
  sha256: 'b2eb7659d0353d2cf4d2e149dfd4c671cc575b9cdf43d3f86345530b8d9f260e'
};
document.addEventListener('DOMContentLoaded', function () {
  var c = window.SHORTLIST_SITE;
  Array.prototype.forEach.call(document.querySelectorAll('[data-download]'), function (a) { a.href = c.downloadUrl; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-version]'), function (n) { n.textContent = 'Version ' + c.version + ', ' + c.size; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-prep]'), function (n) { n.hidden = !c.interviewPrep; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-no-prep]'), function (n) { n.hidden = c.interviewPrep; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-hash]'), function (n) { n.textContent = c.sha256; });
});
