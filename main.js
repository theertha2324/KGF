// Sparks Canvas Animation
const canvas = document.getElementById('sparks-canvas');
const ctx = canvas.getContext('2d');

let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class SparkParticle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = canvas.height + Math.random() * 100;
    this.size = Math.random() * 2 + 1;
    this.speedY = Math.random() * -1.5 - 0.5;
    this.speedX = Math.random() * 1 - 0.5;
    this.alpha = Math.random() * 0.8 + 0.2;
    this.decay = Math.random() * 0.005 + 0.002;
  }

  update() {
    this.y += this.speedY;
    this.x += this.speedX;
    this.alpha -= this.decay;
    if (this.alpha <= 0) {
      this.alpha = Math.random() * 0.8 + 0.2;
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + Math.random() * 100;
      this.speedY = Math.random() * -1.5 - 0.5;
    }
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = '#d4af37';
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#d4af37';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function initSparks() {
  particles = [];
  const count = Math.min(Math.floor(window.innerWidth / 15), 80);
  for (let i = 0; i < count; i++) {
    particles.push(new SparkParticle());
  }
}

function animateSparks() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animateSparks);
}

initSparks();
animateSparks();

// Background Music Toggle
const musicToggle = document.getElementById('bg-music-toggle');
const bgMusic = document.getElementById('bg-music');
let isPlaying = false;
let audioCtx = null;
let synthInterval = null;

function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playDrumHit(beat) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  // Heavy low sub impact
  osc.frequency.setValueAtTime(90, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
  
  gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
  
  osc.start();
  osc.stop(audioCtx.currentTime + 0.45);
  
  // Heavy metallic clang on 2nd and 6th beats
  if (beat % 8 === 2 || beat % 8 === 6) {
    playMetallicClang();
  }
}

function playMetallicClang() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(440, audioCtx.currentTime);
  
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, audioCtx.currentTime);
  filter.Q.setValueAtTime(5, audioCtx.currentTime);
  
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
  
  osc.start();
  osc.stop(audioCtx.currentTime + 0.35);
}

function playSynthNote(freq, duration) {
  if (!audioCtx) return;
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(freq, audioCtx.currentTime);
  
  osc2.type = 'sawtooth';
  osc2.frequency.setValueAtTime(freq + 2, audioCtx.currentTime); // Chorus effect
  
  gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  
  osc1.start();
  osc2.start();
  
  osc1.stop(audioCtx.currentTime + duration);
  osc2.stop(audioCtx.currentTime + duration);
}

function startSynthesizedTheme() {
  initAudioContext();
  let beatCount = 0;
  
  // Signature KGF dramatic riff: A2 (55Hz), C3 (130Hz), D3 (146Hz), E3 (164Hz)
  const notes = [
    55, 55, 65, 55, // A2, A2, C3, A2
    73, 55, 82, 73  // D3, A2, E3, D3
  ];

  synthInterval = setInterval(() => {
    // Drum impact beat
    playDrumHit(beatCount);
    
    // Bass note melody
    const currentNoteIndex = beatCount % notes.length;
    const freq = notes[currentNoteIndex];
    
    // Play notes in a heavy industrial rhythm
    if (beatCount % 2 === 0) {
      playSynthNote(freq, 0.45);
    } else {
      // Shorter bridge note
      playSynthNote(freq * 1.5, 0.2);
    }
    
    beatCount++;
  }, 400);
}

function stopSynthesizedTheme() {
  if (synthInterval) {
    clearInterval(synthInterval);
    synthInterval = null;
  }
}

musicToggle.addEventListener('click', () => {
  initAudioContext();
  if (isPlaying) {
    bgMusic.pause();
    stopSynthesizedTheme();
    musicToggle.querySelector('span').innerText = 'PLAY THEME';
    musicToggle.classList.remove('playing');
    isPlaying = false;
  } else {
    // Start synthesized metal theme
    startSynthesizedTheme();
    
    // Also try playing background MP3
    bgMusic.play().then(() => {
      musicToggle.querySelector('span').innerText = 'PAUSE THEME';
      musicToggle.classList.add('playing');
      isPlaying = true;
    }).catch(err => {
      console.warn('Autoplay prevented or music file blocked. Running synthesized mode.', err);
      musicToggle.querySelector('span').innerText = 'PAUSE THEME';
      musicToggle.classList.add('playing');
      isPlaying = true;
    });
  }
});

// Dialogue Soundboard & Speech Synthesis
const quoteCards = document.querySelectorAll('.quote-card');
const speechIndicator = document.getElementById('speech-indicator');
const speechText = document.getElementById('speech-text');

