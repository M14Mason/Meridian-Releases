// Fills the download buttons from the latest GitHub release of this repository.
// The repository is derived from the page address (<owner>.github.io/<repo>/), so the page works after a rename.
(function () {
  'use strict';
  var owner = location.hostname.split('.')[0] || 'm14mason';
  var repo = location.pathname.split('/')[1] || 'Meridian-Releases';
  var api = 'https://api.github.com/repos/' + owner + '/' + repo + '/releases/latest';
  var status = document.getElementById('dl-status');
  var patterns = {
    'mac-arm64': /-mac-arm64\.dmg$/,
    'mac-x64': /-mac-x64\.dmg$/,
    'win': /-windows-setup\.exe$/,
    'linux-appimage': /-linux-[A-Za-z0-9_]+\.AppImage$/,
    'linux-deb': /-linux-[A-Za-z0-9_]+\.deb$/
  };
  function guessOs() {
    var ua = navigator.userAgent;
    if (/Windows/.test(ua)) return 'win';
    if (/Mac/.test(ua)) return 'mac-arm64';
    if (/Linux/.test(ua)) return 'linux-appimage';
    return null;
  }
  var buttons = document.querySelectorAll('[data-os]');
  buttons.forEach(function (b) { b.setAttribute('aria-disabled', 'true'); });
  fetch(api, { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); })
    .then(function (rel) {
      var assets = Array.isArray(rel.assets) ? rel.assets : [];
      var found = 0;
      buttons.forEach(function (b) {
        var re = patterns[b.getAttribute('data-os')];
        var a = assets.filter(function (x) { return re.test(x.name); })[0];
        if (a && /^https:\/\/github\.com\//.test(a.browser_download_url)) {
          b.href = a.browser_download_url;
          b.removeAttribute('aria-disabled');
          found++;
        }
      });
      var v = String(rel.tag_name || '').replace(/[^0-9A-Za-z.]/g, '');
      document.getElementById('version').textContent = v ? v : '';
      status.textContent = found ? 'Latest version ' + v + '.' : 'No installers in the latest release yet.';
      var os = guessOs();
      var mine = os && document.querySelector('[data-os="' + os + '"]');
      var primary = document.getElementById('primary');
      if (mine && mine.getAttribute('aria-disabled') !== 'true') {
        primary.href = mine.href;
        primary.textContent = 'Download for ' + mine.textContent;
        document.getElementById('primary-note').textContent = v + '. Other systems below.';
      }
    })
    .catch(function () {
      status.innerHTML = '';
      status.appendChild(document.createTextNode('Could not load the latest version. '));
      var l = document.createElement('a');
      l.href = 'https://github.com/' + owner + '/' + repo + '/releases/latest';
      l.textContent = 'See all downloads';
      status.appendChild(l);
    });
})();
