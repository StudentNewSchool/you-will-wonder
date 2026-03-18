/* ═══════════════════════════════════════════════════════════════════════
   YOU WILL WONDER — index.js
   PF 302 | Event-Driven Programming
   Student  : Reggie Nino Pelesores
   Instructor: Mr. Jhon Lyod M. Catalan

   EVENTS COVERED IN THIS FILE:
   ✦ Page Load Event         → DOMContentLoaded / window load
   ✦ Scroll Event            → scroll (parallax, progress bar, section tracker)
   ✦ Window Resize Event     → resize (breakpoint HUD, flash badge)
   ✦ Mouse Events            → mousemove (cursor coords), hover via JS
   ✦ Click Events            → buttons, nav, modal, video controls
   ✦ Keyboard Events         → keydown (M mute, P play, ESC close modal,
                                         Space play/pause, F fullscreen,
                                         Arrow keys skip video)
   ✦ Form Submission Event   → contact form validation + planner form
   ✦ Video Events            → play, pause, ended, timeupdate,
                                volumechange, loadedmetadata, progress
   ✦ Touch / Swipe Events    → touchstart, touchend (mobile swipe)
   ✦ Image Parallax Effect   → scroll-driven translateY on hero + quote bg
   ✦ Dynamic Sidebar Nav     → dot-nav active tracking per section
═══════════════════════════════════════════════════════════════════════ */

'use strict';  // Enforce strict JavaScript mode (catches common mistakes)

/* ─────────────────────────────────────────────────────────────────────
   SECTION A — UTILITY SHORTCUTS
   $ selects by ID, $$ selects all by CSS selector.
   These shorten repetitive code like document.getElementById().
───────────────────────────────────────────────────────────────────── */
const $ = id  => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);


/* ─────────────────────────────────────────────────────────────────────
   SECTION B — DOM REFERENCES
   We grab all elements we need once at startup instead of querying
   them repeatedly inside event handlers (better for performance).
───────────────────────────────────────────────────────────────────── */

/* -- HUD (Heads-Up Display) overlay badges -- */
const hudBreakpoint  = $('breakpoint-badge'); // Shows current screen size label
const hudBpLabel     = $('bp-label');         // e.g. "Mobile", "Tablet", "Desktop"
const hudBpSize      = $('bp-size');          // e.g. "1024px"
const hudBpIcon      = $('bp-icon');          // emoji icon per breakpoint
const hudScrollPct   = $('scroll-pct');       // percentage of page scrolled
const hudVolIcon     = $('vol-icon');         // 🔇 or 🔊 icon
const hudVolLabel    = $('vol-label');        // "Muted" or "Sound On"
const hudSectionName = $('section-name');     // active section label
const hudCursorPos   = $('cursor-pos');       // live X, Y cursor coordinates
const resizeFlash    = $('resize-flash');     // flashing "RESIZE" badge

/* -- Top scroll progress bar -- */
const scrollBar = $('scroll-progress-bar');   // thin gold line at top of viewport

/* -- Navigation -- */
const mainNav = $('main-nav');   // sticky header that turns opaque on scroll
const volBtn  = $('vol-btn');    // mute/unmute button in nav

/* -- Video element -- */
const heroVideo = $('hero-video');  // the <video> element in the Film section

/* -- Custom Video Player controls -- */
const vpPlayBtn       = $('vp-play-btn');       // ▶ / ⏸ toggle button
const vpMuteBtn       = $('vp-mute-btn');       // 🔇 / 🔊 toggle button
const vpSeek          = $('vp-seek');           // <input type="range"> seek bar
const vpSeekFill      = $('vp-seek-fill');      // colored fill over seek track
const vpSeekBuffered  = $('vp-seek-buffered');  // buffered portion indicator
const vpVolSlider     = $('vp-vol-slider');     // volume slider input
const vpVolFill       = $('vp-vol-fill');       // colored fill over volume track
const vpVolPct        = $('vp-vol-pct');        // "0%" – "100%" label
const vpSpeedSelect   = $('vp-speed-select');   // playback speed <select>
const vpQualitySelect = $('vp-quality-select'); // quality <select> (visual only)
const vpFullscreenBtn = $('vp-fullscreen-btn'); // toggle fullscreen button
const vpStatusBadge   = $('vp-status-badge');   // ▶ Playing / ⏸ Paused / ⏹ Ended
const vpTimDisplay    = $('vp-time-display');   // "0:22 / 1:05"
const vpVolBadge      = $('vp-vol-badge');      // volume level badge
const vpSpeedBadge    = $('vp-speed-badge');    // "1× Speed" badge
const vpQualityBadge  = $('vp-quality-badge'); // "HD" badge
const videoEndedOverlay = $('video-ended-overlay'); // overlay shown when video ends
const replayBtn       = $('replay-btn');        // ↺ Replay button in ended overlay
const vpSkipBack      = $('vp-skip-back');      // jump −10 seconds
const vpSkipFwd       = $('vp-skip-fwd');       // jump +10 seconds

/* -- Trip Planner form fields -- */
const travellerName    = $('traveller-name');    // text input for name
const depDate          = $('dep-date');          // departure date picker
const retDate          = $('ret-date');          // return date picker
const travelStyle      = $('travel-style');      // style <select>
const tripNotes        = $('trip-notes');        // freeform <textarea>
const addDestBtn       = $('add-dest-btn');      // opens destination modal
const generateBtn      = $('generate-btn');      // generates the itinerary text
const destList         = $('dest-list');         // <ul> list of added destinations
const itineraryOutput  = $('itinerary-output');  // container shown after generation
const itineraryContent = $('itinerary-content'); // text content inside itinerary

/* -- Add Destination Modal -- */
const modalOverlay   = $('modal-overlay');   // semi-transparent backdrop
const modalClose     = $('modal-close');     // ✕ close button
const modalDestInput = $('modal-dest-input'); // text input inside modal
const modalConfirm   = $('modal-confirm');   // "Add ✦" confirm button

/* -- Toast notification -- */
const toast = $('toast');  // small popup for feedback messages

/* -- Contact form -- */
const contactSubmit = $('contact-submit');  // "Send Message ↗" button


