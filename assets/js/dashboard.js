document.addEventListener('DOMContentLoaded', function() {
    displayUsername();           
    displayCurrentDate();        
    loadStats();                 
    loadUpcomingClasses();       
    loadRecentNotes();           
    displayDailyQuote();         
    
    // каждые 30 секунд обновляем статистику и расписание (чтоб актуально было)
    setInterval(() => {
        loadStats();
        loadUpcomingClasses();
    }, 30000);
});

// функция для подгрузки имени пользователя и отображения в шапке и сайдбаре
function displayUsername() {
    fetch("backend/auth/get_user.php")  
        .then(r => r.json())
        .then(user => {
            if (user.username) {  
                document.getElementById("username-display").textContent = user.username;
                
                const nameEl = document.getElementById("sidebar-name");
                if (nameEl) nameEl.textContent = user.username;
                
                // для аватарки берем первую букву имени
                const avaEl = document.getElementById("sidebar-ava");
                if (avaEl) avaEl.textContent = user.username.charAt(0).toUpperCase();
            }
        })
        .catch(() => {
            document.getElementById("username-display").textContent = 'Студент';
        });
}

// просто выводим сегодняшнюю дату 
function displayCurrentDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date().toLocaleDateString('ru-RU', options);
    document.getElementById("current-date").textContent = today.charAt(0).toUpperCase() + today.slice(1);
}

// получаем сегодняшний день недели 
function getTodayEnglish() {
    return new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
}

// подгружаем всю статистику для виджетов
function loadStats() {
    // считаем все заметки
    fetch("backend/notes/get_notes.php")
        .then(r => r.json())
        .then(notes => {
            document.getElementById("notes-count").textContent = notes.length;
        })
        .catch(() => { document.getElementById("notes-count").textContent = '0'; });  // если ошибка — показываем 0

    const today = getTodayEnglish();

    // пары на сегодня
    fetch(`backend/schedule/get_schedule.php?day=${today}`)
        .then(r => r.json())
        .then(classes => {
            document.getElementById("today-classes").textContent = classes.length;
        })
        .catch(() => { document.getElementById("today-classes").textContent = '0'; });

    // пары на всю неделю
    fetch("backend/schedule/get_schedule.php")
        .then(r => r.json())
        .then(classes => {
            document.getElementById("week-classes").textContent = classes.length;
        })
        .catch(() => { document.getElementById("week-classes").textContent = '0'; });

    // помидорки берем из localStorage
    const pomodoros = localStorage.getItem('pomo_today') || '0';
    const pomEl = document.getElementById("pomodoro-count");
    if (pomEl) pomEl.textContent = pomodoros;
}

// показываем ближайшие пары на сегодня (максимум 3)
function loadUpcomingClasses() {
    const today = getTodayEnglish();
    
    fetch(`backend/schedule/get_schedule.php?day=${today}`)
        .then(r => r.json())
        .then(classes => {
            const container = document.getElementById("upcoming-classes");
            
            if (classes.length === 0) {
                container.innerHTML = '<div class="empty-state">На сегодня занятий нет 🎉</div>';
                return;
            }

            // сортируем по времени и берем первые 3
            classes.sort((a, b) => a.start_time.localeCompare(b.start_time));
            const upcoming = classes.slice(0, 3);
            
            container.innerHTML = '';
            upcoming.forEach(item => {
                const classTime = new Date(`2000-01-01T${item.start_time}`);
                const timeUntil = getTimeUntilClass(classTime);  
                
                container.innerHTML += `
                    <div class="upcoming-item">
                        <div class="upcoming-time">
                            <span class="time">${item.start_time}</span>
                            <span class="time-until">${timeUntil}</span>
                        </div>
                        <div class="upcoming-info">
                            <h4>${escapeHtml(item.class_name)}</h4>
                            <p>
                                <i class="fas fa-map-marker-alt"></i> ${escapeHtml(item.room || 'Не указано')}
                                &nbsp;<i class="fas fa-user"></i> ${escapeHtml(item.teacher || 'Не указан')}
                            </p>
                        </div>
                    </div>
                `;
            });
        })
        .catch(() => {
            document.getElementById("upcoming-classes").innerHTML = 
                '<div class="error-state">Ошибка загрузки</div>';
        });
}

// показываем последние заметки (до 5 штук)
function loadRecentNotes() {
    fetch("backend/notes/get_notes.php")
        .then(r => r.json())
        .then(notes => {
            const container = document.getElementById("recent-notes");
            
            if (notes.length === 0) {
                container.innerHTML = '<div class="empty-state">Нет заметок 📝</div>';
                return;
            }

            container.innerHTML = '';
            notes.slice(0, 5).forEach(note => {
                const date = new Date(note.created_at).toLocaleDateString('ru-RU');
                // обрезаем длинный текст
                const shortContent = note.content && note.content.length > 50 
                    ? note.content.substring(0, 50) + '...' 
                    : (note.content || '');
                
                container.innerHTML += `
                    <div class="recent-note-item">
                        <div class="note-icon"><i class="fas fa-file-alt"></i></div>
                        <div class="note-info">
                            <h4>${escapeHtml(note.title)}</h4>
                            <p>${escapeHtml(shortContent)}</p>
                            <span class="note-date">${date}</span>
                        </div>
                    </div>
                `;
            });
        })
        .catch(() => {
            document.getElementById("recent-notes").innerHTML = 
                '<div class="error-state">Ошибка загрузки</div>';
        });
}

// вспомогательная функция считает сколько осталось до пары
function getTimeUntilClass(classTime) {
    const now = new Date();
    const classDateTime = new Date(now);
    classDateTime.setHours(classTime.getHours(), classTime.getMinutes(), 0);
    
    const diffMins = Math.round((classDateTime - now) / 60000);  // разница в минутах
    
    if (diffMins < 0) return 'прошло';           
    if (diffMins < 60) return `через ${diffMins} мин`; 
    if (diffMins < 1440) return `через ${Math.round(diffMins / 60)} ч`;  
    return 'завтра';  
}

// защита от XSS — экранируем спецсимволы
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

const quotes = [
    { text: "Образование — это самое мощное оружие, которое вы можете использовать, чтобы изменить мир.", author: "Нельсон Мандела" },
    { text: "Учитесь так, как будто вам предстоит жить вечно, живите так, как будто завтра умрёте.", author: "Махатма Ганди" },
    { text: "Знание — это сокровище, которое всегда с вами.", author: "Конфуций" },
    { text: "Инвестиции в знания приносят наибольшие дивиденды.", author: "Бенджамин Франклин" },
    { text: "Учение — это не способ достичь цели, это сама цель.", author: "Роберт Кийосаки" },
    { text: "Чем больше вы учитесь, тем больше понимаете, как мало вы знаете.", author: "Сократ" },
    { text: "Образование — это ключ, открывающий все двери.", author: "Джордж Вашингтон Карвер" }
];

// показываем цитату дня (выбирается на основе даты, чтоб была одинаковой для всех)
function displayDailyQuote() {
    const today = new Date().toDateString();
    // вычисляем индекс на основе строки с датой так каждый день новая цитата
    const index = Math.abs(today.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % quotes.length;
    const quote = quotes[index];
    document.getElementById("daily-quote").textContent = quote.text;
    const authorEl = document.querySelector(".quote-card span");
    if (authorEl) authorEl.textContent = `— ${quote.author}`;
}