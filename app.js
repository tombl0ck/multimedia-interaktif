/* ==========================================================================
   APP STATE & INITIALIZATION
   ========================================================================== */
let soundEnabled = true;
let currentActivePage = 'home';

// Audio Context for offline Web Audio API sound synthesis (no external files needed)
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

// Sound Synthesis Functions
function playTone(freq, type, duration, delay = 0) {
  if (!soundEnabled) return;
  initAudio();
  
  setTimeout(() => {
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }, delay * 1000);
}

function playSelectSound() {
  playTone(600, 'sine', 0.08);
}

function playSuccessSound() {
  playTone(523.25, 'triangle', 0.1); // C5
  playTone(659.25, 'triangle', 0.15, 0.1); // E5
  playTone(783.99, 'triangle', 0.25, 0.2); // G5
}

function playWrongSound() {
  playTone(180, 'sawtooth', 0.3);
}

function playWinSound() {
  playTone(523.25, 'sine', 0.15, 0.0); // C5
  playTone(659.25, 'sine', 0.15, 0.1); // E5
  playTone(783.99, 'sine', 0.15, 0.2); // G5
  playTone(1046.50, 'sine', 0.4, 0.3); // C6
}

// Global Sound Button Handler
const soundBtn = document.getElementById('toggle-sound-btn');
soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    soundBtn.textContent = '🔊 Suara Aktif';
    soundBtn.classList.remove('sound-disabled');
    playSelectSound();
  } else {
    soundBtn.textContent = '🔇 Suara Mati';
    soundBtn.classList.add('sound-disabled');
  }
});

// Single Page Application Nav System
const navButtons = document.querySelectorAll('.nav-btn, .nav-trigger-btn');
const pages = document.querySelectorAll('.page');

function navigateTo(pageId) {
  // Save page state
  currentActivePage = pageId;
  
  // Update nav buttons selection
  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.getAttribute('data-target') === pageId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Toggle pages with animations
  pages.forEach(page => {
    if (page.id === pageId) {
      page.classList.add('active');
    } else {
      page.classList.remove('active');
    }
  });

  // Mascot message helper
  updateMascotSpeech(pageId);

  // Trigger page-specific initializations
  if (pageId === 'simulator') {
    startSimulator();
  } else {
    stopSimulator();
  }

  if (pageId === 'game') {
    initGame();
  }

  if (pageId === 'kuis') {
    initQuiz();
  }
}

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-target');
    playSelectSound();
    navigateTo(target);
  });
});

// Mascot updates speaking text on nav
const mascotBubble = document.getElementById('mascot-bubble-text');
function updateMascotSpeech(pageId) {
  if (!mascotBubble) return;
  const speeches = {
    home: "Hai! Aku Piko. Mau belajar sains wujud benda bersamaku? Klik 'Materi' atau 'Simulator' di atas ya!",
    materi: "Di sini kita belajar tentang sifat Zat Padat, Zat Cair, Zat Gas, dan perubahannya. Coba klik panah perubahan di bawah!",
    simulator: "Ini lab partikelku! Geser slider merah ke kanan untuk memanaskan dan lihat partikelnya berlarian!",
    game: "Bantuin aku dong! Benda-bendaku berantakan. Seret bendanya ke keranjang yang sesuai dengan wujudnya ya!",
    kuis: "Saatnya ujian kesaktian sainsmu! Jawab pertanyaan-pertanyaan ini untuk mendapatkan nilai 100!",
    petunjuk: "Halaman ini berisi tips cara menggunakan media ajar ini untuk Bapak/Ibu Guru di dalam kelas."
  };
  mascotBubble.textContent = speeches[pageId] || speeches.home;
}


/* ==========================================================================
   PAGE: MATERI - PHASE CHANGE DIAGRAM DATA & INTERACTION
   ========================================================================== */
