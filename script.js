// ========== Global Fixed Scrollytelling Engine ==========

let targetScrollY = 0;
let currentScrollY = 0;

// Lerp utility
function lerp(start, end, amt) {
  return (1 - amt) * start + amt * end;
}

// Elements
const scrollProgress = document.getElementById('scrollProgress');
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;
const navbar = document.getElementById('navbar');

// Scenes
const sceneHero = document.getElementById('hero');
const heroLeft = sceneHero.querySelector('.hero-left');
const heroRight = sceneHero.querySelector('.hero-right');
const scrollIndicator = sceneHero.querySelector('.scroll-indicator');

const sceneIdentity = document.getElementById('identity');
const identityContent = sceneIdentity.querySelector('.identity-content');

const sceneSkills = document.getElementById('skills');
const skillsTitle = sceneSkills.querySelector('.scene-title');
const skillCards = sceneSkills.querySelectorAll('.skill-category');

const sceneProjects = document.getElementById('projects');
const projectOrgaRec = document.getElementById('proj-orgarec');
const projectFoodMunch = document.getElementById('proj-foodmunch');

const sceneContact = document.getElementById('contact');
const contactTitle = sceneContact.querySelector('.scene-title');
const contactSubtitle = sceneContact.querySelector('.contact-subtitle');
const contactCards = sceneContact.querySelector('.contact-cards');
const footer = sceneContact.querySelector('.footer');

// Theme
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme) html.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('portfolio-theme', next);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', next === 'dark' ? '#0f0e17' : '#f8f7ff');
});

// Cursor
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

if (!isTouchDevice) {
  document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; dot.style.left = mouseX + 'px'; dot.style.top = mouseY + 'px'; });
  function animateRing() {
    ringX += (mouseX - ringX) * 0.15; ringY += (mouseY - ringY) * 0.15;
    ring.style.left = ringX + 'px'; ring.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();
}

function handleInteractiveHover(selector) {
  if (isTouchDevice) return;
  document.querySelectorAll(selector).forEach(el => {
    el.addEventListener('mouseenter', () => { dot.classList.add('expanded'); ring.classList.add('expanded'); });
    el.addEventListener('mouseleave', () => { dot.classList.remove('expanded'); ring.classList.remove('expanded'); });
  });
}

