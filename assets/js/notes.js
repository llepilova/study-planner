function loadNotes() {
    fetch("backend/notes/get_notes.php")
        .then(r => r.json())
        .then(data => {
            const container = document.getElementById("notes");
            container.innerHTML = "";

            if (!data.length) {
                container.innerHTML = '<div class="empty-state" style="grid-column:1/-1;padding:60px 20px">Нет заметок — создай первую 📝</div>';
                return;
            }

            data.forEach(note => {
                const preview = note.content ? note.content.substring(0, 120) + (note.content.length > 120 ? '...' : '') : '';
                const date = new Date(note.created_at).toLocaleDateString('ru-RU');

                container.innerHTML += `
                    <div class="note-card" onclick="viewNote(${note.id})" style="cursor:pointer">
                        <h3>${escapeHtml(note.title)}</h3>
                        <p>${escapeHtml(preview)}</p>
                        <div class="note-footer">
                            <span>${date}</span>
                        </div>
                        <div class="note-actions">
                            <button class="edit-btn" onclick="event.stopPropagation(); editNote(${note.id})" title="Редактировать">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="delete-btn" onclick="event.stopPropagation(); deleteNote(${note.id})" title="Удалить">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
            });
        })
        .catch(() => {
            document.getElementById("notes").innerHTML = '<div class="empty-state" style="grid-column:1/-1">Ошибка загрузки</div>';
        });
}

function viewNote(id) {
    fetch(`backend/notes/get_note.php?id=${id}`)
        .then(r => r.json())
        .then(note => {
            if (!note || !note.id) return;

            const overlay = document.createElement('div');
            overlay.id = 'note-view-overlay';
            overlay.style.cssText = `
                position:fixed;inset:0;z-index:2000;
                background:rgba(0,0,0,0.75);
                backdrop-filter:blur(8px);
                display:flex;align-items:center;justify-content:center;
                padding:20px;
            `;

            const date = new Date(note.created_at).toLocaleDateString('ru-RU', {
                day: 'numeric', month: 'long', year: 'numeric'
            });

            overlay.innerHTML = `
                <div style="
                    background:var(--surface);
                    border:1px solid var(--border);
                    border-radius:20px;
                    padding:36px;
                    width:100%;max-width:600px;
                    max-height:80vh;
                    overflow-y:auto;
                    position:relative;
                    animation:modalIn .25s ease;
                ">
                    <button onclick="document.getElementById('note-view-overlay').remove()" style="
                        position:absolute;top:16px;right:16px;
                        background:var(--surface2);border:1px solid var(--border);
                        color:var(--muted2);border-radius:8px;
                        width:32px;height:32px;cursor:pointer;font-size:16px;
                        display:flex;align-items:center;justify-content:center;
                        transition:all .2s;
                    " onmouseover="this.style.color='var(--text)'" onmouseout="this.style.color='var(--muted2)'">×</button>

                    <div style="font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:12px;font-family:var(--font-mono)">${date}</div>

                    <h2 style="font-size:22px;font-weight:800;color:var(--text);letter-spacing:-.03em;margin-bottom:20px;padding-right:40px">${escapeHtml(note.title)}</h2>

                    <div style="
                        font-size:14px;color:var(--muted2);line-height:1.8;
                        white-space:pre-wrap;word-break:break-word;
                    ">${escapeHtml(note.content || '')}</div>

                    <div style="display:flex;gap:10px;margin-top:28px;padding-top:20px;border-top:1px solid var(--border)">
                        <button onclick="document.getElementById('note-view-overlay').remove(); editNote(${note.id})" style="
                            flex:1;padding:11px;background:var(--surface2);border:1px solid var(--border);
                            border-radius:10px;color:var(--muted2);font-size:13px;font-weight:600;
                            font-family:var(--font-display);cursor:pointer;transition:all .2s;
                        " onmouseover="this.style.borderColor='var(--accent2)';this.style.color='var(--accent2)'" onmouseout="this.style.borderColor='var(--border)';this.style.color='var(--muted2)'">
                            <i class="fas fa-edit"></i> Редактировать
                        </button>
                        <button onclick="document.getElementById('note-view-overlay').remove(); deleteNote(${note.id})" style="
                            padding:11px 20px;background:rgba(255,64,96,.08);border:1px solid rgba(255,64,96,.2);
                            border-radius:10px;color:var(--red);font-size:13px;font-weight:600;
                            font-family:var(--font-display);cursor:pointer;transition:all .2s;
                        " onmouseover="this.style.background='rgba(255,64,96,.15)'" onmouseout="this.style.background='rgba(255,64,96,.08)'">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;

            document.body.appendChild(overlay);

            overlay.addEventListener('click', e => {
                if (e.target === overlay) overlay.remove();
            });
        });
}

function showAddModal() {
    document.getElementById("noteId").value = "";
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
    document.getElementById("modalTitle").textContent = "Новая заметка";
    document.getElementById("noteModal").style.display = "flex";
}

function editNote(id) {
    fetch(`backend/notes/get_note.php?id=${id}`)
        .then(r => r.json())
        .then(note => {
            document.getElementById("noteId").value = note.id;
            document.getElementById("noteTitle").value = note.title;
            document.getElementById("noteContent").value = note.content;
            document.getElementById("modalTitle").textContent = "Редактировать заметку";
            document.getElementById("noteModal").style.display = "flex";
        });
}

function saveNote() {
    const id      = document.getElementById("noteId").value;
    const title   = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();

    if (!title) { alert("Введите заголовок"); return; }

    const url  = id ? "backend/notes/update_note.php" : "backend/notes/add_note.php";
    const body = id
        ? `id=${id}&title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}`
        : `title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}`;

    fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
    })
    .then(r => r.text())
    .then(data => {
        if (data === "success") { closeModal(); loadNotes(); }
    });
}

function deleteNote(id) {
    if (confirm("Удалить заметку?")) {
        fetch("backend/notes/delete_note.php", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `id=${id}`
        }).then(() => loadNotes());
    }
}

function closeModal() {
    document.getElementById("noteModal").style.display = "none";
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

window.addEventListener('click', e => {
    const modal = document.getElementById("noteModal");
    if (e.target === modal) closeModal();
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeModal();
        const view = document.getElementById('note-view-overlay');
        if (view) view.remove();
    }
});

loadNotes();