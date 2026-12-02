// uranium‑slot demo – vanilla JS, no framework, re‑uses shared toggles & overlays
// Symbol SVGs are coloured with CSS vars (--uranium, --warm, --cool) so they fit the dark theme.
(function () {
  // -------------------------------------------------
  // 1️⃣  CACHE ELEMENTS  (mirrors crash‑game pattern)
  // -------------------------------------------------
  const cacheElements = () => ({
    reelGrid: document.getElementById('reelGrid'),
    spinBtn: document.getElementById('spinBtn'),
    cashOutBtn: document.getElementById('cashOutBtn'),
    history: document.getElementById('history'),
    muteBtn: document.getElementById('muteBtn'),
    infoPanel: document.getElementById('infoPanel'),
    howToPlayOverlay: document.getElementById('howToPlayOverlay'),
    jackpotFill: document.getElementById('jackpotFill'),
    // new refs for the enhanced reels
    reelEls: [],
  });

  // -------------------------------------------------
  // 2️⃣  GAME STATE
  // -------------------------------------------------
  const state = {
    balance: 100,                // starting credits
    nonWinCounter: 0,            // for progressive trigger
    jackpotTarget: 12,           // trigger after N non‑winning spins
    jackpotPrize: 2000,          // fixed jackpot amount
    // Symbol definitions – key is the CSS class; colour is controlled by .symbol var
    symbols: [
      // Regular rock‑type symbols (named after Namibian rock formations)
      { key: 'basalt',    name: 'Etendeka Basalt', pay: 1,  type: 'regular' },
      { key: 'dolomite',  name: 'Otavi Dolomite',  pay: 1,  type: 'regular' },
      { key: 'sandstone', name: 'Namib Sandstone', pay: 2,  type: 'regular' },
      { key: 'limestone', name: 'Karst Limestone', pay: 3,  type: 'regular' },
      // Higher‑pay symbols
      { key: 'pickaxe',  name: 'Miners Pickaxe', pay: 4,  type: 'regular' },
      { key: 'dynamite', name: 'Dynamite Stick',  pay: 5,  type: 'regular' },
      // Wild & Scatter – coloured via .symbol.wild / .symbol.scatter
      { key: 'wild',     name: 'Uranium Wild',     pay: 'W', type: 'wild'  },
      { key: 'scatter',  name: 'Rock‑Burst Scatter', pay: 0, type: 'scatter' },
    ],
    // HTML snippet for each symbol – uses <svg> inline so we can colour via currentColor
    symbolHTML: {
      regular: `<svg class="symbol" viewBox="0 0 24 24" stroke="currentColor" fill="none" width="24" height="24"><path stroke-width="1.5" d="M12 2L2 7l10 5 10-5-10-5z"/></svg>`,
      wild: `<svg class="symbol wild" viewBox="0 0 24 24" stroke="currentColor" fill="none" width="24" height="24"><circle cx="12" cy="12" r="9"/><path stroke-width="1.5" d="M12 2v6l4 4v6H6"/></svg>`,
      scatter: `<svg class="symbol scatter" viewBox="0 0 24 24" stroke="currentColor" fill="none" width="24" height="24"><path stroke-width="1.5" d="M12 2L2 7l10 5 10-5-10-5zM2 12l4 4v8l10-5-10-5z"/></svg>`,
    },
  };

  // -------------------------------------------------
  // 3️⃣  HELPER FUNCTIONS
  // -------------------------------------------------
  const spinReels = () => {
    // pick 5 random symbols (one per reel)
    return state.symbols
      .map(s => s.key) // just keys for simplicity
      .map(key => state.symbols.find(s => s.key === key) || { key: 'basalt', pay: 1, type: 'regular' });
  };

  const createChip = (msg) => {
    const el = document.createElement('div');
    el.className = 'chip';
    el.textContent = msg;
    return el;
  };

  const addHistory = (msg) => {
    state.history.prepend(createChip(msg));
    // keep history manageable
    if (state.history.children.length > 15) state.history.lastElementChild.remove();
  };

  const updateJackpotMeter = (current, target) => {
    const pct = Math.min((current / target) * 100, 100);
    state.jackpotFill.style.width = `${pct}%`;
    // change colour when close to trigger
    if (current >= target - 2) {
      state.jackpotFill.style.background = 'var(--uranium)';
    } else {
      state.jackpotFill.style.background = 'var(--cool)';
    }
  };

  // -------------------------------------------------
  // 4️⃣  RENDER REELS – create the 5‑reel HTML
  // -------------------------------------------------
  const renderReels = (combo) => {
    // combo is array of 5 symbol objects
    const html = combo.map(sym => {
      const svg = state.symbolHTML[sym.type] || state.symbolHTML.regular;
      // we wrap each symbol in a .reel div; the reel will get .spinning class during spin
      return `<div class="reel" aria-label="${sym.name}">${svg}</div>`;
    }).join('');
    state.reelGrid.innerHTML = html;
    // store references for later animation
    state.reelEls = Array.from(state.reelGrid.querySelectorAll('.reel'));
  };

  // -------------------------------------------------
  // 5️⃣  SETTLE WIN – determine payout and trigger bonuses
  // -------------------------------------------------
  const settleWin = (combo) => {
    // Very simplified pay‑check: if all 5 keys match → big win
    const keys = combo.map(s => s.key);
    const uniq = [...new Set(keys)];
    if (uniq.length === 1) {
      const sym = state.symbols.find(s => s.key === uniq[0]);
      const win = (sym.pay === 'W') ? state.balance + 500 : state.balance + (sym.pay * 20);
      state.balance = win;
      return `💰 ${uniq[0].toUpperCase()} line! +${win - (state.balance - (win - (win - state.balance)))} credits`;
    }

    // Check for any 3+ scatter → trigger bonus (simple version)
    const scatterCount = keys.filter(k => k === 'scatter').length;
    if (scatterCount >= 3) {
      // trigger rock‑eruption bonus
      state.balance += 100; // bonus credits
      addHistory('🪨 Rock‑Eruption! 100 credits awarded');
      // visual: add shaking class to reels
      state.reelEls.forEach(r => r.classList.add('screen-shake'));
      setTimeout(() => state.reelEls.forEach(r => r.classList.remove('screen-shake')), 550);
      return `🪨 Scatter bonus! +100 credits`;
    }

    // No win → increment non‑win counter
    state.nonWinCounter += 1;
    if (state.nonWinCounter >= state.jackpotTarget) {
      // PROGRESSIVE JACKPOT HIT
      state.balance += state.jackpotPrize;
      addHistory(`💥 PROGRESSIVE JACKPOT! +${state.jackpotPrize} credits`);
      // visual flash + screen shake
      document.body.classList.add('screen-shake');
      setTimeout(() => document.body.classList.remove('screen-shake'), 550);
      // reset jackpot counter
      state.nonWinCounter = 0;
      updateJackpotMeter(0, state.jackpotTarget);
      return `💥 JACKPOT! +${state.jackpotPrize} credits`;
    }

    // Regular non‑win
    updateJackpotMeter(state.nonWinCounter, state.jackpotTarget);
    return null;
  };

  // -------------------------------------------------
  // 6️⃣  INITIALISATION  (toggles, event listeners)
  // -------------------------------------------------
  const initTogglers = () => {
    // Mute toggle with localStorage persistence
    const muteBtn = cacheElements().muteBtn;
    const saved = localStorage.getItem('mute') === '1';
    muteBtn.textContent = saved ? 'Off' : 'On';
    muteBtn.onclick = () => {
      const next = localStorage.getItem('mute') !== '1';
      localStorage.setItem('mute', next ? '1' : '0');
      muteBtn.textContent = next ? 'Off' : 'On';
    };

    // Info panel – just ensure it’s focusable
    const infoPanel = cacheElements().infoPanel;
    infoPanel.setAttribute('aria-label', 'RTP 97% • Virtual credits only');

    // How‑to‑play overlay
    const overlay = cacheElements().howToPlayOverlay;
    const closeBtn = overlay?.querySelector('.close-overlay');
    overlay.style.display = 'none';
    if (closeBtn) closeBtn.onclick = () => { overlay.style.display = 'none'; };
  };

  // -------------------------------------------------
  // 7️⃣  MAIN INIT FUNCTION
  // -------------------------------------------------
  const init = () => {
    const el = cacheElements();

    // — initial render with a default spin (so the page has content immediately)
    renderReels(spinReels());

    // — Spin button
    el.spinBtn.onclick = () => {
      // remove any previous shaking
      if (el.reelEls) el.reelEls.forEach(r => r.classList.remove('screen-shake'));
      document.body.classList.remove('screen-shake');

      // spin new symbols
      const combo = spinReels();
      renderReels(combo);

      // settle and get win message
      const winMsg = settleWin(combo);
      if (winMsg) addHistory(winMsg);
    };

    // — Cash‑out button (persists balance)
    el.cashOutBtn.onclick = () => {
      localStorage.setItem('uraniumSlotBalance', state.balance);
      alert(`You cashed out with ${state.balance} credits!`);
    };

    // — Initialise UI toggles (mute, info, overlay)
    initTogglers();
  };

  // -------------------------------------------------
  // 8️⃣  EXPOSE globally (so <script src="game.js"></script> works)
  // -------------------------------------------------
  window.uraniumSlot = { init, state };
})();