/* ─────────────────────────────────────────────────────────────────────
   SECTION C — APP STATE
   Variables that track the current state of the application.
───────────────────────────────────────────────────────────────────── */
let destinations = [];   // Array holding the user's chosen destination strings
let isMuted      = true; // Whether audio is currently muted (starts muted)
let resizeTimer  = null; // Holds the setTimeout ID for the resize flash badge


/* ═══════════════════════════════════════════════════════════════════
   EVENT 1 ── PAGE LOAD  (Window Resize Event also runs on load)
   updateBreakpoint() runs immediately when JS executes AND again
   whenever the window is resized — satisfying both the Page Load
   and Window Resize event rubric criteria.
═══════════════════════════════════════════════════════════════════ */
/**
 * Reads the current viewport width and updates the HUD breakpoint badge
 * with the appropriate label (Mobile / Tablet / Desktop) and colour.
 */
function updateBreakpoint() {
  const w = window.innerWidth;   // Current viewport width in pixels
  hudBpSize.textContent = w + 'px';  // Display the exact width

  // Classify by common CSS breakpoints and colour-code the badge
  if (w <= 640) {
    hudBpLabel.textContent = 'Mobile';
    hudBpIcon.textContent  = '📱';
    hudBreakpoint.className = 'mobile';   // purple tint via CSS
  } else if (w <= 1120) {
    hudBpLabel.textContent = 'Tablet';
    hudBpIcon.textContent  = '📟';
    hudBreakpoint.className = 'tablet';   // blue tint via CSS
  } else {
    hudBpLabel.textContent = 'Desktop';
    hudBpIcon.textContent  = '🖥️';
    hudBreakpoint.className = 'desktop';  // green tint via CSS
  }
}


/* ═══════════════════════════════════════════════════════════════════
   EVENT 2 ── WINDOW RESIZE
   Fires every time the browser window is resized.
   - Updates the breakpoint HUD badge
   - Flashes the red "RESIZE" alert badge for 1.2 s then hides it
═══════════════════════════════════════════════════════════════════ */
window.addEventListener('resize', () => {
  updateBreakpoint();  // Re-evaluate current screen size

  // Show the red RESIZE flash badge
  resizeFlash.classList.remove('hidden');

  // Debounce: cancel any previous timer so the badge doesn't flicker
  // on rapid resize events, then hide it after 1.2 seconds
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeFlash.classList.add('hidden');
  }, 1200);
});


/* ═══════════════════════════════════════════════════════════════════
   EVENT 3 ── SCROLL
   Called on every scroll frame (via requestAnimationFrame throttle).
   Handles: progress bar width, HUD scroll %, navbar style change,
            and active section + dot nav tracking.
═══════════════════════════════════════════════════════════════════ */
/**
 * Calculates how far the user has scrolled as a percentage (0–100),
 * then updates the progress bar, HUD badge, navbar style, and section tracker.
 */
function updateScrollIndicators() {
  const scrolled   = window.scrollY;                                 // pixels scrolled from top
  const maxScroll  = document.body.scrollHeight - window.innerHeight; // total scrollable distance
  const pct        = maxScroll > 0 ? Math.round((scrolled / maxScroll) * 100) : 0;

  // Update the thin gold progress bar at the very top of the page
  scrollBar.style.width = pct + '%';

  // Update the HUD badge showing scroll percentage
  hudScrollPct.textContent = pct + '%';

  // Once the user scrolls past 60px the navbar gets a frosted glass background
  if (scrolled > 60) {
    mainNav.classList.add('scrolled');
  } else {
    mainNav.classList.remove('scrolled');
  }

  // Determine which section is currently in view and sync the dot nav
  updateActiveSectionAndDots(scrolled);
}


/* ═══════════════════════════════════════════════════════════════════
   EVENT 3b ── DYNAMIC SIDEBAR / DOT NAV
   Detects which section is currently in the viewport and highlights
   the matching dot in the left-side dot navigation.
═══════════════════════════════════════════════════════════════════ */
const sections = $$('[data-section]'); // All sections with a data-section attribute
const dotLinks = $$('.dot-link');      // All dot nav anchor elements

/**
 * Loops through all page sections and checks which one the user has
 * scrolled past. The last matching section is considered "active".
 * Syncs: HUD badge, dot nav, desktop nav links, mobile nav links,
 * and the section pill indicator in the navbar.
 *
 * @param {number} scrollY - Current window.scrollY value
 */
function updateActiveSectionAndDots(scrollY) {
  let currentSection = 'Home'; // Default to Home if nothing else matches

  sections.forEach(sec => {
    // Trigger slightly before the section top reaches mid-screen
    const top = sec.offsetTop - window.innerHeight * 0.4;
    if (scrollY >= top) {
      currentSection = sec.getAttribute('data-section');
    }
  });

  // Update the "§ Home" badge in the HUD
  hudSectionName.textContent = currentSection;

  // Toggle the 'active' CSS class on the matching dot nav item
  dotLinks.forEach(dot => {
    const label = dot.getAttribute('data-label');
    dot.classList.toggle('active', label === currentSection);
  });

  // ── Update desktop nav active state ──
  // Add/remove 'nav-active' class on matching .nav-item links
  $$('.nav-item').forEach(item => {
    const label = item.getAttribute('data-nav');
    item.classList.toggle('nav-active', label === currentSection);
  });

  // ── Update mobile nav active state ──
  $$('.mobile-nav-item').forEach(item => {
    const label = item.getAttribute('data-nav');
    item.classList.toggle('nav-active', label === currentSection);
  });

  // ── Update the section pill label in the navbar ──
  // Animate the text change with a brief fade-out → update → fade-in
  const pillLabel = $('nav-pill-label');
  if (pillLabel && pillLabel.textContent !== currentSection) {
    pillLabel.classList.add('changing');       // Fade out
    setTimeout(() => {
      pillLabel.textContent = currentSection;  // Update text while invisible
      pillLabel.classList.remove('changing');  // Fade back in
    }, 200);
  }
}


