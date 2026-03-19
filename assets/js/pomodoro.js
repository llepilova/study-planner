let timeLeft = 25 * 60;
let timerId = null;
let isRunning = false;
let currentMode = 'pomodoro';

const modes = {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
};

function setMode(mode) {
    currentMode = mode;
    timeLeft = modes[mode];
    updateDisplay();
    
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (isRunning) pauseTimer();
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();
        if (timeLeft <= 0) {
            clearInterval(timerId);
            isRunning = false;
            alert(currentMode === 'pomodoro' ? 'Время отдохнуть!' : 'Продолжайте работу!');
            resetTimer();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerId);
    isRunning = false;
}

function resetTimer() {
    pauseTimer();
    timeLeft = modes[currentMode];
    updateDisplay();
}

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById("timer").textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}