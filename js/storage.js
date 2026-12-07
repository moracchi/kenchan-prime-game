(function (global) {
  'use strict';

  const STORAGE_KEY = 'kenchan_prime_game_v1';
  const MAX_RANKING = 10;

  function createDefaultState() {
    return {
      version: 1,
      settings: {
        playerName: 'けんちゃん',
        soundEnabled: true,
        viewMode: 'paged',
        autoAdvance: true,
        theme: 'soda',
        assistMode: false
      },
      rankings: {
        100: [],
        300: [],
        500: [],
        1000: []
      },
      dex: {},
      achievements: {},
      stats: {
        totalClears: 0,
        totalPrimesFound: 0,
        maxComboEver: 0,
        noMissClears: 0,
        clearedStages: [],
        caughtBy57: false,
        xp: 0,
        stars: 0,
        sessionStreak: 0,
        lastPlayDate: ''
      },
      daily: {
        date: '',
        missions: []
      }
    };
  }

  let memoryState = null;

  function todayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function buildDailyMissions(dateStr) {
    const seed = hashString('kenchan-prime-' + dateStr);
    const pool = [
      { id: 'find_50', label: '素数を50こあつめよう', target: 50, type: 'primes', reward: 1, icon: '💎' },
      { id: 'find_100', label: '素数を100こあつめよう', target: 100, type: 'primes', reward: 2, icon: '💎' },
      { id: 'clear_100', label: '1〜100をクリアしよう', target: 1, type: 'clear_100', reward: 1, icon: '🌱' },
      { id: 'clear_300', label: '1〜300をクリアしよう', target: 1, type: 'clear_300', reward: 2, icon: '🌊' },
      { id: 'clear_any_2', label: 'ステージを2回クリアしよう', target: 2, type: 'clears', reward: 2, icon: '🎯' },
      { id: 'combo_12', label: '12コンボを達成しよう', target: 12, type: 'combo', reward: 1, icon: '⚡' },
      { id: 'combo_20', label: '20コンボを達成しよう', target: 20, type: 'combo', reward: 2, icon: '🚀' },
      { id: 'low_miss', label: 'ミス2回以内でクリアしよう', target: 1, type: 'low_miss', reward: 2, icon: '✨' },
      { id: 'no_miss', label: 'ノーミスでクリアしよう', target: 1, type: 'no_miss', reward: 3, icon: '👑' }
    ];

    const chosen = [];
    const usedTypes = new Set();
    let idx = seed % pool.length;
    for (let step = 0; step < pool.length * 2 && chosen.length < 3; step++) {
      const candidate = pool[idx % pool.length];
      if (!usedTypes.has(candidate.type)) {
        usedTypes.add(candidate.type);
        chosen.push({
          ...candidate,
          progress: 0,
          done: false
        });
      }
      idx += 2 + (seed % 3);
    }
    return chosen;
  }

  function loadState() {
    if (memoryState) {
      ensureDaily(memoryState);
      return memoryState;
    }
    const defaults = createDefaultState();
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        memoryState = {
          ...defaults,
          ...parsed,
          settings: { ...defaults.settings, ...(parsed.settings || {}) },
          rankings: {
            100: Array.isArray(parsed.rankings?.[100]) ? parsed.rankings[100] : [],
            300: Array.isArray(parsed.rankings?.[300]) ? parsed.rankings[300] : [],
            500: Array.isArray(parsed.rankings?.[500]) ? parsed.rankings[500] : [],
            1000: Array.isArray(parsed.rankings?.[1000]) ? parsed.rankings[1000] : []
          },
          dex: parsed.dex && typeof parsed.dex === 'object' ? parsed.dex : {},
          achievements: parsed.achievements && typeof parsed.achievements === 'object' ? parsed.achievements : {},
          stats: {
            ...defaults.stats,
            ...(parsed.stats || {}),
            clearedStages: Array.isArray(parsed.stats?.clearedStages) ? parsed.stats.clearedStages : []
          },
          daily: parsed.daily && typeof parsed.daily === 'object' ? parsed.daily : defaults.daily
        };
      } else {
        memoryState = defaults;
      }
    } catch (_err) {
      memoryState = defaults;
    }
    ensureDaily(memoryState);
    return memoryState;
  }

  function saveState() {
    if (!memoryState) return;
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    } catch (_err) {
      // Ignore storage quota or private-mode errors gracefully
    }
  }

  function ensureDaily(state) {
    const today = todayKey();
    if (state.daily.date !== today || !Array.isArray(state.daily.missions) || state.daily.missions.length === 0) {
      state.daily = {
        date: today,
        missions: buildDailyMissions(today)
      };
      saveState();
    }
  }

  function getLevelInfo(xp) {
    const safeXp = Math.max(0, Math.floor(xp || 0));
    let level = 1;
    let remaining = safeXp;
    let needed = 100;
    while (remaining >= needed) {
      remaining -= needed;
      level++;
      needed = Math.round(100 + (level - 1) * 45);
    }
    return {
      level,
      xp: safeXp,
      currentXp: remaining,
      neededXp: needed,
      ratio: Math.min(1, remaining / needed),
      titleInfo: global.PrimeGameData.getTitleForLevel(level)
    };
  }

  function getSettings() {
    return loadState().settings;
  }

  function updateSettings(patch) {
    const state = loadState();
    state.settings = { ...state.settings, ...patch };
    saveState();
    return state.settings;
  }

  function getRankings(stageId) {
    const state = loadState();
    const list = state.rankings[stageId] || [];
    return [...list].sort(compareRecords);
  }

  function compareRecords(a, b) {
    if (b.score !== a.score) return b.score - a.score;
    if (a.elapsedMs !== b.elapsedMs) return a.elapsedMs - b.elapsedMs;
    if (a.misses !== b.misses) return a.misses - b.misses;
    return (a.createdAt || 0) - (b.createdAt || 0);
  }

  function getBestRecord(stageId) {
    const list = getRankings(stageId);
    return list.length > 0 ? list[0] : null;
  }

  function addRankingRecord(stageId, entry) {
    const state = loadState();
    const name = String(entry.name || 'けんちゃん').trim().slice(0, 12) || 'けんちゃん';
    state.settings.playerName = name;

    const record = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      score: Math.round(entry.score),
      elapsedMs: Math.round(entry.elapsedMs),
      misses: Math.round(entry.misses),
      hintsUsed: Math.round(entry.hintsUsed || 0),
      maxCombo: Math.round(entry.maxCombo || 0),
      rank: entry.rank || 'C',
      dateLabel: formatShortDate(new Date()),
      createdAt: Date.now()
    };

    const list = [...(state.rankings[stageId] || []), record].sort(compareRecords);
    const trimmed = list.slice(0, MAX_RANKING);
    state.rankings[stageId] = trimmed;
    saveState();

    const position = trimmed.findIndex((r) => r.id === record.id);
    return {
      record,
      rankPosition: position >= 0 ? position + 1 : null,
      isTop1: position === 0,
      rankings: trimmed
    };
  }

  function updateRankingName(stageId, recordId, newName) {
    const state = loadState();
    const clean = String(newName || '').trim().slice(0, 12) || 'けんちゃん';
    state.settings.playerName = clean;
    const list = state.rankings[stageId] || [];
    const target = list.find((r) => r.id === recordId);
    if (target) {
      target.name = clean;
    }
    saveState();
    return clean;
  }

  function formatShortDate(date) {
    const m = date.getMonth() + 1;
    const d = date.getDate();
    return `${m}/${d}`;
  }

  function unlockAchievement(state, id, newlyUnlocked) {
    if (!state.achievements[id]) {
      state.achievements[id] = Date.now();
      const def = global.PrimeGameData.ACHIEVEMENTS.find((a) => a.id === id);
      if (def) newlyUnlocked.push(def);
    }
  }

  function recordPrimeFound(prime, currentCombo) {
    const state = loadState();
    const key = String(prime);
    const isNewDiscovery = !state.dex[key];
    state.dex[key] = (state.dex[key] || 0) + 1;
    state.stats.totalPrimesFound += 1;
    if (currentCombo > state.stats.maxComboEver) {
      state.stats.maxComboEver = currentCombo;
    }

    const newlyUnlocked = [];
    if (currentCombo >= 10) unlockAchievement(state, 'combo_10', newlyUnlocked);
    if (currentCombo >= 25) unlockAchievement(state, 'combo_25', newlyUnlocked);
    if (currentCombo >= 50) unlockAchievement(state, 'combo_50', newlyUnlocked);
    if (state.stats.totalPrimesFound >= 500) unlockAchievement(state, 'primes_500', newlyUnlocked);

    const dexCount = Object.keys(state.dex).length;
    if (dexCount >= 100) unlockAchievement(state, 'dex_100', newlyUnlocked);
    if (dexCount >= 168) unlockAchievement(state, 'dex_all', newlyUnlocked);

    // Update daily progress for primes / combo
    const completedMissions = [];
    state.daily.missions.forEach((m) => {
      if (m.done) return;
      if (m.type === 'primes') {
        m.progress = Math.min(m.target, m.progress + 1);
      } else if (m.type === 'combo') {
        m.progress = Math.min(m.target, Math.max(m.progress, currentCombo));
      }
      if (m.progress >= m.target) {
        m.done = true;
        state.stats.stars += m.reward;
        state.stats.xp += m.reward * 40;
        completedMissions.push(m);
      }
    });

    saveState();
    return { isNewDiscovery, newlyUnlocked, completedMissions };
  }

  function recordTrap57() {
    const state = loadState();
    const newlyUnlocked = [];
    state.stats.caughtBy57 = true;
    unlockAchievement(state, 'trap_57', newlyUnlocked);
    saveState();
    return newlyUnlocked;
  }

  function recordStageClear(stageId, summary) {
    const state = loadState();
    const stage = global.PrimeGameData.getStage(stageId);
    const beforeLevel = getLevelInfo(state.stats.xp);

    state.stats.totalClears += 1;
    state.stats.lastPlayDate = todayKey();
    state.stats.sessionStreak = (state.stats.sessionStreak || 0) + 1;

    if (!summary.assistMode) {
      if (!state.stats.clearedStages.includes(stage.id)) {
        state.stats.clearedStages.push(stage.id);
      }
      if (summary.misses === 0 && summary.hintsUsed === 0) {
        state.stats.noMissClears += 1;
      }
    }

    // XP calculation
    let gainedXp = stage.baseXp;
    if (summary.misses === 0 && summary.hintsUsed === 0) gainedXp += Math.round(stage.baseXp * 0.5);
    if (summary.rank === 'SSS') gainedXp += 80;
    else if (summary.rank === 'S') gainedXp += 45;
    else if (summary.rank === 'A') gainedXp += 20;
    if (summary.assistMode) gainedXp = Math.round(gainedXp * 0.6);

    state.stats.xp += gainedXp;

    const newlyUnlocked = [];
    unlockAchievement(state, 'first_clear', newlyUnlocked);
    if (state.stats.totalClears >= 5) unlockAchievement(state, 'play_5', newlyUnlocked);

    if (!summary.assistMode) {
      if (stage.id === 100) unlockAchievement(state, 'clear_100', newlyUnlocked);
      if (stage.id === 300) unlockAchievement(state, 'clear_300', newlyUnlocked);
      if (stage.id === 500) unlockAchievement(state, 'clear_500', newlyUnlocked);
      if (stage.id === 1000) unlockAchievement(state, 'clear_1000', newlyUnlocked);
      if ([100, 300, 500, 1000].every((id) => state.stats.clearedStages.includes(id))) {
        unlockAchievement(state, 'all_stages', newlyUnlocked);
      }
      if (summary.misses === 0 && summary.hintsUsed === 0) {
        unlockAchievement(state, 'no_miss', newlyUnlocked);
      }
      if (summary.rank === 'S' || summary.rank === 'SSS') {
        unlockAchievement(state, 'rank_s', newlyUnlocked);
      }
      if (summary.rank === 'SSS') {
        unlockAchievement(state, 'rank_sss', newlyUnlocked);
      }
      if (stage.id === 100 && summary.elapsedMs <= 45000) {
        unlockAchievement(state, 'speed_100', newlyUnlocked);
      }
    }

    const completedMissions = [];
    state.daily.missions.forEach((m) => {
      if (m.done) return;
      if (m.type === 'clears') {
        m.progress = Math.min(m.target, m.progress + 1);
      } else if (m.type === 'clear_100' && stage.id === 100) {
        m.progress = 1;
      } else if (m.type === 'clear_300' && stage.id === 300) {
        m.progress = 1;
      } else if (m.type === 'low_miss' && !summary.assistMode && summary.misses <= 2) {
        m.progress = 1;
      } else if (m.type === 'no_miss' && !summary.assistMode && summary.misses === 0 && summary.hintsUsed === 0) {
        m.progress = 1;
      }
      if (m.progress >= m.target) {
        m.done = true;
        state.stats.stars += m.reward;
        state.stats.xp += m.reward * 40;
        gainedXp += m.reward * 40;
        completedMissions.push(m);
      }
    });

    const afterLevel = getLevelInfo(state.stats.xp);
    saveState();

    return {
      gainedXp,
      beforeLevel,
      afterLevel,
      leveledUp: afterLevel.level > beforeLevel.level,
      newlyUnlocked,
      completedMissions
    };
  }

  function clearRankings(stageId) {
    const state = loadState();
    if (stageId) {
      state.rankings[stageId] = [];
    } else {
      state.rankings = { 100: [], 300: [], 500: [], 1000: [] };
    }
    saveState();
  }

  function getSnapshot() {
    const state = loadState();
    return {
      settings: { ...state.settings },
      stats: { ...state.stats },
      levelInfo: getLevelInfo(state.stats.xp),
      dex: { ...state.dex },
      dexCount: Object.keys(state.dex).length,
      achievements: { ...state.achievements },
      achievementCount: Object.keys(state.achievements).length,
      daily: {
        date: state.daily.date,
        missions: state.daily.missions.map((m) => ({ ...m }))
      }
    };
  }

  global.PrimeGameStorage = {
    getSettings,
    updateSettings,
    getRankings,
    getBestRecord,
    addRankingRecord,
    updateRankingName,
    recordPrimeFound,
    recordTrap57,
    recordStageClear,
    clearRankings,
    getSnapshot,
    getLevelInfo
  };
})(window);