/* ═══════════════════════════════════════════════════════════════════
   EVENT 4 ── IMAGE PARALLAX EFFECT
   Creates depth by moving background images and foreground text at
   different speeds as the user scrolls — a classic parallax technique.
═══════════════════════════════════════════════════════════════════ */
/**
 * Applies CSS translateY transforms to background images and text layers
 * at different speeds (called parallax multipliers) to create a 3-D depth
 * effect as the page scrolls.
 *
 * Multipliers:
 *   0.35 → hero background moves slowly (feels far away)
 *   0.18 → hero text moves slightly (feels closer)
 *   0.30 → quote background depth offset
 *  -0.06 → quote text moves opposite direction (subtle counter-parallax)
 */
function updateParallax() {
  const scrolled = window.scrollY;

  /* ── Hero background layer ──
     Moves DOWN as user scrolls, creating the illusion the bg is behind the page */
  const heroBg = $('hero-bg');
  if (heroBg) {
    heroBg.style.transform = `translateY(${scrolled * 0.35}px)`;
  }

  /* ── Hero text layer ──
     Moves down more slowly than the bg, and fades out after 500px scroll */
  const heroText = $('hero-text');
  if (heroText) {
    heroText.style.transform = `translateY(${scrolled * 0.18}px)`;
    heroText.style.opacity   = Math.max(0, 1 - scrolled / 500); // fade to 0 by 500px
  }

  /* ── Quote section background parallax ──
     Uses getBoundingClientRect to offset relative to section position,
     not the full page scroll, so it works correctly mid-page */
  const quoteBg = document.querySelector('.quote-bg');
  if (quoteBg) {
    const quoteSection = $('quote-section');
    const rect   = quoteSection.getBoundingClientRect();
    // Distance from section centre to screen centre
    const offset = (window.innerHeight / 2 - rect.top - rect.height / 2);
    quoteBg.style.transform = `translateY(${offset * 0.3}px)`;
  }

  /* ── Quote text counter-parallax ──
     Moves slightly opposite to the background for extra depth */
  const quoteText = $('quote-text');
  if (quoteText) {
    const rect   = quoteText.closest('section').getBoundingClientRect();
    const offset = (window.innerHeight / 2 - rect.top - rect.height / 2);
    quoteText.style.transform = `translateY(${offset * -0.06}px)`;
  }
}


/* ═══════════════════════════════════════════════════════════════════
   EVENT 5 ── MOUSE MOVE (Hover / Cursor Coordinate Tracking)
   Fires on every mouse movement anywhere on the page.
   Updates the HUD cursor coordinates badge in real time.
═══════════════════════════════════════════════════════════════════ */
document.addEventListener('mousemove', e => {
  // e.clientX / e.clientY give the position relative to the viewport
  hudCursorPos.textContent = `${e.clientX}, ${e.clientY}`;
});


/* ═══════════════════════════════════════════════════════════════════
   EVENT 6 ── HOVER EVENTS (destination cards)
   A clean, controlled hover: the card lifts slightly and a gold
   border glow appears. No 3-D tilt — just a smooth scale + shadow.
   The inner background image also zooms in gently (handled in CSS).
   mouseenter / mouseleave are used so the effect is stable and only
   triggers when the cursor enters or exits the card boundary.
═══════════════════════════════════════════════════════════════════ */
$$('.dest-card').forEach(card => {

  /* mouseenter — card lifts up smoothly */
  card.addEventListener('mouseenter', () => {
    card.style.transform  = 'translateY(-6px) scale(1.02)';
    card.style.boxShadow  = '0 20px 50px rgba(0,0,0,0.45), 0 0 0 1px rgba(200,184,154,0.35)';
    card.style.zIndex     = '2';
  });

  /* mouseleave — card settles back to its original position */
  card.addEventListener('mouseleave', () => {
    card.style.transform  = '';
    card.style.boxShadow  = '';
    card.style.zIndex     = '';
  });
});


/* ═══════════════════════════════════════════════════════════════════
   EVENT 7 ── VOLUME / AUDIO (Click Event on Vol Button)
   setMuteState() is the central function that keeps all audio-related
   UI elements in sync whenever mute state changes.
═══════════════════════════════════════════════════════════════════ */
/**
 * Sets the mute state of the video and syncs all volume-related UI.
 * Called by: vol button click, M key, mute button in player bar.
 *
 * @param {boolean} muted - true = mute, false = unmute
 */
function setMuteState(muted) {
  isMuted = muted;

  if (heroVideo) {
    heroVideo.muted = muted;
    // If unmuting but volume was 0 (e.g. first unmute), set to 70% so sound is audible
    if (!muted && heroVideo.volume === 0) heroVideo.volume = 0.7;
  }

  // updateVolumeUI keeps all badges, sliders, and icons in sync
  const vol = heroVideo ? heroVideo.volume : 0;
  if (typeof updateVolumeUI === 'function') {
    updateVolumeUI(vol, muted);
  } else {
    // Fallback if player hasn't fully initialised yet
    hudVolIcon.textContent  = muted ? '🔇' : '🔊';
    hudVolLabel.textContent = muted ? 'Muted' : 'Sound On';
    const navIcon  = $('vol-nav-icon');
    const navLabel = $('vol-nav-label');
    if (navIcon)  navIcon.textContent  = muted ? '🔇' : '🔊';
    if (navLabel) navLabel.textContent = muted ? 'Muted' : 'Sound On';
  }

  showToast(muted ? '🔇 Audio muted' : '🔊 Audio on');
}

/* CLICK EVENT: Nav bar volume toggle button */
volBtn.addEventListener('click', () => setMuteState(!isMuted));


/* ═══════════════════════════════════════════════════════════════════
   EVENT 8 ── VIDEO EVENTS
   All interactions with the <video> element are handled here:
   play, pause, ended, timeupdate, volumechange, loadedmetadata, progress
═══════════════════════════════════════════════════════════════════ */

/* ── Helper: format seconds as "m:ss" string ── */
/**
 * Converts a raw seconds value into a human-readable time string.
 * e.g.  65 → "1:05"   |   9 → "0:09"
 *
 * @param {number} s - Seconds (float or int)
 * @returns {string}
 */
