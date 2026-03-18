/* ═══════════════════════════════════════════════════════════════
   YOU WILL WONDER — index.js
   Features: Parallax · Scroll Indicators · Resize HUD · Volume ·
             Video Controls · Section Tracker · Cursor Coords ·
             Destination Planner · Toast · Modal · Reveal Anims
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ─── DOM references ─── */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

/* HUD */
const hudBreakpoint   = $('breakpoint-badge');
const hudBpLabel      = $('bp-label');
const hudBpSize       = $('bp-size');
const hudBpIcon       = $('bp-icon');
const hudScrollPct    = $('scroll-pct');
const hudVolIcon      = $('vol-icon');
const hudVolLabel     = $('vol-label');
const hudSectionName  = $('section-name');
const hudCursorPos    = $('cursor-pos');
const resizeFlash     = $('resize-flash');

/* Progress bar */
const scrollBar = $('scroll-progress-bar');

/* Nav */
const mainNav = $('main-nav');
const volBtn  = $('vol-btn');

/* Video */
const heroVideo        = $('hero-video');
const playPauseBtn     = $('play-pause-btn');   // legacy ref (unused now)
const muteBtn          = $('mute-btn');          // legacy ref (unused now)
/* Custom Player */
const vpPlayBtn        = $('vp-play-btn');
const vpMuteBtn        = $('vp-mute-btn');
const vpSeek           = $('vp-seek');
const vpSeekFill       = $('vp-seek-fill');
const vpSeekBuffered   = $('vp-seek-buffered');
const vpVolSlider      = $('vp-vol-slider');
const vpVolFill        = $('vp-vol-fill');
const vpVolPct         = $('vp-vol-pct');
const vpSpeedSelect    = $('vp-speed-select');
const vpQualitySelect  = $('vp-quality-select');
const vpFullscreenBtn  = $('vp-fullscreen-btn');
const vpStatusBadge    = $('vp-status-badge');
const vpTimDisplay     = $('vp-time-display');
const vpVolBadge       = $('vp-vol-badge');
const vpSpeedBadge     = $('vp-speed-badge');
const vpQualityBadge   = $('vp-quality-badge');
const videoEndedOverlay = $('video-ended-overlay');
const replayBtn        = $('replay-btn');
const vpSkipBack       = $('vp-skip-back');
const vpSkipFwd        = $('vp-skip-fwd');

/* Planner */
const travellerName = $('traveller-name');
const depDate       = $('dep-date');
const retDate       = $('ret-date');
const travelStyle   = $('travel-style');
const tripNotes     = $('trip-notes');
const addDestBtn    = $('add-dest-btn');
const generateBtn   = $('generate-btn');
const destList      = $('dest-list');
const itineraryOutput  = $('itinerary-output');
const itineraryContent = $('itinerary-content');

/* Modal */
const modalOverlay   = $('modal-overlay');
const modalClose     = $('modal-close');
const modalDestInput = $('modal-dest-input');
const modalConfirm   = $('modal-confirm');

/* Toast */
const toast = $('toast');

/* Contact */
const contactSubmit = $('contact-submit');

/* State */
let destinations  = [];
let isMuted       = true;
let resizeTimer   = null;

/* ═══════════════════════════════════════════════════════════════
   1. BREAKPOINT INDICATOR
═══════════════════════════════════════════════════════════════ */
function updateBreakpoint() {
  const w = window.innerWidth;
  hudBpSize.textContent = w + 'px';

  if (w <= 640) {
    hudBpLabel.textContent = 'Mobile';
    hudBpIcon.textContent = '📱';
    hudBreakpoint.className = 'mobile';
  } else if (w <= 1120) {
    hudBpLabel.textContent = 'Tablet';
    hudBpIcon.textContent = '📟';
    hudBreakpoint.className = 'tablet';
  } else {
    hudBpLabel.textContent = 'Desktop';
    hudBpIcon.textContent = '🖥️';
    hudBreakpoint.className = 'desktop';
  }
}

/* ═══════════════════════════════════════════════════════════════
   2. RESIZE INDICATOR
═══════════════════════════════════════════════════════════════ */
window.addEventListener('resize', () => {
  updateBreakpoint();

  // Flash "RESIZE" badge
  resizeFlash.classList.remove('hidden');
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeFlash.classList.add('hidden');
  }, 1200);
});