const dialogueVoices = {
  violence: "Violence... Violence... Violence! I don't like it. I avoid. But, Violence likes me! I can't avoid!",
  bad: "If you think you are bad... I am your dad!",
  gang: "Gangsters come with a gang... A monster comes alone!",
  promise: "Duniya me sabse bada yodha maa hoti hai!"
};

let currentUtterance = null;

quoteCards.forEach(card => {
  card.addEventListener('click', () => {
    const dialogueKey = card.getAttribute('data-dialogue');
    const text = dialogueVoices[dialogueKey];

    // Screen Shake effect
    document.body.classList.add('shake');
    setTimeout(() => {
      document.body.classList.remove('shake');
    }, 500);

    // Speak Dialogue
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // Dramatic, slow pacing
      utterance.pitch = 0.8; // Deep voice
      
      // Try to find a male Indian or generic English deep voice
      const voices = window.speechSynthesis.getVoices();
      const idealVoice = voices.find(voice => 
        (voice.lang.includes('en-IN') || voice.lang.includes('en-GB')) && voice.name.toLowerCase().includes('male')
      ) || voices.find(voice => voice.lang.includes('en-IN')) || voices[0];
      
      if (idealVoice) {
        utterance.voice = idealVoice;
      }

      utterance.onstart = () => {
        speechText.innerText = `Declaring: "${text.substring(0, 30)}..."`;
        speechIndicator.classList.remove('hidden');
      };

      utterance.onend = () => {
        speechIndicator.classList.add('hidden');
      };

      utterance.onerror = () => {
        speechIndicator.classList.add('hidden');
      };

      window.speechSynthesis.speak(utterance);
    } else {
      // Speech synthesis fallback
      speechText.innerText = `Echo: "${text}"`;
      speechIndicator.classList.remove('hidden');
      setTimeout(() => {
        speechIndicator.classList.add('hidden');
      }, 3000);
    }
  });
});

// Narachi Gold Mine Clicker Game
const goldNugget = document.getElementById('gold-nugget');
const goldCounter = document.getElementById('gold-counter');
const rockyRank = document.getElementById('rocky-rank');
const gameMessage = document.getElementById('game-message');
const heroStatus = document.getElementById('hero-status');

let goldMined = 0.00;

const ranks = [
  { limit: 0, title: "Bombay Street Fighter", msg: "Just starting... Rule the streets of Bombay!" },
  { limit: 10, title: "Garuda's Slayer", msg: "You entered Narachi and decapitated Garuda! The miners look up to you!" },
  { limit: 50, title: "Ruler of Narachi", msg: "Narachi is your fortress. Gold extraction is peak. Local gangs fear your name." },
  { limit: 150, title: "CEO of India", msg: "Ramika Sen is sweating. You control the nation's gold supply. You are the CEO of India!" },
  { limit: 500, title: "Universal Gold Emperor", msg: "The empire is global! Sinking with all KGF's gold stash to remain immortal." }
];

function updateGame() {
  goldCounter.innerText = goldMined.toFixed(2);
  
  // Find current rank
  let currentRank = ranks[0];
  for (let i = 0; i < ranks.length; i++) {
    if (goldMined >= ranks[i].limit) {
      currentRank = ranks[i];
    }
  }

  // Update rank display
  if (rockyRank.innerText !== currentRank.title) {
    rockyRank.innerText = currentRank.title;
    heroStatus.innerText = currentRank.title;
    gameMessage.innerText = currentRank.msg;
    
    // Level up visual effect
    rockyRank.style.color = '#ffffff';
    setTimeout(() => {
      rockyRank.style.color = 'var(--kgf-gold)';
    }, 500);
  }
}

goldNugget.addEventListener('click', (e) => {
  // Increase gold
  goldMined += 2.5; // Mine 2.5 tonnes per click
  updateGame();

  // Create sparks at click location
  createClickSparks(e);
});

function createClickSparks(e) {
  const rect = goldNugget.getBoundingClientRect();
  // Center of nugget
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  
  // Create 8 sparks flying out
  for (let i = 0; i < 8; i++) {
    const spark = document.createElement('div');
    spark.classList.add('spark');
    
    // Random angle and distance
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 80 + 40;
    
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    
    spark.style.setProperty('--tx', `${tx}px`);
    spark.style.setProperty('--ty', `${ty}px`);
    
    // Position at center of gold nugget
    spark.style.left = `${centerX - 4}px`;
    spark.style.top = `${centerY - 4}px`;
    spark.style.position = 'fixed';
    
    document.body.appendChild(spark);
    
    // Remove after animation ends
    setTimeout(() => {
      spark.remove();
    }, 800);
  }
}

// Initial update
updateGame();
