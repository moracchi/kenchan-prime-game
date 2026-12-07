(function (global) {
  'use strict';

  const Data = global.PrimeGameData;
  const Storage = global.PrimeGameStorage;
  const Sound = global.PrimeGameSound;
  const Effects = global.PrimeGameEffects;
  const Mascot = global.PrimeGameMascot;

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const THEME_COLORS = {
    soda: '#38BDF8',
    berry: '#FB7185',
    forest: '#34D399',
    night: '#1E1B4B'
  };

  const CHEER_MESSAGES = [
    'いいぞ！その調子！',
    'ナイス！きらきら素数ゲット！',
    'すごい！よくみつけたね！',
    'サクサク！天才かも！？',
    'おおっ！スピードばつぐん！',
    'ばっちり！宝石がふえたよ！'
  ];

  const FEVER_MESSAGES = [
    '🌈 フィーバー中！ポイントUP！',
    '🔥 とまらない！神コンボ！',
    '⚡ きらきら全開！すごいぞ！',
    '👑 素数マスターのかがやき！'
  ];

  // ==================== UI要素 ====================
  const els = {
    feverFrame: $('fever-frame'),
    fxCanvas: $('fx-canvas'),
    floatLayer: $('float-layer'),
    toastStack: $('toast-stack'),

    screenHome: $('screen-home'),
    screenGame: $('screen-game'),
    screenResult: $('screen-result'),

    // Home
    homeLevelBadge: $('home-level-badge'),
    homeTitleText: $('home-title-text'),
    homeXpFill: $('home-xp-fill'),
    homeStars: $('home-stars'),
    homePlayerName: $('home-player-name'),
    homeMascot: $('home-mascot'),
    stageGrid: $('stage-grid'),
    toggleAssist: $('toggle-assist'),
    dailyProgressLabel: $('daily-progress-label'),
    dailyList: $('daily-list'),
    badgeDexCount: $('badge-dex-count'),
    badgeAchCount: $('badge-ach-count'),
    badgeRankTotal: $('badge-rank-total'),
    btnSoundHome: $('btn-sound-home'),

    // Game
    btnPause: $('btn-pause'),
    hudStageChip: $('hud-stage-chip'),
    hudAssistChip: $('hud-assist-chip'),
    hudTime: $('hud-time'),
    hudLeftPill: $('hud-left-pill'),
    hudLeft: $('hud-left'),
    hudMissPill: $('hud-miss-pill'),
    hudMiss: $('hud-miss'),
    hudScore: $('hud-score'),
    btnHint: $('btn-hint'),
    btnViewMode: $('btn-view-mode'),
    viewModeIcon: $('view-mode-icon'),
    viewModeLabel: $('view-mode-label'),
    btnSoundGame: $('btn-sound-game'),
    gameMascot: $('game-mascot'),
    gameSpeech: $('game-speech'),
    hudFoundLabel: $('hud-found-label'),
    hudBestPace: $('hud-best-pace'),
    hudComboBadge: $('hud-combo-badge'),
    hudComboText: $('hud-combo-text'),
    progressTrack: $('progress-track'),
    progressFill: $('progress-fill'),
    progressSpark: $('progress-spark'),
    blockBar: $('block-bar'),
    btnPrevPage: $('btn-prev-page'),
    btnNextPage: $('btn-next-page'),
    blockTabs: $('block-tabs'),
    boardStage: $('board-stage'),
    boardGrid: $('board-grid'),
    blockClearBanner: $('block-clear-banner'),
    blockClearText: $('block-clear-text'),
    overlayCountdown: $('overlay-countdown'),
    countdownStageName: $('countdown-stage-name'),
    countdownNum: $('countdown-num'),
    overlayPause: $('overlay-pause'),
    pauseAutoWrap: $('pause-auto-wrap'),
    toggleAutoAdvance: $('toggle-auto-advance'),

    // Result
    resultMascot: $('result-mascot'),
    resultStageChip: $('result-stage-chip'),
    resultRecordRibbon: $('result-record-ribbon'),
    resultRankInPill: $('result-rank-in-pill'),
    resultAssistChip: $('result-assist-chip'),
    resultTitle: $('result-title'),
    resultSub: $('result-sub'),
    resultRankStamp: $('result-rank-stamp'),
    resultScoreValue: $('result-score-value'),
    resultDiffRow: $('result-diff-row'),
    resTime: $('res-time'),
    resMiss: $('res-miss'),
    resCombo: $('res-combo'),
    resHint: $('res-hint'),
    resultBreakdown: $('result-breakdown'),
    resLevelLabel: $('res-level-label'),
    resXpGain: $('res-xp-gain'),
    resXpFill: $('res-xp-fill'),
    resLevelupTag: $('res-levelup-tag'),
    resultNameForm: $('result-name-form'),
    resultNameInput: $('result-name-input'),
    btnSaveResultName: $('btn-save-result-name'),
    resultNameNote: $('result-name-note'),
    resultMiniRanking: $('result-mini-ranking'),
    resultReviewChips: $('result-review-chips'),
    btnNextStage: $('btn-next-stage'),

    // Modals
    modalRanking: $('modal-ranking'),
    rankingStageTabs: $('ranking-stage-tabs'),
    rankingListWrap: $('ranking-list-wrap'),
    btnResetStageRank: $('btn-reset-stage-rank'),

    modalDex: $('modal-dex'),
    dexProgressText: $('dex-progress-text'),
    dexProgressFill: $('dex-progress-fill'),
    dexFilterTabs: $('dex-filter-tabs'),
    dexDetail: $('dex-detail'),
    dexGrid: $('dex-grid'),

    modalAchievements: $('modal-achievements'),
    achProgressText: $('ach-progress-text'),
    achGrid: $('ach-grid'),

    modalName: $('modal-name'),
    homeNameInput: $('home-name-input'),

    modalTheme: $('modal-theme'),
    themeGrid: $('theme-grid'),

    modalHowto: $('modal-howto')
  };

  // ==================== ゲーム状態 ====================
  let currentScreen = 'home';
  let activeRankingStage = 100;
  let activeDexFilter = 'all';
  let selectedDexPrime = null;
  let resetConfirmArmed = false;
  let resetConfirmTimer = null;

  const game = {
    stage: Data.getStage(100),
    phase: 'idle', // idle | countdown | playing | paused | clearing
    assistMode: false,
    viewMode: 'paged', // paged | scroll
    autoAdvance: true,
    blockCount: 1,
    currentBlock: 0,
    foundSet: new Set(),
    missedSet: new Set(),
    missedOrder: [],
    blockPrimes: [],
    blockRemaining: [],
    combo: 0,
    maxCombo: 0,
    comboBonus: 0,
    hintsUsed: 0,
    activeHintNum: null,
    isFever: false,
    startedAt: 0,
    accumulatedMs: 0,
    timerRaf: null,
    countdownTimers: [],
    autoAdvanceTimer: null,
    bannerTimer: null,
    speechTimer: null,
    lastRecordId: null,
    lastStageId: 100,
    prevBest: null
  };

  // Multi-touch pointer tracking for responsive tap + swipe
  const pointers = new Map();

  // ==================== 初期化 ====================
  function init() {
    Effects.init(els.fxCanvas, els.floatLayer);

    const settings = Storage.getSettings();
    Sound.setEnabled(settings.soundEnabled);
    applyTheme(settings.theme);
    updateSoundButtons();
    els.toggleAssist.checked = Boolean(settings.assistMode);
    els.toggleAutoAdvance.checked = settings.autoAdvance !== false;

    // Unlock audio on first user gesture (crucial for iPad Safari)
    const unlockOnce = () => {
      Sound.unlock();
      global.removeEventListener('pointerdown', unlockOnce);
      global.removeEventListener('touchstart', unlockOnce);
    };
    global.addEventListener('pointerdown', unlockOnce, { passive: true });
    global.addEventListener('touchstart', unlockOnce, { passive: true });

    bindEvents();
    renderHome();
    Mascot.setMascot(els.homeMascot, 'idle');
  }

  function applyTheme(themeId) {
    const valid = Data.THEMES.some((t) => t.id === themeId) ? themeId : 'soda';
    document.documentElement.setAttribute('data-theme', valid);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && THEME_COLORS[valid]) {
      meta.setAttribute('content', THEME_COLORS[valid]);
    }
    Storage.updateSettings({ theme: valid });
  }

  function updateSoundButtons() {
    const icon = Sound.isEnabled() ? '🔊' : '🔇';
    els.btnSoundHome.textContent = icon;
    els.btnSoundGame.textContent = icon;
  }

  function toggleSound() {
    Sound.unlock();
    const next = !Sound.isEnabled();
    Sound.setEnabled(next);
    Storage.updateSettings({ soundEnabled: next });
    updateSoundButtons();
    if (next) Sound.playTap();
  }

  function showScreen(name) {
    currentScreen = name;
    els.screenHome.classList.toggle('is-active', name === 'home');
    els.screenGame.classList.toggle('is-active', name === 'game');
    els.screenResult.classList.toggle('is-active', name === 'result');
    if (name !== 'game') {
      setFeverVisual(false);
    }
  }

  // ==================== トースト通知 ====================
  function pushToast(icon, kicker, title, type = 'ach') {
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <div class="toast-body">
        <span class="toast-kicker">${escapeHtml(kicker)}</span>
        <span class="toast-title">${escapeHtml(title)}</span>
      </div>
    `;
    els.toastStack.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 3100);
  }

  function notifyRewards(newlyUnlocked, completedMissions) {
    let played = false;
    (newlyUnlocked || []).forEach((ach) => {
      if (!played) {
        Sound.playAchievement();
        played = true;
      }
      pushToast(ach.icon, 'トロフィーかくとく！', ach.name, 'ach');
    });
    (completedMissions || []).forEach((m) => {
      if (!played) {
        Sound.playAchievement();
        played = true;
      }
      pushToast(m.icon, `ミッション達成！ ⭐+${m.reward}`, m.label, 'mission');
    });
  }

  // ==================== ホーム画面描画 ====================
  function renderHome() {
    const snap = Storage.getSnapshot();
    const lv = snap.levelInfo;

    els.homeLevelBadge.textContent = `Lv.${lv.level}`;
    els.homeTitleText.textContent = `${lv.titleInfo.icon} ${lv.titleInfo.title}`;
    els.homeXpFill.style.width = `${Math.round(lv.ratio * 100)}%`;
    els.homeStars.textContent = String(snap.stats.stars || 0);
    els.homePlayerName.textContent = snap.settings.playerName || 'けんちゃん';

    els.badgeDexCount.textContent = `${snap.dexCount} / ${Data.ALL_PRIMES_1000.length}`;
    els.badgeAchCount.textContent = `${snap.achievementCount} / ${Data.ACHIEVEMENTS.length}`;

    let totalRecords = 0;
    Data.STAGES.forEach((s) => {
      totalRecords += Storage.getRankings(s.id).length;
    });
    els.badgeRankTotal.textContent = totalRecords > 0 ? `${totalRecords}きろく` : 'TOP10';

    // Stage cards
    els.stageGrid.innerHTML = Data.STAGES.map((stage) => {
      const best = Storage.getBestRecord(stage.id);
      const bestHtml = best
        ? `<span>👑 ${best.score.toLocaleString()}点</span><span>(${Data.formatTime(best.elapsedMs)} / ${best.rank})</span>`
        : `<span>🌟 きろくに挑戦！</span>`;
      return `
        <button type="button"
                class="stage-card stage-card--${stage.colorKey}"
                data-start-stage="${stage.id}"
                data-bg-num="${stage.shortLabel}"
                role="listitem">
          <div class="stage-card-top">
            <span class="stage-badge">${stage.badge}</span>
            <span class="stage-prime-count">素数 ${stage.primes.length}こ</span>
          </div>
          <div class="stage-card-mid">
            <div class="stage-range">${stage.label}</div>
            <div class="stage-desc">${stage.description}</div>
          </div>
          <div class="stage-card-foot">
            <div class="stage-best">${bestHtml}</div>
            <span class="stage-play-cta">あそぶ ▶</span>
          </div>
        </button>
      `;
    }).join('');

    // Daily missions
    const missions = snap.daily.missions || [];
    const doneCount = missions.filter((m) => m.done).length;
    els.dailyProgressLabel.textContent = `${doneCount} / ${missions.length}`;
    els.dailyList.innerHTML = missions.map((m) => `
      <div class="daily-item ${m.done ? 'is-done' : ''}">
        <span>${m.done ? '✅' : m.icon}</span>
        <span class="daily-item-text">${escapeHtml(m.label)}</span>
        <span class="daily-item-prog">${m.done ? 'CLEAR!' : `${m.progress}/${m.target}`}</span>
        <span class="daily-reward">⭐${m.reward}</span>
      </div>
    `).join('');
  }

  // ==================== ゲーム開始・制御 ====================
  function clearGameTimers() {
    if (game.timerRaf != null) {
      cancelAnimationFrame(game.timerRaf);
      game.timerRaf = null;
    }
    game.countdownTimers.forEach((id) => clearTimeout(id));
    game.countdownTimers = [];
    if (game.autoAdvanceTimer) {
      clearTimeout(game.autoAdvanceTimer);
      game.autoAdvanceTimer = null;
    }
    if (game.bannerTimer) {
      clearTimeout(game.bannerTimer);
      game.bannerTimer = null;
    }
    if (game.speechTimer) {
      clearTimeout(game.speechTimer);
      game.speechTimer = null;
    }
  }

  function startStage(stageId) {
    Sound.unlock();
    Sound.playTap();
    clearGameTimers();
    Effects.clearAll();
    pointers.clear();

    const settings = Storage.getSettings();
    const stage = Data.getStage(stageId);

    game.stage = stage;
    game.phase = 'countdown';
    game.assistMode = Boolean(els.toggleAssist.checked);
    game.autoAdvance = settings.autoAdvance !== false;
    game.blockCount = stage.max / 100;
    game.viewMode = game.blockCount > 1 ? (settings.viewMode || 'paged') : 'paged';
    game.currentBlock = 0;
    game.foundSet = new Set();
    game.missedSet = new Set();
    game.missedOrder = [];
    game.combo = 0;
    game.maxCombo = 0;
    game.comboBonus = 0;
    game.hintsUsed = 0;
    game.activeHintNum = null;
    game.isFever = false;
    game.startedAt = 0;
    game.accumulatedMs = 0;
    game.lastRecordId = null;
    game.lastStageId = stage.id;
    game.prevBest = Storage.getBestRecord(stage.id);

    // Precompute primes per 100-block
    game.blockPrimes = [];
    game.blockRemaining = [];
    for (let b = 0; b < game.blockCount; b++) {
      const start = b * 100 + 1;
      const end = (b + 1) * 100;
      const list = stage.primes.filter((p) => p >= start && p <= end);
      game.blockPrimes.push(list);
      game.blockRemaining.push(list.length);
    }

    // Update static HUD
    els.hudStageChip.textContent = stage.label;
    els.hudAssistChip.classList.toggle('is-hidden', !game.assistMode);
    els.btnViewMode.classList.toggle('is-hidden', game.blockCount <= 1);
    els.blockBar.classList.toggle('is-hidden', game.blockCount <= 1);
    els.pauseAutoWrap.classList.toggle('is-hidden', game.blockCount <= 1);
    els.toggleAutoAdvance.checked = game.autoAdvance;
    els.screenGame.classList.remove('is-paused');
    els.overlayPause.classList.add('is-hidden');
    els.blockClearBanner.classList.add('is-hidden');

    if (game.prevBest && !game.assistMode) {
      els.hudBestPace.textContent = `ベスト ${Data.formatTime(game.prevBest.elapsedMs)}`;
    } else {
      els.hudBestPace.textContent = '';
    }

    updateViewModeButton();
    setFeverVisual(false);
    setMascotReaction('idle', `素数はぜんぶで ${stage.primes.length}こ！さがそう！`);
    renderBlockTabs();
    renderBoard();
    updateHud();

    showScreen('game');
    runCountdown();
  }

  function runCountdown() {
    els.countdownStageName.textContent = `${game.stage.label}（素数 ${game.stage.primes.length}こ）`;
    els.overlayCountdown.classList.remove('is-hidden');

    const steps = [
      { text: '3', delay: 0, go: false },
      { text: '2', delay: 430, go: false },
      { text: '1', delay: 860, go: false },
      { text: 'スタート！', delay: 1290, go: true }
    ];

    steps.forEach((s) => {
      const tid = setTimeout(() => {
        if (game.phase !== 'countdown') return;
        els.countdownNum.className = s.go ? 'countdown-num countdown-num--go' : 'countdown-num';
        els.countdownNum.textContent = s.text;
        // Re-trigger pop animation
        void els.countdownNum.offsetWidth;
        Sound.playCountdown(s.go);
      }, s.delay);
      game.countdownTimers.push(tid);
    });

    const beginId = setTimeout(() => {
      beginPlaying();
    }, 1660);
    game.countdownTimers.push(beginId);
  }

  function beginPlaying() {
    if (game.phase !== 'countdown') return;
    game.countdownTimers.forEach((id) => clearTimeout(id));
    game.countdownTimers = [];
    els.overlayCountdown.classList.add('is-hidden');
    game.phase = 'playing';
    game.startedAt = performance.now();
    startTimerLoop();
  }

  function getElapsedMs() {
    if (game.phase === 'playing') {
      return game.accumulatedMs + (performance.now() - game.startedAt);
    }
    return game.accumulatedMs;
  }

  function startTimerLoop() {
    if (game.timerRaf != null) cancelAnimationFrame(game.timerRaf);
    const loop = () => {
      if (game.phase !== 'playing') {
        game.timerRaf = null;
        return;
      }
      els.hudTime.textContent = Data.formatTime(getElapsedMs());
      game.timerRaf = requestAnimationFrame(loop);
    };
    game.timerRaf = requestAnimationFrame(loop);
  }

  function pauseGame(silent = false) {
    if (game.phase !== 'playing') return;
    game.accumulatedMs += performance.now() - game.startedAt;
    game.phase = 'paused';
    if (game.timerRaf != null) {
      cancelAnimationFrame(game.timerRaf);
      game.timerRaf = null;
    }
    els.hudTime.textContent = Data.formatTime(game.accumulatedMs);
    els.screenGame.classList.add('is-paused');
    els.overlayPause.classList.remove('is-hidden');
    if (!silent) Sound.playTap();
  }

  function resumeGame() {
    if (game.phase !== 'paused') return;
    Sound.playTap();
    els.overlayPause.classList.add('is-hidden');
    els.screenGame.classList.remove('is-paused');
    game.phase = 'playing';
    game.startedAt = performance.now();
    startTimerLoop();
  }

  function quitToHome() {
    Sound.playTap();
    clearGameTimers();
    Effects.clearAll();
    game.phase = 'idle';
    els.screenGame.classList.remove('is-paused');
    els.overlayPause.classList.add('is-hidden');
    els.overlayCountdown.classList.add('is-hidden');
    renderHome();
    Mascot.setMascot(els.homeMascot, 'idle');
    showScreen('home');
  }

  // ==================== 盤面・タブ描画 ====================
  function updateViewModeButton() {
    const isScroll = game.viewMode === 'scroll';
    els.viewModeIcon.textContent = isScroll ? '🗂️' : '📜';
    els.viewModeLabel.textContent = isScroll ? '100ずつ' : 'ぜんぶ';
    els.btnViewMode.setAttribute('aria-label', isScroll ? '100ずつ表示にきりかえ' : 'ぜんぶ表示にきりかえ');
    els.btnPrevPage.classList.toggle('is-hidden', isScroll);
    els.btnNextPage.classList.toggle('is-hidden', isScroll);
  }

  function toggleViewMode() {
    if (game.blockCount <= 1) return;
    Sound.playTap();
    game.viewMode = game.viewMode === 'paged' ? 'scroll' : 'paged';
    Storage.updateSettings({ viewMode: game.viewMode });
    updateViewModeButton();
    renderBoard();
    renderBlockTabs();
  }

  function renderBlockTabs() {
    if (game.blockCount <= 1) return;
    const html = [];
    for (let b = 0; b < game.blockCount; b++) {
      const start = b * 100 + 1;
      const end = (b + 1) * 100;
      const rem = game.blockRemaining[b];
      const cleared = rem === 0;
      const active = game.viewMode === 'paged' && b === game.currentBlock;
      html.push(`
        <button type="button"
                class="block-tab ${active ? 'is-active' : ''} ${cleared ? 'is-cleared' : ''}"
                data-block-idx="${b}"
                role="tab"
                aria-selected="${active ? 'true' : 'false'}">
          <span>${start}-${end}</span>
          <span class="block-tab-rem">${cleared ? '★ CLEAR' : `あと${rem}`}</span>
        </button>
      `);
    }
    els.blockTabs.innerHTML = html.join('');
    els.btnPrevPage.disabled = game.currentBlock <= 0;
    els.btnNextPage.disabled = game.currentBlock >= game.blockCount - 1;

    // Ensure active tab is visible
    const activeEl = els.blockTabs.querySelector('.block-tab.is-active');
    if (activeEl && activeEl.scrollIntoView) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  function updateSingleBlockTab(b) {
    if (game.blockCount <= 1) return;
    const tab = els.blockTabs.querySelector(`[data-block-idx="${b}"]`);
    if (!tab) return;
    const rem = game.blockRemaining[b];
    const cleared = rem === 0;
    tab.classList.toggle('is-cleared', cleared);
    const remEl = tab.querySelector('.block-tab-rem');
    if (remEl) remEl.textContent = cleared ? '★ CLEAR' : `あと${rem}`;

    // Also update scroll block header if visible
    const scrollHead = document.getElementById(`scroll-block-head-${b}`);
    if (scrollHead) {
      scrollHead.classList.toggle('is-cleared', cleared);
      const badge = scrollHead.querySelector('.scroll-block-rem');
      if (badge) badge.textContent = cleared ? '★ CLEAR!' : `のこり ${rem}こ`;
    }
  }

  function createTileMarkup(n) {
    const classes = ['num-tile'];
    if (n === 1000) classes.push('num-tile--4digit');
    else if (n >= 100) classes.push('num-tile--3digit');

    const isFound = game.foundSet.has(n);
    const isMissed = game.missedSet.has(n);
    const isAssisted = game.assistMode && !isFound && !isMissed && ((n > 2 && n % 2 === 0) || (n > 5 && n % 5 === 0));
    const isHint = game.activeHintNum === n && !isFound;

    let extra = '';
    if (isFound) {
      classes.push('is-found');
      const rarity = Data.getPrimeRarity(n);
      if (rarity !== 'normal') classes.push(`is-${rarity}`);
      if (rarity === 'legend') extra = '<span class="tile-crown">👑</span>';
      else if (rarity === 'super') extra = '<span class="tile-crown">✨</span>';
      else if (rarity === 'rare') extra = '<span class="tile-crown">★</span>';
    } else if (isMissed) {
      classes.push('is-missed');
      const split = Data.getSimpleSplit(n);
      extra = `<span class="tile-factor">${n === 1 ? '×' : split.text}</span>`;
    } else if (isAssisted) {
      classes.push('is-assisted');
    }
    if (isHint) classes.push('is-hint');

    return `<button type="button" class="${classes.join(' ')}" data-num="${n}" aria-label="${n}">${n}${extra}</button>`;
  }

  function renderBoard() {
    if (game.viewMode === 'scroll' && game.blockCount > 1) {
      els.boardStage.classList.add('is-scroll-mode');
      els.boardGrid.className = 'board-grid board-grid--scroll';
      const chunks = [];
      for (let b = 0; b < game.blockCount; b++) {
        const start = b * 100 + 1;
        const end = (b + 1) * 100;
        const rem = game.blockRemaining[b];
        const cleared = rem === 0;
        const tiles = [];
        for (let n = start; n <= end; n++) {
          tiles.push(createTileMarkup(n));
        }
        chunks.push(`
          <div class="scroll-block" id="scroll-block-${b}">
            <div class="scroll-block-head ${cleared ? 'is-cleared' : ''}" id="scroll-block-head-${b}">
              <span>${start} 〜 ${end}</span>
              <span class="scroll-block-rem">${cleared ? '★ CLEAR!' : `のこり ${rem}こ`}</span>
            </div>
            <div class="scroll-subgrid">${tiles.join('')}</div>
          </div>
        `);
      }
      els.boardGrid.innerHTML = chunks.join('');
    } else {
      els.boardStage.classList.remove('is-scroll-mode');
      els.boardGrid.className = 'board-grid board-grid--paged';
      const start = game.currentBlock * 100 + 1;
      const end = Math.min(game.stage.max, (game.currentBlock + 1) * 100);
      const tiles = [];
      for (let n = start; n <= end; n++) {
        tiles.push(createTileMarkup(n));
      }
      els.boardGrid.innerHTML = tiles.join('');
    }
  }

  function goToBlock(index, playSound = true) {
    const clamped = Math.max(0, Math.min(game.blockCount - 1, index));
    if (game.viewMode === 'scroll') {
      if (playSound) Sound.playTap();
      const target = document.getElementById(`scroll-block-${clamped}`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (clamped === game.currentBlock) return;
    if (playSound) Sound.playTap();
    game.currentBlock = clamped;
    renderBlockTabs();
    renderBoard();
  }

  // ==================== HUD・演出ヘルパー ====================
  function getCurrentLivePoints() {
    const base = game.foundSet.size * 100;
    const penalty = game.missedSet.size * 200 + game.hintsUsed * 300;
    return Math.max(0, base + game.comboBonus - penalty);
  }

  function updateHud() {
    const total = game.stage.primes.length;
    const found = game.foundSet.size;
    const left = total - found;
    const misses = game.missedSet.size;

    els.hudTime.textContent = Data.formatTime(getElapsedMs());
    els.hudLeft.textContent = String(left);
    els.hudLeftPill.classList.toggle('is-last-spurt', left > 0 && left <= 5);
    els.hudMiss.textContent = String(misses);
    els.hudMissPill.classList.toggle('has-miss', misses > 0);
    els.hudScore.textContent = getCurrentLivePoints().toLocaleString();
    els.hudFoundLabel.textContent = `${found} / ${total} こ`;

    const pct = total > 0 ? (found / total) * 100 : 0;
    els.progressFill.style.width = `${pct.toFixed(1)}%`;

    if (game.combo >= 2) {
      els.hudComboBadge.classList.remove('is-hidden');
      els.hudComboBadge.classList.toggle('is-fever', game.isFever);
      els.hudComboText.textContent = game.isFever
        ? `🌈 FEVER ${game.combo} COMBO!`
        : `⚡ ${game.combo} COMBO!`;
      els.hudComboBadge.classList.remove('is-bump');
      void els.hudComboBadge.offsetWidth;
      els.hudComboBadge.classList.add('is-bump');
    } else {
      els.hudComboBadge.classList.add('is-hidden');
      els.hudComboBadge.classList.remove('is-fever');
    }
  }

  function setFeverVisual(active) {
    els.feverFrame.classList.toggle('is-fever', active);
    els.progressTrack.classList.toggle('is-fever', active);
    Effects.setFever(active);
  }

  function setMascotReaction(mood, message, speechStyle = '') {
    Mascot.setMascot(els.gameMascot, mood);
    els.gameSpeech.textContent = message;
    els.gameSpeech.className = speechStyle ? `game-speech is-${speechStyle}` : 'game-speech';
  }

  function showBlockClearBanner(blockIndex) {
    const start = blockIndex * 100 + 1;
    const end = (blockIndex + 1) * 100;
    els.blockClearText.textContent = `${start}〜${end} クリア！`;
    els.blockClearBanner.classList.remove('is-hidden');
    const inner = els.blockClearBanner.querySelector('.block-clear-inner');
    if (inner) {
      inner.style.animation = 'none';
      void inner.offsetWidth;
      inner.style.animation = '';
    }
    if (game.bannerTimer) clearTimeout(game.bannerTimer);
    game.bannerTimer = setTimeout(() => {
      els.blockClearBanner.classList.add('is-hidden');
    }, 1050);
  }

  // ==================== タイルタップ処理 ====================
  function handleTileTap(tileEl) {
    if (game.phase !== 'playing' || !tileEl) return;
    const n = Number(tileEl.dataset.num);
    if (!Number.isInteger(n) || n < 1 || n > game.stage.max) return;
    if (game.foundSet.has(n) || game.missedSet.has(n)) return;

    const rect = tileEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (Data.isPrime(n)) {
      onCorrectPrime(n, tileEl, cx, cy);
    } else {
      onWrongNumber(n, tileEl, cx, cy);
    }
  }

  function onCorrectPrime(n, tileEl, cx, cy) {
    game.foundSet.add(n);
    if (game.activeHintNum === n) {
      game.activeHintNum = null;
      tileEl.classList.remove('is-hint');
    }

    game.combo += 1;
    if (game.combo > game.maxCombo) game.maxCombo = game.combo;

    const enteredFever = !game.isFever && game.combo >= 10;
    if (game.combo >= 10) game.isFever = true;

    const stepComboBonus = game.combo >= 2
      ? Math.min(game.combo, 30) * (game.isFever ? 15 : 10)
      : 0;
    game.comboBonus += stepComboBonus;
    const gainedNow = 100 + stepComboBonus;

    // Style tile
    const rarity = Data.getPrimeRarity(n);
    tileEl.classList.remove('is-assisted');
    tileEl.classList.add('is-found', 'is-just-found');
    if (rarity !== 'normal') tileEl.classList.add(`is-${rarity}`);
    if (rarity === 'legend') tileEl.insertAdjacentHTML('beforeend', '<span class="tile-crown">👑</span>');
    else if (rarity === 'super') tileEl.insertAdjacentHTML('beforeend', '<span class="tile-crown">✨</span>');
    else if (rarity === 'rare') tileEl.insertAdjacentHTML('beforeend', '<span class="tile-crown">★</span>');

    // Update block counter
    const bIdx = Math.floor((n - 1) / 100);
    game.blockRemaining[bIdx] = Math.max(0, game.blockRemaining[bIdx] - 1);
    updateSingleBlockTab(bIdx);

    // Sound & Particles
    const highlightTag = Data.getHighlightTagForPopup(n);
    if (enteredFever) {
      setFeverVisual(true);
      Sound.playFeverStart();
      Effects.burst(cx, cy, { count: 28, theme: 'fever', speed: 320, size: 9, ringRadius: 82 });
      Effects.floatingText(cx, cy - 18, '🌈 FEVER!!', 'fever');
    } else if (highlightTag && (rarity === 'legend' || rarity === 'super')) {
      Sound.playCorrect(game.combo, game.isFever);
      Sound.playRare();
      Effects.burst(cx, cy, { count: 22, theme: 'rare', speed: 280, size: 8, ringRadius: 72 });
      Effects.floatingText(cx, cy - 22, `${highlightTag.icon} ${highlightTag.label}!`, 'rare');
    } else {
      Sound.playCorrect(game.combo, game.isFever);
      Effects.burst(cx, cy, {
        count: game.isFever ? 18 : 13,
        theme: game.isFever ? 'fever' : 'normal',
        speed: game.isFever ? 260 : 210,
        size: game.isFever ? 7.5 : 6.5,
        ringRadius: game.isFever ? 64 : 50
      });
      if (game.combo >= 5 && game.combo % 5 === 0) {
        Effects.floatingText(cx, cy - 16, `${game.combo} COMBO! +${gainedNow}`, 'combo');
      } else {
        Effects.floatingText(cx, cy - 10, `+${gainedNow}`, game.isFever ? 'fever' : 'score');
      }
    }

    // Fly gem orb to progress bar
    const sparkRect = els.progressSpark.getBoundingClientRect();
    const orbColor = rarity === 'legend' ? '#F472B6' : game.isFever ? '#FF4D8D' : '#FDE047';
    Effects.flyOrb(cx, cy, sparkRect.left + sparkRect.width / 2, sparkRect.top + sparkRect.height / 2, orbColor, () => {
      els.progressSpark.classList.add('is-hit');
      setTimeout(() => els.progressSpark.classList.remove('is-hit'), 150);
    });

    // Persistence (Dex + Daily + Combo Achievements)
    const reward = Storage.recordPrimeFound(n, game.combo);
    notifyRewards(reward.newlyUnlocked, reward.completedMissions);

    // Mascot reaction
    const remainingTotal = game.stage.primes.length - game.foundSet.size;
    if (remainingTotal === 0) {
      setMascotReaction('clear', 'やったー！！ぜんぶの素数をあつめたよ！！', 'fever');
    } else if (enteredFever) {
      setMascotReaction('fever', '🌈 10コンボ達成！フィーバー突入だー！！', 'fever');
    } else if (highlightTag) {
      const prefix = reward.isNewDiscovery ? '初発見！' : 'レア！';
      setMascotReaction(
        game.isFever ? 'fever' : 'star',
        `${highlightTag.icon} ${prefix}「${n}」は ${highlightTag.label} だよ！`,
        'rare'
      );
    } else if (remainingTotal <= 5) {
      setMascotReaction(
        game.isFever ? 'fever' : 'star',
        `🔥 ラストスパート！のこり あと ${remainingTotal}こ！`,
        game.isFever ? 'fever' : ''
      );
    } else if (game.isFever) {
      const msg = FEVER_MESSAGES[game.foundSet.size % FEVER_MESSAGES.length];
      setMascotReaction('fever', msg, 'fever');
    } else if (game.combo >= 5) {
      setMascotReaction('star', `⚡ ${game.combo}れんぞく正解！すごいぞ！`);
    } else {
      const msg = CHEER_MESSAGES[game.foundSet.size % CHEER_MESSAGES.length];
      setMascotReaction('happy', reward.isNewDiscovery ? `📘 ずかん新とうろく！「${n}」をみつけた！` : msg);
    }

    updateHud();

    // Check stage clear
    if (remainingTotal === 0) {
      onStageClear();
      return;
    }

    // Check 100-block clear (for 300/500/1000)
    if (game.blockCount > 1 && game.blockRemaining[bIdx] === 0) {
      Sound.playBlockClear();
      Effects.blockClearBurst();
      showBlockClearBanner(bIdx);

      if (game.viewMode === 'paged' && game.autoAdvance) {
        const completedBlock = bIdx;
        if (game.autoAdvanceTimer) clearTimeout(game.autoAdvanceTimer);
        game.autoAdvanceTimer = setTimeout(() => {
          if (game.phase !== 'playing' || game.currentBlock !== completedBlock) return;
          const nextBlock = findNextUnclearedBlock(completedBlock);
          if (nextBlock !== -1) {
            goToBlock(nextBlock, false);
          }
        }, 950);
      }
    }
  }

  function findNextUnclearedBlock(fromIdx) {
    for (let offset = 1; offset < game.blockCount; offset++) {
      const idx = (fromIdx + offset) % game.blockCount;
      if (game.blockRemaining[idx] > 0) return idx;
    }
    return -1;
  }

  function onWrongNumber(n, tileEl, cx, cy) {
    game.missedSet.add(n);
    game.missedOrder.push(n);
    game.combo = 0;
    if (game.isFever) {
      game.isFever = false;
      setFeverVisual(false);
    }

    const hint = Data.getMissHint(n);
    tileEl.classList.remove('is-assisted');
    tileEl.classList.add('is-missed', 'is-just-missed');
    tileEl.insertAdjacentHTML('beforeend', `<span class="tile-factor">${n === 1 ? '×' : hint.short}</span>`);

    Sound.playMiss();
    Effects.burst(cx, cy, { count: 9, theme: 'miss', speed: 150, size: 5.5, ringRadius: 42, ringColor: '#FB7185' });
    Effects.floatingText(cx, cy - 12, n === 1 ? '1は ×!' : `${hint.short}`, 'miss');

    els.boardStage.classList.remove('is-shake');
    void els.boardStage.offsetWidth;
    els.boardStage.classList.add('is-shake');

    setMascotReaction('oops', `おしい！ ${hint.detail}`, 'oops');

    if (n === 57) {
      const unlocked = Storage.recordTrap57();
      notifyRewards(unlocked, []);
    }

    updateHud();
  }

  function useHint() {
    if (game.phase !== 'playing') return;
    Sound.unlock();

    // If a hint is already active and not yet found, focus it without extra penalty
    if (game.activeHintNum != null && !game.foundSet.has(game.activeHintNum)) {
      focusHintNumber(game.activeHintNum);
      Sound.playHint();
      setMascotReaction('hint', `💡 「${game.activeHintNum}」のあたりが光っているよ！（追加ペナルティなし）`);
      return;
    }

    // Pick an unfound prime from current block first (in paged mode)
    let candidates = [];
    if (game.viewMode === 'paged') {
      candidates = game.blockPrimes[game.currentBlock].filter((p) => !game.foundSet.has(p));
    }
    if (candidates.length === 0) {
      candidates = game.stage.primes.filter((p) => !game.foundSet.has(p));
    }
    if (candidates.length === 0) return;

    const target = candidates[Math.floor(Math.random() * candidates.length)];
    game.activeHintNum = target;
    game.hintsUsed += 1;
    Sound.playHint();
    focusHintNumber(target);
    setMascotReaction('hint', `💡 ヒント！きらきら光っている数字をタッチしてね（-300pt）`);
    updateHud();
  }

  function focusHintNumber(num) {
    const bIdx = Math.floor((num - 1) / 100);
    if (game.viewMode === 'paged' && game.currentBlock !== bIdx) {
      game.currentBlock = bIdx;
      renderBlockTabs();
      renderBoard();
    } else {
      const existing = els.boardGrid.querySelector('.num-tile.is-hint');
      if (existing) existing.classList.remove('is-hint');
      const tile = els.boardGrid.querySelector(`[data-num="${num}"]`);
      if (tile) {
        tile.classList.add('is-hint');
        if (game.viewMode === 'scroll') {
          tile.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  }

  // ==================== クリア & リザルト ====================
  function onStageClear() {
    game.accumulatedMs += performance.now() - game.startedAt;
    game.phase = 'clearing';
    if (game.timerRaf != null) {
      cancelAnimationFrame(game.timerRaf);
      game.timerRaf = null;
    }
    setFeverVisual(false);

    const elapsedMs = game.accumulatedMs;
    const misses = game.missedSet.size;
    const hintsUsed = game.hintsUsed;
    const scoreInfo = Data.calculateScore(game.stage.id, {
      elapsedMs,
      misses,
      hintsUsed,
      comboBonus: game.comboBonus,
      foundCount: game.stage.primes.length
    });

    Sound.playClear(scoreInfo.rank);
    Effects.celebrate(125);

    const clearReward = Storage.recordStageClear(game.stage.id, {
      elapsedMs,
      misses,
      hintsUsed,
      rank: scoreInfo.rank,
      assistMode: game.assistMode
    });

    let rankResult = null;
    let isNewRecord = false;
    if (!game.assistMode) {
      const settings = Storage.getSettings();
      const prevBestScore = game.prevBest ? game.prevBest.score : 0;
      isNewRecord = !game.prevBest || scoreInfo.total > prevBestScore;
      rankResult = Storage.addRankingRecord(game.stage.id, {
        name: settings.playerName || 'けんちゃん',
        score: scoreInfo.total,
        elapsedMs,
        misses,
        hintsUsed,
        maxCombo: game.maxCombo,
        rank: scoreInfo.rank
      });
      game.lastRecordId = rankResult.record.id;
    }

    setTimeout(() => {
      renderResult(scoreInfo, elapsedMs, misses, hintsUsed, clearReward, rankResult, isNewRecord);
      showScreen('result');
      notifyRewards(clearReward.newlyUnlocked, clearReward.completedMissions);
      if (isNewRecord && !game.assistMode) {
        Sound.playNewRecord();
        Effects.celebrate(70);
      }
    }, 620);
  }

  function animateNumber(el, target, durationMs = 760) {
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / durationMs);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * ease).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(tick);
  }

  function renderResult(scoreInfo, elapsedMs, misses, hintsUsed, clearReward, rankResult, isNewRecord) {
    Mascot.setMascot(els.resultMascot, 'clear');
    els.resultStageChip.textContent = game.stage.label;
    els.resultAssistChip.classList.toggle('is-hidden', !game.assistMode);
    els.resultRecordRibbon.classList.toggle('is-hidden', game.assistMode || !isNewRecord);

    if (!game.assistMode && rankResult && rankResult.rankPosition) {
      els.resultRankInPill.textContent = `🏆 ${rankResult.rankPosition}位 ランクイン！`;
      els.resultRankInPill.classList.remove('is-hidden');
    } else {
      els.resultRankInPill.classList.add('is-hidden');
    }

    els.resultTitle.textContent = misses === 0 && hintsUsed === 0
      ? '✨ パーフェクトクリア！！ ✨'
      : 'クリアおめでとう！！';
    els.resultSub.textContent = scoreInfo.rankLabel;

    els.resultRankStamp.className = `rank-stamp rank-stamp--${scoreInfo.rank}`;
    els.resultRankStamp.textContent = scoreInfo.rank;

    animateNumber(els.resultScoreValue, scoreInfo.total);

    // Best diff comparison
    const diffs = [];
    if (!game.assistMode && game.prevBest) {
      const scoreDiff = scoreInfo.total - game.prevBest.score;
      if (scoreDiff > 0) {
        diffs.push(`<span class="diff-pill diff-pill--up">スコア +${scoreDiff.toLocaleString()} UP!</span>`);
      } else if (scoreDiff < 0) {
        diffs.push(`<span class="diff-pill diff-pill--neutral">ベストまであと ${Math.abs(scoreDiff).toLocaleString()}点</span>`);
      }
      const timeDiffSec = (elapsedMs - game.prevBest.elapsedMs) / 1000;
      if (timeDiffSec < -0.05) {
        diffs.push(`<span class="diff-pill diff-pill--up">タイム ${Math.abs(timeDiffSec).toFixed(1)}秒 はやい！</span>`);
      }
    } else if (!game.assistMode) {
      diffs.push(`<span class="diff-pill diff-pill--up">🎉 このステージ初きろく！</span>`);
    }
    els.resultDiffRow.innerHTML = diffs.join('');

    els.resTime.textContent = Data.formatTime(elapsedMs);
    els.resMiss.textContent = `${misses}かい`;
    els.resCombo.textContent = `${game.maxCombo}`;
    els.resHint.textContent = `${hintsUsed}かい`;

    // Breakdown
    const rows = [
      { label: `きほんスコア（${game.stage.primes.length}こ × 100）`, val: `+${scoreInfo.baseScore.toLocaleString()}`, cls: '' },
      { label: '⏱ タイムボーナス', val: `+${scoreInfo.timeBonus.toLocaleString()}`, cls: 'plus' },
      { label: '⚡ コンボボーナス', val: `+${scoreInfo.comboBonus.toLocaleString()}`, cls: 'plus' }
    ];
    if (scoreInfo.noMissBonus > 0) {
      rows.push({ label: '💎 ノーミス＆ノーヒントボーナス', val: `+${scoreInfo.noMissBonus.toLocaleString()}`, cls: 'gold' });
    }
    if (scoreInfo.missPenalty > 0) {
      rows.push({ label: `💥 ミスペナルティ（${misses}かい）`, val: `-${scoreInfo.missPenalty.toLocaleString()}`, cls: 'minus' });
    }
    if (scoreInfo.hintPenalty > 0) {
      rows.push({ label: `💡 ヒント（${hintsUsed}かい）`, val: `-${scoreInfo.hintPenalty.toLocaleString()}`, cls: 'minus' });
    }
    els.resultBreakdown.innerHTML = rows.map((r) => `
      <div class="breakdown-row ${r.cls ? `breakdown-row--${r.cls}` : ''}">
        <dt>${r.label}</dt>
        <dd>${r.val}</dd>
      </div>
    `).join('');

    // XP box
    const afterLv = clearReward.afterLevel;
    els.resLevelLabel.textContent = `Lv.${afterLv.level} ${afterLv.titleInfo.icon} ${afterLv.titleInfo.title}`;
    els.resXpGain.textContent = `+${clearReward.gainedXp} XP`;
    els.resXpFill.style.width = `${Math.round(afterLv.ratio * 100)}%`;
    els.resLevelupTag.classList.toggle('is-hidden', !clearReward.leveledUp);

    // Name form & mini ranking
    const settings = Storage.getSettings();
    els.resultNameInput.value = settings.playerName || 'けんちゃん';
    if (game.assistMode) {
      els.resultNameForm.classList.add('is-hidden');
      els.resultNameNote.textContent = 'れんしゅうアシストONのためランキング登録はおやすみです。OFFにして挑戦しよう！';
    } else {
      els.resultNameForm.classList.remove('is-hidden');
      els.resultNameNote.textContent = rankResult && rankResult.rankPosition
        ? 'なまえをかえて「ほぞん」でランキングをこうしんできるよ！'
        : 'TOP10いりまであと少し！もういちど挑戦しよう！';
    }
    renderMiniRanking();

    // Mistake review
    if (game.missedOrder.length === 0) {
      els.resultReviewChips.innerHTML = `<div class="review-perfect">🎉 ノーミス！すべての数字をかんぺきに見ぬいたよ！</div>`;
    } else {
      els.resultReviewChips.innerHTML = game.missedOrder.map((num) => {
        const fact = Data.formatFactorization(num);
        return `<span class="review-chip"><strong>${num}</strong> = ${escapeHtml(fact)}</span>`;
      }).join('');
    }

    // Next stage button
    const stageIdx = Data.STAGES.findIndex((s) => s.id === game.stage.id);
    const nextStage = Data.STAGES[stageIdx + 1];
    if (nextStage) {
      els.btnNextStage.classList.remove('is-hidden');
      els.btnNextStage.textContent = `➡ ${nextStage.label} へ！`;
      els.btnNextStage.dataset.nextStageId = String(nextStage.id);
    } else {
      els.btnNextStage.classList.add('is-hidden');
    }

    // Scroll result to top
    const scrollWrap = els.screenResult.querySelector('.result-scroll');
    if (scrollWrap) scrollWrap.scrollTop = 0;
  }

  function renderMiniRanking() {
    const list = Storage.getRankings(game.stage.id).slice(0, 5);
    if (list.length === 0) {
      els.resultMiniRanking.innerHTML = `<div class="empty-state" style="padding:14px 8px;font-size:12px;">まだきろくがありません</div>`;
      return;
    }
    els.resultMiniRanking.innerHTML = list.map((r, i) => {
      const pos = i + 1;
      const medal = pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : `${pos}`;
      const isMe = r.id === game.lastRecordId;
      return `
        <div class="rank-row rank-row--mini ${pos <= 3 ? `rank-row--${pos}` : ''} ${isMe ? 'rank-row--me' : ''}">
          <span class="rank-pos">${medal}</span>
          <span class="rank-name">${escapeHtml(r.name)}</span>
          <span class="rank-score">${r.score.toLocaleString()}</span>
          <span class="rank-time">${Data.formatTime(r.elapsedMs)}</span>
          <span class="rank-grade rank-grade--${r.rank}">${r.rank}</span>
        </div>
      `;
    }).join('');
  }

  // ==================== モーダル：ランキング ====================
  function openRankingModal(stageId) {
    Sound.playTap();
    activeRankingStage = stageId || 100;
    disarmResetConfirm();
    renderRankingModal();
    els.modalRanking.classList.remove('is-hidden');
  }

  function disarmResetConfirm() {
    resetConfirmArmed = false;
    if (resetConfirmTimer) {
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = null;
    }
    els.btnResetStageRank.textContent = 'このステージのきろくをけす';
  }

  function renderRankingModal() {
    els.rankingStageTabs.querySelectorAll('.seg-tab').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.stage) === activeRankingStage);
    });
    const list = Storage.getRankings(activeRankingStage);
    if (list.length === 0) {
      els.rankingListWrap.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🏆</div>
          <div>1〜${activeRankingStage} のきろくは まだないよ！</div>
          <div style="font-size:12px;margin-top:4px;">きみが最初のチャンピオンになろう！</div>
        </div>
      `;
      els.btnResetStageRank.classList.add('is-hidden');
      return;
    }
    els.btnResetStageRank.classList.remove('is-hidden');

    const head = `
      <div class="rank-row rank-row--head">
        <span class="rank-pos">じゅんい</span>
        <span>なまえ</span>
        <span class="rank-score">スコア</span>
        <span class="rank-time">タイム</span>
        <span class="rank-miss">ミス</span>
        <span style="text-align:center;">ランク</span>
        <span class="rank-date">ひづけ</span>
      </div>
    `;

    const rows = list.map((r, i) => {
      const pos = i + 1;
      const medal = pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : `${pos}`;
      return `
        <div class="rank-row ${pos <= 3 ? `rank-row--${pos}` : ''}">
          <span class="rank-pos">${medal}</span>
          <span class="rank-name">${escapeHtml(r.name)}</span>
          <span class="rank-score">${r.score.toLocaleString()}</span>
          <span class="rank-time">${Data.formatTime(r.elapsedMs)}</span>
          <span class="rank-miss">${r.misses}</span>
          <span class="rank-grade rank-grade--${r.rank}">${r.rank}</span>
          <span class="rank-date">${escapeHtml(r.dateLabel || '')}</span>
        </div>
      `;
    }).join('');

    els.rankingListWrap.innerHTML = `<div style="display:flex;flex-direction:column;gap:6px;">${head}${rows}</div>`;
  }

  // ==================== モーダル：素数ずかん ====================
  function openDexModal() {
    Sound.playTap();
    renderDexModal();
    els.modalDex.classList.remove('is-hidden');
  }

  function renderDexModal() {
    const snap = Storage.getSnapshot();
    const total = Data.ALL_PRIMES_1000.length;
    const pct = Math.round((snap.dexCount / total) * 100);
    els.dexProgressText.textContent = `みつけた素数：${snap.dexCount} / ${total} こ（${pct}%）`;
    els.dexProgressFill.style.width = `${pct}%`;

    els.dexFilterTabs.querySelectorAll('.seg-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filter === activeDexFilter);
    });

    const filtered = Data.ALL_PRIMES_1000.filter((p) => {
      const found = Boolean(snap.dex[String(p)]);
      if (activeDexFilter === 'found') return found;
      if (activeDexFilter === 'rare') {
        const r = Data.getPrimeRarity(p);
        return r === 'legend' || r === 'super';
      }
      if (activeDexFilter === 'twin') return Data.isTwinPrime(p);
      if (activeDexFilter === 'palindrome') return Data.isPalindrome(p);
      if (activeDexFilter === 'emirp') return Data.isEmirp(p);
      return true;
    });

    if (filtered.length === 0) {
      els.dexGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">まだこのしゅるいの素数はみつかっていないよ！</div>`;
    } else {
      els.dexGrid.innerHTML = filtered.map((p) => {
        const count = snap.dex[String(p)] || 0;
        const found = count > 0;
        const rarity = Data.getPrimeRarity(p);
        const cls = ['dex-card'];
        if (found) {
          cls.push('is-found');
          if (rarity !== 'normal') cls.push(`is-${rarity}`);
        }
        if (selectedDexPrime === p && found) cls.push('is-selected');
        return `
          <button type="button" class="${cls.join(' ')}" data-dex-prime="${p}" ${found ? '' : 'aria-disabled="true"'}>
            <span>${found ? p : '?'}</span>
            <span class="dex-count">${found ? `×${count}` : `#${Data.ALL_PRIMES_1000.indexOf(p) + 1}`}</span>
          </button>
        `;
      }).join('');
    }

    renderDexDetail(snap.dex);
  }

  function renderDexDetail(dexMap) {
    if (!selectedDexPrime || !dexMap[String(selectedDexPrime)]) {
      els.dexDetail.innerHTML = `<span class="dex-detail-empty">みつけた素数をタップすると、ひみつの豆ちしきが見られるよ！</span>`;
      return;
    }
    const p = selectedDexPrime;
    const count = dexMap[String(p)];
    const tags = Data.getPrimeTags(p);
    const idx = Data.ALL_PRIMES_1000.indexOf(p) + 1;
    const tagHtml = [
      `<span class="dex-tag">#${idx}ばんめ</span>`,
      `<span class="dex-tag">みつけた回数 ${count}</span>`,
      ...tags.map((t) => `<span class="dex-tag">${t.icon} ${escapeHtml(t.label)}</span>`)
    ].join('');
    els.dexDetail.innerHTML = `
      <div class="dex-detail-num">${p}</div>
      <div class="dex-detail-info">
        <div class="dex-tags">${tagHtml}</div>
        <div class="dex-trivia">${escapeHtml(Data.getPrimeTrivia(p))}</div>
      </div>
    `;
  }

  // ==================== モーダル：トロフィー ====================
  function openAchievementsModal() {
    Sound.playTap();
    const snap = Storage.getSnapshot();
    els.achProgressText.textContent = `${snap.achievementCount} / ${Data.ACHIEVEMENTS.length} こ ゲット！`;
    els.achGrid.innerHTML = Data.ACHIEVEMENTS.map((a) => {
      const unlocked = Boolean(snap.achievements[a.id]);
      return `
        <div class="ach-card ${unlocked ? 'is-unlocked' : ''}">
          <span class="ach-icon">${a.icon}</span>
          <div>
            <div class="ach-name">${escapeHtml(a.name)}</div>
            <div class="ach-desc">${escapeHtml(a.desc)}</div>
          </div>
        </div>
      `;
    }).join('');
    els.modalAchievements.classList.remove('is-hidden');
  }

  // ==================== モーダル：テーマ ====================
  function openThemeModal() {
    Sound.playTap();
    const current = Storage.getSettings().theme || 'soda';
    els.themeGrid.innerHTML = Data.THEMES.map((t) => `
      <button type="button" class="theme-btn ${t.id === current ? 'is-active' : ''}" data-pick-theme="${t.id}">
        <span class="theme-swatch" style="background:${t.preview}">${t.icon}</span>
        <span>${escapeHtml(t.name)}</span>
      </button>
    `).join('');
    els.modalTheme.classList.remove('is-hidden');
  }

  function closeModal(id) {
    const el = $(id);
    if (el) el.classList.add('is-hidden');
    if (id === 'modal-ranking') disarmResetConfirm();
  }

  function closeAllModals() {
    ['modal-ranking', 'modal-dex', 'modal-achievements', 'modal-name', 'modal-theme', 'modal-howto'].forEach(closeModal);
  }

  // ==================== イベント登録 ====================
  function bindEvents() {
    // Sound toggles
    els.btnSoundHome.addEventListener('click', toggleSound);
    els.btnSoundGame.addEventListener('click', toggleSound);

    // Home mascot poke easter egg
    els.homeMascot.addEventListener('click', (e) => {
      Sound.unlock();
      Sound.playCorrect(Math.floor(Math.random() * 8) + 1, false);
      Mascot.setMascot(els.homeMascot, 'star');
      const rect = els.homeMascot.getBoundingClientRect();
      Effects.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 14, theme: 'normal', speed: 190 });
      Effects.floatingText(rect.left + rect.width / 2, rect.top + 8, 'がんばろう！✨', 'rare');
      setTimeout(() => {
        Mascot.setMascot(els.homeMascot, 'idle');
      }, 900);
    });

    // Stage start buttons
    els.stageGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-start-stage]');
      if (!btn) return;
      startStage(Number(btn.dataset.startStage));
    });

    // Assist toggle
    els.toggleAssist.addEventListener('change', () => {
      Sound.playTap();
      Storage.updateSettings({ assistMode: els.toggleAssist.checked });
    });

    // Auto advance toggle
    els.toggleAutoAdvance.addEventListener('change', () => {
      Sound.playTap();
      game.autoAdvance = els.toggleAutoAdvance.checked;
      Storage.updateSettings({ autoAdvance: game.autoAdvance });
    });

    // Home modals
    $('btn-open-ranking').addEventListener('click', () => openRankingModal(100));
    $('btn-open-dex').addEventListener('click', openDexModal);
    $('btn-open-achievements').addEventListener('click', openAchievementsModal);
    $('btn-theme').addEventListener('click', openThemeModal);
    $('btn-howto').addEventListener('click', () => {
      Sound.playTap();
      els.modalHowto.classList.remove('is-hidden');
    });

    // Edit player name from home
    $('btn-edit-name').addEventListener('click', () => {
      Sound.playTap();
      els.homeNameInput.value = Storage.getSettings().playerName || 'けんちゃん';
      els.modalName.classList.remove('is-hidden');
      setTimeout(() => els.homeNameInput.focus(), 80);
    });

    const saveHomeName = () => {
      const clean = String(els.homeNameInput.value || '').trim().slice(0, 12) || 'けんちゃん';
      Storage.updateSettings({ playerName: clean });
      els.homePlayerName.textContent = clean;
      Sound.playTap();
      closeModal('modal-name');
    };
    $('btn-confirm-name').addEventListener('click', saveHomeName);
    els.homeNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveHomeName();
    });

    // Theme picker
    els.themeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-theme]');
      if (!btn) return;
      Sound.playTap();
      applyTheme(btn.dataset.pickTheme);
      els.themeGrid.querySelectorAll('.theme-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
    });

    // Ranking tabs & reset
    els.rankingStageTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-stage]');
      if (!btn) return;
      Sound.playTap();
      activeRankingStage = Number(btn.dataset.stage);
      disarmResetConfirm();
      renderRankingModal();
    });

    els.btnResetStageRank.addEventListener('click', () => {
      Sound.playTap();
      if (!resetConfirmArmed) {
        resetConfirmArmed = true;
        els.btnResetStageRank.textContent = '本当にけす？（もういちどタップ）';
        resetConfirmTimer = setTimeout(disarmResetConfirm, 4000);
        return;
      }
      Storage.clearRankings(activeRankingStage);
      disarmResetConfirm();
      renderRankingModal();
      renderHome();
    });

    // Dex filter & card select
    els.dexFilterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      Sound.playTap();
      activeDexFilter = btn.dataset.filter;
      renderDexModal();
    });

    els.dexGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dex-prime]');
      if (!btn || !btn.classList.contains('is-found')) return;
      Sound.playTap();
      selectedDexPrime = Number(btn.dataset.dexPrime);
      els.dexGrid.querySelectorAll('.dex-card.is-selected').forEach((c) => c.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      renderDexDetail(Storage.getSnapshot().dex);
    });

    // Close modals by button or backdrop tap
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        Sound.playTap();
        closeModal(closeBtn.dataset.closeModal);
        return;
      }
      if (e.target.classList.contains('overlay') && e.target.id.startsWith('modal-')) {
        Sound.playTap();
        closeModal(e.target.id);
      }
    });

    // Game controls
    els.btnPause.addEventListener('click', () => pauseGame(false));
    $('btn-resume').addEventListener('click', resumeGame);
    $('btn-restart-from-pause').addEventListener('click', () => startStage(game.stage.id));
    $('btn-quit-home').addEventListener('click', quitToHome);
    els.btnHint.addEventListener('click', useHint);
    els.btnViewMode.addEventListener('click', toggleViewMode);
    els.overlayCountdown.addEventListener('pointerdown', () => {
      Sound.unlock();
      Sound.playCountdown(true);
      beginPlaying();
    });

    // Block pagination
    els.btnPrevPage.addEventListener('click', () => goToBlock(game.currentBlock - 1));
    els.btnNextPage.addEventListener('click', () => goToBlock(game.currentBlock + 1));
    els.blockTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-block-idx]');
      if (!btn) return;
      goToBlock(Number(btn.dataset.blockIdx));
    });

    // Fast, iPad-friendly multi-touch tile input + swipe pagination
    els.boardStage.addEventListener('pointerdown', (e) => {
      if (game.phase !== 'playing') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const tile = e.target.closest('.num-tile');

      // Single-page stage (1-100): zero-latency instant trigger on pointerdown!
      if (game.blockCount === 1 && game.viewMode === 'paged') {
        if (tile) {
          handleTileTap(tile);
        }
        return;
      }

      pointers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        tile
      });
    });

    els.boardStage.addEventListener('pointerup', (e) => {
      const start = pointers.get(e.pointerId);
      if (!start) return;
      pointers.delete(e.pointerId);
      if (game.phase !== 'playing') return;

      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const dist = Math.hypot(dx, dy);

      // Horizontal swipe to switch 100-block page in paged mode
      if (game.viewMode === 'paged' && game.blockCount > 1 && Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        if (dx < 0) goToBlock(game.currentBlock + 1);
        else goToBlock(game.currentBlock - 1);
        return;
      }

      const maxMove = game.viewMode === 'scroll' ? 14 : 20;
      if (dist <= maxMove && start.tile) {
        handleTileTap(start.tile);
      }
    });

    els.boardStage.addEventListener('pointercancel', (e) => {
      pointers.delete(e.pointerId);
    });

    // Support keyboard Enter/Space accessibility on tiles
    els.boardGrid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tile = e.target.closest('.num-tile');
        if (tile && game.phase === 'playing') {
          e.preventDefault();
          handleTileTap(tile);
        }
      }
    });

    // Result actions
    const saveResultName = () => {
      const clean = Storage.updateRankingName(game.stage.id, game.lastRecordId, els.resultNameInput.value);
      els.resultNameInput.value = clean;
      els.resultNameNote.textContent = `✅ 「${clean}」でほぞんしたよ！`;
      Sound.playTap();
      renderMiniRanking();
    };
    els.btnSaveResultName.addEventListener('click', saveResultName);
    els.resultNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveResultName();
    });

    $('btn-play-again').addEventListener('click', () => startStage(game.stage.id));
    els.btnNextStage.addEventListener('click', () => {
      const nextId = Number(els.btnNextStage.dataset.nextStageId);
      if (nextId) startStage(nextId);
    });
    $('btn-result-home').addEventListener('click', quitToHome);

    // Keep active 100-block tab visible on resize / iPad rotation
    const syncActiveTab = () => {
      if (currentScreen !== 'game' || game.blockCount <= 1 || game.viewMode !== 'paged') return;
      const activeEl = els.blockTabs.querySelector('.block-tab.is-active');
      if (activeEl && activeEl.scrollIntoView) {
        activeEl.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'center' });
      }
    };
    global.addEventListener('resize', syncActiveTab, { passive: true });
    global.addEventListener('orientationchange', () => setTimeout(syncActiveTab, 140), { passive: true });

    // Auto-pause when switching apps / sleeping iPad
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && game.phase === 'playing') {
        pauseGame(true);
      }
    });

    // Keyboard shortcuts (for iPad external keyboard / desktop)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (currentScreen === 'game') {
          if (game.phase === 'playing') pauseGame(false);
          else if (game.phase === 'paused') resumeGame();
        } else {
          closeAllModals();
        }
      } else if (currentScreen === 'game' && game.phase === 'playing' && game.viewMode === 'paged' && game.blockCount > 1) {
        if (e.key === 'ArrowLeft') goToBlock(game.currentBlock - 1);
        else if (e.key === 'ArrowRight') goToBlock(game.currentBlock + 1);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