const phaseData = {
  mencair: {
    name: "Mencair (Melting)",
    desc: "Perubahan wujud dari <strong>PADAT</strong> menjadi <strong>CAIR</strong> karena suhu panas. Benda menerima panas sehingga partikelnya merenggang.<br><br><strong>Contoh sehari-hari:</strong><br>• Es batu ditaruh di luar wadah mencair jadi air.<br>• Lilin meleleh saat dinyalakan apinya.<br>• Mentega dipanaskan di wajan panas.",
    icon: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <path d="M20,70 L80,70 L80,75 C80,80 75,85 70,85 L30,85 C25,85 20,80 20,75 Z" fill="#bae6fd" />
            <rect x="30" y="30" width="30" height="30" rx="4" fill="#a7f3d0" transform="rotate(10, 45, 45)" opacity="0.8"/>
            <path d="M40,55 C40,55 45,64 45,68 C45,71 42,73 40,73 C38,73 35,71 35,68 C35,64 40,55 40,55 Z" fill="#38bdf8" />
            <path d="M62,50 Q58,62 52,69" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" fill="none"/>
           </svg>`
  },
  membeku: {
    name: "Membeku (Freezing)",
    desc: "Perubahan wujud dari <strong>CAIR</strong> menjadi <strong>PADAT</strong> karena suhu dingin. Benda melepaskan panas sehingga partikelnya merapat kembali.<br><br><strong>Contoh sehari-hari:</strong><br>• Air dimasukkan ke dalam kulkas/freezer menjadi es batu.<br>• Cairan agar-agar panas mengeras setelah didinginkan.<br>• Pembuatan cokelat batang dari cokelat cair.",
    icon: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <rect x="25" y="25" width="50" height="50" rx="8" fill="#bae6fd" stroke="#0284c7" stroke-width="4" />
            <rect x="35" y="35" width="30" height="30" rx="4" fill="#ffffff" opacity="0.7" />
            <path d="M15,15 L25,25 M85,15 L75,25 M15,85 L25,75 M85,85 L75,75" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
           </svg>`
  },
  menguap: {
    name: "Menguap (Evaporating)",
    desc: "Perubahan wujud dari <strong>CAIR</strong> menjadi <strong>GAS</strong> karena dipanaskan. Benda menyerap panas sehingga partikelnya bergerak bebas dan terbang.<br><br><strong>Contoh sehari-hari:</strong><br>• Air direbus mendidih lama-lama habis berubah jadi uap.<br>• Jemuran pakaian basah mengering saat terkena matahari.<br>• Minyak wangi disemprotkan ke kulit perlahan menghilang.",
    icon: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <path d="M30,75 C30,80 34,84 40,84 L60,84 C66,84 70,80 70,75 L70,55 L30,55 Z" fill="#bae6fd" />
            <path d="M35,45 Q40,35 38,20" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" fill="none"/>
            <path d="M50,40 Q55,30 53,15" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" fill="none"/>
            <path d="M65,45 Q70,35 68,20" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" fill="none"/>
           </svg>`
  },
  mengembun: {
    name: "Mengembun (Condensing)",
    desc: "Perubahan wujud dari <strong>GAS</strong> menjadi <strong>CAIR</strong> karena pelepasan panas (didinginkan). Gas berubah kembali merapat menjadi cairan.<br><br><strong>Contoh sehari-hari:</strong><br>• Terbentuknya embun air di luar permukaan gelas yang diisi air es.<br>• Daun-daun basah di luar rumah pada pagi hari meskipun malamnya tidak hujan.<br>• Kaca mobil bagian dalam menjadi basah saat hujan.",
    icon: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <path d="M20,60 C20,45 35,40 50,40 C65,40 80,45 80,60 Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="3" />
            <path d="M35,68 C35,68 39,74 39,77 C39,79 37,81 35,81 C33,81 31,79 31,77 C31,74 35,68 35,68 Z" fill="#0284c7" />
            <path d="M55,65 C55,65 59,71 59,74 C55,76 57,78 55,78 C53,78 51,76 51,74 C51,71 55,65 55,65 Z" fill="#0284c7" />
            <path d="M68,70 C68,70 72,76 72,79 C72,81 70,83 68,83 C66,83 64,81 64,79 C64,76 68,70 68,70 Z" fill="#0284c7" />
           </svg>`
  },
  menyublim: {
    name: "Menyublim (Sublimating)",
    desc: "Perubahan wujud langsung dari <strong>PADAT</strong> menjadi <strong>GAS</strong> tanpa menjadi cair terlebih dahulu. Terjadi karena zat menyerap panas.<br><br><strong>Contoh sehari-hari:</strong><br>• Kapur barus (kamper) ditaruh di lemari pakaian, lama-kelamaan mengecil dan habis menjadi gas bau wangi.<br>• Es kering (Dry Ice) di ruangan terbuka langsung berubah jadi asap putih.",
    icon: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <rect x="25" y="60" width="30" height="25" rx="4" fill="#a8a29e" />
            <path d="M65,25 Q70,40 65,55 M75,20 Q80,35 75,50" stroke="#d8b4fe" stroke-width="4" stroke-linecap="round" fill="none"/>
            <circle cx="68" cy="15" r="3" fill="#a78bfa" />
            <circle cx="78" cy="10" r="3" fill="#a78bfa" />
           </svg>`
  },
  mengkristal: {
    name: "Mengkristal / Deposisi (Depositing)",
    desc: "Perubahan wujud langsung dari <strong>GAS</strong> menjadi <strong>PADAT</strong> karena pelepasan energi panas (pendinginan ekstrim).<br><br><strong>Contoh sehari-hari:</strong><br>• Terbentuknya salju (padat) dari uap air di langit yang dingin.<br>• Pembuatan garam tradisional (uap air asin mengkristal jadi butiran garam).<br>• Terbentuknya jelaga hitam di cerobong pembuangan asap dapur kayu.",
    icon: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <!-- Snowflake representing crystalizing -->
            <path d="M50,15 L50,85 M15,50 L85,50 M25,25 L75,75 M25,75 L75,25" stroke="#0ea5e9" stroke-width="6" stroke-linecap="round"/>
            <path d="M50,30 L40,40 M50,30 L60,40 M50,70 L40,60 M50,70 L60,60 M30,50 L40,40 M30,50 L40,60 M70,50 L60,40 M70,50 L60,60" stroke="#0ea5e9" stroke-width="4" stroke-linecap="round" fill="none"/>
           </svg>`
  }
};

