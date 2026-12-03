const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setMenuOpen(isOpen) {
  navLinks.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
}

navLinks.closest('nav').classList.add('nav-enhanced');
navToggle.addEventListener('click', () => {
  setMenuOpen(navToggle.getAttribute('aria-expanded') === 'false');
});

navLinks.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || navToggle.getAttribute('aria-expanded') !== 'true') return;

  setMenuOpen(false);
  document.getElementById(link.hash.slice(1)).focus({ preventScroll: true });
});

navToggle.closest('nav').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
});

window.matchMedia('(max-width: 700px)').addEventListener('change', () => setMenuOpen(false));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    navToggle.focus();
  }
});

const navItems = [...navLinks.querySelectorAll('a')];
const sections = navItems.map(link => document.getElementById(link.hash.slice(1)));
let scrollFrame;

function updateActiveSection() {
  scrollFrame = undefined;
  const readingLine = window.innerHeight * 0.35;
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= readingLine);

  navItems.forEach((link, index) => {
    link.classList.toggle('active', index === active);
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function scheduleSectionUpdate() {
  scrollFrame ??= requestAnimationFrame(updateActiveSection);
}

window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
window.addEventListener('resize', scheduleSectionUpdate);
updateActiveSection();