/* ═══════════════════════════════════════════════════════════════
   3. SCROLL INDICATORS
═══════════════════════════════════════════════════════════════ */
function updateScrollIndicators() {
  const scrolled = window.scrollY;
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? Math.round((scrolled / maxScroll) * 100) : 0;

  // Progress bar
  scrollBar.style.width = pct + '%';

  // HUD scroll %
  hudScrollPct.textContent = pct + '%';

  // Navbar style on scroll
  if (scrolled > 60) {
    mainNav.classList.add('scrolled');
  } else {
    mainNav.classList.remove('scrolled');
  }

  // Active section tracker
  updateActiveSectionAndDots(scrolled);
}

/* ═══════════════════════════════════════════════════════════════
   4. SECTION + DOT NAV TRACKER
═══════════════════════════════════════════════════════════════ */
const sections = $$('[data-section]');
const dotLinks = $$('.dot-link');

function updateActiveSectionAndDots(scrollY) {
  let currentSection = 'Hero';

  sections.forEach(sec => {
    const top = sec.offsetTop - window.innerHeight * 0.4;
    if (scrollY >= top) {
      currentSection = sec.getAttribute('data-section');
    }
  });

  // HUD section name
  hudSectionName.textContent = currentSection;

  // Dot nav
  dotLinks.forEach(dot => {
    const label = dot.getAttribute('data-label');
    dot.classList.toggle('active', label === currentSection);
  });
}

/* ═══════════════════════════════════════════════════════════════
   5. PARALLAX EFFECT
═══════════════════════════════════════════════════════════════ */
function updateParallax() {
  const scrolled = window.scrollY;

  // Hero background parallax
  const heroBg = $('hero-bg');
  if (heroBg) {
    heroBg.style.transform = `translateY(${scrolled * 0.35}px)`;
  }

  // Hero text parallax
  const heroText = $('hero-text');
  if (heroText) {
    heroText.style.transform = `translateY(${scrolled * 0.18}px)`;
    heroText.style.opacity   = Math.max(0, 1 - scrolled / 500);
  }

  // Quote section parallax
  const quoteBg = document.querySelector('.quote-bg');
  if (quoteBg) {
    const quoteSection = $('quote-section');
    const rect = quoteSection.getBoundingClientRect();
    const offset = (window.innerHeight / 2 - rect.top - rect.height / 2);
    quoteBg.style.transform = `translateY(${offset * 0.3}px)`;
  }

  // Quote text parallax
  const quoteText = $('quote-text');
  if (quoteText) {
    const rect = quoteText.closest('section').getBoundingClientRect();
    const offset = (window.innerHeight / 2 - rect.top - rect.height / 2);
    quoteText.style.transform = `translateY(${offset * -0.06}px)`;
  }
}

/* ═══════════════════════════════════════════════════════════════
   6. CURSOR COORDINATES
═══════════════════════════════════════════════════════════════ */
document.addEventListener('mousemove', e => {
  hudCursorPos.textContent = `${e.clientX}, ${e.clientY}`;
});

/* ═══════════════════════════════════════════════════════════════
   7. VOLUME / AUDIO INDICATOR
═══════════════════════════════════════════════════════════════ */
function setMuteState(muted) {
  isMuted = muted;

  if (heroVideo) {
    heroVideo.muted = muted;
    // If unmuting and volume was 0, restore to 70%
    if (!muted && heroVideo.volume === 0) heroVideo.volume = 0.7;
  }

  // Sync all volume UIs
  const vol = heroVideo ? heroVideo.volume : 0;
  if (typeof updateVolumeUI === 'function') {
    updateVolumeUI(vol, muted);
  } else {
    // Fallback
    hudVolIcon.textContent  = muted ? '🔇' : '🔊';
    hudVolLabel.textContent = muted ? 'Muted' : 'Sound On';
    const navIcon  = document.getElementById('vol-nav-icon');
    const navLabel = document.getElementById('vol-nav-label');
    if (navIcon)  navIcon.textContent  = muted ? '🔇' : '🔊';
    if (navLabel) navLabel.textContent = muted ? 'Muted' : 'Sound On';
  }

  showToast(muted ? '🔇 Audio muted' : '🔊 Audio on');
}

volBtn.addEventListener('click', () => setMuteState(!isMuted));

/* ═══════════════════════════════════════════════════════════════
   8. CUSTOM VIDEO PLAYER
═══════════════════════════════════════════════════════════════ */