const phaseButtons = document.querySelectorAll('.arrow-btn');
const detailBox = document.getElementById('detail-phase-box');
const detailName = document.getElementById('detail-phase-name');
const detailDesc = document.getElementById('detail-phase-desc');
const detailIcon = document.getElementById('detail-phase-icon');

// Diagram nodes to highlight
const nodePadat = document.getElementById('node-padat');
const nodeCair = document.getElementById('node-cair');
const nodeGas = document.getElementById('node-gas');

phaseButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const phaseKey = btn.getAttribute('data-phase');
    const data = phaseData[phaseKey];
    
    playSelectSound();
    
    // Toggle active classes on arrow buttons
    phaseButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Pop and display phase details
    detailName.textContent = data.name;
    detailDesc.innerHTML = data.desc;
    detailIcon.innerHTML = data.icon;
    detailBox.classList.remove('hidden');

    // Highlight source and target nodes based on process
    resetNodeHighlights();
    highlightNodesForPhase(phaseKey);
  });
});

function resetNodeHighlights() {
  nodePadat.classList.remove('active-node');
  nodeCair.classList.remove('active-node');
  nodeGas.classList.remove('active-node');
  nodePadat.style.borderColor = 'var(--color-solid)';
  nodeCair.style.borderColor = 'var(--color-liquid)';
  nodeGas.style.borderColor = 'var(--color-gas)';
}

function highlightNodesForPhase(phaseKey) {
  if (phaseKey === 'mencair' || phaseKey === 'membeku') {
    nodePadat.classList.add('active-node');
    nodeCair.classList.add('active-node');
    nodePadat.style.borderColor = '#10b981'; // Green highlights
    nodeCair.style.borderColor = '#10b981';
  } else if (phaseKey === 'menguap' || phaseKey === 'mengembun') {
    nodeCair.classList.add('active-node');
    nodeGas.classList.add('active-node');
    nodeCair.style.borderColor = '#10b981';
    nodeGas.style.borderColor = '#10b981';
  } else if (phaseKey === 'menyublim' || phaseKey === 'mengkristal') {
    nodePadat.classList.add('active-node');
    nodeGas.classList.add('active-node');
    nodePadat.style.borderColor = '#10b981';
    nodeGas.style.borderColor = '#10b981';
  }
}


/* ==========================================================================
   PAGE: SIMULATOR - MOLECULAR PARTICLE INTERACTIVE ENGINE
   ========================================================================== */
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
const tempSlider = document.getElementById('temp-slider');
const tempValueLabel = document.getElementById('temp-value');
const stateButtons = document.querySelectorAll('.sim-state-btn');