// ========== 3D Tilt Effect ==========
if (!isTouchDevice) {
  document.querySelectorAll('.tilt-target').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -15;
      const rotateY = ((x - centerX) / centerX) * 15;
      card.style.setProperty('--rx', `${rotateX}deg`);
      card.style.setProperty('--ry', `${rotateY}deg`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}
handleInteractiveHover('a, button, [data-cursor="pointer"]');

// MAPPING SCENES TO GLOBAL PROGRESS [0.0 to 1.0]
const PHASES = {
  hero:     { start: 0.00, end: 0.15 },
  identity: { start: 0.15, end: 0.30 },
  skills:   { start: 0.30, end: 0.50 },
  projects: { start: 0.50, end: 0.85 },
  contact:  { start: 0.85, end: 1.00 }
};

// Map local progress (0 to 1) for a specific phase
function getLocalP(globalP, phase) {
  if (globalP <= phase.start) return 0;
  if (globalP >= phase.end) return 1;
  return (globalP - phase.start) / (phase.end - phase.start);
}

// Scene visibility controller
function setSceneActive(scene, isActive) {
  if (isActive) {
    scene.classList.add('active');
    scene.style.opacity = 1;
    scene.style.display = 'flex';
  } else {
    scene.classList.remove('active');
    scene.style.opacity = 0;
    scene.style.display = 'none'; // Performance boost
  }
}

// ================= RENDER LOOP =================
function render() {
  targetScrollY = window.scrollY;
  currentScrollY = lerp(currentScrollY, targetScrollY, 0.08); // silky smooth easing
  
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  // Prevent div by zero, clamped 0 to 1
  const globalP = maxScroll > 0 ? Math.max(0, Math.min(1, currentScrollY / maxScroll)) : 0;
  
  scrollProgress.style.width = (globalP * 100) + '%';

  // Storytelling minimal UI: Hide navbar during deep scroll
  if (globalP > 0.05 && globalP < 0.9) navbar.classList.add('nav-hidden');
  else navbar.classList.remove('nav-hidden');

  // --- HERO ---
  if (globalP < PHASES.identity.start + 0.05) { // Show slightly beyond its end to fade out
    setSceneActive(sceneHero, true);
    const p = getLocalP(globalP, PHASES.hero);
    // Over local progress (0 to 1), elements fade/transform
    const leftOp = 1 - Math.min(1, p * 1.5);
    heroLeft.style.opacity = leftOp;
    heroLeft.style.transform = `translateY(${p * -100}px)`;
    heroLeft.style.filter = `blur(${p * 20}px)`;
    
    scrollIndicator.style.opacity = 1 - Math.min(1, p * 3);
    
    const rightOp = 1 - Math.min(1, p * 1.2);
    heroRight.style.opacity = rightOp;
    heroRight.style.transform = `scale(${1 - p * 0.2}) translateY(${p * -50}px)`;
    
    sceneHero.style.opacity = 1 - Math.max(0, (p - 0.8) * 5); // Final scene fade out
  } else {
    setSceneActive(sceneHero, false);
  }

  // --- IDENTITY ---
  if (globalP > PHASES.hero.end - 0.05 && globalP < PHASES.skills.start + 0.05) {
    setSceneActive(sceneIdentity, true);
    const p = getLocalP(globalP, PHASES.identity);
    
    let op = 0; let scale = 0.8;
    if (p < 0.2) { // 0 to 0.2 fade in
      op = p / 0.2; scale = 0.8 + (op * 0.2);
    } else if (p < 0.8) { // hold
      op = 1; scale = 1.0 + (p - 0.2) * 0.1; // slow zoom
    } else { // 0.8 to 1.0 fade out
      op = 1 - ((p - 0.8) / 0.2);
      scale = 1.06 + ((p - 0.8) * 0.2); 
    }
    identityContent.style.opacity = op;
    identityContent.style.filter = `blur(${(1 - op) * 20}px)`;
    identityContent.style.transform = `scale(${scale})`;
  } else {
    setSceneActive(sceneIdentity, false);
  }

  // --- SKILLS ---
  if (globalP > PHASES.identity.end - 0.05 && globalP < PHASES.projects.start + 0.05) {
    setSceneActive(sceneSkills, true);
    const p = getLocalP(globalP, PHASES.skills);
    
    let titleOp = Math.min(1, p * 5); // 0 to 0.2 fade in
    if (p > 0.8) titleOp = 1 - ((p - 0.8) * 5); // 0.8 to 1.0 fade out
    skillsTitle.style.opacity = Math.max(0, titleOp);
    skillsTitle.style.filter = `blur(${(1 - Math.max(0, titleOp)) * 15}px)`;
    skillsTitle.style.transform = `translateY(${(1 - titleOp) * 40}px)`;

    skillCards.forEach(card => {
      const idx = parseInt(card.dataset.index);
      const start = 0.1 + (idx * 0.1); 
      const end = start + 0.15;
      
      let cardP = 0;
      if (p >= start && p <= end) cardP = (p - start) / (end - start);
      else if (p > end) cardP = 1;

      let exitP = 0; if (p > 0.8) exitP = (p - 0.8) / 0.2;

      const finalOp = cardP - exitP;
      card.style.opacity = Math.max(0, finalOp);
      
      const yOffset = (1 - cardP) * 50 - (exitP * 50);
      const scale = 0.9 + (cardP * 0.1) + (exitP * 0.1);
      card.style.transform = `translateY(${yOffset}px) scale(${scale})`;
    });
  } else {
    setSceneActive(sceneSkills, false);
  }

  // --- PROJECTS ---
  if (globalP > PHASES.skills.end - 0.05 && globalP < PHASES.contact.start + 0.05) {
    setSceneActive(sceneProjects, true);
    const p = getLocalP(globalP, PHASES.projects);
    // Project 1: 0 to 0.5
    animateProjectData(projectOrgaRec, p, 0.0, 0.5);
    // Project 2: 0.5 to 1.0
    animateProjectData(projectFoodMunch, p, 0.5, 1.0);
  } else {
    setSceneActive(sceneProjects, false);
  }

  // --- CONTACT ---
  if (globalP > PHASES.projects.end - 0.05) {
    setSceneActive(sceneContact, true);
    const p = getLocalP(globalP, PHASES.contact);
    
    const tOp = Math.min(1, p * 5);
    contactTitle.style.opacity = tOp;
    contactTitle.style.transform = `translateY(${(1 - tOp) * 40}px)`;

    const subOp = Math.max(0, Math.min(1, (p - 0.1) * 5));
    contactSubtitle.style.opacity = subOp;
    contactSubtitle.style.transform = `translateY(${(1 - subOp) * 40}px)`;

    const cardsOp = Math.max(0, Math.min(1, (p - 0.2) * 5));
    contactCards.style.opacity = cardsOp;
    contactCards.style.transform = `scale(${0.9 + cardsOp * 0.1})`;

    const footOp = Math.max(0, Math.min(1, (p - 0.4) * 5));
    footer.style.opacity = footOp;
  } else {
    setSceneActive(sceneContact, false);
  }

  requestAnimationFrame(render);
}

// Project animation helper
function animateProjectData(elem, globalP, start, end) {
  if (globalP >= start && globalP <= end) {
    elem.classList.add('active');
    const p = (globalP - start) / (end - start);
    
    // Overall fade
    let sceneOp = 1;
    if (p < 0.1) sceneOp = p * 10;
    if (p > 0.9) sceneOp = 1 - ((p - 0.9) * 10);
    elem.style.opacity = sceneOp;

    const title = elem.querySelector('.ps-title');
    const desc = elem.querySelector('.ps-desc');
    const tech = elem.querySelector('.ps-tech');
    const cta = elem.querySelector('.ps-cta');
    const imgWrap = elem.querySelector('.ps-image-wrapper');

    const tP = Math.min(1, p * 5); // 0 to 0.2
    title.style.opacity = tP; 
    title.style.transform = `translateY(${(1 - tP) * 30}px)`;
    title.style.filter = `blur(${(1 - tP) * 15}px)`;

    const iP = Math.max(0, Math.min(1, (p - 0.2) * 5)); // 0.2 to 0.4
    imgWrap.style.opacity = iP; imgWrap.style.transform = `scale(${0.9 + iP * 0.1})`;

    const dP = Math.max(0, Math.min(1, (p - 0.4) * 4)); // 0.4 to 0.65
    desc.style.opacity = dP; desc.style.transform = `translateX(${(1 - dP) * -30}px)`;
    tech.style.opacity = dP; tech.style.transform = `translateX(${(1 - dP) * -30}px)`;

    const cP = Math.max(0, Math.min(1, (p - 0.6) * 5)); // 0.6 to 0.8
    cta.style.opacity = cP; cta.style.transform = `translateY(${(1 - cP) * 20}px)`;
  } else {
    elem.classList.remove('active');
    elem.style.opacity = 0;
  }
}

requestAnimationFrame(render);
