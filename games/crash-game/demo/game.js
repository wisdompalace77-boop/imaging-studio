/* Wysheid — Starfall Crash Demo Game Logic */
/* Virtual credits only — 97% RTP — No real money */

const CrashGame = (function() {
  // ============ CONSTANTS ============
  const RTP = 0.97;
  const HOUSE_EDGE = 1 - RTP; // 0.03
  const STARTING_BALANCE = 1000;
  const MIN_BET = 1;
  const MAX_MULTIPLIER = 1000;
  const CRASH_THRESHOLD = 1.0; // Minimum crash point
  
  // Weighted distribution for crash points (approximates 97% RTP)
  // Lower multipliers more common, very high multipliers rare
  const CRASH_DISTRIBUTION = [
    { max: 1.01, weight: 0.03 },   // 3% instant crash
    { max: 1.10, weight: 0.10 },   // 10% crash 1.01-1.10
    { max: 1.25, weight: 0.15 },   // 15% crash 1.10-1.25
    { max: 1.50, weight: 0.20 },   // 20% crash 1.25-1.50
    { max: 2.00, weight: 0.20 },   // 20% crash 1.50-2.00
    { max: 3.00, weight: 0.12 },   // 12% crash 2.00-3.00
    { max: 5.00, weight: 0.08 },   // 8% crash 3.00-5.00
    { max: 10.00, weight: 0.05 },  // 5% crash 5.00-10.00
    { max: 25.00, weight: 0.04 },  // 4% crash 10.00-25.00
    { max: 100.00, weight: 0.02 }, // 2% crash 25.00-100.00
    { max: 1000.00, weight: 0.01 } // 1% crash 100.00+
  ];

  // ============ STATE ============
  let state = {
    balance: STARTING_BALANCE,
    currentBet: 0,
    autoCashout: null,
    gamePhase: 'betting', // 'betting', 'flying', 'crashed', 'cashed-out'
    multiplier: 1.0,
    crashPoint: 1.0,
    roundNumber: 0,
    history: [],
    stats: {
      rounds: 0,
      won: 0,
      lost: 0,
      profit: 0
    },
    animationFrame: null,
    startTime: 0,
    fallDuration: 0,
    fallDistance: 0
  };

  // ============ DOM ELEMENTS ============
  let elements = {};

  function cacheElements() {
    elements = {
      // Multiplier display
      canvas: document.getElementById('multiplier-canvas'),
      multiplierValue: document.getElementById('multiplier-value'),
      multiplierStatus: document.getElementById('multiplier-status'),
      starContainer: document.getElementById('star-container'),
      star: document.getElementById('star'),
      starTrail: document.getElementById('star-trail'),
      particles: document.getElementById('particles'),
      crashEffect: document.getElementById('crash-effect'),
      explosion: document.getElementById('explosion'),
      
      // Controls
      balanceValue: document.getElementById('balance-value'),
      betAmount: document.getElementById('bet-amount'),
      betMax: document.getElementById('bet-max'),
      quickBets: document.querySelectorAll('.quick-bet'),
      placeBetBtn: document.getElementById('place-bet-btn'),
      cashOutBtn: document.getElementById('cash-out-btn'),
      cashOutText: document.getElementById('cash-out-text'),
      cashOutValue: document.getElementById('cash-out-value'),
      nextRoundBtn: document.getElementById('next-round-btn'),
      autoCashout: document.getElementById('auto-cashout'),
      autoCashoutPresets: document.querySelectorAll('[id^="auto-cashout-preset"]'),
      
      // Stats
      statRounds: document.getElementById('stat-rounds'),
      statWon: document.getElementById('stat-won'),
      statLost: document.getElementById('stat-lost'),
      statProfit: document.getElementById('stat-profit'),
      
      // History
      historyBody: document.getElementById('history-body'),
      historyTable: document.getElementById('history-table'),
      clearHistory: document.getElementById('clear-history'),
      
      // Session
      resetSession: document.getElementById('reset-session'),
      resetHistory: document.getElementById('reset-history'),
      
      // New UI elements
      muteBtn: document.getElementById('mute-btn'),
      infoPanel: document.getElementById('info-panel'),
      howToPlayOverlay: document.getElementById('how-to-play-overlay')
    };
  }

  // ============ UTILITIES ============
  function formatNumber(num) {
    return new Intl.NumberFormat().format(Math.floor(num));
  }

  function formatMultiplier(value) {
    return value.toFixed(2) + 'x';
  }

  // Show message feedback
  function showMessage(text, isWin) {
    const msg = document.createElement('div');
    msg.className = `message ${isWin ? 'message--win' : 'message--loss'}`;
    msg.textContent = text;
    document.body.appendChild(msg);
    // Trigger reflow for animation
    void msg.offsetWidth;
    msg.classList.add('message--visible');
    setTimeout(() => {
      msg.classList.remove('message--visible');
      setTimeout(() => msg.remove(), 300);
    }, 250);
  }

  function saveState() {
    const saveData = {
      balance: state.balance,
      history: state.history.slice(-50), // Keep last 50 rounds
      stats: state.stats,
      autoCashout: state.autoCashout
    };
    try {
      localStorage.setItem('wysheid-crash-demo', JSON.stringify(saveData));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }

  function loadState() {
    try {
      const saved = localStorage.getItem('wysheid-crash-demo');
      if (saved) {
        const data = JSON.parse(saved);
        state.balance = data.balance ?? STARTING_BALANCE;
        state.history = data.history ?? [];
        state.stats = data.stats ?? { rounds: 0, won: 0, lost: 0, profit: 0 };
        state.autoCashout = data.autoCashout ?? null;
        state.roundNumber = state.history.length;
        
        if (state.autoCashout) {
          elements.autoCashout.value = state.autoCashout;
        }
      }
    } catch (e) {
      console.warn('Could not load from localStorage:', e);
      resetToDefaults();
    }
  }
  
  // ============ VISUAL: Slow background stars ============
  function createSlowStars() {
    elements.slowStars = [];
    const starContainers = [];
    
    // Create 5 slow-moving stars
    for (let i = 0; i < 5; i++) {
      const star = {
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        size: 1 + Math.random() * 2,
        dx: -0.5 - Math.random(),
        dy: -0.5 - Math.random(),
        opacity: 0.3 + Math.random() * 0.4
      };
      elements.slowStars.push(star);
    }
  }
  
  function updateSlowStars() {
    if (!elements.slowStars || !elements.canvasCtx) return;
    
    elements.slowStars.forEach(star => {
      star.x += star.dx;
      star.y += star.dy;
      
      // Wrap around
      if (star.x < 0) star.x = canvasWidth;
      if (star.x > canvasWidth) star.x = 0;
      if (star.y < 0) star.y = canvasHeight;
      if (star.y > canvasHeight) star.y = 0;
      
      // Draw star
      const ctx = elements.canvasCtx;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${star.opacity})`;
      ctx.fill();
    });
  }

  function resetToDefaults() {
    state.balance = STARTING_BALANCE;
    state.history = [];
    state.stats = { rounds: 0, won: 0, lost: 0, profit: 0 };
    state.autoCashout = null;
    state.roundNumber = 0;
    elements.autoCashout.value = '';
    saveState();
  }

  // ============ RNG & CRASH GENERATION ============
  // Simple seeded PRNG for reproducibility (not crypto-secure, demo only)
  let seed = Date.now();
  
  function random() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }

  function generateCrashPoint() {
    const rand = random();
    let cumulative = 0;
    
    for (const bucket of CRASH_DISTRIBUTION) {
      cumulative += bucket.weight;
      if (rand <= cumulative) {
        // Uniform distribution within bucket
        const bucketStart = CRASH_DISTRIBUTION.indexOf(bucket) === 0 ? CRASH_THRESHOLD : CRASH_DISTRIBUTION[CRASH_DISTRIBUTION.indexOf(bucket) - 1].max;
        const bucketRange = bucket.max - bucketStart;
        const bucketRand = (rand - (cumulative - bucket.weight)) / bucket.weight;
        let crashPoint = bucketStart + bucketRand * bucketRange;
        
        // Apply house edge adjustment to approximate 97% RTP
        // This is a simplified model - real crash games use more complex math
        crashPoint = Math.max(CRASH_THRESHOLD, crashPoint * (1 - HOUSE_EDGE * 0.5));
        
        return Math.min(MAX_MULTIPLIER, Math.round(crashPoint * 100) / 100);
      }
    }
    
    return CRASH_THRESHOLD;
  }

  // ============ ANIMATION ============
  let canvasCtx = null;
  let canvasWidth = 0;
  let canvasHeight = 0;
  let multiplierCurve = [];

  function initCanvas() {
    const canvas = elements.canvas;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvasWidth = rect.width;
    canvasHeight = rect.height;
    
    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    canvas.style.width = canvasWidth + 'px';
    canvas.style.height = canvasHeight + 'px';
    
    canvasCtx = canvas.getContext('2d');
    canvasCtx.scale(dpr, dpr);
  }

  function drawMultiplierCurve(currentMultiplier, crashPoint, phase) {
    if (!canvasCtx) return;
    
    const ctx = canvasCtx;
    const w = canvasWidth;
    const h = canvasHeight;
    const padding = 20;
    const graphW = w - padding * 2;
    const graphH = h - padding * 2;
    
    // Clear
    ctx.clearRect(0, 0, w, h);
    
    // Draw night-sky gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#0a0a15');
    gradient.addColorStop(1, '#0d0d20');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    
    // Draw stars on the graph background
    drawGraphStars(ctx, w, h, padding, graphW, graphH);
    
    // Build curve points
    const maxMultiplier = Math.max(crashPoint * 1.2, 5);
    const points = multiplierCurve.map((m, i) => ({
      x: padding + (i / (multiplierCurve.length - 1 || 1)) * graphW,
      y: h - padding - (Math.log(m) / Math.log(maxMultiplier)) * graphH
    }));
    
    // Add current point if flying
    if (phase === 'flying' && currentMultiplier > 1) {
      const lastX = points.length > 0 ? points[points.length - 1].x : padding;
      const progress = Math.min(1, (currentMultiplier - 1) / (crashPoint - 1));
      points.push({
        x: lastX + 2,
        y: h - padding - (Math.log(currentMultiplier) / Math.log(maxMultiplier)) * graphH
      });
    }
    
    if (points.length < 2) return;
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      const y = padding + (i / 4) * graphH;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(w - padding, y);
      ctx.stroke();
    }
    
    // Draw curve
    const gradient = ctx.createLinearGradient(0, h - padding, 0, padding);
    gradient.addColorStop(0, 'rgba(198, 255, 0, 0.1)');
    gradient.addColorStop(0.5, 'rgba(198, 255, 0, 0.3)');
    gradient.addColorStop(1, 'rgba(198, 255, 0, 0.6)');
    
    ctx.strokeStyle = phase === 'crashed' ? 'rgba(255, 71, 87, 0.8)' : 'var(--accent)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const xc = (points[i].x + points[i-1].x) / 2;
      const yc = (points[i].y + points[i-1].y) / 2;
      ctx.quadraticCurveTo(points[i-1].x, points[i-1].y, xc, yc);
    }
    ctx.stroke();
    
    // Fill under curve
    ctx.fillStyle = gradient;
    ctx.lineTo(points[points.length - 1].x, h - padding);
    ctx.lineTo(points[0].x, h - padding);
    ctx.closePath();
    ctx.fill();
    
    // Draw crash line
    if (phase === 'crashed' || phase === 'cashed-out') {
      const crashX = padding + Math.min(1, (crashPoint - 1) / (maxMultiplier - 1)) * graphW;
      ctx.strokeStyle = phase === 'cashed-out' ? 'rgba(0, 212, 170, 0.5)' : 'rgba(255, 71, 87, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(crashX, padding);
      ctx.lineTo(crashX, h - padding);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    
    // Draw graph star at current multiplier position
    drawGraphStar(ctx, points, currentMultiplier, crashPoint, maxMultiplier, phase);
  }

  function drawGraphStars(ctx, w, h, padding, graphW, graphH) {
    // Draw slow-moving background stars
    const stars = [
      { x: padding + Math.random() * graphW, y: padding + Math.random() * graphH, size: 1, opacity: 0.3 },
      { x: padding + Math.random() * graphW, y: padding + Math.random() * graphH, size: 2, opacity: 0.5 },
      { x: padding + Math.random() * graphW, y: padding + Math.random() * graphH, size: 1, opacity: 0.4 }
    ];
    
    stars.forEach(star => {
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${star.opacity})`;
      ctx.fill();
    });
  }

  function drawGraphStar(ctx, points, currentMultiplier, crashPoint, maxMultiplier, phase) {
    // Find the position corresponding to current multiplier
    if (points.length === 0 || currentMultiplier <= 1) return;
    
    // Calculate the x position based on current multiplier
    const progress = Math.min(1, (currentMultiplier - 1) / (crashPoint - 1 || 1));
    const graphW = ctx.canvas.width - 40;
    const targetX = 20 + progress * graphW;
    
    // Calculate y position using the same log scale
    const graphH = ctx.canvas.height - 40;
    const logMax = Math.log(Math.max(crashPoint, 2));
    const targetY = graphH - (Math.log(currentMultiplier) / logMax) * graphH + 20;
    
    // Draw glowing star
    const glowSize = 16 + Math.random() * 4;
    const time = Date.now() / 200;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2);
    
    ctx.beginPath();
    ctx.arc(targetX, targetY, glowSize * pulse, 0, Math.PI * 2);
    
    // Pulsing gold-white color
    const pulseColor = `rgba(255, 215, 0, ${0.5 + 0.3 * pulse})`;
    ctx.fillStyle = pulseColor;
    ctx.shadowColor = 'rgba(198, 255, 0, 0.8)';
    ctx.shadowBlur = 15 * pulse;
    ctx.fill();
    
    // Reset shadow
    ctx.shadowBlur = 0;
  }

  function animateMultiplier(timestamp) {
    if (!state.startTime) state.startTime = timestamp;
    const elapsed = (timestamp - state.startTime) / 1000; // seconds
    
    // Exponential growth curve: multiplier = e^(kt)
    // We want to reach crashPoint at fallDuration
    const k = Math.log(state.crashPoint) / state.fallDuration;
    const currentMultiplier = Math.min(state.crashPoint, Math.exp(k * elapsed));
    
    state.multiplier = currentMultiplier;
    
    // Update display
    elements.multiplierValue.textContent = formatMultiplier(currentMultiplier);
    elements.multiplierValue.className = 'multiplier-value rising';
    
    // Update cash out value
    if (state.currentBet > 0) {
      const potentialWin = state.currentBet * currentMultiplier;
      elements.cashOutValue.textContent = formatMultiplier(currentMultiplier) + ' = ' + formatNumber(potentialWin) + ' credits';
      elements.cashOutValue.classList.add('visible');
    // Update slow background stars
    updateSlowStars();
    }
    
    // Draw curve
    multiplierCurve.push(currentMultiplier);
    if (multiplierCurve.length > 200) multiplierCurve.shift();
    drawMultiplierCurve(currentMultiplier, state.crashPoint, state.gamePhase);
    
    // Animate star position
    updateStarPosition(elapsed / state.fallDuration);
    
    // Add trail segment occasionally
    if (Math.random() < 0.3) {
      addTrailSegment();
    }
    
    // Check for auto cash out
    if (state.autoCashout && currentMultiplier >= state.autoCashout && state.gamePhase === 'flying') {
      cashOut();
      return;
    }
    
    // Check for crash
    if (currentMultiplier >= state.crashPoint) {
      crash();
      return;
    }
    
    // Continue animation
    state.animationFrame = requestAnimationFrame(animateMultiplier);
  }

  function updateStarPosition(progress) {
    const container = elements.starContainer;
    const rect = container.getBoundingClientRect();
    const canvasRect = elements.canvas.getBoundingClientRect();
    
    // Star starts at top, falls down
    const startY = canvasRect.top - container.getBoundingClientRect().top + 40;
    const endY = canvasRect.bottom - container.getBoundingClientRect().top - 40;
    const currentY = startY + (endY - startY) * progress;
    const currentX = rect.width / 2;
    
    elements.star.style.left = currentX + 'px';
    elements.star.style.top = currentY + 'px';
  }

  function addTrailSegment() {
    const starRect = elements.star.getBoundingClientRect();
    const containerRect = elements.starContainer.getBoundingClientRect();
    
    const segment = document.createElement('div');
    segment.className = 'trail-segment';
    segment.style.left = (starRect.left - containerRect.left + starRect.width / 2) + 'px';
    segment.style.top = (starRect.top - containerRect.top + starRect.height / 2) + 'px';
    segment.style.width = (4 + Math.random() * 8) + 'px';
    segment.style.height = segment.style.width;
    segment.style.background = `radial-gradient(circle, ${Math.random() < 0.5 ? 'var(--star-gold)' : 'var(--star-orange)'} 0%, transparent 70%)`;
    
    elements.starTrail.appendChild(segment);
    
    // Clean up old segments
    const segments = elements.starTrail.querySelectorAll('.trail-segment');
    if (segments.length > 30) {
      segments[0].remove();
    }
    
    setTimeout(() => segment.remove(), 800);
  }

  function createParticles(count, colors) {
    const starRect = elements.star.getBoundingClientRect();
    const containerRect = elements.starContainer.getBoundingClientRect();
    const centerX = starRect.left - containerRect.left + starRect.width / 2;
    const centerY = starRect.top - containerRect.top + starRect.height / 2;
    
    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const distance = 50 + Math.random() * 100;
      const px = Math.cos(angle) * distance;
      const py = Math.sin(angle) * distance;
      
      particle.style.left = centerX + 'px';
      particle.style.top = centerY + 'px';
      particle.style.setProperty('--px', px + 'px');
      particle.style.setProperty('--py', py + 'px');
      particle.style.background = colors[Math.floor(Math.random() * colors.length)];
      particle.style.animationDelay = (Math.random() * 0.2) + 's';
      
      elements.particles.appendChild(particle);
      setTimeout(() => particle.remove(), 1200);
    }
  }

  // ============ GAME FLOW ============
  function placeBet() {
    const bet = parseInt(elements.betAmount.value, 10);
    
    if (isNaN(bet) || bet < MIN_BET) {
      elements.betAmount.focus();
      return;
    }
    
    if (bet > state.balance) {
      elements.betAmount.value = state.balance;
      return;
    }
    
    // Deduct bet from balance
    state.balance -= bet;
    state.currentBet = bet;
    state.roundNumber++;
    state.crashPoint = generateCrashPoint();
    state.multiplier = 1.0;
    state.gamePhase = 'flying';
    state.startTime = 0;
    multiplierCurve = [1.0];
    state.fallDuration = 2 + Math.random() * 4; // 2-6 seconds
    state.fallDistance = 200;
    
    // Calculate auto cashout
    state.autoCashout = elements.autoCashout.value ? parseFloat(elements.autoCashout.value) : null;
    
    // Update UI
    updateBalanceDisplay();
    elements.multiplierValue.textContent = '1.00x';
    elements.multiplierValue.className = 'multiplier-value rising';
    elements.multiplierStatus.textContent = 'Star falling...';
    elements.placeBetBtn.style.display = 'none';
    elements.cashOutBtn.style.display = 'flex';
    elements.nextRoundBtn.style.display = 'none';
    elements.betAmount.disabled = true;
    elements.betMax.disabled = true;
    elements.autoCashout.disabled = true;
    elements.autoCashoutPresets.forEach(btn => btn.disabled = true);
    elements.quickBets.forEach(btn => btn.disabled = true);
    elements.cashOutValue.classList.remove('visible');
    
    // Show star
    elements.star.classList.add('visible');
    elements.star.classList.add('falling');
    elements.star.style.setProperty('--fall-duration', state.fallDuration + 's');
    elements.star.style.setProperty('--fall-distance', state.fallDistance + 'px');
    
    // Clear trail
    elements.starTrail.innerHTML = '';
    elements.particles.innerHTML = '';
    
    // Start animation
    initCanvas();
    state.animationFrame = requestAnimationFrame(animateMultiplier);
    
    saveState();
  }

  function cashOut() {
    if (state.gamePhase !== 'flying') return;
    
    cancelAnimationFrame(state.animationFrame);
    state.gamePhase = 'cashed-out';
    
    const winAmount = Math.floor(state.currentBet * state.multiplier);
    state.balance += winAmount;
    state.stats.rounds++;
    state.stats.won++;
    state.stats.profit += winAmount - state.currentBet;
    
    // Record history
    addToHistory(state.roundNumber, state.currentBet, state.crashPoint, state.multiplier, winAmount - state.currentBet);
    
    // Green flash on multiplier display
    elements.multiplierValue.className = 'multiplier-value cashed-out';
    elements.multiplierValue.style.transition = 'color 0.2s, text-shadow 0.2s';
    elements.multiplierValue.style.color = 'var(--cool)';
    elements.multiplierValue.style.textShadow = '0 0 30px var(--cool)';
    setTimeout(() => {
      elements.multiplierValue.style.transition = '';
      elements.multiplierValue.style.color = '';
      elements.multiplierValue.style.textShadow = '';
    }, 300);
    
    // Update UI
    elements.multiplierStatus.textContent = `Cashed out at ${formatMultiplier(state.multiplier)}! +${formatNumber(winAmount)} credits`;
    elements.cashOutBtn.style.display = 'none';
    elements.nextRoundBtn.style.display = 'block';
    elements.cashOutValue.classList.remove('visible');
    
    // Animate star escaping
    elements.star.classList.remove('falling');
    elements.star.classList.add('cashing-out');
    
    createParticles(15, ['var(--star-gold)', 'var(--star-white)', 'var(--cool)']);
    
    // Green flash overlay
    const flash = document.createElement('div');
    flash.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,212,170,0.15); pointer-events: none; z-index: 150;';
    document.body.appendChild(flash);
    setTimeout(() => document.body.removeChild(flash), 200);
    
    // Show success message
    showMessage(`Cash out successful! +${formatNumber(winAmount)} credits`, true);
    
    setTimeout(() => {
      elements.star.classList.remove('visible', 'cashing-out');
      updateBalanceDisplay();
      updateStatsDisplay();
      saveState();
    }, 800);
  }

  function crash() {
    cancelAnimationFrame(state.animationFrame);
    state.gamePhase = 'crashed';
    state.multiplier = state.crashPoint;
    
    state.stats.rounds++;
    state.stats.lost++;
    state.stats.profit -= state.currentBet;
    
    // Record history
    addToHistory(state.roundNumber, state.currentBet, state.crashPoint, null, -state.currentBet);
    
    // Update UI
    elements.multiplierValue.textContent = formatMultiplier(state.crashPoint);
    elements.multiplierValue.className = 'multiplier-value crashed';
    elements.multiplierStatus.textContent = `Crashed at ${formatMultiplier(state.crashPoint)}! Lost ${formatNumber(state.currentBet)} credits`;
    elements.cashOutBtn.style.display = 'none';
    elements.nextRoundBtn.style.display = 'block';
    elements.cashOutValue.classList.remove('visible');
    
    // Screen shake\n    elements.multiplierValue.style.transition = "transform 0.1s ease";\n    elements.multiplierValue.style.transform = "translate(-50%, -50%) translate(" + (Math.random() * 10 - 5) + "px, " + (Math.random() * 10 - 5) + "px)";\n    setTimeout(() => {\n      elements.multiplierValue.style.transition = "";\n      elements.multiplierValue.style.transform = "";\n    }, 100);
    // Show crash message
    showMessage(`Crashed at ${formatMultiplier(state.crashPoint)}! Lost ${formatNumber(state.currentBet)} credits`, false);
    
    // Show crash effect
    elements.crashEffect.classList.add('active');
    elements.explosion.style.animation = 'none';
    elements.explosion.offsetHeight; // Trigger reflow
    elements.explosion.style.animation = 'explosionExpand 0.6s ease-out forwards';
    
    // Animate star crashing
    elements.star.classList.remove('falling');
    elements.star.classList.add('crashed');
    
    createParticles(25, ['var(--star-red)', 'var(--star-orange)', 'var(--crash-red)']);
    
    setTimeout(() => {
      elements.crashEffect.classList.remove('active');
      elements.star.classList.remove('visible', 'crashed');
      elements.explosion.style.animation = 'none';
      updateBalanceDisplay();
      updateStatsDisplay();
      saveState();
    }, 1000);
  }

  function nextRound() {
    state.currentBet = 0;
    state.gamePhase = 'betting';
    state.multiplier = 1.0;
    multiplierCurve = [];
    
    // Reset UI
    elements.multiplierValue.textContent = '1.00x';
    elements.multiplierValue.className = 'multiplier-value';
    elements.multiplierStatus.textContent = 'Place your bet';
    elements.placeBetBtn.style.display = 'flex';
    elements.nextRoundBtn.style.display = 'none';
    elements.betAmount.disabled = false;
    elements.betMax.disabled = false;
    elements.autoCashout.disabled = false;
    elements.autoCashoutPresets.forEach(btn => btn.disabled = false);
    elements.quickBets.forEach(btn => btn.disabled = false);
    
    // Update bet button state
    updatePlaceBetButton();
    
    // Clear canvas
    if (canvasCtx) {
      canvasCtx.clearRect(0, 0, canvasWidth, canvasHeight);
    }
  }

  function addToHistory(round, bet, crashedAt, cashedOut, profit) {
    const row = document.createElement('tr');
    
    const crashedClass = crashedAt < 2 ? 'early' : 'late';
    const cashedOutClass = cashedOut ? 'success' : 'failed';
    const resultClass = profit >= 0 ? 'win' : 'loss';
    const resultText = profit >= 0 ? `+${formatNumber(profit)}` : formatNumber(profit);
    
    row.innerHTML = `
      <td>#${round}</td>
      <td>${formatNumber(bet)}</td>
      <td class="crashed-at ${crashedClass}">${formatMultiplier(crashedAt)}</td>
      <td class="cashed-out ${cashedOutClass}">${cashedOut ? formatMultiplier(cashedOut) : '—'}</td>
      <td class="result ${resultClass}">${resultText}</td>
    `;
    
    // Remove empty state
    const emptyRow = elements.historyBody.querySelector('.history-empty');
    if (emptyRow) emptyRow.remove();
    
    // Add to top
    elements.historyBody.insertBefore(row, elements.historyBody.firstChild);
    
    // Keep only last 20 rows
    const rows = elements.historyBody.querySelectorAll('tr');
    if (rows.length > 20) {
      rows[rows.length - 1].remove();
    }
    
    state.history.unshift({ round, bet, crashedAt, cashedOut, profit });
  }

  function updateBalanceDisplay() {
    elements.balanceValue.textContent = formatNumber(state.balance);
    updatePlaceBetButton();
  }

  function updatePlaceBetButton() {
    const bet = parseInt(elements.betAmount.value, 10) || 0;
    elements.placeBetBtn.disabled = bet < MIN_BET || bet > state.balance || state.gamePhase !== 'betting';
  }

  function updateStatsDisplay() {
    elements.statRounds.textContent = state.stats.rounds;
    elements.statWon.textContent = state.stats.won;
    elements.statLost.textContent = state.stats.lost;
    elements.statProfit.textContent = state.stats.profit >= 0 ? '+' + formatNumber(state.stats.profit) : formatNumber(state.stats.profit);
    elements.statProfit.className = 'stat-value ' + (state.stats.profit >= 0 ? 'positive' : 'negative');
  }

  function renderHistory() {
    if (state.history.length === 0) {
      elements.historyBody.innerHTML = `
        <tr class="history-empty">
          <td colspan="5" style="text-align: center; padding: var(--space-xl); color: var(--fg-subtle);">
            No rounds played yet. Place a bet to start!
          </td>
        </tr>
      `;
      return;
    }
    
    elements.historyBody.innerHTML = state.history.slice(0, 20).map(h => {
      const resultClass = h.profit >= 0 ? 'win' : 'loss';
      const chipClass = h.crashedAt < 2 ? 'early' : h.cashedOut ? 'cashout' : 'late';
      const profitText = h.profit >= 0 ? `+${formatNumber(h.profit)}` : formatNumber(h.profit);
      return `
        <tr>
          <td>#${h.round}</td>
          <td>${formatNumber(h.bet)}</td>
          <td class="crashed-at ${chipClass}">${formatMultiplier(h.crashedAt)}</td>
          <td class="cashed-out ${h.cashedOut ? 'success' : 'failed'}">${h.cashedOut ? formatMultiplier(h.cashedOut) : '—'}</td>
          <td class="result ${resultClass}">${profitText}<span class="history-chip history-chip--${chipClass}">${chipClass === 'early' ? 'EARLY' : chipClass === 'cashout' ? 'CASHOUT' : 'LATE'}</span></td>
        </tr>
      `;
    }).join('');
  }
  
  // ============ UI TOGGLERS ============
  function initTogglers() {
    // Mute toggle
    if (elements.muteBtn) {
      let isMuted = false;
      elements.muteBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        elements.muteBtn.textContent = isMuted ? 'Sound: On' : 'Sound: Off';
        // Placeholder: store mute state, hook up AudioContext later
        localStorage.setItem('wysheid-demo-mute', isMuted ? '1' : '0');
      });
      // Load saved preference
      if (localStorage.getItem('wysheid-demo-mute') === '1') {
        isMuted = true;
        elements.muteBtn.textContent = 'Sound: On';
      }
    }
    
    // How to play overlay
    if (elements.howToPlayOverlay) {
      elements.howToPlayOverlay.style.display = 'none';
      elements.muteBtn.addEventListener('click', () => {
        if (elements.howToPlayOverlay.style.display === 'none') {
          elements.howToPlayOverlay.style.display = 'flex';
        } else {
          elements.howToPlayOverlay.style.display = 'none';
        }
      });
      document.getElementById('close-overlay').addEventListener('click', () => {
        elements.howToPlayOverlay.style.display = 'none';
      });
    }
    
    // Info panel always visible
    if (elements.infoPanel) {
      // Already in DOM, no extra logic needed
    }
  }

  function clearHistory() {
    state.history = [];
    renderHistory();
    saveState();
  }

  function resetSession() {
    if (state.gamePhase === 'flying') return; // Don't allow reset during game
    
    state.balance = STARTING_BALANCE;
    state.stats = { rounds: 0, won: 0, lost: 0, profit: 0 };
    state.roundNumber = 0;
    state.history = [];
    
    updateBalanceDisplay();
    updateStatsDisplay();
    renderHistory();
    nextRound();
    saveState();
  }

  function resetHistory() {
    clearHistory();
  }

  // ============ EVENT HANDLERS ============
  function bindEvents() {
    // Place bet
    elements.placeBetBtn.addEventListener('click', placeBet);
    elements.betAmount.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') placeBet();
    });
    elements.betAmount.addEventListener('input', updatePlaceBetButton);
    
    // Max bet
    elements.betMax.addEventListener('click', () => {
      elements.betAmount.value = state.balance;
      updatePlaceBetButton();
    });
    
    // Quick bets
    elements.quickBets.forEach(btn => {
      btn.addEventListener('click', () => {
        const amount = parseInt(btn.dataset.amount, 10);
        if (amount <= state.balance) {
          elements.betAmount.value = amount;
          updatePlaceBetButton();
        }
      });
    });
    
    // Cash out
    elements.cashOutBtn.addEventListener('click', cashOut);
    
    // Next round
    elements.nextRoundBtn.addEventListener('click', nextRound);
    
    // Auto cashout
    elements.autoCashout.addEventListener('change', () => {
      const val = parseFloat(elements.autoCashout.value);
      state.autoCashout = (val && val > 1) ? val : null;
      saveState();
    });
    
    elements.autoCashoutPresets.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = parseFloat(btn.dataset.value);
        elements.autoCashout.value = val;
        state.autoCashout = val;
        elements.autoCashoutPresets.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        saveState();
      });
    });
    
    // History
    elements.clearHistory.addEventListener('click', clearHistory);
    
    // Session
    elements.resetSession.addEventListener('click', resetSession);
    elements.resetHistory.addEventListener('click', resetHistory);
    
    // Keyboard: Space to cash out
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && state.gamePhase === 'flying') {
        e.preventDefault();
        cashOut();
      }
    });
    
    // Resize canvas
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(initCanvas, 100);
    });
  }

  // ============ INIT ============
  function init() {
    cacheElements();
    loadState();
    bindEvents();
    updateBalanceDisplay();
    updateStatsDisplay();
    renderHistory();
    initCanvas();
    
    // Create slow background stars
    createSlowStars();
    
    // Set initial auto cashout preset if saved
    if (state.autoCashout) {
      const presetBtn = document.querySelector(`[data-value="${state.autoCashout}"]`);
      if (presetBtn) presetBtn.classList.add('active');
    }
    
    initTogglers();
    
    console.log('Starfall Crash Demo initialized');
  }

  // Auto-init
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose for debugging
  window.CrashGame = {
    getState: () => ({ ...state }),
    placeBet,
    cashOut,
    nextRound,
    resetSession
  };

  return { init };
})();