const simTitle = document.getElementById('sim-info-title');
const simDesc = document.getElementById('sim-info-desc');
const statSusunan = document.getElementById('stat-susunan');
const statGerak = document.getElementById('stat-gerak');

let simState = 'padat'; // 'padat', 'cair', 'gas'
let particles = [];
let animFrameId = null;
const PARTICLE_COUNT = 64;

class Particle {
  constructor(x, y, fixedX, fixedY) {
    this.x = x;
    this.y = y;
    this.fixedX = fixedX; // Fixed grid coordinate for solids
    this.fixedY = fixedY;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.radius = 11;
  }

  update(temp, state) {
    const speedMultiplier = temp / 25; // Heat increases speed
    
    if (state === 'padat') {
      // Solid: Particles vibrate around fixed grid coordinates
      const maxVibration = 1 + (temp / 15);
      this.x = this.fixedX + (Math.sin(Date.now() * 0.05 + this.fixedY) * (Math.random() * maxVibration));
      this.y = this.fixedY + (Math.cos(Date.now() * 0.05 + this.fixedX) * (Math.random() * maxVibration));
    } 
    else if (state === 'cair') {
      // Liquid: Particles stay grouped near the bottom but flow/slide
      this.vx += (Math.random() - 0.5) * 0.4 * speedMultiplier;
      this.vy += (Math.random() - 0.5) * 0.4 * speedMultiplier;
      
      // Keep velocity controlled
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      const maxSpeed = 1.5 + (temp / 20);
      if (speed > maxSpeed) {
        this.vx = (this.vx / speed) * maxSpeed;
        this.vy = (this.vy / speed) * maxSpeed;
      }
      
      this.x += this.vx;
      this.y += this.vy;

      // Apply simple container bottom constraint & gravity pulling them down
      this.vy += 0.08; // Weak gravity
      
      const padding = 15;
      // Bottom boundary
      if (this.y > canvas.height - padding - this.radius) {
        this.y = canvas.height - padding - this.radius;
        this.vy *= -0.2; // Dampen bouncing
      }
      // Top boundary (forbid going above halfway unless hot)
      const liquidCeiling = canvas.height * 0.5 - (temp * 0.8);
      if (this.y < liquidCeiling + this.radius) {
        this.y = liquidCeiling + this.radius;
        this.vy *= -0.5;
      }
      // Left/Right boundaries
      if (this.x < padding + this.radius) {
        this.x = padding + this.radius;
        this.vx *= -0.5;
      }
      if (this.x > canvas.width - padding - this.radius) {
        this.x = canvas.width - padding - this.radius;
        this.vx *= -0.5;
      }
      
      // Simple particle cohesion (keep them somewhat lumped together)
      particles.forEach(other => {
        if (other === this) return;
        const dx = other.x - this.x;
        const dy = other.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < this.radius * 2 && dist > 0) {
          // Push away slightly to prevent overlap
          this.x -= (dx / dist) * 0.5;
          this.y -= (dy / dist) * 0.5;
        }
      });
    } 
    else if (state === 'gas') {
      // Gas: Highly energetic particles flying around, filling space
      const gasSpeedMultiplier = 1 + (temp / 15);
      
      this.x += this.vx * gasSpeedMultiplier;
      this.y += this.vy * gasSpeedMultiplier;

      const padding = 12;
      // Bounce off walls
      if (this.x < padding + this.radius) {
        this.x = padding + this.radius;
        this.vx *= -1;
      }
      if (this.x > canvas.width - padding - this.radius) {
        this.x = canvas.width - padding - this.radius;
        this.vx *= -1;
      }
      if (this.y < padding + this.radius) {
        this.y = padding + this.radius;
        this.vy *= -1;
      }
      if (this.y > canvas.height - padding - this.radius) {
        this.y = canvas.height - padding - this.radius;
        this.vy *= -1;
      }
    }
  }

  draw(state) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    
    // Choose color gradient based on state
    let grad = ctx.createRadialGradient(this.x - 3, this.y - 3, 2, this.x, this.y, this.radius);
    if (state === 'padat') {
      grad.addColorStop(0, '#fca5a5');
      grad.addColorStop(1, '#e11d48');
    } else if (state === 'cair') {
      grad.addColorStop(0, '#7dd3fc');
      grad.addColorStop(1, '#0284c7');
    } else {
      grad.addColorStop(0, '#ddd6fe');
      grad.addColorStop(1, '#7c3aed');
    }
    
    ctx.fillStyle = grad;
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.fill();
    ctx.closePath();
    ctx.shadowBlur = 0; // reset
  }
}

