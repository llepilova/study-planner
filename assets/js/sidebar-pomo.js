// sidebar-pomo.js — помидорный таймер с сохранением состояния

let spRunning = false;
let spSec = 25 * 60;
const spTotal = 25 * 60;
let spInt = null;
let lastUpdate = Date.now();

// загружаем сохраненное состояние
function loadPomoState() {
    const saved = localStorage.getItem('pomo_state');
    if (saved) {
        try {
            const state = JSON.parse(saved);
            const elapsed = Math.floor((Date.now() - state.timestamp) / 1000);
            
            spRunning = state.running;
            spSec = Math.max(0, state.seconds - elapsed);
            
            // если таймер должен был закончиться
            if (spSec <= 0) {
                spSec = 25 * 60;
                spRunning = false;
                if (spRunning) {
                    playSound();
                }
            }
        } catch (e) {}
    }
    spUpdate();
}

// сохраняем состояние
function savePomoState() {
    localStorage.setItem('pomo_state', JSON.stringify({
        running: spRunning,
        seconds: spSec,
        timestamp: Date.now()
    }));
}

function spToggle() {
  if (spRunning) {
    clearInterval(spInt);
    spRunning = false;
    const btn = document.getElementById('sp-toggle');
    if (btn) btn.innerHTML = '<i class="fas fa-play"></i> Старт';
  } else {
    spRunning = true;
    const btn = document.getElementById('sp-toggle');
    if (btn) btn.innerHTML = '<i class="fas fa-pause"></i> Пауза';
    
    // сразу сохраняем состояние
    savePomoState();
    
    spInt = setInterval(() => {
      spSec--;
      spUpdate();
      savePomoState(); // сохраняем каждую секунду
      
      if (spSec <= 0) {
        clearInterval(spInt);
        spRunning = false;
        spSec = 25 * 60;
        const btn = document.getElementById('sp-toggle');
        if (btn) btn.innerHTML = '<i class="fas fa-play"></i> Старт';
        savePomoState();
        playSound();
      }
    }, 1000);
  }
  savePomoState();
}

function spReset() {
  clearInterval(spInt);
  spRunning = false;
  spSec = 25 * 60;
  const btn = document.getElementById('sp-toggle');
  if (btn) btn.innerHTML = '<i class="fas fa-play"></i> Старт';
  spUpdate();
  savePomoState();
}

function spUpdate() {
  const m = String(Math.floor(spSec / 60)).padStart(2, '0');
  const s = String(spSec % 60).padStart(2, '0');
  const timeEl = document.getElementById('sp-time');
  const barEl = document.getElementById('sp-bar');
  if (timeEl) timeEl.textContent = `${m}:${s}`;
  if (barEl) barEl.style.width = ((spTotal - spSec) / spTotal * 100) + '%';
}

function playSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 660;
    gain.gain.value = 0.3;
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  } catch (e) {}
}

// загружаем состояние при старте
loadPomoState();

// перед уходом со страницы сохраняем состояние
window.addEventListener('beforeunload', savePomoState);