function formatTime(s) {
  if (isNaN(s)) return '0:00';
  const m   = Math.floor(s / 60);          // whole minutes
  const sec = Math.floor(s % 60);          // remaining seconds
  return m + ':' + (sec < 10 ? '0' : '') + sec;  // pad seconds to 2 digits
}

/* ── Helper: update the status badge (Playing / Paused / Ended) ── */
/**
 * Reads the current video state and updates the status badge text and colour class.
 * Called after every play/pause/ended event.
 */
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

/* ── Helper: sync all volume UI elements at once ── */
/**
 * Updates every volume-related UI piece in a single call so they never drift:
 * - slider fill and value
 * - percentage label
 * - HUD badge
 * - nav button icon + label
 * - mute button icon
 *
 * @param {number}  vol   - Volume level 0.0 – 1.0
 * @param {boolean} muted - Whether audio is muted
 */
function updateVolumeUI(vol, muted) {
  const pct = muted ? 0 : Math.round(vol * 100);  // display 0% when muted
  if (vpVolFill)   vpVolFill.style.width   = pct + '%';
  if (vpVolSlider) vpVolSlider.value        = pct;
  if (vpVolPct)    vpVolPct.textContent     = pct + '%';
  if (vpVolBadge)  vpVolBadge.textContent   = muted ? '🔇 Muted' : '🔊 ' + pct + '%';
  if (hudVolIcon)  hudVolIcon.textContent   = muted ? '🔇' : '🔊';
  if (hudVolLabel) hudVolLabel.textContent  = muted ? 'Muted' : 'Sound On';
  if (vpMuteBtn)   vpMuteBtn.textContent    = muted ? '🔇' : '🔊';
  const navIcon  = $('vol-nav-icon');
  const navLabel = $('vol-nav-label');
  if (navIcon)  navIcon.textContent  = muted ? '🔇' : '🔊';
  if (navLabel) navLabel.textContent = muted ? 'Muted' : 'Sound On';
}

/* ── VIDEO EVENT: timeupdate ──
   Fires many times per second while the video plays.
   Updates the seek-bar fill, the seek input position, and the time display. */
if (heroVideo) {
  heroVideo.addEventListener('timeupdate', () => {
    if (!heroVideo.duration) return;  // Guard: duration not yet known
    const pct = (heroVideo.currentTime / heroVideo.duration) * 100;

    if (vpSeekFill) vpSeekFill.style.width = pct + '%';  // Update colored fill
    if (vpSeek)     vpSeek.value           = pct;        // Sync range thumb position
    if (vpTimDisplay) {
      // Show "current / total" e.g. "0:22 / 1:05"
      vpTimDisplay.textContent =
        formatTime(heroVideo.currentTime) + ' / ' + formatTime(heroVideo.duration);
    }
    updateVideoStatusBadge();
  });

  /* ── VIDEO EVENT: progress ──
     Fires as the browser downloads the video buffer.
     Shows the buffered (downloaded) portion of the seek bar in a lighter colour. */
  heroVideo.addEventListener('progress', () => {
    if (!heroVideo.duration || !heroVideo.buffered.length) return;
    // buffered.end(last) gives the furthest point buffered
    const bufferedEnd = heroVideo.buffered.end(heroVideo.buffered.length - 1);
    const pct = (bufferedEnd / heroVideo.duration) * 100;
    if (vpSeekBuffered) vpSeekBuffered.style.width = pct + '%';
  });

  /* ── VIDEO EVENT: ended ──
     Fires when the video reaches its last frame.
     Shows the "Video Ended" overlay and updates UI. */
  heroVideo.addEventListener('ended', () => {
    if (videoEndedOverlay) videoEndedOverlay.classList.remove('hidden');
    updateVideoStatusBadge();
    if (vpPlayBtn) vpPlayBtn.textContent = '▶';  // Reset icon to Play
    showToast('⏹ Video ended');
  });

  /* ── VIDEO EVENT: play ──
     Fires when playback starts (or resumes after pause). */
  heroVideo.addEventListener('play', () => {
    updateVideoStatusBadge();
    if (vpPlayBtn) vpPlayBtn.textContent = '⏸';  // Show Pause icon
  });

  /* ── VIDEO EVENT: pause ──
     Fires when playback is paused. */
  heroVideo.addEventListener('pause', () => {
    updateVideoStatusBadge();
    if (vpPlayBtn) vpPlayBtn.textContent = '▶';  // Show Play icon
  });

  /* ── VIDEO EVENT: volumechange ──
     Fires when heroVideo.volume or heroVideo.muted changes programmatically. */
  heroVideo.addEventListener('volumechange', () => {
    updateVolumeUI(heroVideo.volume, heroVideo.muted);
    isMuted = heroVideo.muted;  // Keep isMuted state in sync
  });

  /* ── VIDEO EVENT: loadedmetadata ──
     Fires once the browser knows the video's duration, width, height etc.
     Used to initialise the time display and volume UI on first load. */
  heroVideo.addEventListener('loadedmetadata', () => {
    if (vpTimDisplay) vpTimDisplay.textContent = '0:00 / ' + formatTime(heroVideo.duration);
    updateVolumeUI(heroVideo.volume, heroVideo.muted);
    updateVideoStatusBadge();
  });
}

/* ── CLICK EVENT: Play / Pause button ──
   Clicking ▶ starts playback; clicking ⏸ pauses it.
   If the video had ended, it resets to the beginning first. */
