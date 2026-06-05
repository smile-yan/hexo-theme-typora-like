(function () {
  var btn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    var light = document.getElementById('prism-light');
    var dark = document.getElementById('prism-dark');
    if (light && dark) {
      light.media = theme === 'dark' ? 'not all' : 'all';
      dark.media = theme === 'dark' ? 'all' : 'not all';
    }
  }

  // 初始化按钮图标（与 head.ejs 中已设定的 data-theme 同步）
  var initTheme = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(initTheme);

  if (btn) {
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', next);
      applyTheme(next);
    });
  }

  // TOC 滚动高亮
  var tocLinks = document.querySelectorAll('.post-toc .toc-link');
  if (!tocLinks.length) return;

  var idToLink = {};
  tocLinks.forEach(function (link) {
    var id = decodeURIComponent(link.getAttribute('href').replace(/^#/, ''));
    idToLink[id] = link;
  });

  var activeLink = null;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        if (activeLink) activeLink.classList.remove('active');
        activeLink = idToLink[entry.target.id] || null;
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, {
    rootMargin: '0px 0px -70% 0px',
    threshold: 0
  });

  document.querySelectorAll(
    '.post-body h1[id], .post-body h2[id], .post-body h3[id], .post-body h4[id]'
  ).forEach(function (heading) {
    observer.observe(heading);
  });
})();
