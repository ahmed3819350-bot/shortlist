// Settings for the Shortlist website.
window.SHORTLIST_SITE = {
  downloadUrl: 'https://apps.microsoft.com/detail/9MW4JWT2DS98',
  interviewPrep: true // the try-out must be built the same way (scripts/web-demo.js --prep)
};
document.addEventListener('DOMContentLoaded', function () {
  var c = window.SHORTLIST_SITE;
  Array.prototype.forEach.call(document.querySelectorAll('[data-download]'), function (a) { a.href = c.downloadUrl; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-prep]'), function (n) { n.hidden = !c.interviewPrep; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-no-prep]'), function (n) { n.hidden = c.interviewPrep; });
});
