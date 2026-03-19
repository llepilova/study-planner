let currentFilter = 'all';

function loadSchedule() {
    const url = currentFilter === 'all' 
        ? "backend/schedule/get_schedule.php" 
        : `backend/schedule/get_schedule.php?day=${currentFilter}`;
    
    fetch(url)
        .then(r => r.json())
        .then(data => {
            const container = document.getElementById("schedule");
            if (!container) return;
            
            container.innerHTML = "";
            
            if (data.error) {
                container.innerHTML = `<div class="error">Ошибка: ${data.error}</div>`;
                return;
            }
            
            if (data.length === 0) {
                container.innerHTML = '<div class="empty-state">Нет занятий</div>';
                return;
            }
            
            const dayNames = {
                monday: 'Пн', tuesday: 'Вт', wednesday: 'Ср',
                thursday: 'Чт', friday: 'Пт', saturday: 'Сб', sunday: 'Вс'
            };
            
            data.forEach(item => {
                const classItem = document.createElement('div');
                classItem.className = 'schedule-item';
                classItem.innerHTML = `
                    <div class="schedule-info">
                        <h3>${escapeHtml(item.class_name)}</h3>
                        <div class="schedule-details">
                            <span><i class="fas fa-calendar-day"></i> ${dayNames[item.day_of_week]}</span>
                            <span><i class="fas fa-clock"></i> ${item.start_time} - ${item.end_time}</span>
                            <span><i class="fas fa-chalkboard-teacher"></i> ${escapeHtml(item.teacher || '—')}</span>
                            <span><i class="fas fa-door-open"></i> ${escapeHtml(item.room || '—')}</span>
                        </div>
                    </div>
                    <div class="schedule-actions">
                        <button class="edit-btn" onclick="editClass(${item.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-btn" onclick="deleteClass(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `;
                container.appendChild(classItem);
            });
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById("schedule").innerHTML = 
                '<div class="error-state">Ошибка загрузки данных</div>';
        });
}

function filterSchedule(day) {
    currentFilter = day;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    loadSchedule();
}

function showAddModal() {
    document.getElementById("scheduleModalTitle").textContent = "Новое занятие";
    document.getElementById("classId").value = "";
    document.getElementById("className").value = "";
    document.getElementById("teacher").value = "";
    document.getElementById("dayOfWeek").value = "monday";
    document.getElementById("startTime").value = "09:00";
    document.getElementById("endTime").value = "10:30";
    document.getElementById("room").value = "";
    document.getElementById("scheduleModal").style.display = "block";
}

function editClass(id) {
    fetch(`backend/schedule/get_class.php?id=${id}`)
        .then(r => r.json())
        .then(item => {
            if (item.error || !item.id) {
                alert('Занятие не найдено');
                return;
            }
            
            document.getElementById("scheduleModalTitle").textContent = "Редактировать занятие";
            document.getElementById("classId").value = item.id;
            document.getElementById("className").value = item.class_name || '';
            document.getElementById("teacher").value = item.teacher || '';
            document.getElementById("dayOfWeek").value = item.day_of_week || 'monday';
            document.getElementById("startTime").value = item.start_time || '09:00';
            document.getElementById("endTime").value = item.end_time || '10:30';
            document.getElementById("room").value = item.room || '';
            document.getElementById("scheduleModal").style.display = "block";
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Ошибка загрузки занятия');
        });
}

function saveClass() {
    const id = document.getElementById("classId").value;
    
    const className = document.getElementById("className").value.trim();
    if (!className) {
        alert("Введите название предмета");
        return;
    }
    
    const data = {
        class_name: className,
        teacher: document.getElementById("teacher").value.trim(),
        day_of_week: document.getElementById("dayOfWeek").value,
        start_time: document.getElementById("startTime").value,
        end_time: document.getElementById("endTime").value,
        room: document.getElementById("room").value.trim()
    };
    
    let url = "backend/schedule/add_class.php";
    
    if (id) {
        url = "backend/schedule/update_class.php";
        data.id = id;
    }
    
    fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams(data).toString()
    })
    .then(r => r.json())
    .then(response => {
        if (response.success || response.error === undefined) {
            closeModal();
            loadSchedule();
        } else {
            alert("Ошибка: " + (response.error || "Неизвестная ошибка"));
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert("Ошибка соединения с сервером");
    });
}

function deleteClass(id) {
    if (confirm("Удалить занятие?")) {
        fetch("backend/schedule/delete_class.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: `id=${id}`
        })
        .then(r => r.json())
        .then(response => {
            if (response.success || response.error === undefined) {
                loadSchedule();
            } else {
                alert("Ошибка: " + response.error);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert("Ошибка соединения с сервером");
        });
    }
}

function closeModal() {
    document.getElementById("scheduleModal").style.display = "none";
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', function() {
    loadSchedule();
    
    window.onclick = function(event) {
        const modal = document.getElementById("scheduleModal");
        if (event.target === modal) {
            closeModal();
        }
    }
});