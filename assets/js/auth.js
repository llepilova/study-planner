function showTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    
    document.querySelector(`[onclick="showTab('${tab}')"]`).classList.add('active');
    
    document.getElementById(`${tab}-form`).classList.add('active');
    
    document.querySelectorAll('.error-message').forEach(el => el.remove());
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPassword(password) {
    return password.length >= 8;
}

function isValidUsername(username) {
    const usernameRegex = /^[а-яА-Яa-zA-Z0-9]+$/;
    return usernameRegex.test(username);
}

function showError(inputId, message) {
    const oldError = document.getElementById(inputId + '-error');
    if (oldError) oldError.remove();
    
    const input = document.getElementById(inputId);
    if (!input) return;
    
    const errorDiv = document.createElement('div');
    errorDiv.id = inputId + '-error';
    errorDiv.className = 'error-message';
    errorDiv.style.color = '#ff4444';
    errorDiv.style.fontSize = '12px';
    errorDiv.style.marginTop = '5px';
    errorDiv.style.marginLeft = '35px';
    errorDiv.style.marginBottom = '10px';
    errorDiv.textContent = message;
    
    input.parentNode.appendChild(errorDiv);
}

function login() {
    document.querySelectorAll('.error-message').forEach(el => el.remove());
    
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    
    if (!email) {
        showError('email', 'Введите email');
        return;
    }
    
    if (!isValidEmail(email)) {
        showError('email', 'Введите корректный email (например: name@domain.com)');
        return;
    }
    
    if (!password) {
        showError('password', 'Введите пароль');
        return;
    }
    
    fetch("backend/auth/login.php", {
        method: "POST", 
        headers: {"Content-Type": "application/x-www-form-urlencoded"}, 
        body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}` 
    })
    .then(r => r.text())
    .then(data => {
        if (data === "success") {
            window.location.href = "dashboard.html";
        } else {
            alert("Ошибка: " + data);
        }
    })
    .catch(error => {
        alert("Ошибка соединения: " + error);
    });
}

function register() {
    document.querySelectorAll('.error-message').forEach(el => el.remove());
    
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("reg_email").value.trim();
    const password = document.getElementById("reg_password").value;
    
    let hasError = false;
    
    if (!username) {
        showError('username', 'Введите имя');
        hasError = true;
    } else if (!isValidUsername(username)) {
        showError('username', 'Имя может содержать только буквы и цифры');
        hasError = true;
    }
    
    if (!email) {
        showError('reg_email', 'Введите email');
        hasError = true;
    } else if (!isValidEmail(email)) {
        showError('reg_email', 'Введите корректный email (например: name@domain.com)');
        hasError = true;
    }
    
    if (!password) {
        showError('reg_password', 'Введите пароль');
        hasError = true;
    } else if (!isValidPassword(password)) {
        showError('reg_password', 'Пароль должен содержать минимум 8 символов');
        hasError = true;
    }
    
    if (hasError) {
        return;
    }
    
    fetch("backend/auth/register.php", {
        method: "POST",
        headers: {"Content-Type": "application/x-www-form-urlencoded"},
        body: `username=${encodeURIComponent(username)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
    })
    .then(r => r.text())
    .then(data => {
        if (data === "success") {
            alert("Регистрация успешна!");
            showTab('login');
        } else {
            alert("Ошибка: " + data);
        }
    })
    .catch(error => {
        alert("Ошибка соединения: " + error);
    });
}

function logout() {
    window.location.href = "backend/auth/logout.php";
}

function displayUsername() {
    fetch("backend/auth/get_user.php")
        .then(r => r.json())
        .then(user => {
            if (user.username) {
                const nameEl = document.getElementById("sidebar-name");
                if (nameEl) nameEl.textContent = user.username;
                
                const avaEl = document.getElementById("sidebar-ava");
                if (avaEl) avaEl.textContent = user.username.charAt(0).toUpperCase();
            }
        })
        .catch(() => {
            console.log('не удалось загрузить имя пользователя');
        });
}

document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById("sidebar-name") || document.getElementById("sidebar-ava")) {
        displayUsername();
    }
});