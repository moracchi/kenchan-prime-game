(function (global) {
  'use strict';

  const MAX_SIEVE = 2500;
  const isPrimeTable = new Uint8Array(MAX_SIEVE + 1);
  isPrimeTable.fill(1);
  isPrimeTable[0] = 0;
  isPrimeTable[1] = 0;
  for (let i = 2; i * i <= MAX_SIEVE; i++) {
    if (isPrimeTable[i]) {
      for (let j = i * i; j <= MAX_SIEVE; j += i) {
        isPrimeTable[j] = 0;
      }
    }
  }

  function isPrime(n) {
    if (!Number.isInteger(n) || n < 2) return false;
    if (n <= MAX_SIEVE) return isPrimeTable[n] === 1;
    if (n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }

  function getPrimesUpTo(max) {
    const list = [];
    for (let i = 2; i <= max; i++) {
      if (isPrime(i)) list.push(i);
    }
    return list;
  }

  const ALL_PRIMES_1000 = getPrimesUpTo(1000);

  const STAGES = [
    {
      id: 100,
      max: 100,
      label: '1〜100',
      shortLabel: '100',
      subtitle: 'かんたん',
      badge: '🌱 ウォーミングアップ',
      description: 'まずはここから！きほんの素数をあつめよう',
      colorKey: 'mint',
      primes: getPrimesUpTo(100),
      parSec: 25,
      decaySec: 65,
      maxTimeBonus: 3000,
      speedRate: 45,
      sMaxMiss: 1,
      sssScore: 6000,
      sScore: 4700,
      aScore: 3400,
      bScore: 2200,
      baseXp: 60
    },
    {
      id: 300,
      max: 300,
      label: '1〜300',
      shortLabel: '300',
      subtitle: 'ふつう',
      badge: '🌊 チャレンジ',
      description: '3けたの世界へ！7や11のだんに気をつけて',
      colorKey: 'sky',
      primes: getPrimesUpTo(300),
      parSec: 80,
      decaySec: 160,
      maxTimeBonus: 6500,
      speedRate: 40,
      sMaxMiss: 3,
      sssScore: 14500,
      sScore: 11200,
      aScore: 8000,
      bScore: 5200,
      baseXp: 150
    },
    {
      id: 500,
      max: 500,
      label: '1〜500',
      shortLabel: '500',
      subtitle: 'むずかしい',
      badge: '🔥 マスター',
      description: '13・17・19でわれる数を見ぬけるかな？',
      colorKey: 'sunset',
      primes: getPrimesUpTo(500),
      parSec: 140,
      decaySec: 250,
      maxTimeBonus: 10000,
      speedRate: 35,
      sMaxMiss: 4,
      sssScore: 22500,
      sScore: 17200,
      aScore: 12200,
      bScore: 8000,
      baseXp: 260
    },
    {
      id: 1000,
      max: 1000,
      label: '1〜1000',
      shortLabel: '1000',
      subtitle: 'げきむず',
      badge: '👑 レジェンド',
      description: 'ぜんぶで168こ！究極の素数コレクターへ！',
      colorKey: 'grape',
      primes: ALL_PRIMES_1000,
      parSec: 280,
      decaySec: 460,
      maxTimeBonus: 16000,
      speedRate: 30,
      sMaxMiss: 6,
      sssScore: 40000,
      sScore: 30500,
      aScore: 21500,
      bScore: 14000,
      baseXp: 500
    }
  ];

  const STAGE_MAP = {};
  STAGES.forEach((s) => {
    STAGE_MAP[s.id] = s;
  });

  function getStage(id) {
    return STAGE_MAP[Number(id)] || STAGES[0];
  }

  function getSmallestFactor(n) {
    if (n <= 1) return n;
    if (n % 2 === 0) return 2;
    for (let i = 3; i * i <= n; i += 2) {
      if (n % i === 0) return i;
    }
    return n;
  }

  function factorize(n) {
    const factors = [];
    let rem = n;
    for (let d = 2; d * d <= rem; d += d === 2 ? 1 : 2) {
      let exp = 0;
      while (rem % d === 0) {
        rem /= d;
        exp++;
      }
      if (exp > 0) factors.push({ p: d, exp });
    }
    if (rem > 1) factors.push({ p: rem, exp: 1 });
    return factors;
  }

  const SUPERSCRIPTS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
  };

  function toSuperscript(num) {
    return String(num).split('').map((ch) => SUPERSCRIPTS[ch] || ch).join('');
  }

  function formatFactorization(n) {
    if (n === 1) return '素数ではない';
    const factors = factorize(n);
    return factors.map((f) => (f.exp > 1 ? `${f.p}${toSuperscript(f.exp)}` : `${f.p}`)).join(' × ');
  }

  function getSimpleSplit(n) {
    if (n <= 1 || isPrime(n)) return null;
    const p = getSmallestFactor(n);
    return { a: p, b: n / p, text: `${p} × ${n / p}` };
  }

  function digitSum(n) {
    return String(n).split('').reduce((sum, ch) => sum + Number(ch), 0);
  }

  const FAMOUS_TRAPS = {
    1: '1は そすうじゃないよ！（われる数が1こだけ）',
    27: '27 = 3 × 9（2+7=9 → 3でわれるよ！）',
    39: '39 = 3 × 13（3+9=12 → 3でわれるよ！）',
    51: '51 = 3 × 17（ひっかけ注意！3でわれるよ）',
    57: '57 = 3 × 19（有名なひっかけ！グロタンディーク素数）',
    69: '69 = 3 × 23（3でわれるよ！）',
    87: '87 = 3 × 29（8+7=15 → 3でわれるよ！）',
    91: '91 = 7 × 13（超有名なひっかけ！7でわれるよ）',
    93: '93 = 3 × 31（3でわれるよ！）',
    111: '111 = 3 × 37（1+1+1=3 → 3でわれるよ！）',
    119: '119 = 7 × 17（7でわれるひっかけ数！）',
    121: '121 = 11 × 11（11の2じょう！）',
    133: '133 = 7 × 19（7でわれるよ！）',
    143: '143 = 11 × 13（11でわれるよ！）',
    161: '161 = 7 × 23（7でわれるよ！）',
    169: '169 = 13 × 13（13の2じょう！）',
    187: '187 = 11 × 17（11でわれるよ！）',
    203: '203 = 7 × 29（7でわれるよ！）',
    209: '209 = 11 × 19（11でわれるよ！）',
    221: '221 = 13 × 17（13でわれる難関！）',
    247: '247 = 13 × 19（13でわれるよ！）',
    259: '259 = 7 × 37（7でわれるよ！）',
    289: '289 = 17 × 17（17の2じょう！）',
    299: '299 = 13 × 23（13でわれるよ！）',
    323: '323 = 17 × 19（17でわれる難関！）',
    361: '361 = 19 × 19（19の2じょう！）',
    391: '391 = 17 × 23（17でわれるよ！）',
    437: '437 = 19 × 23（19でわれるよ！）',
    529: '529 = 23 × 23（23の2じょう！）',
    667: '667 = 23 × 29（23でわれる大ボス！）',
    841: '841 = 29 × 29（29の2じょう！）',
    899: '899 = 29 × 31（30²−1 = 29×31！）',
    961: '961 = 31 × 31（31の2じょう！）',
    999: '999 = 3 × 333（ぜんぶ9だから3や9でわれるよ！）'
  };

  function getMissHint(n) {
    if (FAMOUS_TRAPS[n]) {
      return {
        short: n === 1 ? '× そすうじゃない' : `${getSimpleSplit(n).text}`,
        detail: FAMOUS_TRAPS[n],
        isTrap: n === 57 || n === 91 || n === 51 || n === 119 || n === 221 || n === 899
      };
    }
    const split = getSimpleSplit(n);
    if (!split) return { short: '×', detail: `${n}は そすうじゃないよ`, isTrap: false };
    let tip = `${split.a}で われるよ！`;
    if (split.a === 2) tip = 'ぐうすう（2以外の2の倍数）だよ！';
    else if (split.a === 5) tip = '一の位が 0か5（5の倍数）だよ！';
    else if (split.a === 3) tip = `けたをたすと${digitSum(n)} → 3でわれるよ！`;
    else if (split.a === split.b) tip = `${split.a} × ${split.a} の 2じょうの数だよ！`;
    return {
      short: split.text,
      detail: `${n} = ${split.text}（${tip}）`,
      isTrap: false
    };
  }

  const MERSENNE_SET = new Set([3, 7, 31, 127]);
  const FERMAT_SET = new Set([3, 5, 17, 257]);

  function reverseNumber(n) {
    return Number(String(n).split('').reverse().join(''));
  }

  function isPalindrome(n) {
    if (n < 10) return false;
    const s = String(n);
    return s === s.split('').reverse().join('');
  }

  function isTwinPrime(p) {
    return isPrime(p) && (isPrime(p - 2) || isPrime(p + 2));
  }

  function isEmirp(p) {
    if (p < 10 || !isPrime(p)) return false;
    const rev = reverseNumber(p);
    return rev !== p && isPrime(rev);
  }

  function isSophieGermain(p) {
    return isPrime(p) && isPrime(2 * p + 1);
  }

  const SPECIAL_TRIVIA = {
    2: 'ただ1つの「ぐうすうの素数」！すべての素数のはじまり。',
    3: 'さいしょのきすうの素数。メルセンヌ素数でもフェルマー素数でもあるスター！',
    5: '一の位が5の素数は、なんと5だけ！',
    7: 'ラッキーセブン！メルセンヌ素数（2³−1）だよ。',
    11: 'さいしょの2けた素数＆回文素数！',
    13: 'さかさから読むと31も素数！エマープ素数のなかま。',
    17: 'フェルマー素数！定規とコンパスで正17角形が描けるよ。',
    31: 'メルセンヌ素数（2⁵−1）！大の月の日数だね。',
    37: '37 × 3 = 111！ゾロ目をつくるふしぎな素数。',
    41: 'オイラーの式 n²+n+41 でたくさん素数をつくる名門！',
    53: '100の半分ちかくにある、かっこいい素数。',
    73: '21番目の素数！さかさの37は12番目の素数という奇跡のペア。',
    89: 'フィボナッチ数列に出てくる素数だよ！',
    97: '2けたで いちばん大きい素数！',
    101: '3けたで いちばん小さい素数＆回文素数！',
    127: 'メルセンヌ素数（2⁷−1）！コンピュータの世界でも大かつやく。',
    131: 'さかさから読んでも131！きれいな回文素数。',
    233: 'フィボナッチ数列に出てくる素数だよ！',
    257: 'レアなフェルマー素数（2⁸+1）！',
    313: 'さかさから読んでも313の回文素数！',
    331: '六角形にならべられる素数だよ。',
    353: 'バランスのいい回文素数！',
    373: 'どの数字をけずっても素数になる「きりつめ素数」！（373→37→3 / 73→3）',
    499: '500のすぐ手前！1〜500でいちばん大きい素数。',
    503: '500をこえて最初に出会う素数！',
    617: '617と619は双子素数のなかよしペア。',
    727: '7と2だけの回文素数！かっこいい！',
    739: '右から1けたずつ消してもずっと素数！（739→73→7）',
    757: '7ではさまれた回文素数！',
    773: '7が2つならぶラッキー素数！',
    787: 'ジェット機みたいなかっこいい回文素数！',
    797: 'さかさから読んでも797の回文素数！',
    881: '881・883・887と素数がギュッと集まるスポット！',
    919: '900台の回文素数！',
    929: '1000以下でいちばん大きい回文素数！',
    991: 'さかさから読むと199も素数！',
    997: '1〜1000の王者！3けたで いちばん大きい素数！'
  };

  function getPrimeTags(p) {
    const tags = [];
    if (p === 2) tags.push({ id: 'even', label: '唯一の偶数', icon: '💎', tier: 'legend' });
    if (p === 997) tags.push({ id: 'king', label: '3けた最大', icon: '👑', tier: 'legend' });
    if (p === 97) tags.push({ id: 'max2', label: '2けた最大', icon: '🏅', tier: 'super' });
    if (p === 499) tags.push({ id: 'max500', label: '500以下最大', icon: '🏅', tier: 'super' });
    if (MERSENNE_SET.has(p)) tags.push({ id: 'mersenne', label: 'メルセンヌ素数', icon: '🌟', tier: 'legend' });
    if (FERMAT_SET.has(p)) tags.push({ id: 'fermat', label: 'フェルマー素数', icon: '⚡', tier: 'legend' });
    if (isPalindrome(p)) tags.push({ id: 'palindrome', label: '回文素数', icon: '🪞', tier: 'super' });
    if (isEmirp(p)) tags.push({ id: 'emirp', label: 'さかさ素数', icon: '🔄', tier: 'rare' });
    if (isTwinPrime(p)) tags.push({ id: 'twin', label: '双子素数', icon: '👯', tier: 'rare' });
    if (isSophieGermain(p)) tags.push({ id: 'sophie', label: 'ソフィー素数', icon: '✨', tier: 'normal' });
    return tags;
  }

  function getPrimeRarity(p) {
    const tags = getPrimeTags(p);
    if (tags.some((t) => t.tier === 'legend')) return 'legend';
    if (tags.some((t) => t.tier === 'super')) return 'super';
    if (tags.some((t) => t.id === 'emirp')) return 'rare';
    return 'normal';
  }

  function getPrimeTrivia(p) {
    if (SPECIAL_TRIVIA[p]) return SPECIAL_TRIVIA[p];
    const index = ALL_PRIMES_1000.indexOf(p) + 1;
    const parts = [];
    if (index > 0) parts.push(`${index}ばんめの素数だよ。`);
    if (isPalindrome(p)) parts.push('まえから読んでも うしろから読んでも同じ回文素数！');
    if (isEmirp(p)) parts.push(`さかさから読んだ「${reverseNumber(p)}」も素数だよ！`);
    if (isPrime(p - 2) && isPrime(p + 2)) {
      parts.push(`${p - 2}・${p}・${p + 2} のなかよし三つ子！`);
    } else if (isPrime(p - 2)) {
      parts.push(`${p - 2}と差が2の「双子素数」ペア！`);
    } else if (isPrime(p + 2)) {
      parts.push(`${p + 2}と差が2の「双子素数」ペア！`);
    }
    if (isSophieGermain(p)) {
      parts.push(`2ばいして1をたした「${2 * p + 1}」も素数！`);
    }
    if (parts.length === 1) {
      parts.push(`1と ${p} でしか われない きちょうな数！`);
    }
    return parts.join(' ');
  }

  function getHighlightTagForPopup(p) {
    const tags = getPrimeTags(p);
    if (tags.length === 0) return null;
    const priority = ['king', 'even', 'mersenne', 'fermat', 'palindrome', 'max2', 'max500', 'emirp'];
    for (const id of priority) {
      const found = tags.find((t) => t.id === id);
      if (found) return found;
    }
    return null;
  }

  function calculateScore(stageId, stats) {
    const stage = getStage(stageId);
    const elapsedSec = Math.max(0.1, (stats.elapsedMs || 0) / 1000);
    const misses = Math.max(0, stats.misses || 0);
    const hintsUsed = Math.max(0, stats.hintsUsed || 0);
    const comboBonus = Math.max(0, Math.round(stats.comboBonus || 0));
    const primeCount = stats.foundCount != null ? stats.foundCount : stage.primes.length;

    const baseScore = primeCount * 100;

    let timeBonus = 0;
    if (elapsedSec <= stage.parSec) {
      timeBonus = Math.round(stage.maxTimeBonus + (stage.parSec - elapsedSec) * stage.speedRate);
    } else {
      timeBonus = Math.round(stage.maxTimeBonus * Math.exp(-(elapsedSec - stage.parSec) / stage.decaySec));
    }

    const noMissBonus = misses === 0 && hintsUsed === 0 ? primeCount * 40 : 0;
    const missPenalty = misses * 200;
    const hintPenalty = hintsUsed * 300;

    const rawTotal = baseScore + timeBonus + comboBonus + noMissBonus - missPenalty - hintPenalty;
    const total = Math.max(100, Math.round(rawTotal));

    let rank = 'C';
    let rankLabel = 'ナイスチャレンジ！';
    if (misses === 0 && hintsUsed === 0 && total >= stage.sssScore) {
      rank = 'SSS';
      rankLabel = 'でんせつの素数マスター！';
    } else if (misses <= stage.sMaxMiss && total >= stage.sScore) {
      rank = 'S';
      rankLabel = 'すばらしい！超エキスパート！';
    } else if (total >= stage.aScore) {
      rank = 'A';
      rankLabel = 'すごい！素数ハンター！';
    } else if (total >= stage.bScore) {
      rank = 'B';
      rankLabel = 'いい調子！つぎはAをめざそう！';
    }

    return {
      baseScore,
      timeBonus,
      comboBonus,
      noMissBonus,
      missPenalty,
      hintPenalty,
      total,
      rank,
      rankLabel,
      elapsedSec
    };
  }

  function formatTime(ms) {
    const safeMs = Math.max(0, ms || 0);
    const totalTenths = Math.floor(safeMs / 100);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return `${min}:${String(sec).padStart(2, '0')}.${tenths}`;
  }

  const TITLES = [
    { level: 1, title: 'そすうのたまご', icon: '🥚' },
    { level: 2, title: 'そすうみならい', icon: '🐣' },
    { level: 4, title: 'そすうたんけん隊', icon: '🧭' },
    { level: 6, title: 'そすうハンター', icon: '🌟' },
    { level: 9, title: 'そすうコレクター', icon: '💎' },
    { level: 12, title: 'そすうはかせ', icon: '🎓' },
    { level: 16, title: 'そすうマスター', icon: '🔥' },
    { level: 20, title: 'そすうの勇者', icon: '🛡️' },
    { level: 25, title: 'そすうの王様', icon: '👑' },
    { level: 32, title: '宇宙のそすう神', icon: '🌌' }
  ];

  function getTitleForLevel(level) {
    let current = TITLES[0];
    for (const t of TITLES) {
      if (level >= t.level) current = t;
    }
    return current;
  }

  const THEMES = [
    { id: 'soda', name: 'ハッピーソーダ', icon: '🩵', preview: 'linear-gradient(135deg,#38BDF8,#A78BFA)' },
    { id: 'berry', name: 'いちごキャンディ', icon: '🩷', preview: 'linear-gradient(135deg,#FB7185,#FBBF24)' },
    { id: 'forest', name: 'もりのおたから', icon: '💚', preview: 'linear-gradient(135deg,#34D399,#38BDF8)' },
    { id: 'night', name: 'きらきらナイト', icon: '🌙', preview: 'linear-gradient(135deg,#312E81,#7C3AED)' }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_clear', name: 'はじめの一歩', icon: '🎉', desc: 'はじめてステージをクリアする' },
    { id: 'clear_100', name: '100マスター', icon: '🌱', desc: '1〜100をクリアする' },
    { id: 'clear_300', name: '300チャレンジャー', icon: '🌊', desc: '1〜300をクリアする' },
    { id: 'clear_500', name: '500の冒険家', icon: '🔥', desc: '1〜500をクリアする' },
    { id: 'clear_1000', name: '1000の王者', icon: '👑', desc: '1〜1000をクリアする' },
    { id: 'all_stages', name: '完全せいは！', icon: '🏆', desc: '4つのステージすべてをクリアする' },
    { id: 'no_miss', name: 'パーフェクト！', icon: '💎', desc: 'ノーミス・ヒントなしでクリアする' },
    { id: 'rank_s', name: 'Sランク獲得', icon: '⭐', desc: 'ランクS以上をとる' },
    { id: 'rank_sss', name: 'でんせつのSSS', icon: '🌈', desc: 'ランクSSSをとる' },
    { id: 'combo_10', name: 'フィーバー突入！', icon: '⚡', desc: '10れんぞく正解する' },
    { id: 'combo_25', name: 'ノンストップ！', icon: '🚀', desc: '25れんぞく正解する' },
    { id: 'combo_50', name: '神のゆびさき', icon: '🌠', desc: '50れんぞく正解する' },
    { id: 'speed_100', name: 'スピードスター', icon: '⏱️', desc: '1〜100を45秒以内でクリアする' },
    { id: 'trap_57', name: '57のわな…！', icon: '😆', desc: '有名なひっかけ「57」をおしてしまう' },
    { id: 'dex_100', name: 'ずかん博士', icon: '📘', desc: '素数ずかんを100しゅるい以上うめる' },
    { id: 'dex_all', name: 'ずかんコンプリート', icon: '📚', desc: '素数ずかん全168しゅるいをコンプリート！' },
    { id: 'play_5', name: 'リピーター！', icon: '🔁', desc: '合計5回ステージをクリアする' },
    { id: 'primes_500', name: '宝石ザクザク', icon: '💰', desc: '累計で500こ素数をあつめる' }
  ];

  global.PrimeGameData = {
    isPrime,
    getPrimesUpTo,
    ALL_PRIMES_1000,
    STAGES,
    getStage,
    getSmallestFactor,
    factorize,
    formatFactorization,
    getSimpleSplit,
    getMissHint,
    getPrimeTags,
    getPrimeRarity,
    getPrimeTrivia,
    getHighlightTagForPopup,
    isTwinPrime,
    isPalindrome,
    isEmirp,
    isSophieGermain,
    MERSENNE_SET,
    FERMAT_SET,
    calculateScore,
    formatTime,
    TITLES,
    getTitleForLevel,
    THEMES,
    ACHIEVEMENTS
  };
})(window);
