/* Optional production-only analytics; never changes navigation or form behavior. */
function initPortfolioAnalytics(win, doc, config) {
  if (!config || config.environment !== 'production' ||
      win.top !== win || win.location.protocol !== 'https:' ||
      !config.domains.includes(win.location.hostname) ||
      !/^\/(?:index\.html)?$/.test(win.location.pathname) ||
      win.navigator.doNotTrack === '1' || win.navigator.globalPrivacyControl === true ||
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(config.websiteId) ||
      win.__portfolioAnalyticsInitialized) return;
  let trackerUrl;
  try { trackerUrl = new URL(config.scriptUrl); } catch { return; }
  if (trackerUrl.protocol !== 'https:' || trackerUrl.username || trackerUrl.password ||
      trackerUrl.search || trackerUrl.hash) return;
  win.__portfolioAnalyticsInitialized = true;

  win.portfolioAnalyticsBeforeSend = (type, payload) => {
    if (!payload || type === 'identify' || type === 'error') return false;
    const clean = {...payload};
    if (clean.url) {
      try { clean.url = new URL(clean.url, win.location.origin).pathname; }
      catch { clean.url = '/'; }
    }
    if (clean.referrer) {
      try { clean.referrer = new URL(clean.referrer, win.location.origin).origin; }
      catch { clean.referrer = ''; }
    }
    return clean;
  };
  const script = doc.createElement('script');
  script.async = true;
  script.src = trackerUrl.href;
  script.id = 'portfolio-umami';
  script.referrerPolicy = 'origin';
  for (const [key, value] of Object.entries({
    'website-id': config.websiteId, domains: config.domains.join(','),
    'exclude-search': 'true', 'exclude-hash': 'true', 'do-not-track': 'true',
    'before-send': 'portfolioAnalyticsBeforeSend', performance: 'false', errors: 'false'
  })) script.setAttribute('data-' + key, value);
  const track = (name, data = {}) => {
    try { win.umami?.track(name, data)?.catch?.(() => {}); } catch { /* fail open */ }
  };
  const projectName = card => card?.querySelector('h3')?.textContent.trim();
  const viewed = new Set();
  script.addEventListener('load', () => {
    if (!win.umami?.track) return;
    if (win.IntersectionObserver) {
      const observer = new win.IntersectionObserver(entries => {
        for (const entry of entries) {
          const project = projectName(entry.target);
          if (entry.isIntersecting && entry.intersectionRatio >= 0.25 && project && !viewed.has(project)) {
            viewed.add(project);
            track('project_view', {project});
            observer.unobserve(entry.target);
          }
        }
      }, {threshold: 0.25});
      doc.querySelectorAll('#portfolio article').forEach(card => observer.observe(card));
    }
    const click = event => {
      const link = event.target.closest?.('a[href]');
      if (!link) return;
      const project = projectName(link.closest('#portfolio article'));
      const data = project ? {project} : {};
      let url;
      try { url = new URL(link.href, win.location.href); } catch { return; }
      if (link.dataset.analytics === 'resume_download' ||
          (url.origin === win.location.origin && /(?:resume|cv)[^/]*\.pdf$/i.test(url.pathname))) {
        track('resume_download', data);
      } else if (link.dataset.analytics === 'live_demo_click') {
        track('live_demo_click', data);
      } else if (url.hostname === 'github.com') {
        track('github_click', data);
      } else if (url.hostname === 'linkedin.com' || url.hostname === 'www.linkedin.com') {
        track('linkedin_click', data);
      } else if (url.origin === win.location.origin && url.hash === '#contact') {
        track('contact_click');
      } else if (url.protocol === 'mailto:') {
        track('contact_click', {method: 'email'});
      } else if (project && url.protocol === 'https:') {
        track('project_link_click', data);
      }
    };
    doc.addEventListener('click', click, {capture: true, passive: true});
    doc.addEventListener('auxclick', event => { if (event.button === 1) click(event); }, {capture: true, passive: true});
    doc.addEventListener('submit', event => {
      if (event.target.matches('#contact form')) track('contact_submit');
    }, {capture: true, passive: true});
  }, {once: true});
  doc.head.appendChild(script);
}
if (typeof module !== 'undefined' && module.exports) module.exports = initPortfolioAnalytics;
else initPortfolioAnalytics(window, document, window.PORTFOLIO_ANALYTICS);
