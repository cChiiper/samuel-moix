const menuToggle = document.querySelector('.menu-toggle');
const navigation = menuToggle.closest('nav');
const menuLinks = [...navigation.querySelectorAll('a')];
const sections = menuLinks.map(link => document.querySelector(link.hash));
const header = document.querySelector('.site-header');
let currentLink;

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.hidden = false;
menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

document.addEventListener('click', event => {
  if (!menuToggle.contains(event.target)) setMenu(false);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});

navigation.addEventListener('focusout', event => {
  if (!navigation.contains(event.relatedTarget)) setMenu(false);
});

function highlightSection() {
  const headerBottom = header.offsetHeight;
  const marker = headerBottom + Math.min(window.innerHeight * 0.24, sections[0].offsetHeight / 2);
  let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);

  // On tall screens several destinations can share the last scroll position.
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  if (atEnd) {
    const target = menuLinks.findIndex(link => link.hash === location.hash);
    const inView = target >= 0 && sections[target].getBoundingClientRect().top >= headerBottom - 2;
    active = inView ? target : sections.length - 1;
  }

  if (currentLink === menuLinks[active]) return;
  currentLink?.removeAttribute('aria-current');
  currentLink = menuLinks[active];
  currentLink?.setAttribute('aria-current', 'location');
}

highlightSection();
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('hashchange', highlightSection);
window.addEventListener('resize', highlightSection);
window.addEventListener('pageshow', highlightSection);
document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', highlightSection));

// Keep the address and article links usable if a browser denies clipboard access.
function enableCopy(button, value, feedback, message, fallback) {
  const icon = button.querySelector('use');
  const initial = feedback.textContent;
  let feedbackTimer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    clearTimeout(feedbackTimer);
    try {
      await navigator.clipboard.writeText(value);
      feedback.textContent = message;
      icon.setAttribute('href', '#check');
    } catch {
      icon.setAttribute('href', '#copy');
      fallback();
      return;
    }
    feedbackTimer = setTimeout(() => {
      feedback.textContent = initial;
      icon.setAttribute('href', '#copy');
    }, 3000);
  });
}

if (navigator.clipboard?.writeText) {
  const email = document.querySelector('.email a');
  const status = document.querySelector('.copy-result');
  enableCopy(document.querySelector('.copy'), email.textContent.trim(), status, 'Email address copied', () => {
    window.getSelection().selectAllChildren(email);
    status.textContent = 'Address selected. Copy it manually.';
  });

  for (const button of document.querySelectorAll('.copy-doi')) {
    const url = button.closest('.paper').querySelector('h3 a').href;
    const doi = new URL(url).pathname.slice(1);
    const label = button.querySelector('span');
    label.setAttribute('aria-live', 'polite');
    enableCopy(button, doi, label, 'Copied', () => {
      label.textContent = doi;
      window.getSelection().selectAllChildren(label);
    });
  }
}
