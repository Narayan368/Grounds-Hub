/**
 * Grounds Hub — Interactive Multi-Tab Web Application (Vanilla ES6+)
 * Bhai Bahal, Pimbahal Rd, Lalitpur 44700 (Heart of Patan, Nepal)
 */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '9779718114114';

  const VALID_TABS = [
    'home',
    'about',
    'kids-play',
    'workspace',
    'gallery',
    'videos',
    'book-now',
    'contact'
  ];

  // =========================================================================
  // 1. MULTI-TAB NAVIGATION & URL HASH ROUTING
  // =========================================================================
  const tabPanels = document.querySelectorAll('.tab-panel');
  const navTabBtns = document.querySelectorAll('.nav-tab-btn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const mobileDrawerBackdrop = document.getElementById('mobileDrawerBackdrop');

  function normalizeTab(rawTab) {
    if (!rawTab) return 'home';
    const cleaned = rawTab.replace('#', '').toLowerCase();
    if (cleaned === 'packages') return 'kids-play';
    return VALID_TABS.includes(cleaned) ? cleaned : 'home';
  }

  function closeMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('hidden');
    mobileDrawer.setAttribute('aria-hidden', 'true');
  }

  function openMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('hidden');
    mobileDrawer.setAttribute('aria-hidden', 'false');
  }

  function switchTab(targetTab, updateHash = true) {
    const tabId = normalizeTab(targetTab);

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === `tab-${tabId}`;
      panel.classList.toggle('active', isMatch);
    });

    navTabBtns.forEach((btn) => {
      const isMatch = btn.dataset.tabTarget === tabId;
      btn.classList.toggle('active', isMatch);
    });

    if (updateHash) {
      history.replaceState(null, '', `#${tabId}`);
    }

    closeMobileDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.addEventListener('click', (e) => {
    const tabTrigger = e.target.closest('[data-tab-target]');
    if (tabTrigger) {
      e.preventDefault();
      switchTab(tabTrigger.dataset.tabTarget, true);
      return;
    }

    const bookTrigger = e.target.closest('[data-book-service]');
    if (bookTrigger) {
      e.preventDefault();
      const serviceName = bookTrigger.dataset.bookService;
      preFillBooking(serviceName);
      switchTab('book-now', true);
    }
  });

  window.addEventListener('hashchange', () => {
    switchTab(window.location.hash, false);
  });

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMobileDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeMobileDrawer);
  if (mobileDrawerBackdrop) mobileDrawerBackdrop.addEventListener('click', closeMobileDrawer);

  // =========================================================================
  // 2. HERO VIDEO CONTROLS & CHAPTER INDICATOR
  // =========================================================================
  const heroVideo = document.getElementById('heroVideo');
  const heroPlayPauseBtn = document.getElementById('heroPlayPauseBtn');
  const heroPlayIcon = document.getElementById('heroPlayIcon');
  const heroPauseIcon = document.getElementById('heroPauseIcon');
  const heroPlayLabel = document.getElementById('heroPlayLabel');
  const heroMuteBtn = document.getElementById('heroMuteBtn');
  const heroMutedIcon = document.getElementById('heroMutedIcon');
  const heroSoundIcon = document.getElementById('heroSoundIcon');
  const heroMuteLabel = document.getElementById('heroMuteLabel');
  const heroChapterLabel = document.getElementById('heroChapterLabel');

  const HERO_CHAPTERS = [
    { at: 0, label: 'Grounds Hub Patan' },
    { at: 3.3, label: 'Nature Play Zone' },
    { at: 6.6, label: 'Explore & Grow' }
  ];

  if (heroVideo && heroPlayPauseBtn && heroMuteBtn) {
    heroPlayPauseBtn.addEventListener('click', () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        heroPlayIcon.classList.add('hidden');
        heroPauseIcon.classList.remove('hidden');
        heroPlayLabel.textContent = 'Pause';
      } else {
        heroVideo.pause();
        heroPlayIcon.classList.remove('hidden');
        heroPauseIcon.classList.add('hidden');
        heroPlayLabel.textContent = 'Play';
      }
    });

    heroMuteBtn.addEventListener('click', () => {
      heroVideo.muted = !heroVideo.muted;
      if (heroVideo.muted) {
        heroMutedIcon.classList.remove('hidden');
        heroSoundIcon.classList.add('hidden');
        heroMuteLabel.textContent = 'Video Sound';
      } else {
        heroMutedIcon.classList.add('hidden');
        heroSoundIcon.classList.remove('hidden');
        heroMuteLabel.textContent = 'Mute Video';
      }
    });

    heroVideo.addEventListener('timeupdate', () => {
      const t = heroVideo.currentTime || 0;
      let current = HERO_CHAPTERS[0].label;
      for (const ch of HERO_CHAPTERS) {
        if (t >= ch.at) current = ch.label;
      }
      if (heroChapterLabel) heroChapterLabel.textContent = current;
    });
  }

  // =========================================================================
  // 3. LIVE OPERATING HOURS INDICATOR (Nepal Time)
  // =========================================================================
  function updateOperatingStatus() {
    const badge = document.getElementById('liveOpenBadge');
    if (!badge) return;

    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kathmandu',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false
      }).formatToParts(now);

      const weekday = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
      const hour = parseInt(parts.find((p) => p.type === 'hour')?.value || '12', 10);
      const minute = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
      const currentMinutes = hour * 60 + minute;

      let openMin = 9 * 60;
      let closeMin = 18 * 60;
      let openText = '9:00 AM';

      if (weekday === 'Fri') {
        closeMin = 21 * 60; // Friday 9 AM - 9 PM
      } else if (weekday === 'Sat' || weekday === 'Sun') {
        openMin = 10 * 60; // Sat-Sun 10 AM - 6 PM
        openText = '10:00 AM';
      }

      if (currentMinutes >= openMin && currentMinutes < closeMin) {
        badge.textContent = 'Open Today';
        badge.className = 'text-xs font-extrabold px-3 py-1 rounded-full bg-leaf-fresh text-surface';
      } else {
        badge.textContent = `Opens ${openText}`;
        badge.className = 'text-xs font-extrabold px-3 py-1 rounded-full bg-accent-gold/35 text-primary';
      }
    } catch {
      badge.textContent = 'Open Daily';
    }
  }

  // =========================================================================
  // 4. KIDS PLAY PACKAGE FILTER & CUSTOMIZER
  // =========================================================================
  const pkgFilterBtns = document.querySelectorAll('.pkg-filter-btn');
  const pkgCards = document.querySelectorAll('.package-card');

  pkgFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.pkgFilter;

      pkgFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('bg-primary', active);
        b.classList.toggle('text-surface', active);
        b.classList.toggle('bg-surface', !active);
        b.classList.toggle('border', !active);
        b.classList.toggle('border-sage-soft', !active);
        b.classList.toggle('text-primary', !active);
      });

      pkgCards.forEach((card) => {
        const cat = card.dataset.pkgCat;
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  const calcPlan = document.getElementById('calcPlan');
  const calcKids = document.getElementById('calcKids');
  const calcEstimateNote = document.getElementById('calcEstimateNote');
  const calcBookBtn = document.getElementById('calcBookBtn');

  function updatePackageEstimate() {
    if (!calcPlan || !calcKids || !calcEstimateNote) return;
    const plan = calcPlan.value;
    const kids = Math.max(1, parseInt(calcKids.value || '1', 10));

    if (plan === '1-Hr Play Pass') {
      const est = kids * 199;
      calcEstimateNote.textContent = `Estimated starting total for ${kids} kid${kids > 1 ? 's' : ''}: Rs. ${est} (Rs. 199/hr base rate). Customizations available!`;
    } else {
      calcEstimateNote.textContent = `Selected: ${plan} for ${kids} kid${kids > 1 ? 's' : ''} — All packages can be customized to your needs.`;
    }
  }

  if (calcPlan && calcKids) {
    calcPlan.addEventListener('change', updatePackageEstimate);
    calcKids.addEventListener('input', updatePackageEstimate);
    updatePackageEstimate();
  }

  if (calcBookBtn) {
    calcBookBtn.addEventListener('click', () => {
      const mapPlanToOption = {
        '1-Hr Play Pass': '1-Hr Play Pass (Rs. 199)',
        '3-Hr Adventure Pass': '3-Hr Adventure Pass',
        'Whole Day Unlimited Fun': 'Whole Day Unlimited Fun',
        'Mini Playdate Bundle': 'Mini Playdate Bundle (5-8 kids)',
        'Birthday Bash Package': 'Birthday Bash Package (10-15 kids)',
        'Private Grounds Buyout': 'Private Grounds Buyout (up to 20 kids)',
        'Membership Plan': 'Individual / Siblings Membership'
      };
      const chosen = mapPlanToOption[calcPlan.value] || '1-Hr Play Pass (Rs. 199)';
      preFillBooking(chosen, calcKids.value);
      switchTab('book-now', true);
    });
  }

  // =========================================================================
  // 5. DEDICATED WORKSPACE MODE TOGGLE (4 Desks vs 6-Person Meeting Room)
  // =========================================================================
  const wsModeBtns = document.querySelectorAll('.ws-mode-btn');
  const wsModeDetails = document.getElementById('wsModeDetails');

  const WORKSPACE_MODES = {
    desks: {
      title: '4 Dedicated Working Spaces',
      desc: 'Individual ergonomic desks with swivel chairs, power outlets & quiet insulation.',
      badge: '4 Seats'
    },
    meeting: {
      title: 'Configurable Meeting Space',
      desc: 'Quiet, sound-insulated private meeting room setup ideal for team catchups or workshops.',
      badge: 'Up to 6'
    }
  };

  wsModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.wsMode;
      const info = WORKSPACE_MODES[mode];
      if (!info || !wsModeDetails) return;

      wsModeBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('bg-primary', isActive);
        b.classList.toggle('text-surface', isActive);
        b.classList.toggle('text-secondary', !isActive);
      });

      wsModeDetails.innerHTML = `
        <div>
          <h4 class="font-display font-bold text-primary text-lg">${info.title}</h4>
          <p class="text-xs sm:text-sm text-secondary mt-0.5">${info.desc}</p>
        </div>
        <span class="shrink-0 font-display font-bold text-xl bg-accent-gold text-text-dark px-3.5 py-2 rounded-xl">${info.badge}</span>
      `;
    });
  });

  // =========================================================================
  // 6. FILTERABLE MASONRY PHOTO GALLERY + LIGHTBOX MODAL
  // =========================================================================
  const GALLERY_ITEMS = [
    { src: 'Gallery/entrance_of_grounds_hub.jpg', cat: 'entrance', label: 'Entrance & Garden', caption: 'Carved Newari Brick Entrance & Wooden Signboards (Grounds Hub & The Alma Cafe)' },
    { src: 'Gallery/main_ground.jpg', cat: 'entrance', label: 'Entrance & Garden', caption: 'Wooden "Welcome To Grounds HUB" Archway Overlooking the Courtyard' },
    { src: 'Gallery/main_ground_of_the_paghhe.jpg', cat: 'entrance', label: 'Entrance & Garden', caption: 'Colorful Picket Fence & Courtyard Seating at The Alma Cafe' },
    { src: 'Gallery/kids_playing_in_the_sand_and_wood.jpg', cat: 'kids', label: 'Kids Play & Sandpit', caption: 'Natural Sandpit, River Stones & Timber Balance Logs' },
    { src: 'Gallery/freeplay.jpg', cat: 'kids', label: 'Kids Play & Sandpit', caption: 'Open-Air Free Play: Slides, Swings & River Stone Trails' },
    { src: 'Gallery/cute_photo.jpg', cat: 'events', label: 'Photo Frame & Events', caption: 'Wooden Photo Frame — "Snap the Moment, Save the Memory"' },
    { src: 'Gallery/parent_with_kids.jpg', cat: 'events', label: 'Photo Frame & Events', caption: 'Family Memories at the Grounds Hub Photo Frame' },
    { src: 'information_images/information2.jpg', cat: 'workspace', label: 'Dedicated Workspace', caption: '4 Ergonomic Coworking Desks & Quiet Sound-Insulated Room' },
    { src: 'information_images/infromation.jpg', cat: 'workspace', label: 'Dedicated Workspace', caption: 'Step Out for a Change — Coworking Adjacent to the Kids Playground' },
    { src: 'Gallery/internal_space_area.jpg', cat: 'entrance', label: 'Entrance & Garden', caption: 'Tactile Sensory Tunnel with Timber Steps & Shaded Walkway' },
    { src: 'Gallery/garden_image.jpg', cat: 'entrance', label: 'Entrance & Garden', caption: 'Wooden Herb Crates & Potted Plants Along the Garden Fence' },
    { src: 'Gallery/silent_zone_green_trees.jpg', cat: 'entrance', label: 'Entrance & Garden', caption: 'Sunlit Green Leaves in the Quiet Courtyard Corner' },
    { src: 'Gallery/kids_wooden_playing.jpg', cat: 'kids', label: 'Kids Play & Sandpit', caption: 'Imaginative Building with Giant Natural Wooden Blocks' },
    { src: 'Gallery/kids_playing_on_the_black_board.jpg', cat: 'kids', label: 'Kids Play & Sandpit', caption: 'Creative Chalk Art on the Outdoor Courtyard Blackboard' },
    { src: 'Gallery/guide_kids_for_drawaing.jpg', cat: 'kids', label: 'Kids Play & Sandpit', caption: 'Guided Nature Drawing & Craft Time Under the Trees' },
    { src: 'Gallery/handmade_arts.jpg', cat: 'kids', label: 'Kids Play & Sandpit', caption: 'Painted River Pebbles, Felt Flowers & Tactile Garden Crafts' },
    { src: 'Gallery/happy_parent_on_the_ground.jpg', cat: 'events', label: 'Photo Frame & Events', caption: 'Parents Relaxing on Timber Logs Under Courtyard Shade' },
    { src: 'Gallery/kids_parent_group_photo.jpg', cat: 'events', label: 'Photo Frame & Events', caption: 'Community Gathering & Open House Celebration in Patan' },
    { src: 'Gallery/ground_hub_night_view.jpg', cat: 'entrance', label: 'Entrance & Garden', caption: 'Warm Evening Garden Lights for Friday Extended Hours (Till 9 PM)' },
    { src: 'Gallery/ground_hub_light_on_the_garden.jpg', cat: 'entrance', label: 'Entrance & Garden', caption: 'Glowing Firefly-Style Garden Lights Among the Greenery' }
  ];

  const masonryGallery = document.getElementById('masonryGallery');
  const galleryFilters = document.querySelectorAll('.gal-filter-btn');
  const lightboxModal = document.getElementById('lightboxModal');
  const lbImage = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbCategory = document.getElementById('lbCategory');
  const lbCloseBtn = document.getElementById('lbCloseBtn');
  const lbPrevBtn = document.getElementById('lbPrevBtn');
  const lbNextBtn = document.getElementById('lbNextBtn');

  let currentGalleryCat = 'all';
  let filteredPhotos = [...GALLERY_ITEMS];
  let currentLightboxIdx = 0;

  function renderGallery(category = 'all') {
    if (!masonryGallery) return;
    currentGalleryCat = category;
    filteredPhotos = category === 'all'
      ? [...GALLERY_ITEMS]
      : GALLERY_ITEMS.filter((item) => item.cat === category);

    masonryGallery.innerHTML = filteredPhotos.map((item, idx) => `
      <figure class="masonry-item organic-card overflow-hidden cursor-pointer group" data-lb-index="${idx}">
        <div class="relative overflow-hidden">
          <img src="${item.src}" alt="${item.caption}" loading="lazy" class="w-full h-auto object-cover transition duration-500 group-hover:scale-105" />
          <span class="absolute top-3 left-3 bg-surface/90 backdrop-blur-xs text-primary text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
            ${item.label}
          </span>
        </div>
        <figcaption class="p-3.5 text-xs sm:text-sm font-bold text-primary leading-snug">
          ${item.caption}
        </figcaption>
      </figure>
    `).join('');
  }

  function openLightbox(index) {
    if (!lightboxModal || !filteredPhotos.length) return;
    currentLightboxIdx = (index + filteredPhotos.length) % filteredPhotos.length;
    const item = filteredPhotos[currentLightboxIdx];
    lbImage.src = item.src;
    lbImage.alt = item.caption;
    lbCaption.textContent = item.caption;
    lbCategory.textContent = `${item.label} • ${currentLightboxIdx + 1} / ${filteredPhotos.length}`;
    lightboxModal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }

  galleryFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.galleryCat;
      galleryFilters.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('bg-primary', active);
        b.classList.toggle('text-surface', active);
        b.classList.toggle('shadow', active);
        b.classList.toggle('bg-surface', !active);
        b.classList.toggle('border', !active);
        b.classList.toggle('border-sage-soft', !active);
        b.classList.toggle('text-primary', !active);
      });
      renderGallery(cat);
    });
  });

  if (masonryGallery) {
    masonryGallery.addEventListener('click', (e) => {
      const card = e.target.closest('[data-lb-index]');
      if (!card) return;
      openLightbox(parseInt(card.dataset.lbIndex, 10));
    });
  }

  if (lbCloseBtn) lbCloseBtn.addEventListener('click', closeLightbox);
  if (lbPrevBtn) lbPrevBtn.addEventListener('click', () => openLightbox(currentLightboxIdx - 1));
  if (lbNextBtn) lbNextBtn.addEventListener('click', () => openLightbox(currentLightboxIdx + 1));

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeMobileDrawer();
    }
    if (lightboxModal && !lightboxModal.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft') openLightbox(currentLightboxIdx - 1);
      if (e.key === 'ArrowRight') openLightbox(currentLightboxIdx + 1);
    }
  });

  // =========================================================================
  // 7. VIDEOS TAB CUSTOM PLAY / MUTE CONTROLS & GARDEN CHIME SOUNDSCAPE
  // =========================================================================
  document.addEventListener('click', (e) => {
    const playBtn = e.target.closest('.video-toggle-play');
    if (playBtn) {
      const card = playBtn.closest('.organic-card');
      const vid = card?.querySelector('video');
      if (!vid) return;
      if (vid.paused) {
        vid.play().catch(() => {});
        playBtn.textContent = 'Pause';
      } else {
        vid.pause();
        playBtn.textContent = 'Play';
      }
      return;
    }

    const muteBtn = e.target.closest('.video-toggle-mute');
    if (muteBtn) {
      const card = muteBtn.closest('.organic-card');
      const vid = card?.querySelector('video');
      if (!vid) return;
      vid.muted = !vid.muted;
      muteBtn.textContent = vid.muted ? 'Unmute' : 'Mute';
    }
  });

  // Fresh Natural Birds, Soft Leaf Breeze & Cheerful Children-Play Soundscape
  const natureSoundBtns = document.querySelectorAll('[data-nature-sound-toggle]');
  let audioCtx = null;
  let birdTimer = null;
  let playTimer = null;
  let breezeNodes = null;
  let isNaturePlaying = false;

  function startLeafBreeze() {
    if (!audioCtx || breezeNodes) return;
    const bufferSize = audioCtx.sampleRate * 3;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.45;
    }

    const noiseSrc = audioCtx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 540;
    filter.Q.value = 0.85;

    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const masterBreezeGain = audioCtx.createGain();
    masterBreezeGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    masterBreezeGain.gain.exponentialRampToValueAtTime(0.065, audioCtx.currentTime + 1.0);

    noiseSrc.connect(filter);
    filter.connect(masterBreezeGain);
    masterBreezeGain.connect(audioCtx.destination);

    noiseSrc.start();
    lfo.start();
    breezeNodes = { noiseSrc, lfo, masterBreezeGain };
  }

  function stopLeafBreeze() {
    if (!breezeNodes) return;
    try {
      breezeNodes.noiseSrc.stop();
      breezeNodes.lfo.stop();
    } catch { /* ignore */ }
    breezeNodes = null;
  }

  function playSongbirdChirp() {
    if (!audioCtx || !isNaturePlaying) return;
    const now = audioCtx.currentTime;
    const chirps = Math.random() > 0.4 ? 2 : 3;
    const baseFreq = 2200 + Math.random() * 1400;

    for (let i = 0; i < chirps; i++) {
      const start = now + i * (0.11 + Math.random() * 0.06);
      const dur = 0.08 + Math.random() * 0.07;

      const osc = audioCtx.createOscillator();
      const mod = audioCtx.createOscillator();
      const modGain = audioCtx.createGain();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (1.28 + Math.random() * 0.22), start + dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, start + dur);

      mod.frequency.value = 28 + Math.random() * 18;
      modGain.gain.value = 95;
      mod.connect(modGain);
      modGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.048, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(start);
      mod.start(start);
      osc.stop(start + dur + 0.02);
      mod.stop(start + dur + 0.02);
    }
  }

  function playKidsGardenSkip() {
    if (!audioCtx || !isNaturePlaying) return;
    // Bright cheerful G-major pentatonic skipping melody (fresh playground vibe)
    const motif = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66];
    const now = audioCtx.currentTime;
    const steps = 2 + Math.floor(Math.random() * 2);

    for (let i = 0; i < steps; i++) {
      const t = now + i * 0.22;
      const freq = motif[Math.floor(Math.random() * motif.length)];
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.032, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    }
  }

  function syncNatureButtonsUI() {
    natureSoundBtns.forEach((btn) => {
      const label = btn.querySelector('.nature-sound-label');
      btn.classList.toggle('bg-primary', isNaturePlaying);
      btn.classList.toggle('text-surface', isNaturePlaying);
      if (label) {
        if (btn.closest('header')) {
          label.textContent = isNaturePlaying ? 'Sound On' : 'Birds Sound';
        } else {
          label.textContent = isNaturePlaying ? 'Stop Birds & Play Sound' : 'Birds & Play Sound';
        }
      }
    });
  }

  function toggleNatureSoundscape() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!isNaturePlaying) {
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      isNaturePlaying = true;
      startLeafBreeze();
      playSongbirdChirp();
      setTimeout(playKidsGardenSkip, 550);
      birdTimer = setInterval(() => {
        if (Math.random() > 0.2) playSongbirdChirp();
      }, 1500);
      playTimer = setInterval(() => {
        if (Math.random() > 0.35) playKidsGardenSkip();
      }, 2800);
    } else {
      isNaturePlaying = false;
      clearInterval(birdTimer);
      clearInterval(playTimer);
      stopLeafBreeze();
    }
    syncNatureButtonsUI();
  }

  natureSoundBtns.forEach((btn) => {
    btn.addEventListener('click', toggleNatureSoundscape);
  });

  // =========================================================================
  // 8. BOOKING FORM & INSTANT WHATSAPP / CALLBACK GENERATOR
  // =========================================================================
  const bookingForm = document.getElementById('bookingForm');
  const bookName = document.getElementById('bookName');
  const bookPhone = document.getElementById('bookPhone');
  const bookService = document.getElementById('bookService');
  const bookDate = document.getElementById('bookDate');
  const bookTime = document.getElementById('bookTime');
  const bookGuests = document.getElementById('bookGuests');
  const bookNotes = document.getElementById('bookNotes');
  const whatsappPreview = document.getElementById('whatsappPreview');
  const callbackBtn = document.getElementById('callbackBtn');
  const bookingConfirmation = document.getElementById('bookingConfirmation');
  const bookingConfText = document.getElementById('bookingConfText');

  function setDefaultBookingDate() {
    if (!bookDate) return;
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    bookDate.value = `${yyyy}-${mm}-${dd}`;
    bookDate.min = `${yyyy}-${mm}-${dd}`;
  }

  function buildWhatsAppMessage() {
    const name = bookName?.value.trim() || '[Your Name]';
    const phone = bookPhone?.value.trim() || '[Your Phone]';
    const service = bookService?.value || '1-Hr Play Pass (Rs. 199)';
    const date = bookDate?.value || '[Date]';
    const time = bookTime?.value || '10:30';
    const guests = bookGuests?.value || '1';
    const notes = bookNotes?.value.trim();

    let msg = `Namaste Grounds Hub! 🌿\n`;
    msg += `I would like to book:\n`;
    msg += `• Service: ${service}\n`;
    msg += `• Date & Time: ${date} at ${time}\n`;
    msg += `• Kids / Guests: ${guests}\n`;
    msg += `• Name: ${name}\n`;
    msg += `• Contact: ${phone}`;
    if (notes) {
      msg += `\n• Notes: ${notes}`;
    }
    return msg;
  }

  function updateWhatsAppPreview() {
    if (whatsappPreview) {
      whatsappPreview.textContent = buildWhatsAppMessage();
    }
  }

  function preFillBooking(serviceValue, guestsCount) {
    if (bookService && serviceValue) {
      const optionMatch = Array.from(bookService.options).find((opt) => opt.value === serviceValue);
      if (optionMatch) bookService.value = serviceValue;
    }
    if (bookGuests && guestsCount) {
      bookGuests.value = guestsCount;
    }
    updateWhatsAppPreview();
  }

  if (bookingForm) {
    setDefaultBookingDate();
    [bookName, bookPhone, bookService, bookDate, bookTime, bookGuests, bookNotes].forEach((el) => {
      if (el) el.addEventListener('input', updateWhatsAppPreview);
      if (el) el.addEventListener('change', updateWhatsAppPreview);
    });
    updateWhatsAppPreview();

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = buildWhatsAppMessage();
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank', 'noopener,noreferrer');

      if (bookingConfirmation && bookingConfText) {
        bookingConfText.textContent = `WhatsApp booking opened for ${bookService.value} on ${bookDate.value} at ${bookTime.value}. If WhatsApp didn't launch, call us directly at 9718114114.`;
        bookingConfirmation.classList.remove('hidden');
      }
    });
  }

  if (callbackBtn) {
    callbackBtn.addEventListener('click', () => {
      if (bookingForm && !bookingForm.reportValidity()) return;
      if (bookingConfirmation && bookingConfText) {
        bookingConfText.innerHTML = `Thank you, <strong>${bookName.value.trim()}</strong>! Your callback request for <strong>${bookService.value}</strong> (${bookDate.value} at ${bookTime.value}) is ready. Our desk team at Bhai Bahal (+977 971-8114114) will reach you shortly — or <a href="tel:+9779718114114" class="underline font-bold text-accent-rust">tap here to call now</a>.`;
        bookingConfirmation.classList.remove('hidden');
      }
    });
  }

  // =========================================================================
  // 9. INITIALIZE ON LOAD
  // =========================================================================
  renderGallery('all');
  updateOperatingStatus();
  if (window.location.hash) {
    switchTab(window.location.hash, false);
  }
})();