// Generate starting coordinates for particles
function setupParticles() {
  particles = [];
  
  // Create grid coordinates for solids
  const cols = 8;
  const rows = 8;
  const gridSpacing = 26;
  const startX = (canvas.width - (cols * gridSpacing)) / 2;
  const startY = (canvas.height - (rows * gridSpacing)) / 2;
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fx = startX + c * gridSpacing;
      const fy = startY + r * gridSpacing;
      // Randomized initial coordinates, but solid will lock to fx, fy
      const rx = fx + (Math.random() - 0.5) * 10;
      const ry = fy + (Math.random() - 0.5) * 10;
      
      const p = new Particle(rx, ry, fx, fy);
      
      // For gas, assign random initial velocities
      p.vx = (Math.random() - 0.5) * 4;
      p.vy = (Math.random() - 0.5) * 4;
      
      particles.push(p);
    }
  }
}

// Simulator Update Loop
function updateSimulator() {
  const temp = parseInt(tempSlider.value);
  tempValueLabel.textContent = temp + "°C";
  
  // Set slider color temperature indicator
  if (temp < 30) {
    tempValueLabel.style.color = '#38bdf8'; // Cold Blue
  } else if (temp < 75) {
    tempValueLabel.style.color = '#f59e0b'; // Warm Amber
  } else {
    tempValueLabel.style.color = '#ef4444'; // Hot Red
  }

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw glass jar container
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Update and draw each particle
  particles.forEach(p => {
    p.update(temp, simState);
    p.draw(simState);
  });

  animFrameId = requestAnimationFrame(updateSimulator);
}

function startSimulator() {
  if (animFrameId) return;
  setupParticles();
  animFrameId = requestAnimationFrame(updateSimulator);
}

function stopSimulator() {
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }
}

// State Button click listeners in Simulator
stateButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetState = btn.getAttribute('data-state');
    simState = targetState;
    playSelectSound();
    
    stateButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Update explanations & defaults based on selected state
    if (targetState === 'padat') {
      tempSlider.value = 10;
      simTitle.textContent = "Keadaan Partikel Zat Padat";
      simDesc.textContent = "Partikel zat padat saling menempel sangat rapat, berbaris rapi, dan hanya bergetar sedikit di tempatnya. Karena inilah zat padat memiliki bentuk yang tetap dan keras.";
      statSusunan.textContent = "Sangat Rapat";
      statGerak.textContent = "Bergetar saja";
      // Lock particles to grids
      setupParticles();
    } 
    else if (targetState === 'cair') {
      tempSlider.value = 45;
      simTitle.textContent = "Keadaan Partikel Zat Cair";
      simDesc.textContent = "Partikel zat cair berdekatan tetapi tidak serapat zat padat. Susunannya tidak teratur sehingga partikelnya dapat bergerak bebas, meluncur, dan bergantian posisi. Ini sebabnya zat cair mengalir mengikuti wadahnya.";
      statSusunan.textContent = "Agak Renggang";
      statGerak.textContent = "Mengalir & Bebas";
    } 
    else if (targetState === 'gas') {
      tempSlider.value = 90;
      simTitle.textContent = "Keadaan Partikel Zat Gas";
      simDesc.textContent = "Partikel zat gas letaknya sangat berjauhan satu sama lain. Gaya tarik antarpartikelnya sangat lemah sehingga mereka bergerak sangat cepat ke segala arah dan memenuhi ruangan wadah.";
      statSusunan.textContent = "Sangat Renggang";
      statGerak.textContent = "Sangat Bebas";
    }
  });
});

// Sync slider movements to auto-trigger state changes
tempSlider.addEventListener('input', () => {
  const val = parseInt(tempSlider.value);
  
  if (val < 30 && simState !== 'padat') {
    simState = 'padat';
    updateSimStateButtons('padat');
  } else if (val >= 30 && val < 75 && simState !== 'cair') {
    simState = 'cair';
    updateSimStateButtons('cair');
  } else if (val >= 75 && simState !== 'gas') {
    simState = 'gas';
    updateSimStateButtons('gas');
  }
});