if (vpPlayBtn) {
  vpPlayBtn.addEventListener('click', () => {
    if (!heroVideo) return;
    if (heroVideo.paused || heroVideo.ended) {
      if (heroVideo.ended) {
        heroVideo.currentTime = 0;  // Rewind if it had ended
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

/* ── CLICK EVENT: Replay button (shown in ended overlay) ── */
if (replayBtn) {
  replayBtn.addEventListener('click', () => {
    if (!heroVideo) return;
    heroVideo.currentTime = 0;                                  // Rewind to start
    if (videoEndedOverlay) videoEndedOverlay.classList.add('hidden'); // Hide overlay
    heroVideo.play();
    showToast('↺ Replaying');
  });
}

/* ── CLICK EVENTS: Skip back / forward buttons ──
   Moves the playback position ±10 seconds, clamped to valid range. */
if (vpSkipBack) {
  vpSkipBack.addEventListener('click', () => {
    if (heroVideo) heroVideo.currentTime = Math.max(0, heroVideo.currentTime - 10);
    showToast('⟨ −10s');
  });
}
if (vpSkipFwd) {
  vpSkipFwd.addEventListener('click', () => {
    if (heroVideo) heroVideo.currentTime = Math.min(heroVideo.duration, heroVideo.currentTime + 10);
    showToast('10s ⟩');
  });
}

/* ── INPUT EVENT: Seek bar drag ──
   As the user drags the seek slider, we convert the 0–100 range value
   into actual video time in seconds and jump to that position. */
if (vpSeek) {
  vpSeek.addEventListener('input', () => {
    if (!heroVideo || !heroVideo.duration) return;
    const t = (vpSeek.value / 100) * heroVideo.duration; // Convert % to seconds
    heroVideo.currentTime = t;
    if (vpSeekFill) vpSeekFill.style.width = vpSeek.value + '%';
  });
}

/* ── INPUT EVENT: Volume slider drag ──
   Maps the 0–100 slider to heroVideo.volume (0.0 – 1.0).
   Auto-mutes when dragged to 0, auto-unmutes when dragged above 0. */
if (vpVolSlider) {
  vpVolSlider.addEventListener('input', () => {
    if (!heroVideo) return;
    const vol       = vpVolSlider.value / 100;
    heroVideo.volume = vol;
    heroVideo.muted  = vol === 0;  // If slider at 0, treat as muted
    isMuted = heroVideo.muted;
    updateVolumeUI(vol, isMuted);
  });
}

/* ── CLICK EVENT: Mute button (inside player bar) ── */
if (vpMuteBtn) {
  vpMuteBtn.addEventListener('click', () => setMuteState(!isMuted));
}

/* ── CHANGE EVENT: Playback speed select ──
   Sets heroVideo.playbackRate to the chosen speed (0.25× – 2×). */
if (vpSpeedSelect) {
  vpSpeedSelect.addEventListener('change', () => {
    if (!heroVideo) return;
    const spd = parseFloat(vpSpeedSelect.value);
    heroVideo.playbackRate = spd;
    if (vpSpeedBadge) vpSpeedBadge.textContent = spd + '× Speed';
    showToast('Speed: ' + spd + '×');
  });
}

/* ── CHANGE EVENT: Quality select ──
   Visual indicator only (a single MP4 can't switch quality streams).
   Still demonstrates the change event and badge update pattern. */
if (vpQualitySelect) {
  vpQualitySelect.addEventListener('change', () => {
    const q = vpQualitySelect.options[vpQualitySelect.selectedIndex].text;
    if (vpQualityBadge) vpQualityBadge.textContent = q;
    showToast('Quality: ' + q);
  });
}

/* ── CLICK EVENT: Fullscreen button ──
   Requests full-screen on the entire video section element.
   Pressing it again (or pressing ESC) exits fullscreen. */
if (vpFullscreenBtn) {
  vpFullscreenBtn.addEventListener('click', () => {
    const section = $('video-section');
    if (!document.fullscreenElement) {
      // Enter fullscreen
      section.requestFullscreen && section.requestFullscreen();
      showToast('⛶ Fullscreen');
    } else {
      // Exit fullscreen
      document.exitFullscreen && document.exitFullscreen();
      showToast('↙ Exited fullscreen');
    }
  });
}


/* ═══════════════════════════════════════════════════════════════════
   EVENT 9 ── SCROLL REVEAL (Intersection Observer)
   Uses the modern IntersectionObserver API to detect when elements
   enter the viewport, then adds a CSS class that triggers the
   fade-in + slide-up animation defined in index.css.
═══════════════════════════════════════════════════════════════════ */

/**
 * IntersectionObserver fires the callback whenever a watched element
 * enters or exits the viewport. threshold: 0.12 means 12% of the element
 * must be visible before the reveal triggers.
 */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Element is visible — add 'visible' class to trigger CSS animation
      entry.target.classList.add('visible');
      // Once revealed, stop watching this element (one-time animation)
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

// Collect all elements we want to animate on scroll
const revealEls = [
  ...$$('.dest-card'),     // destination cards
  ...$$('.g-item'),        // gallery images
  ...$$('.section-header'), // section titles
  ...$$('.planner-form'),  // trip planner form
  ...$$('.contact-form'),  // contact form
  ...$$('.big-quote'),     // quote section
  ...$$('.video-caption'), // video overlay text
];

// Add the hidden start state and begin observing each element
revealEls.forEach(el => {
  el.classList.add('reveal');      // CSS sets opacity:0, translateY(20px)
  revealObserver.observe(el);      // Start watching
});


/* ═══════════════════════════════════════════════════════════════════
   EVENT 10 ── DESTINATION PLANNER (Click + Form Events)
   Manages adding/removing destinations and generating itineraries.
═══════════════════════════════════════════════════════════════════ */

/**
 * Renders the current destinations[] array into the <ul id="dest-list">.
 * Called every time the array changes (add or remove).
 * Each list item has a Remove button attached with a click event.
 */
function renderDestinations() {
  if (destinations.length === 0) {
    // Show placeholder text when the list is empty
    destList.innerHTML = '<li class="empty-state">No destinations added yet.<br />Browse above or use the button.</li>';
    return;
  }

  destList.innerHTML = ''; // Clear existing items before re-rendering

  destinations.forEach((dest, i) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>✦ ${dest}</span>
      <button class="dest-remove-btn" data-index="${i}">Remove</button>
    `;
    destList.appendChild(li);
  });

  // Attach CLICK EVENT to each Remove button
  $$('.dest-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx     = parseInt(btn.dataset.index);     // Get the destination index
      const removed = destinations.splice(idx, 1)[0];  // Remove it from array
      renderDestinations();                             // Re-render the list
      showToast(`Removed: ${removed}`);
    });
  });
}

/**
 * Validates and adds a new destination to the array.
 * Shows a toast if the input is empty or already in the list.
 *
 * @param {string} name - Destination name entered by the user
 */
function addDestination(name) {
  const trimmed = name.trim();  // Remove leading/trailing whitespace
  if (!trimmed) return showToast('⚠ Please enter a destination');
  if (destinations.includes(trimmed)) return showToast('Already in your list!');
  destinations.push(trimmed);
  renderDestinations();
  showToast(`✦ Added: ${trimmed}`);
}

/* CLICK EVENT: "＋ Add Destination" button — opens the modal */
addDestBtn.addEventListener('click', openModal);

/* CLICK EVENT: Each destination card's "Add to Plan" button */
$$('.dest-add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    addDestination(btn.dataset.dest); // data-dest holds the destination string
  });
});

/* CLICK EVENT: "✦ Generate Itinerary" button
   Validates the form, then builds a text itinerary and displays it. */
generateBtn.addEventListener('click', () => {

  // ── Form Validation ──────────────────────────────────────────────
  // Ensure at least one destination was added
  if (destinations.length === 0) {
    showToast('⚠ Add at least one destination!');
    return;
  }

  // Read form values; fall back to defaults if left blank
  const name  = travellerName.value.trim() || 'Traveller';
  const dep   = depDate.value  || 'TBD';
  const ret   = retDate.value  || 'TBD';
  const style = travelStyle.value || 'Mixed';
  const notes = tripNotes.value.trim() || 'None';

  // Validate: if both dates are filled, return date must be after departure
  if (depDate.value && retDate.value && retDate.value < depDate.value) {
    showToast('⚠ Return date must be after departure!');
    return;
  }

  // ── Build Itinerary Text ─────────────────────────────────────────
  const days = destinations.length * 3; // 3 days per destination
  let itinerary = `✦ ITINERARY FOR ${name.toUpperCase()}\n`;
  itinerary += `${'─'.repeat(40)}\n`;
  itinerary += `Travel Style : ${style}\n`;
  itinerary += `Departure    : ${dep}\n`;
  itinerary += `Return       : ${ret}\n`;
  itinerary += `Duration     : ~${days} days\n`;
  itinerary += `Notes        : ${notes}\n`;
  itinerary += `${'─'.repeat(40)}\n\n`;

  // Generate a 3-day block per destination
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

  // Reveal the output box and populate it
  itineraryContent.textContent = itinerary;
  itineraryOutput.classList.remove('hidden');
  showToast('✦ Itinerary generated!');

  // Smoothly scroll down to show the result after a short delay
  setTimeout(() => {
    itineraryOutput.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 200);
});


/* ═══════════════════════════════════════════════════════════════════
   EVENT 11 ── MODAL (Click + Keyboard Events)
   The "Add Destination" modal opens when the add button is clicked
   and closes on: ✕ button click, backdrop click, or ESC key.
═══════════════════════════════════════════════════════════════════ */

/** Opens the modal and focuses the text input for immediate typing */
function openModal() {
  modalOverlay.classList.remove('hidden');
  setTimeout(() => modalDestInput.focus(), 100); // Small delay ensures CSS transition runs
}

/** Closes the modal and clears the input field */
function closeModal() {
  modalOverlay.classList.add('hidden');
  modalDestInput.value = '';  // Reset input for the next use
}

/* CLICK EVENT: ✕ close button */
modalClose.addEventListener('click', closeModal);

/* CLICK EVENT: Clicking the dark backdrop (outside the modal box) closes it */
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal(); // Only if the overlay itself was clicked
});

/* CLICK EVENT: "Add ✦" confirm button */
modalConfirm.addEventListener('click', () => {
  addDestination(modalDestInput.value);
  closeModal();
});

/* KEYBOARD EVENT: Enter to confirm, ESC to close the modal */
modalDestInput.addEventListener('keydown', e => {
  if (e.key === 'Enter')  { addDestination(modalDestInput.value); closeModal(); }
  if (e.key === 'Escape') { closeModal(); }
});


/* ═══════════════════════════════════════════════════════════════════
   EVENT 12 ── TOAST NOTIFICATION
   Shows a brief pop-up message at the bottom of the screen, then
   auto-hides after 2.6 seconds. Used as user feedback throughout.
═══════════════════════════════════════════════════════════════════ */
let toastTimer; // Holds the setTimeout ID so we can cancel the previous one

/**
 * Displays a brief toast message at the bottom of the screen.
 * Cancels any existing toast timer so rapid calls don't overlap.
 *
 * @param {string} msg - The text to show in the toast
 */
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');           // CSS transitions the toast in
  clearTimeout(toastTimer);             // Cancel previous auto-hide timer
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');     // CSS transitions the toast out
  }, 2600);
}


/* ═══════════════════════════════════════════════════════════════════
   EVENT 13 ── FORM SUBMISSION EVENT (Contact Form Validation)
   The contact form validates all fields before "sending".
   Empty fields are highlighted with a shake animation and an error toast.
═══════════════════════════════════════════════════════════════════ */
if (contactSubmit) {
  contactSubmit.addEventListener('click', () => {

    // Grab the three contact form inputs
    const nameInput    = document.querySelector('#contact input[type="text"]');
    const emailInput   = document.querySelector('#contact input[type="email"]');
    const msgTextarea  = document.querySelector('#contact textarea');

    let valid = true; // Assume valid; set false on any failure

    // ── Validate Name ────────────────────────────────────────────
    if (!nameInput || !nameInput.value.trim()) {
      valid = false;
      if (nameInput) nameInput.classList.add('input-error');  // Red border via CSS
      setTimeout(() => nameInput && nameInput.classList.remove('input-error'), 1200);
    }

    // ── Validate Email (basic format check) ──────────────────────
    if (!emailInput || !emailInput.value.trim()) {
      valid = false;
      if (emailInput) emailInput.classList.add('input-error');
      setTimeout(() => emailInput && emailInput.classList.remove('input-error'), 1200);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value)) {
      // Simple regex: must have something @ something . something
      valid = false;
      if (emailInput) emailInput.classList.add('input-error');
      setTimeout(() => emailInput && emailInput.classList.remove('input-error'), 1200);
      showToast('⚠ Please enter a valid email address');
      return;
    }

    // ── Validate Message ─────────────────────────────────────────
    if (!msgTextarea || !msgTextarea.value.trim()) {
      valid = false;
      if (msgTextarea) msgTextarea.classList.add('input-error');
      setTimeout(() => msgTextarea && msgTextarea.classList.remove('input-error'), 1200);
    }

    // ── Submit or show error ──────────────────────────────────────
    if (!valid) {
      showToast('⚠ Please fill in all fields');
      return;
    }

    // All fields valid — simulate a successful send
    showToast('✉ Message sent! We\'ll be in touch soon.');

    // Clear the form fields after successful submission
    if (nameInput)   nameInput.value   = '';
    if (emailInput)  emailInput.value  = '';
    if (msgTextarea) msgTextarea.value = '';
  });
}


/* ═══════════════════════════════════════════════════════════════════
   EVENT 14 ── SMOOTH SCROLL (Click on anchor links)
   Intercepts all <a href="#..."> clicks and uses scrollIntoView()
   with behavior:'smooth' for a polished scroll experience.
═══════════════════════════════════════════════════════════════════ */
$$('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();  // Stop the default browser jump
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' }); // Animated scroll
    }
  });
});


/* ═══════════════════════════════════════════════════════════════════
   MOBILE NAV DRAWER  —  Click Events
   Opens and closes the slide-in mobile navigation drawer.
═══════════════════════════════════════════════════════════════════ */
const hamburgerBtn      = $('nav-hamburger');
const mobileDrawer      = $('mobile-nav-drawer');
const mobileNavClose    = $('mobile-nav-close');
const mobileNavBackdrop = $('mobile-nav-backdrop');

function openMobileNav() {
  if (mobileDrawer) mobileDrawer.classList.add('open');
  if (mobileNavBackdrop) mobileNavBackdrop.classList.add('open');
  if (hamburgerBtn) hamburgerBtn.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeMobileNav() {
  if (mobileDrawer) mobileDrawer.classList.remove('open');
  if (mobileNavBackdrop) mobileNavBackdrop.classList.remove('open');
  if (hamburgerBtn) hamburgerBtn.classList.remove('open');
  document.body.style.overflow = '';
}

if (hamburgerBtn)      hamburgerBtn.addEventListener('click', openMobileNav);
if (mobileNavClose)    mobileNavClose.addEventListener('click', closeMobileNav);
if (mobileNavBackdrop) mobileNavBackdrop.addEventListener('click', closeMobileNav);
$$('.mobile-nav-item').forEach(link => link.addEventListener('click', closeMobileNav));

/* ═══════════════════════════════════════════════════════════════════
   EVENT 15 ── MAIN SCROLL HANDLER (requestAnimationFrame throttle)
   Batches all scroll-related updates into a single animation frame
   to prevent performance issues from firing too many times per second.
═══════════════════════════════════════════════════════════════════ */
let ticking = false; // Guard flag: ensures only one rAF is queued at a time

function onScroll() {
  if (!ticking) {
    // Queue a single frame for all visual updates
    requestAnimationFrame(() => {
      updateScrollIndicators(); // Progress bar + navbar + section tracker
      updateParallax();          // Parallax transforms
      ticking = false;           // Allow the next scroll event to queue a frame
    });
    ticking = true;
  }
}

/* SCROLL EVENT: { passive: true } tells the browser we won't call
   preventDefault(), allowing it to optimise scrolling performance */
window.addEventListener('scroll', onScroll, { passive: true });


/* ═══════════════════════════════════════════════════════════════════
   EVENT 16 ── KEYBOARD SHORTCUTS
   Global keydown listener for power-user shortcuts.

   Shortcuts:
   M         → toggle mute/unmute
   P         → toggle video play/pause
   ESC       → close modal (or exit fullscreen)
   Space     → toggle video play/pause (when not typing in an input)
   F         → toggle fullscreen
   ArrowLeft → skip video back 5 seconds
   ArrowRight→ skip video forward 5 seconds
═══════════════════════════════════════════════════════════════════ */
document.addEventListener('keydown', e => {

  // Skip all shortcuts when the user is typing in an input / textarea
  const tag = document.activeElement.tagName;
  const isTyping = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');

  /* ── M key → Toggle mute ── */
  if ((e.key === 'm' || e.key === 'M') && !isTyping) {
    setMuteState(!isMuted);
  }

  /* ── P key → Toggle video play/pause ── */
  if ((e.key === 'p' || e.key === 'P') && !isTyping) {
    if (heroVideo) {
      if (heroVideo.paused) {
        heroVideo.play();
        showToast('▶ Video playing (P)');
      } else {
        heroVideo.pause();
        showToast('⏸ Video paused (P)');
      }
    }
  }

  /* ── Space bar → Toggle video play/pause ── */
  if (e.key === ' ' && !isTyping) {
    e.preventDefault(); // Prevent page from scrolling on spacebar
    if (heroVideo) {
      if (heroVideo.paused) { heroVideo.play(); showToast('▶ Playing (Space)'); }
      else                  { heroVideo.pause(); showToast('⏸ Paused (Space)'); }
    }
  }

  /* ── F key → Toggle fullscreen ── */
  if ((e.key === 'f' || e.key === 'F') && !isTyping) {
    const section = $('video-section');
    if (!document.fullscreenElement) {
      section && section.requestFullscreen && section.requestFullscreen();
      showToast('⛶ Fullscreen (F)');
    } else {
      document.exitFullscreen && document.exitFullscreen();
    }
  }

  /* ── Arrow Left → Skip back 5 seconds ── */
  if (e.key === 'ArrowLeft' && !isTyping) {
    if (heroVideo) heroVideo.currentTime = Math.max(0, heroVideo.currentTime - 5);
    showToast('⟨ −5s (←)');
  }

  /* ── Arrow Right → Skip forward 5 seconds ── */
  if (e.key === 'ArrowRight' && !isTyping) {
    if (heroVideo) heroVideo.currentTime = Math.min(heroVideo.duration, heroVideo.currentTime + 5);
    showToast('5s ⟩ (→)');
  }

  /* ── ESC key → Close modal (or exit fullscreen) ── */
  if (e.key === 'Escape') {
    closeModal();
    // Browser also exits fullscreen on ESC natively; no need to call exitFullscreen()
  }
});


/* ═══════════════════════════════════════════════════════════════════
   EVENT 17 ── TOUCH / SWIPE EVENTS (Mobile)
   Detects swipe gestures on touch-screen devices.
   A vertical swipe of more than 40px shows a directional toast.
═══════════════════════════════════════════════════════════════════ */
let touchStartY = 0; // Records the Y position where the touch began

/* TOUCH EVENT: touchstart — record the finger's starting Y position */
document.addEventListener('touchstart', e => {
  touchStartY = e.touches[0].clientY;
}, { passive: true });

/* TOUCH EVENT: touchend — compare end position to start to detect direction */
document.addEventListener('touchend', e => {
  const diff = touchStartY - e.changedTouches[0].clientY;
  // Only trigger if the swipe was longer than 40px (filter out taps)
  if (Math.abs(diff) > 40) {
    showToast(diff > 0 ? '👆 Swiped up' : '👇 Swiped down');
  }
}, { passive: true });


/* ═══════════════════════════════════════════════════════════════════
   PRELOADER  —  Page Load Event
   The preloader runs as soon as the DOM is ready (DOMContentLoaded).
   It simulates an asset-loading sequence with an animated progress bar
   and step text. When done, it fades out and calls initApp().
═══════════════════════════════════════════════════════════════════ */

/* DOM element references for the preloader overlay */
const preloader = $('preloader');
const plBarFill = $('pl-bar-fill');
const plPct     = $('pl-pct');
const plStep    = $('pl-step');

/* Loading step messages shown at intervals during the progress */
const loadSteps = [
  'Charting the map…',
  'Scouting destinations…',
  'Packing your bags…',
  'Booking the suite…',
  'Clearing customs…',
  'Boarding the plane…',
  'Welcome aboard ✨',
];

/**
 * Animates the preloader progress bar from 0 → 100% over ~3.2 seconds
 * using an ease-in-out cubic curve so it feels natural, not linear.
 * Also updates the step text label as progress advances.
 */
function runPreloader() {
  document.body.classList.add('loading'); // Lock scrolling while loading

  let progress  = 0;
  let stepIndex = 0;

  const totalTime = 3200; // Total animation duration in ms
  const interval  = 40;   // Tick every 40ms (~25 FPS)
  const ticks     = totalTime / interval;
  let   tick      = 0;

  const timer = setInterval(() => {
    tick++;

    // Cubic ease-in-out formula: slow start, fast middle, slow end
    const t    = tick / ticks;
    const ease = t < 0.5
      ? 4 * t * t * t                    // ease-in
      : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease-out

    progress = Math.min(100, Math.round(ease * 100));

    // Update bar fill width and percentage text
    if (plBarFill) plBarFill.style.width = progress + '%';
    if (plPct)     plPct.textContent     = progress + '%';

    // Advance the step text when progress crosses each step threshold
    const stepAt = Math.floor((progress / 100) * (loadSteps.length - 1));
    if (stepAt !== stepIndex && plStep) {
      stepIndex = stepAt;
      plStep.style.opacity = '0'; // Fade out current text
      setTimeout(() => {
        if (plStep) {
          plStep.textContent   = loadSteps[stepIndex];
          plStep.style.opacity = '1'; // Fade in new text
        }
      }, 180); // Short delay for a clean crossfade feel
    }

    // When all ticks complete, wait briefly at 100% then dismiss
    if (tick >= ticks) {
      clearInterval(timer);
      setTimeout(dismissPreloader, 500); // 500ms pause at 100%
    }
  }, interval);

  /* PAGE LOAD EVENT: Also listen to the real window 'load' event.
     If the browser finishes loading assets before our timer, we can
     dismiss early — but only after at least 2 seconds so the animation breathes. */
  window.addEventListener('load', () => {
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

/**
 * Fades out and hides the preloader overlay, then initialises the app.
 * The CSS transition on #preloader.pl-hide handles the fade animation.
 */
function dismissPreloader() {
  if (!preloader) return;
  preloader.classList.add('pl-hide');            // CSS fades opacity to 0
  document.body.classList.remove('loading');     // Restore scrolling
  setTimeout(initApp, 300);                      // Init app after fade completes
}


/* ═══════════════════════════════════════════════════════════════════
   INIT  —  Called after the preloader dismisses
   Runs once-off setup: sets min dates, staggers reveal delays,
   shows a welcome toast, and kicks off the initial scroll read.
═══════════════════════════════════════════════════════════════════ */
/**
 * Initialises the application after the preloader completes.
 * - Calls updateBreakpoint() to set the initial HUD state
 * - Calls updateScrollIndicators() to initialise the progress bar
 * - Sets minimum dates on the date pickers to today
 * - Staggers animation delays on cards and gallery items
 * - Renders the (initially empty) destinations list
 */
function initApp() {
  updateBreakpoint();       // Set breakpoint badge for current window size
  updateScrollIndicators(); // Draw the initial scroll state
  renderDestinations();     // Render the (empty) destinations list

  // Set the minimum selectable date to today so past dates can't be chosen
  const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
  if (depDate) depDate.min = today;
  if (retDate) retDate.min = today;

  // Stagger destination card reveal delays so they animate in one by one
  $$('.dest-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.07}s`;
  });

  // Stagger gallery item reveal delays for the same cascading effect
  $$('.g-item').forEach((item, i) => {
    item.style.transitionDelay = `${i * 0.06}s`;
  });

  // Show a welcome message 0.5s after the page becomes visible
  setTimeout(() => showToast('✦ Welcome to You Will Wonder'), 500);

  // Show keyboard shortcut hint bar for 4 seconds then slide it away
  const shortcutHint = $('shortcut-hint');
  if (shortcutHint) {
    setTimeout(() => shortcutHint.classList.add('visible'),   800);  // Slide in
    setTimeout(() => shortcutHint.classList.remove('visible'), 5000); // Slide out
  }
}

/* ── PAGE LOAD EVENT: Start the preloader as soon as the HTML is parsed ── */
document.addEventListener('DOMContentLoaded', runPreloader);