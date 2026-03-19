let _notifTimers = [];
let _lastScheduleHash = null;

const WARN_MINUTES = 5;
const POLL_INTERVAL = 60 * 1000;

function playBeep(type = 'warn') {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (type === 'warn') {
            [0, 0.45].forEach(delay => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                o.connect(g); g.connect(ctx.destination);
                o.frequency.setValueAtTime(520, ctx.currentTime + delay);
                g.gain.setValueAtTime(0.3, ctx.currentTime + delay);
                g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.25);
                o.start(ctx.currentTime + delay);
                o.stop(ctx.currentTime + delay + 0.25);
            });
        } else {
            [0, 0.25, 0.5].forEach((delay, i) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                o.connect(g); g.connect(ctx.destination);
                o.frequency.setValueAtTime(440 + i * 120, ctx.currentTime + delay);
                g.gain.setValueAtTime(0.35, ctx.currentTime + delay);
                g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
                o.start(ctx.currentTime + delay);
                o.stop(ctx.currentTime + delay + 0.2);
            });
        }
    } catch (e) {
        console.warn('AudioContext недоступен:', e);
    }
}

function showToast(message, type = 'warn') {
    let wrap = document.getElementById('toast-wrap');
    if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'toast-wrap';
        wrap.style.cssText = `
            position: fixed; bottom: 24px; right: 24px; z-index: 9999;
            display: flex; flex-direction: column; gap: 10px; pointer-events: none;
        `;
        document.body.appendChild(wrap);
    }

    const icon  = type === 'warn' ? 'fa-bell' : 'fa-circle';
    const color = type === 'warn' ? '#f59e0b' : '#6366f1';

    const toast = document.createElement('div');
    toast.style.cssText = `
        background: #1e1e2e; color: #e2e8f0;
        border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid ${color};
        border-radius: 12px; padding: 14px 18px;
        min-width: 280px; max-width: 340px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        display: flex; align-items: center; gap: 12px;
        font-family: inherit; font-size: 14px;
        pointer-events: auto; cursor: pointer;
        opacity: 0; transform: translateX(40px);
        transition: opacity 0.3s ease, transform 0.3s ease;
    `;
    toast.innerHTML = `
        <i class="fas ${icon}" style="color:${color}; font-size:16px; flex-shrink:0;"></i>
        <span style="flex:1; line-height:1.4;">${escapeHtml(message)}</span>
        <i class="fas fa-times" style="color:#64748b; font-size:12px; flex-shrink:0;"></i>
    `;
    toast.addEventListener('click', () => dismissToast(toast));
    wrap.appendChild(toast);

    requestAnimationFrame(() => requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
    }));

    setTimeout(() => dismissToast(toast), 8000);
}

function dismissToast(toast) {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    setTimeout(() => toast.remove(), 300);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function scheduleSmartTimers(classes) {
    _notifTimers.forEach(t => clearTimeout(t));
    _notifTimers = [];

    const now = new Date();

    classes.forEach(cls => {
        if (!cls.start_time) return;

        const [h, m] = cls.start_time.split(':').map(Number);

        const warnTime = new Date(now); warnTime.setHours(h, m - WARN_MINUTES, 0, 0);
        const startTime = new Date(now); startTime.setHours(h, m, 0, 0);

        const msWarn  = warnTime - now;
        const msStart = startTime - now;

        if (msWarn <= 0 && msStart > 0) {
            const minsLeft = Math.ceil(msStart / 60000);
            showToast(`«${cls.class_name}» начнётся через ${minsLeft} мин${cls.room ? ` — ауд. ${cls.room}` : ''}`, 'warn');
            playBeep('warn');
        }

        if (msStart <= 0 && msStart > -90 * 60000) {
            showToast(`«${cls.class_name}» сейчас идёт!${cls.room ? ` ауд. ${cls.room}` : ''}`, 'start');
        }

        if (msWarn > 0) {
            _notifTimers.push(setTimeout(() => {
                showToast(`«${cls.class_name}» начнётся через ${WARN_MINUTES} мин${cls.room ? ` — ауд. ${cls.room}` : ''}`, 'warn');
                playBeep('warn');
            }, msWarn));
        }

        if (msStart > 0) {
            _notifTimers.push(setTimeout(() => {
                showToast(`«${cls.class_name}» началось прямо сейчас!${cls.room ? ` ауд. ${cls.room}` : ''}`, 'start');
                playBeep('start');
            }, msStart));
        }
    });
}

function hashClasses(classes) {
    return JSON.stringify(
        classes.map(c => `${c.class_name}|${c.start_time}|${c.room}`).sort()
    );
}

function getTodayEnglish() {
    return new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
}

function loadNotifications() {
    fetch(`backend/schedule/get_schedule.php?day=${getTodayEnglish()}`)
        .then(r => r.json())
        .then(classes => {
            const hash = hashClasses(classes);
            if (hash !== _lastScheduleHash) {
                _lastScheduleHash = hash;
                scheduleSmartTimers(classes);
            }
        })
        .catch(err => console.error('Notifications error:', err));
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        loadNotifications();
        setInterval(loadNotifications, POLL_INTERVAL);
    });
} else {
    loadNotifications();
    setInterval(loadNotifications, POLL_INTERVAL);
}