function updateSimStateButtons(state) {
  stateButtons.forEach(btn => {
    if (btn.getAttribute('data-state') === state) {
      btn.classList.add('active');
      btn.click(); // Trigger description change
    } else {
      btn.classList.remove('active');
    }
  });
}


/* ==========================================================================
   PAGE: GAME - DRAG & DROP CLASSIFICATION GAME
   ========================================================================== */
const gameItemsData = [
  { id: 'buku', name: 'Buku Tulis', state: 'padat', icon: `<img class="drag-item-icon" src="assets/buku.png" alt="Buku Tulis">` },
  { id: 'batu', name: 'Batu Kali', state: 'padat', icon: `<img class="drag-item-icon" src="assets/batu.png" alt="Batu Kali">` },
  { id: 'es', name: 'Es Batu', state: 'padat', icon: `<img class="drag-item-icon" src="assets/solid.png" alt="Es Batu">` },
  
  { id: 'air', name: 'Air Kelapa', state: 'cair', icon: `<img class="drag-item-icon" src="assets/kelapa.png" alt="Air Kelapa">` },
  { id: 'minyak', name: 'Minyak Goreng', state: 'cair', icon: `<img class="drag-item-icon" src="assets/minyak.png" alt="Minyak Goreng">` },
  { id: 'susu', name: 'Susu Segar', state: 'cair', icon: `<img class="drag-item-icon" src="assets/susu.png" alt="Susu Segar">` },
  
  { id: 'balon', name: 'Gas Balon', state: 'gas', icon: `<img class="drag-item-icon" src="assets/gas.png" alt="Gas Balon">` },
  { id: 'asap', name: 'Asap Pabrik', state: 'gas', icon: `<img class="drag-item-icon" src="assets/asap.png" alt="Asap Pabrik">` },
  { id: 'uap', name: 'Uap Teko', state: 'gas', icon: `<img class="drag-item-icon" src="assets/teko.png" alt="Uap Teko">` }
];

let sortedScore = 0;
const totalGameItems = gameItemsData.length;

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function initGame() {
  sortedScore = 0;
  document.getElementById('game-score').textContent = `0 / ${totalGameItems}`;
  document.getElementById('game-finished-screen').classList.remove('active');
  document.getElementById('game-play-area').style.display = 'flex';
  
  // Clear containers
  document.getElementById('container-padat').innerHTML = '';
  document.getElementById('container-cair').innerHTML = '';
  document.getElementById('container-gas').innerHTML = '';
  
  const pool = document.getElementById('drag-items-pool');
  pool.innerHTML = '';

  // Shuffle and generate draggable items
  const shuffledItems = shuffleArray([...gameItemsData]);
  shuffledItems.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'drag-item';
    itemEl.id = `drag-${item.id}`;
    itemEl.draggable = true;
    itemEl.setAttribute('data-state', item.state);
    
    // Add item graphic & label
    itemEl.innerHTML = `${item.icon}<span>${item.name}</span>`;
    
    // HTML5 Drag Event Listeners
    itemEl.addEventListener('dragstart', dragStart);
    itemEl.addEventListener('dragend', dragEnd);
    
    pool.appendChild(itemEl);
  });
}

// Drag & Drop event handlers
let draggedItem = null;

function dragStart(e) {
  draggedItem = this;
  this.style.opacity = '0.5';
  e.dataTransfer.setData('text/plain', this.id);
  
  // Make drag sound
  playTone(350, 'triangle', 0.05);
}

function dragEnd() {
  this.style.opacity = '1';
  draggedItem = null;
}

const dropZones = document.querySelectorAll('.drop-zone');

