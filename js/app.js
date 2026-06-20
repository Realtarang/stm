/* ===== TaskFlow — Smart Task Manager Logic ===== */

/* ---------- Task Model ---------- */
function createTask(title, priority = 'medium', dueDate = '', category = 'work') {
    return {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        title: title.trim(), completed: false, priority, dueDate, category,
        createdAt: new Date().toISOString()
    };
}

/* ---------- TaskManager ---------- */
class TaskManager {
    constructor(key = 'taskflow_tasks') { this.key = key; this.tasks = this._load(); }
    _load() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } }
    _save() { localStorage.setItem(this.key, JSON.stringify(this.tasks)); }
    add(title, priority, dueDate, category) {
        if (!title?.trim()) return null;
        const t = createTask(title, priority, dueDate, category);
        this.tasks.unshift(t); this._save(); return t;
    }
    delete(id) { const i = this.tasks.findIndex(t => t.id === id); if (i < 0) return null; const t = this.tasks.splice(i, 1)[0]; this._save(); return t; }
    toggle(id) { const t = this.tasks.find(t => t.id === id); if (!t) return null; t.completed = !t.completed; this._save(); return t; }
    update(id, data) { const t = this.tasks.find(t => t.id === id); if (!t) return null; Object.assign(t, data); this._save(); return t; }
    reInsert(task) { this.tasks.unshift(task); this._save(); }
    getAll() { return [...this.tasks]; }
    clearCompleted() { const removed = this.tasks.filter(t => t.completed); this.tasks = this.tasks.filter(t => !t.completed); this._save(); return removed; }
    markAllDone() { this.tasks.forEach(t => t.completed = true); this._save(); }
    search(q) { const s = q.toLowerCase().trim(); return s ? this.tasks.filter(t => t.title.toLowerCase().includes(s)) : this.tasks; }
    getCounts() {
        const total = this.tasks.length, done = this.tasks.filter(t => t.completed).length;
        const now = new Date(); now.setHours(0,0,0,0);
        const overdue = this.tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate + 'T23:59:59') < now).length;
        return { total, done, pending: total - done, overdue };
    }
    countByCategory(cat) { return cat === 'all' ? this.tasks.length : this.tasks.filter(t => t.category === cat).length; }
}

/* ---------- ThemeManager ---------- */
class ThemeManager {
    constructor() { this.key = 'taskflow_theme'; this.init(); }
    init() {
        const saved = localStorage.getItem(this.key);
        this.set(saved || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'));
    }
    toggle() { this.set(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); }
    set(t) { document.documentElement.dataset.theme = t; localStorage.setItem(this.key, t);
        const lbl = document.getElementById('theme-label'); if (lbl) lbl.textContent = t === 'dark' ? 'Light Mode' : 'Dark Mode'; }
}

/* ---------- Confetti ---------- */
class Confetti {
    constructor(canvas) {
        this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.particles = []; this.running = false;
        this._resize(); window.addEventListener('resize', () => this._resize());
    }
    _resize() { this.canvas.width = window.innerWidth; this.canvas.height = window.innerHeight; }
    burst(x, y) {
        const colors = ['#6366f1','#a855f7','#22c55e','#f59e0b','#ec4899','#3b82f6'];
        for (let i = 0; i < 40; i++) {
            const angle = Math.random() * Math.PI * 2, speed = 3 + Math.random() * 5;
            this.particles.push({ x, y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed - 3,
                size: 3 + Math.random()*4, color: colors[Math.floor(Math.random()*colors.length)],
                life: 1, decay: 0.015 + Math.random()*0.015, rotation: Math.random()*360 });
        }
        if (!this.running) { this.running = true; this._loop(); }
    }
    _loop() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.particles.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= p.decay; p.rotation += 3;
            this.ctx.save(); this.ctx.translate(p.x, p.y); this.ctx.rotate(p.rotation * Math.PI/180);
            this.ctx.globalAlpha = p.life; this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
            this.ctx.restore();
        });
        this.particles = this.particles.filter(p => p.life > 0);
        if (this.particles.length > 0) requestAnimationFrame(() => this._loop());
        else { this.running = false; this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); }
    }
}

/* ---------- Toast ---------- */
function showToast(message, icon = '✅', undoCallback = null) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    let html = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
    if (undoCallback) html += `<button class="toast-undo">Undo</button>`;
    toast.innerHTML = html;
    container.appendChild(toast);
    if (undoCallback) toast.querySelector('.toast-undo').addEventListener('click', () => { undoCallback(); toast.remove(); });
    setTimeout(() => { toast.classList.add('leaving'); setTimeout(() => toast.remove(), 300); }, undoCallback ? 5000 : 2500);
}

