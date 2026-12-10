/* juani.me — desktop split view.
 * Pane selection is pure CSS (:target + :has() in desktop.css) and works
 * without this file. This keeps three things in step: the status-bar clock,
 * aria-current plus the tab title, and the build hash.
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
  function sync() {
    // From location.hash, not :target: after the redirect from index.html the
    // script can run before the browser has marked the target.
    var target = document.getElementById(location.hash.slice(1));
    var pane = target && target.classList.contains('pane') ? target : document.getElementById('about');
    for (var i = 0; i < links.length; i++) {
      if (links[i].hash === '#' + pane.id) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
    document.title = pane === target
      ? pane.querySelector('.nav-title').textContent + ' | Juani Villanueva'
      : baseTitle;
  }
  window.addEventListener('hashchange', sync);
  sync();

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