dropZones.forEach(zone => {
  zone.addEventListener('dragover', function(e) {
    e.preventDefault();
    this.classList.add('drag-over');
  });

  zone.addEventListener('dragleave', function() {
    this.classList.remove('drag-over');
  });

  zone.addEventListener('drop', function(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    const itemId = e.dataTransfer.getData('text');
    const itemEl = document.getElementById(itemId);
    
    if (!itemEl) return;
    
    const itemState = itemEl.getAttribute('data-state');
    const zoneAcceptState = this.getAttribute('data-accept');

    if (itemState === zoneAcceptState) {
      // Correct drop!
      const targetContainer = this.querySelector('.drop-items-container');
      
      // Remove standard drag handlers
      itemEl.draggable = false;
      itemEl.removeEventListener('dragstart', dragStart);
      
      // Move element to the bucket
      targetContainer.appendChild(itemEl);
      
      sortedScore++;
      document.getElementById('game-score').textContent = `${sortedScore} / ${totalGameItems}`;
      
      playSuccessSound();
      
      // Flash green feedback
      this.style.backgroundColor = '#d1fae5';
      setTimeout(() => { this.style.backgroundColor = 'var(--white)'; }, 300);

      // Check if game complete
      if (sortedScore === totalGameItems) {
        setTimeout(showGameFinished, 600);
      }
    } else {
      // Wrong drop!
      playWrongSound();
      
      // Flash red feedback
      this.style.backgroundColor = '#fee2e2';
      setTimeout(() => { this.style.backgroundColor = 'var(--white)'; }, 400);

      // Shake animation
      itemEl.style.transform = 'translateX(-10px)';
      setTimeout(() => { itemEl.style.transform = 'translateX(10px)'; }, 100);
      setTimeout(() => { itemEl.style.transform = 'none'; }, 200);
    }
  });
});

function showGameFinished() {
  playWinSound();
  document.getElementById('game-play-area').style.display = 'none';
  document.getElementById('game-finished-screen').classList.add('active');
}

// Reset Game Button
document.getElementById('btn-reset-game').addEventListener('click', () => {
  playSelectSound();
  initGame();
});
document.getElementById('btn-replay-game').addEventListener('click', () => {
  playSelectSound();
  initGame();
});


/* ==========================================================================
   PAGE: KUIS - 5 QUESTIONS EVALUATION ENGINE
   ========================================================================== */
const quizQuestions = [
  {
    question: "Boni menaruh es batu di piring terbuka. Lama-kelamaan es itu mencair menjadi air. Peristiwa perubahan wujud ini disebut...",
    options: [
      { text: "Membeku", correct: false },
      { text: "Mencair", correct: true },
      { text: "Menguap", correct: false },
      { text: "Mengembun", correct: false }
    ]
  },
  {
    question: "Manakah pernyataan di bawah ini yang merupakan ciri-ciri dari zat cair?",
    options: [
      { text: "Bentuk dan volumenya selalu tetap", correct: false },
      { text: "Bentuknya tetap, tetapi volumenya berubah-ubah", correct: false },
      { text: "Bentuknya berubah mengikuti wadahnya, volumenya tetap", correct: true },
      { text: "Ukurannya bisa ditekan hingga menjadi sangat kecil sekali", correct: false }
    ]
  },
  {
    question: "Di pagi hari yang cerah, kamu melihat dedaunan di depan rumah basah berembun padahal semalam tidak hujan. Embun ini terbentuk karena udara mengalami...",
    options: [
      { text: "Membeku", correct: false },
      { text: "Menguap", correct: false },
      { text: "Mengembun", correct: true },
      { text: "Menyublim", correct: false }
    ]
  },
  {
    question: "Ibu meletakkan kapur barus (kamper) wangi di dalam lemari pakaian. Setelah sebulan, kapur barus tersebut mengecil dan akhirnya habis. Peristiwa ini adalah contoh...",
    options: [
      { text: "Mengkristal", correct: false },
      { text: "Menyublim", correct: true },
      { text: "Menguap", correct: false },
      { text: "Mencair", correct: false }
    ]
  },
  {
    question: "Batu bata dan kayu balok diletakkan di ember, lalu dipindahkan ke dalam baskom. Bentuk kedua benda tersebut tidak berubah karena keduanya merupakan...",
    options: [
      { text: "Zat padat yang memiliki bentuk tetap", correct: true },
      { text: "Zat cair yang mengalir perlahan", correct: false },
      { text: "Zat gas yang mengisi seluruh wadah", correct: false },
      { text: "Zat yang mudah mencair di ruangan terbuka", correct: false }
    ]
  }
];

let currentQuestionIdx = 0;
let quizScore = 0;