/* ---------- Sort Helpers ---------- */
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const sorters = {
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    priority: (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
    due: (a, b) => { if (!a.dueDate) return 1; if (!b.dueDate) return -1; return new Date(a.dueDate) - new Date(b.dueDate); },
    alpha: (a, b) => a.title.localeCompare(b.title)
};

/* ---------- App Controller ---------- */
class App {
    constructor() {
        this.tm = new TaskManager();
        this.theme = new ThemeManager();
        this.confetti = new Confetti(document.getElementById('confetti-canvas'));
        this.filter = 'all'; this.category = 'all'; this.searchQ = ''; this.sortBy = 'newest';
        this._cache(); this._bind(); this._setDate(); this.render();
    }

    _cache() {
        this.$ = id => document.getElementById(id);
        this.form = this.$('task-form'); this.input = this.$('task-input');
        this.optCat = this.$('opt-category'); this.optPri = this.$('opt-priority'); this.optDue = this.$('opt-due');
        this.taskList = this.$('task-list'); this.emptyState = this.$('empty-state');
        this.emptyTitle = this.$('empty-title'); this.emptyDesc = this.$('empty-desc');
        this.searchInput = this.$('search-input'); this.sortSelect = this.$('sort-select');
        this.pills = document.querySelectorAll('.pill');
        this.navItems = document.querySelectorAll('.nav-item');
        this.sidebar = this.$('sidebar');
    }

    _bind() {
        // Add task
        this.form.addEventListener('submit', e => { e.preventDefault(); this._addTask(); });

        // Search
        this.searchInput.addEventListener('input', () => { this.searchQ = this.searchInput.value; this.render(); });

        // Filter pills
        this.pills.forEach(p => p.addEventListener('click', () => {
            this.pills.forEach(x => { x.classList.remove('active'); x.setAttribute('aria-selected','false'); });
            p.classList.add('active'); p.setAttribute('aria-selected','true');
            this.filter = p.dataset.filter; this.render();
        }));

        // Sort
        this.sortSelect.addEventListener('change', () => { this.sortBy = this.sortSelect.value; this.render(); });

        // Category nav
        this.navItems.forEach(n => n.addEventListener('click', () => {
            this.navItems.forEach(x => x.classList.remove('active'));
            n.classList.add('active'); this.category = n.dataset.category;
            this.$('page-title').textContent = n.textContent.replace(/\d+/g, '').trim();
            this.render(); this._closeSidebar();
        }));

        // Theme
        this.$('theme-toggle').addEventListener('click', () => this.theme.toggle());

        // Quick actions
        this.$('btn-clear-done').addEventListener('click', () => {
            const removed = this.tm.clearCompleted();
            if (removed.length) { showToast(`Cleared ${removed.length} completed task(s)`, '🗑️'); this.render(); }
        });
        this.$('btn-mark-all').addEventListener('click', () => {
            this.tm.markAllDone(); showToast('All tasks marked as done!', '🎉'); this.render();
        });

        // Sidebar toggle (mobile)
        this.$('hamburger').addEventListener('click', () => this.sidebar.classList.add('open'));
        this.$('sidebar-close').addEventListener('click', () => this._closeSidebar());

        // Edit modal
        this.$('modal-close').addEventListener('click', () => this._closeModal());
        this.$('btn-edit-cancel').addEventListener('click', () => this._closeModal());
        this.$('edit-modal').addEventListener('click', e => { if (e.target === this.$('edit-modal')) this._closeModal(); });
        this.$('edit-form').addEventListener('submit', e => { e.preventDefault(); this._saveEdit(); });

        // Keyboard shortcuts
        document.addEventListener('keydown', e => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
            if (e.key === 'n' || e.key === 'N') { e.preventDefault(); this.input.focus(); }
            if (e.key === '/') { e.preventDefault(); this.searchInput.focus(); }
            if (e.key === 'd' || e.key === 'D') { e.preventDefault(); this.theme.toggle(); }
        });

        // Due date min
        const today = new Date().toISOString().split('T')[0];
        this.optDue.setAttribute('min', today);
    }

    _setDate() {
        const d = new Date();
        this.$('topbar-date').textContent = d.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' });
    }

    _closeSidebar() { this.sidebar.classList.remove('open'); }

    _addTask() {
        const title = this.input.value.trim();
        if (!title) { this.input.focus(); return; }
        this.tm.add(title, this.optPri.value, this.optDue.value, this.optCat.value);
        this.input.value = ''; this.optDue.value = ''; this.optPri.value = 'medium';
        this.input.focus(); showToast('Task added!', '✨'); this.render();
    }

    _handleToggle(id, el) {
        const task = this.tm.toggle(id);
        if (task && task.completed) {
            const rect = el.getBoundingClientRect();
            this.confetti.burst(rect.left + rect.width / 2, rect.top);
        }
        this.render();
    }

    _handleDelete(id) {
        const el = document.querySelector(`[data-id="${id}"]`);
        const deleted = this.tm.delete(id);
        if (el) { el.classList.add('removing'); setTimeout(() => this.render(), 300); }
        else this.render();
        if (deleted) showToast('Task deleted', '🗑️', () => { this.tm.reInsert(deleted); this.render(); });
    }

    _openEdit(task) {
        this.$('edit-id').value = task.id;
        this.$('edit-title').value = task.title;
        this.$('edit-category').value = task.category || 'work';
        this.$('edit-priority').value = task.priority;
        this.$('edit-due').value = task.dueDate || '';
        this.$('edit-modal').style.display = 'flex';
        this.$('edit-title').focus();
    }

    _closeModal() { this.$('edit-modal').style.display = 'none'; }

    _saveEdit() {
        const id = this.$('edit-id').value;
        this.tm.update(id, {
            title: this.$('edit-title').value.trim(),
            category: this.$('edit-category').value,
            priority: this.$('edit-priority').value,
            dueDate: this.$('edit-due').value
        });
        this._closeModal(); showToast('Task updated!', '✏️'); this.render();
    }

    _getFiltered() {
        let tasks = this.searchQ ? this.tm.search(this.searchQ) : this.tm.getAll();
        if (this.category !== 'all') tasks = tasks.filter(t => t.category === this.category);
        if (this.filter === 'pending') tasks = tasks.filter(t => !t.completed);
        else if (this.filter === 'completed') tasks = tasks.filter(t => t.completed);
        return tasks.sort(sorters[this.sortBy] || sorters.newest);
    }

    _fmtDate(d) {
        if (!d) return '';
        const date = new Date(d + 'T00:00:00'), today = new Date(); today.setHours(0,0,0,0);
        const tmr = new Date(today); tmr.setDate(tmr.getDate() + 1);
        if (date.getTime() === today.getTime()) return 'Today';
        if (date.getTime() === tmr.getTime()) return 'Tomorrow';
        return date.toLocaleDateString('en-US', { month:'short', day:'numeric' });
    }
    _isOverdue(d, done) { if (!d || done) return false; return new Date(d + 'T23:59:59') < new Date(); }

    _esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    _renderTask(task, i) {
        const li = document.createElement('li');
        li.className = `task-item${task.completed ? ' completed' : ''}`;
        li.setAttribute('data-id', task.id);
        li.style.animationDelay = `${i * 0.03}s`;
        const overdue = this._isOverdue(task.dueDate, task.completed);
        const dueStr = this._fmtDate(task.dueDate);
        const catEmojis = { work:'💼', personal:'🏠', shopping:'🛒', health:'💪', study:'📚' };

        let meta = `<span class="badge ${task.priority}">${task.priority}</span>`;
        meta += `<span class="badge cat">${catEmojis[task.category]||'📋'} ${task.category}</span>`;
        if (dueStr) meta += `<span class="due-badge${overdue ? ' overdue' : ''}">${overdue ? '⚠ Overdue · ' : '📅 '}${dueStr}</span>`;

        li.innerHTML = `
            <label class="task-check"><input type="checkbox" ${task.completed ? 'checked' : ''}>
                <span class="checkmark"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span></label>
            <div class="task-body"><div class="task-title">${this._esc(task.title)}</div><div class="task-meta">${meta}</div></div>
            <div class="task-actions">
                <button class="btn-icon edit" title="Edit"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>
                <button class="btn-icon delete" title="Delete"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>
            </div>`;

        li.querySelector('input[type="checkbox"]').addEventListener('change', () => this._handleToggle(task.id, li));
        li.querySelector('.edit').addEventListener('click', () => this._openEdit(task));
        li.querySelector('.delete').addEventListener('click', () => this._handleDelete(task.id));
        return li;
    }

    _updateStats() {
        const c = this.tm.getCounts();
        this.$('s-total').textContent = c.total;
        this.$('s-pending').textContent = c.pending;
        this.$('s-done').textContent = c.done;
        this.$('s-overdue').textContent = c.overdue;

        // Progress ring
        const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
        this.$('progress-percent').textContent = pct + '%';
        const circumference = 2 * Math.PI * 42; // r=42
        this.$('progress-ring-fill').style.strokeDashoffset = circumference - (pct / 100) * circumference;

        // Category counts
        ['all','work','personal','shopping','health','study'].forEach(cat => {
            const el = this.$('cat-' + cat);
            if (el) el.textContent = this.tm.countByCategory(cat);
        });
    }

    render() {
        const tasks = this._getFiltered();
        this.taskList.innerHTML = '';
        if (tasks.length === 0) {
            this.emptyState.style.display = 'block'; this.taskList.style.display = 'none';
            if (this.tm.getAll().length === 0) { this.emptyTitle.textContent = 'No tasks yet'; this.emptyDesc.textContent = 'Create your first task to get started!'; }
            else if (this.searchQ) { this.emptyTitle.textContent = 'No results'; this.emptyDesc.textContent = `Nothing matches "${this.searchQ}"`; }
            else { this.emptyTitle.textContent = `No ${this.filter} tasks`; this.emptyDesc.textContent = this.filter === 'pending' ? 'All done! 🎉' : 'Complete some tasks to see them here.'; }
        } else {
            this.emptyState.style.display = 'none'; this.taskList.style.display = 'flex';
            tasks.forEach((t, i) => this.taskList.appendChild(this._renderTask(t, i)));
        }
        this._updateStats();
    }
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => { window.app = new App(); });
