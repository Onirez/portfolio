import '@fontsource-variable/manrope';
import './styles.css';
import './sections.css';
import './projects.css';

const glowMotion = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');

for (const card of document.querySelectorAll('.glow-card')) {
  card.addEventListener('pointermove', (event) => {
    if (!glowMotion.matches || event.pointerType !== 'mouse') return;

    const { left, top, width, height } = card.getBoundingClientRect();
    card.style.setProperty('--card-glow-x', `${event.clientX - left - width / 2}px`);
    card.style.setProperty('--card-glow-y', `${event.clientY - top - height / 2}px`);
  }, { passive: true });
}

const copyEmail = document.querySelector('[data-copy-email]');
const contactEmail = document.querySelector('.contact-email-address').textContent;
const contactStatus = document.querySelector('[data-contact-status]');

if (navigator.clipboard?.writeText) {
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    contactStatus.textContent = '';
    try {
      await navigator.clipboard.writeText(contactEmail);
      contactStatus.textContent = 'Email copied.';
    } catch {
      contactStatus.textContent = 'Select the email address to copy it.';
    }
  });
}

const envelope = document.querySelector('.contact-envelope');
const envelopeToggle = envelope.querySelector('.contact-envelope-toggle');
envelopeToggle.hidden = false;
envelopeToggle.addEventListener('click', () => {
  const isRaised = envelopeToggle.getAttribute('aria-pressed') === 'true';
  envelopeToggle.setAttribute('aria-pressed', String(!isRaised));
});

document.addEventListener('pointerup', (event) => {
  if (envelopeToggle.getAttribute('aria-pressed') === 'true' && !envelope.contains(event.target)) {
    envelopeToggle.setAttribute('aria-pressed', 'false');
  }
}, { passive: true });

const tablist = document.querySelector('.process-tabs');
const tabs = [...tablist.querySelectorAll('[role="tab"]')];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
const stepNumber = document.querySelector('[data-workflow-step]');
const progressTrack = document.querySelector('.workflow-progress');
const previousStep = document.querySelector('[data-workflow-previous]');
const nextStep = document.querySelector('[data-workflow-next]');
const verticalTabs = window.matchMedia('(min-width: 46rem)');
let activeStep = 0;

function selectStep(index) {
  if (index < 0 || index >= tabs.length || index === activeStep) return;
  activeStep = index;

  for (const [tabIndex, tab] of tabs.entries()) {
    const isSelected = tabIndex === index;
    const panel = panels[tabIndex];
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    panel.inert = !isSelected;
    panel.hidden = !isSelected;
  }

  stepNumber.textContent = String(index + 1);
  progressTrack.style.setProperty('--step-progress', (index + 1) / tabs.length);
  previousStep.setAttribute('aria-disabled', String(index === 0));
  nextStep.setAttribute('aria-disabled', String(index === tabs.length - 1));
}

function updateTabOrientation() {
  tablist.setAttribute('aria-orientation', verticalTabs.matches ? 'vertical' : 'horizontal');
}

updateTabOrientation();
verticalTabs.addEventListener('change', updateTabOrientation);

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectStep(index));
}

previousStep.addEventListener('click', () => selectStep(activeStep - 1));
nextStep.addEventListener('click', () => selectStep(activeStep + 1));

const workflowDetail = document.querySelector('.workflow-detail');
let swipeStart = null;

workflowDetail.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'touch') return;

  swipeStart = null;
  if (!event.isPrimary || event.target.closest('button')) return;

  swipeStart = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
}, { passive: true });

workflowDetail.addEventListener('pointerup', (event) => {
  if (swipeStart?.pointerId !== event.pointerId) return;

  const horizontal = event.clientX - swipeStart.x;
  const vertical = event.clientY - swipeStart.y;
  swipeStart = null;

  if (Math.abs(horizontal) < 44 || Math.abs(horizontal) <= 1.4 * Math.abs(vertical)) return;
  selectStep(activeStep + (horizontal < 0 ? 1 : -1));
}, { passive: true });

workflowDetail.addEventListener('pointercancel', (event) => {
  if (swipeStart?.pointerId === event.pointerId) swipeStart = null;
});

tablist.addEventListener('keydown', (event) => {
  const index = tabs.indexOf(event.target);
  if (index < 0) return;

  const step = {
    [verticalTabs.matches ? 'ArrowUp' : 'ArrowLeft']: (index + tabs.length - 1) % tabs.length,
    [verticalTabs.matches ? 'ArrowDown' : 'ArrowRight']: (index + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];

  if (step === undefined) return;
  event.preventDefault();
  selectStep(step);
  tabs[step].focus();
});

const nav = document.querySelector('.site-nav');
const sections = [...nav.querySelectorAll('a')].map((link) => ({
  link,
  target: document.querySelector(link.hash),
}));
let activeSection = null;

function updateNavigation() {
  const offset = nav.getBoundingClientRect().bottom + 48;
  let current = null;
  for (const section of sections) {
    if (section.target.getBoundingClientRect().top <= offset) current = section;
  }

  const pageBottom = document.documentElement.scrollHeight - window.innerHeight;
  if (pageBottom > 0 && window.scrollY >= pageBottom - 2) current = sections.at(-1);

  if (current === activeSection) return;
  activeSection?.link.removeAttribute('aria-current');
  current?.link.setAttribute('aria-current', 'location');
  activeSection = current;
}

let pendingFrame = false;
function scheduleNavigationUpdate() {
  if (pendingFrame) return;
  pendingFrame = true;
  requestAnimationFrame(() => {
    pendingFrame = false;
    updateNavigation();
  });
}

window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
window.addEventListener('resize', scheduleNavigationUpdate);
window.addEventListener('load', scheduleNavigationUpdate);
updateNavigation();
