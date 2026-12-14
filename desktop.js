/* juani.me — desktop split view.
 * Pane selection is pure CSS (:target + :has() in desktop.css) and works
 * without this file. This keeps three things in step: the status-bar clock,
 * aria-current plus the tab title, and the build hash. It also runs the
 * skip link.
 */

(function () {
  var baseTitle = document.title;

  // Status-bar clock, re-armed at the top of every minute.
  var timeEl = document.getElementById('status-time');
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var d = new Date();
    timeEl.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
    setTimeout(tick, 60000 - d.getSeconds() * 1000 - d.getMilliseconds());
  }
  tick();

  // Tell assistive tech and the history menu which section is open.
  var links = document.querySelectorAll('.master a[href^="#"]');
  // One pane shows at a time only in the split view (see desktop.css). In the
  // one-column fallback every section is on the page, so none is "current".
  var split = window.matchMedia('(min-width: 760px)');
  var hasHas = !!(window.CSS && CSS.supports && CSS.supports('selector(:has(*))'));
  function hashId() {
    // The browser decodes the hash before it picks :target, so match it.
    try { return decodeURIComponent(location.hash.slice(1)); }
    catch (e) { return ''; }   // malformed escape, such as "#%"
  }
  function sync() {
    // From location.hash, not :target: after the redirect from index.html the
    // script can run before the browser has marked the target.
    var id = hashId();
    var target = id ? document.getElementById(id) : null;
    var pane = target && target.classList.contains('pane') ? target : document.getElementById('about');
    var paned = hasHas && split.matches;
    for (var i = 0; i < links.length; i++) {
      if (paned && links[i].hash === '#' + pane.id) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
    document.title = pane === target
      ? pane.querySelector('.nav-title').textContent + ' | Juani Villanueva'
      : baseTitle;
  }
  // Panes swap without a page load, so move focus to the one the link opened;
  // otherwise focus drops to <body> and screen readers announce nothing.
  var panes = document.querySelectorAll('.pane');
  for (var j = 0; j < panes.length; j++) panes[j].tabIndex = -1;
  window.addEventListener('hashchange', function () {
    sync();
    var pane = document.getElementById(hashId());
    if (pane && pane.classList.contains('pane')) pane.focus();
  });
  if (split.addEventListener) split.addEventListener('change', sync);
  else split.addListener(sync);
  sync();

  // Skip link: move focus into the detail pane. It must not navigate, because
  // a hash that names no pane would snap the view back to About.
  var skip = document.getElementById('skip-link');
  skip.hidden = false;
  skip.addEventListener('click', function () {
    document.getElementById('main').focus();
  });

  // bake-build.sh stamps the build hash into index.html only, so read it from
  // there instead of keeping a second copy that would go stale.
  fetch('index.html')
    .then(function (res) { return res.ok ? res.text() : ''; })
    .then(function (html) {
      var m = /id="build-hash">([0-9a-f]{6})</.exec(html);
      if (!m) return;
      document.getElementById('build-hash').textContent = m[1];
      document.getElementById('build-row').hidden = false;
    })
    .catch(function () {});
})();
