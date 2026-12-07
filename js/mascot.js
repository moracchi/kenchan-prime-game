(function (global) {
  'use strict';

  function renderSVG(mood = 'idle') {
    const isFever = mood === 'fever' || mood === 'clear';
    const isStar = mood === 'star' || mood === 'fever';
    const isOops = mood === 'oops';
    const isHappy = mood === 'happy' || mood === 'clear';
    const isHint = mood === 'hint';

    const crownOrCap = isFever
      ? `<g class="ken-crown">
           <path d="M40 34 L46 14 L60 25 L70 10 L80 25 L94 14 L100 34 Z" fill="#FDE047" stroke="#D97706" stroke-width="3.5" stroke-linejoin="round"/>
           <circle cx="70" cy="11" r="4" fill="#FB7185"/>
           <circle cx="46" cy="15" r="3.2" fill="#38BDF8"/>
           <circle cx="94" cy="15" r="3.2" fill="#34D399"/>
         </g>`
      : `<g class="ken-cap">
           <path d="M44 35 C48 16 92 16 96 35 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="3.5"/>
           <path d="M38 35 Q70 28 106 37 Q72 41 38 35 Z" fill="#0284C7"/>
           <circle cx="70" cy="21" r="4.5" fill="#FEF08A"/>
         </g>`;

    let eyes = `
      <circle cx="55" cy="68" r="5.5" fill="#1E293B"/>
      <circle cx="85" cy="68" r="5.5" fill="#1E293B"/>
      <circle cx="57" cy="66" r="2" fill="#FFFFFF"/>
      <circle cx="87" cy="66" r="2" fill="#FFFFFF"/>
    `;

    if (isHappy) {
      eyes = `
        <path d="M48 69 Q55 60 62 69" fill="none" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M78 69 Q85 60 92 69" fill="none" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round"/>
      `;
    } else if (isStar) {
      eyes = `
        <path d="M55 59 L57.5 65 L64 65.5 L59 69.5 L60.5 76 L55 72.5 L49.5 76 L51 69.5 L46 65.5 L52.5 65 Z" fill="#1E293B"/>
        <path d="M85 59 L87.5 65 L94 65.5 L89 69.5 L90.5 76 L85 72.5 L79.5 76 L81 69.5 L76 65.5 L82.5 65 Z" fill="#1E293B"/>
        <circle cx="55" cy="67" r="1.8" fill="#FEF08A"/>
        <circle cx="85" cy="67" r="1.8" fill="#FEF08A"/>
      `;
    } else if (isOops) {
      eyes = `
        <path d="M50 64 L59 72 M59 64 L50 72" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/>
        <path d="M81 64 L90 72 M90 64 L81 72" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/>
        <path d="M104 49 Q111 58 104 63 Q97 58 104 49 Z" fill="#38BDF8"/>
      `;
    }

    let mouth = `<path d="M60 79 Q70 89 80 79" fill="none" stroke="#1E293B" stroke-width="4.2" stroke-linecap="round"/>`;
    if (isFever || mood === 'star') {
      mouth = `<path d="M57 77 Q70 95 83 77 Z" fill="#FB7185" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>`;
    } else if (isOops) {
      mouth = `<ellipse cx="70" cy="83" rx="6" ry="7.5" fill="#FB7185" stroke="#1E293B" stroke-width="3.2"/>`;
    } else if (isHint) {
      mouth = `<circle cx="70" cy="82" r="4.5" fill="#1E293B"/>`;
    }

    const extra = isHint
      ? `<g>
           <circle cx="114" cy="30" r="10" fill="#FEF08A" stroke="#F59E0B" stroke-width="2.5"/>
           <text x="114" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#B45309">!</text>
         </g>`
      : isFever
      ? `<g opacity="0.9">
           <circle cx="20" cy="40" r="4.5" fill="#F472B6"/>
           <circle cx="122" cy="44" r="4" fill="#38BDF8"/>
           <circle cx="24" cy="100" r="3.5" fill="#34D399"/>
           <circle cx="118" cy="96" r="4.5" fill="#FDE047"/>
         </g>`
      : '';

    const uid = `kg_${mood}_${Math.random().toString(36).slice(2, 6)}`;
    const bodyGrad = isFever
      ? `<linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
           <stop offset="0%" stop-color="#FEF08A"/>
           <stop offset="55%" stop-color="#FBBF24"/>
           <stop offset="100%" stop-color="#FB923C"/>
         </linearGradient>`
      : `<linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
           <stop offset="0%" stop-color="#FEF9C3"/>
           <stop offset="50%" stop-color="#FDE047"/>
           <stop offset="100%" stop-color="#F59E0B"/>
         </linearGradient>`;

    return `
      <svg class="kenchan-svg kenchan-svg--${mood}" viewBox="0 0 140 132" aria-hidden="true">
        <defs>${bodyGrad}</defs>
        ${extra}
        <ellipse cx="70" cy="120" rx="34" ry="7" fill="rgba(15,23,42,0.12)"/>
        <path d="M70 18 L86 46 L118 52 L95 75 L100 108 L70 93 L40 108 L45 75 L22 52 L54 46 Z"
              fill="url(#${uid})" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
        <path d="M70 18 L86 46 L118 52 L95 75 L100 108 L70 93 L40 108 L45 75 L22 52 L54 46 Z"
              fill="none" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round" opacity="0.65"/>
        ${crownOrCap}
        <ellipse cx="44" cy="77" rx="7" ry="4.5" fill="#FB7185" opacity="0.58"/>
        <ellipse cx="96" cy="77" rx="7" ry="4.5" fill="#FB7185" opacity="0.58"/>
        ${eyes}
        ${mouth}
      </svg>
    `;
  }

  function setMascot(container, mood) {
    if (!container) return;
    if (container.dataset.mood === mood && container.innerHTML) return;
    container.dataset.mood = mood;
    container.innerHTML = renderSVG(mood);
  }

  global.PrimeGameMascot = {
    renderSVG,
    setMascot
  };
})(window);