function initQuiz() {
  currentQuestionIdx = 0;
  quizScore = 0;
  document.getElementById('quiz-results-screen').classList.remove('active');
  document.getElementById('quiz-question-card').style.display = 'block';
  document.getElementById('quiz-progress').style.width = '0%';
  loadQuestion();
}

function loadQuestion() {
  const qData = quizQuestions[currentQuestionIdx];
  
  // Progress Bar
  const progPercent = (currentQuestionIdx / quizQuestions.length) * 100;
  document.getElementById('quiz-progress').style.width = `${progPercent}%`;

  // Update text elements
  document.getElementById('quiz-question-number').textContent = `Pertanyaan ${currentQuestionIdx + 1} dari ${quizQuestions.length}`;
  document.getElementById('quiz-question-text').textContent = qData.question;
  
  const optionsContainer = document.getElementById('quiz-options-container');
  optionsContainer.innerHTML = '';
  
  const optionLetters = ['A', 'B', 'C', 'D'];
  
  qData.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option-btn';
    btn.innerHTML = `<span class="quiz-option-letter">${optionLetters[idx]}</span> <span>${opt.text}</span>`;
    
    btn.addEventListener('click', () => {
      handleOptionSelection(btn, opt.correct);
    });
    
    optionsContainer.appendChild(btn);
  });
}

function handleOptionSelection(selectedBtn, isCorrect) {
  const optionsContainer = document.getElementById('quiz-options-container');
  const buttons = optionsContainer.querySelectorAll('.quiz-option-btn');
  
  // Disable all buttons to prevent double clicking
  buttons.forEach(btn => btn.disabled = true);
  
  if (isCorrect) {
    selectedBtn.classList.add('correct');
    quizScore += 20; // 5 questions * 20 points = 100 max
    playSuccessSound();
  } else {
    selectedBtn.classList.add('wrong');
    playWrongSound();
    
    // Highlight the correct one
    buttons.forEach((btn, idx) => {
      const isBtnCorrect = quizQuestions[currentQuestionIdx].options[idx].correct;
      if (isBtnCorrect) {
        btn.classList.add('correct');
      }
    });
  }

  // Load next question after 1.8 seconds delay
  setTimeout(() => {
    currentQuestionIdx++;
    if (currentQuestionIdx < quizQuestions.length) {
      loadQuestion();
    } else {
      showQuizResults();
    }
  }, 1800);
}

function showQuizResults() {
  document.getElementById('quiz-progress').style.width = '100%';
  document.getElementById('quiz-question-card').style.display = 'none';
  
  const resultsCard = document.getElementById('quiz-results-screen');
  resultsCard.classList.add('active');
  
  const finalScoreEl = document.getElementById('quiz-final-score');
  finalScoreEl.textContent = quizScore;

  const evalTitle = document.getElementById('quiz-evaluation-title');
  const evalDesc = document.getElementById('quiz-evaluation-desc');

  if (quizScore === 100) {
    playWinSound();
    evalTitle.textContent = "Luar Biasa! Sempurna! 🌟";
    evalDesc.textContent = "Kamu menjawab semua pertanyaan dengan benar! Kamu benar-benar juara sains cilik!";
  } else if (quizScore >= 60) {
    playTone(523.25, 'sine', 0.2, 0); // Friendly sound
    playTone(659.25, 'sine', 0.3, 0.15);
    evalTitle.textContent = "Bagus Sekali! 👍";
    evalDesc.textContent = `Kamu mendapatkan skor ${quizScore}. Sedikit lagi nilai sempurna. Ayo coba lagi!`;
  } else {
    playWrongSound();
    evalTitle.textContent = "Tetap Semangat! 💪";
    evalDesc.textContent = `Kamu mendapatkan skor ${quizScore}. Jangan berkecil hati, mari ulangi belajar materi dan coba kuis lagi!`;
  }
}

// Restart Quiz Button
document.getElementById('btn-restart-quiz').addEventListener('click', () => {
  playSelectSound();
  initQuiz();
});


/* ==========================================================================
   APP INITIALIZATION ON PAGE LOAD
   ========================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  // Default load: Home
  navigateTo('home');

  // Trigger phase change initial diagram choice
  const mencairBtn = document.getElementById('btn-mencair');
  if (mencairBtn) mencairBtn.click();
});