/* ── Helpers ── */
function formatTime(s) {
  if (isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return m + ':' + (sec < 10 ? '0' : '') + sec;
}

function updateVideoStatusBadge() {
  if (!heroVideo || !vpStatusBadge) return;
  if (heroVideo.ended) {
    vpStatusBadge.textContent = '⏹ Ended';
    vpStatusBadge.className   = 'vp-badge ended';
  } else if (heroVideo.paused) {
    vpStatusBadge.textContent = '⏸ Paused';
    vpStatusBadge.className   = 'vp-badge paused';
  } else {
    vpStatusBadge.textContent = '▶ Playing';
    vpStatusBadge.className   = 'vp-badge playing';
  }
}

function updateVolumeUI(vol, muted) {
  const pct = muted ? 0 : Math.round(vol * 100);
  if (vpVolFill)   vpVolFill.style.width   = pct + '%';
  if (vpVolSlider) vpVolSlider.value        = pct;
  if (vpVolPct)    vpVolPct.textContent     = pct + '%';
  if (vpVolBadge)  vpVolBadge.textContent   = muted ? '🔇 Muted' : '🔊 ' + pct + '%';
  // HUD badge
  if (hudVolIcon)  hudVolIcon.textContent   = muted ? '🔇' : '🔊';
  if (hudVolLabel) hudVolLabel.textContent  = muted ? 'Muted' : 'Sound On';
  if (vpMuteBtn)   vpMuteBtn.textContent    = muted ? '🔇' : '🔊';
  // Nav pill
  const navIcon  = document.getElementById('vol-nav-icon');
  const navLabel = document.getElementById('vol-nav-label');
  if (navIcon)  navIcon.textContent  = muted ? '🔇' : '🔊';
  if (navLabel) navLabel.textContent = muted ? 'Muted' : 'Sound On';
}

/* ── Video timeupdate ── */
if (heroVideo) {
  heroVideo.addEventListener('timeupdate', () => {
    if (!heroVideo.duration) return;
    const pct = (heroVideo.currentTime / heroVideo.duration) * 100;
    if (vpSeekFill) vpSeekFill.style.width = pct + '%';
    if (vpSeek)     vpSeek.value           = pct;
    if (vpTimDisplay) {
      vpTimDisplay.textContent = formatTime(heroVideo.currentTime) + ' / ' + formatTime(heroVideo.duration);
    }
    updateVideoStatusBadge();
  });

  /* Buffered progress */
  heroVideo.addEventListener('progress', () => {
    if (!heroVideo.duration || !heroVideo.buffered.length) return;
    const bufferedEnd = heroVideo.buffered.end(heroVideo.buffered.length - 1);
    const pct = (bufferedEnd / heroVideo.duration) * 100;
    if (vpSeekBuffered) vpSeekBuffered.style.width = pct + '%';
  });

  /* Ended */
  heroVideo.addEventListener('ended', () => {
    if (videoEndedOverlay) videoEndedOverlay.classList.remove('hidden');
    updateVideoStatusBadge();
    if (vpPlayBtn) vpPlayBtn.textContent = '▶';
    showToast('⏹ Video ended');
  });

  /* Play / pause state */
  heroVideo.addEventListener('play',  () => { updateVideoStatusBadge(); if (vpPlayBtn) vpPlayBtn.textContent = '⏸'; });
  heroVideo.addEventListener('pause', () => { updateVideoStatusBadge(); if (vpPlayBtn) vpPlayBtn.textContent = '▶'; });

  /* Volume change */
  heroVideo.addEventListener('volumechange', () => {
    updateVolumeUI(heroVideo.volume, heroVideo.muted);
    isMuted = heroVideo.muted;
  });

  /* Init UI once metadata loads */
  heroVideo.addEventListener('loadedmetadata', () => {
    if (vpTimDisplay) vpTimDisplay.textContent = '0:00 / ' + formatTime(heroVideo.duration);
    updateVolumeUI(heroVideo.volume, heroVideo.muted);
    updateVideoStatusBadge();
  });
}

/* ── Play / Pause button ── */
if (vpPlayBtn) {
  vpPlayBtn.addEventListener('click', () => {
    if (!heroVideo) return;
    if (heroVideo.paused || heroVideo.ended) {
      if (heroVideo.ended) {
        heroVideo.currentTime = 0;
        if (videoEndedOverlay) videoEndedOverlay.classList.add('hidden');
      }
      heroVideo.play();
      showToast('▶ Playing');
    } else {
      heroVideo.pause();
      showToast('⏸ Paused');
    }
  });
}

/* ── Replay button (ended overlay) ── */
if (replayBtn) {
  replayBtn.addEventListener('click', () => {
    if (!heroVideo) return;
    heroVideo.currentTime = 0;
    if (videoEndedOverlay) videoEndedOverlay.classList.add('hidden');
    heroVideo.play();
    showToast('↺ Replaying');
  });
}

/* ── Skip back / forward ── */
if (vpSkipBack) vpSkipBack.addEventListener('click', () => { if (heroVideo) heroVideo.currentTime = Math.max(0, heroVideo.currentTime - 10); showToast('⟨ −10s'); });
if (vpSkipFwd)  vpSkipFwd.addEventListener('click',  () => { if (heroVideo) heroVideo.currentTime = Math.min(heroVideo.duration, heroVideo.currentTime + 10); showToast('10s ⟩'); });

/* ── Seek bar ── */
if (vpSeek) {
  vpSeek.addEventListener('input', () => {
    if (!heroVideo || !heroVideo.duration) return;
    const t = (vpSeek.value / 100) * heroVideo.duration;
    heroVideo.currentTime = t;
    if (vpSeekFill) vpSeekFill.style.width = vpSeek.value + '%';
  });
}

/* ── Volume slider ── */
if (vpVolSlider) {
  vpVolSlider.addEventListener('input', () => {
    if (!heroVideo) return;
    const vol = vpVolSlider.value / 100;
    heroVideo.volume = vol;
    heroVideo.muted  = vol === 0;
    isMuted = heroVideo.muted;
    updateVolumeUI(vol, isMuted);
  });
}

/* ── Mute button (player bar) ── */
if (vpMuteBtn) {
  vpMuteBtn.addEventListener('click', () => setMuteState(!isMuted));
}

/* ── Speed select ── */
if (vpSpeedSelect) {
  vpSpeedSelect.addEventListener('change', () => {
    if (!heroVideo) return;
    const spd = parseFloat(vpSpeedSelect.value);
    heroVideo.playbackRate = spd;
    if (vpSpeedBadge) vpSpeedBadge.textContent = spd + '× Speed';
    showToast('Speed: ' + spd + '×');
  });
}

/* ── Quality select (visual indicator only — no real stream switch with single MP4) ── */
if (vpQualitySelect) {
  vpQualitySelect.addEventListener('change', () => {
    const q = vpQualitySelect.options[vpQualitySelect.selectedIndex].text;
    if (vpQualityBadge) vpQualityBadge.textContent = q;
    showToast('Quality: ' + q);
  });
}

/* ── Fullscreen ── */
if (vpFullscreenBtn) {
  vpFullscreenBtn.addEventListener('click', () => {
    const section = document.getElementById('video-section');
    if (!document.fullscreenElement) {
      section.requestFullscreen && section.requestFullscreen();
      vpFullscreenBtn.textContent = '⛶';
      showToast('⛶ Fullscreen');
    } else {
      document.exitFullscreen && document.exitFullscreen();
      vpFullscreenBtn.textContent = '⛶';
    }
  });
}

/* ═══════════════════════════════════════════════════════════════
   9. SCROLL REVEAL (Intersection Observer)
═══════════════════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12 });

// Add reveal class to relevant elements
const revealEls = [
  ...$$('.dest-card'),
  ...$$('.g-item'),
  ...$$('.section-header'),
  ...$$('.planner-form'),
  ...$$('.contact-form'),
  ...$$('.big-quote'),
  ...$$('.video-caption'),
];

revealEls.forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

/* ═══════════════════════════════════════════════════════════════
   10. DESTINATION PLANNER
═══════════════════════════════════════════════════════════════ */
function renderDestinations() {
  if (destinations.length === 0) {
    destList.innerHTML = '<li class="empty-state">No destinations added yet.<br />Browse above or use the button.</li>';
    return;
  }

  destList.innerHTML = '';
  destinations.forEach((dest, i) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>✦ ${dest}</span>
      <button class="dest-remove-btn" data-index="${i}">Remove</button>
    `;
    destList.appendChild(li);
  });

  // Remove buttons
  $$('.dest-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index);
      const removed = destinations.splice(idx, 1)[0];
      renderDestinations();
      showToast(`Removed: ${removed}`);
    });
  });
}

function addDestination(name) {
  const trimmed = name.trim();
  if (!trimmed) return showToast('⚠ Please enter a destination');
  if (destinations.includes(trimmed)) return showToast('Already in your list!');
  destinations.push(trimmed);
  renderDestinations();
  showToast(`✦ Added: ${trimmed}`);
}

/* Add button → modal */
addDestBtn.addEventListener('click', openModal);

/* Destination cards "Add to Plan" */
$$('.dest-add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    addDestination(btn.dataset.dest);
  });
});

/* Generate Itinerary */
generateBtn.addEventListener('click', () => {
  if (destinations.length === 0) {
    showToast('⚠ Add at least one destination!');
    return;
  }

  const name    = travellerName.value || 'Traveller';
  const dep     = depDate.value     || 'TBD';
  const ret     = retDate.value     || 'TBD';
  const style   = travelStyle.value || 'Mixed';
  const notes   = tripNotes.value   || 'None';

  const days = destinations.length * 3;
  let itinerary = `✦ ITINERARY FOR ${name.toUpperCase()}\n`;
  itinerary += `${'─'.repeat(40)}\n`;
  itinerary += `Travel Style : ${style}\n`;
  itinerary += `Departure    : ${dep}\n`;
  itinerary += `Return       : ${ret}\n`;
  itinerary += `Duration     : ~${days} days\n`;
  itinerary += `Notes        : ${notes}\n`;
  itinerary += `${'─'.repeat(40)}\n\n`;

  destinations.forEach((dest, i) => {
    const dayStart = i * 3 + 1;
    const dayEnd   = dayStart + 2;
    itinerary += `DAY ${dayStart}–${dayEnd} · ${dest.toUpperCase()}\n`;
    itinerary += `  • Arrive & check into boutique accommodation\n`;
    itinerary += `  • Explore the local old town & markets\n`;
    itinerary += `  • Sunset dinner at a recommended local restaurant\n`;
    itinerary += `  • Guided cultural or nature experience\n`;
    itinerary += `  • Free afternoon for shopping & exploration\n`;
    itinerary += `  • Departure to next destination\n\n`;
  });

  itinerary += `${'─'.repeat(40)}\n`;
  itinerary += `✦ Crafted by You Will Wonder Travel Planner\n`;

  itineraryContent.textContent = itinerary;
  itineraryOutput.classList.remove('hidden');
  showToast('✦ Itinerary generated!');

  setTimeout(() => {
    itineraryOutput.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 200);
});

/* ═══════════════════════════════════════════════════════════════
   11. MODAL
═══════════════════════════════════════════════════════════════ */
function openModal() {
  modalOverlay.classList.remove('hidden');
  setTimeout(() => modalDestInput.focus(), 100);
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  modalDestInput.value = '';
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

modalConfirm.addEventListener('click', () => {
  addDestination(modalDestInput.value);
  closeModal();
});

modalDestInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    addDestination(modalDestInput.value);
    closeModal();
  }
  if (e.key === 'Escape') closeModal();
});

/* ═══════════════════════════════════════════════════════════════
   12. TOAST NOTIFICATION
═══════════════════════════════════════════════════════════════ */
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ═══════════════════════════════════════════════════════════════
   13. CONTACT FORM
═══════════════════════════════════════════════════════════════ */
if (contactSubmit) {
  contactSubmit.addEventListener('click', () => {
    showToast('✉ Message sent! We\'ll be in touch soon.');
  });
}

/* ═══════════════════════════════════════════════════════════════
   14. SMOOTH SCROLL for anchor links
═══════════════════════════════════════════════════════════════ */
$$('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ═══════════════════════════════════════════════════════════════
   15. MAIN SCROLL HANDLER (rAF throttled)
═══════════════════════════════════════════════════════════════ */
let ticking = false;

function onScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateScrollIndicators();
      updateParallax();
      ticking = false;
    });
    ticking = true;
  }
}

window.addEventListener('scroll', onScroll, { passive: true });

/* ═══════════════════════════════════════════════════════════════
   16. KEYBOARD SHORTCUTS INDICATOR
═══════════════════════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  // M = mute toggle
  if (e.key === 'm' || e.key === 'M') {
    setMuteState(!isMuted);
  }
  // P = play/pause video
  if (e.key === 'p' || e.key === 'P') {
    if (heroVideo) {
      if (heroVideo.paused) {
        heroVideo.play();
        showToast('▶ Video playing (P)');
        if (playPauseBtn) playPauseBtn.textContent = '⏸ Pause';
      } else {
        heroVideo.pause();
        showToast('⏸ Video paused (P)');
        if (playPauseBtn) playPauseBtn.textContent = '▶ Play';
      }
    }
  }
  // Escape = close modal
  if (e.key === 'Escape') closeModal();
});

/* ═══════════════════════════════════════════════════════════════
   17. TOUCH / SWIPE INDICATOR
═══════════════════════════════════════════════════════════════ */
let touchStartY = 0;
document.addEventListener('touchstart', e => {
  touchStartY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', e => {
  const diff = touchStartY - e.changedTouches[0].clientY;
  if (Math.abs(diff) > 40) {
    showToast(diff > 0 ? '👆 Swiped up' : '👇 Swiped down');
  }
}, { passive: true });

/* ═══════════════════════════════════════════════════════════════
   PRELOADER
═══════════════════════════════════════════════════════════════ */
const preloader  = $('preloader');
const plBarFill  = $('pl-bar-fill');
const plPct      = $('pl-pct');
const plStep     = $('pl-step');

const loadSteps = [
  'Charting the map…',
  'Scouting destinations…',
  'Packing your bags…',
  'Booking the suite…',
  'Clearing customs…',
  'Boarding the plane…',
  'Welcome aboard ✨',
];

function runPreloader() {
  document.body.classList.add('loading');

  let progress  = 0;
  let stepIndex = 0;

  // Simulate asset loading + fake progress
  const totalTime = 3200; // ms
  const interval  = 40;   // tick every 40ms
  const ticks     = totalTime / interval;
  let   tick      = 0;

  const timer = setInterval(() => {
    tick++;

    // Ease-in-out progress curve
    const t   = tick / ticks;
    const ease = t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;

    progress = Math.min(100, Math.round(ease * 100));

    if (plBarFill) plBarFill.style.width = progress + '%';
    if (plPct)     plPct.textContent     = progress + '%';

    // Cycle step text
    const stepAt = Math.floor((progress / 100) * (loadSteps.length - 1));
    if (stepAt !== stepIndex && plStep) {
      stepIndex = stepAt;
      plStep.style.opacity = '0';
      setTimeout(() => {
        if (plStep) {
          plStep.textContent = loadSteps[stepIndex];
          plStep.style.opacity = '1';
        }
      }, 180);
    }

    if (tick >= ticks) {
      clearInterval(timer);
      // Small pause at 100% then dismiss
      setTimeout(dismissPreloader, 500);
    }
  }, interval);

  // Also listen to real window load and dismiss early if browser is done
  window.addEventListener('load', () => {
    // Only fast-dismiss if it's been at least 2s (let animation breathe)
    setTimeout(() => {
      if (!preloader.classList.contains('pl-hide')) {
        clearInterval(timer);
        if (plBarFill) plBarFill.style.width = '100%';
        if (plPct)     plPct.textContent     = '100%';
        if (plStep)    plStep.textContent    = loadSteps[loadSteps.length - 1];
        setTimeout(dismissPreloader, 400);
      }
    }, 2000);
  });
}

function dismissPreloader() {
  if (!preloader) return;
  preloader.classList.add('pl-hide');
  document.body.classList.remove('loading');
  // Trigger init after loader gone
  setTimeout(initApp, 300);
}

/* ═══════════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════════ */
function initApp() {
  updateBreakpoint();
  updateScrollIndicators();
  renderDestinations();

  // Set today as min date
  const today = new Date().toISOString().split('T')[0];
  if (depDate) depDate.min = today;
  if (retDate) retDate.min = today;

  // Stagger dest card reveals
  $$('.dest-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.07}s`;
  });

  // Stagger gallery item reveals
  $$('.g-item').forEach((item, i) => {
    item.style.transitionDelay = `${i * 0.06}s`;
  });

  // Welcome toast
  setTimeout(() => showToast('✦ Welcome to You Will Wonder'), 500);
}

document.addEventListener('DOMContentLoaded', runPreloader);