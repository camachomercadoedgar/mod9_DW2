// ==================== ELEMENTOS DEL DOM ====================
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const voiceBtn = document.getElementById('voiceBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const clearCompletedBtn = document.getElementById('clearCompleted');
const clearAllBtn = document.getElementById('clearAll');

// Contadores
const allCount = document.getElementById('allCount');
const activeCount = document.getElementById('activeCount');
const completedCount = document.getElementById('completedCount');
const progressPercent = document.getElementById('progressPercent');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');

// Modal
const confirmModal = document.getElementById('confirmModal');
const modalTitle = document.querySelector('.modal-title');
const modalMessage = document.getElementById('modalMessage');
const modalIcon = document.getElementById('modalIcon');
const cancelBtn = document.getElementById('cancelBtn');
const confirmBtn = document.getElementById('confirmBtn');

// Notificación
const notification = document.getElementById('notification');
const notifIcon = document.getElementById('notifIcon');
const notifText = document.getElementById('notifText');

// Fecha y Hora
const currentDate = document.getElementById('currentDate');
const currentTime = document.getElementById('currentTime');

// ==================== ESTADO DE LA APLICACIÓN ====================
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
let searchTerm = '';
let pendingAction = null;

// ==================== FUNCIONES PRINCIPALES ====================

/**
 * Añadir nueva tarea
 */
function addTodo() {
    const text = todoInput.value.trim();
    
    if (text === '') {
        showNotification('⚠️ Por favor escribe una tarea', 'warning');
        todoInput.focus();
        return;
    }
    
    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(todo);
    todoInput.value = '';
    todoInput.focus();
    
    saveTodos();
    renderTodos();
    showNotification('✅ Tarea añadida correctamente', 'success');
}

/**
 * Eliminar tarea
 */
function deleteTodo(id) {
    pendingAction = () => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
        showNotification('🗑️ Tarea eliminada', 'success');
    };
    
    showModal('¿Eliminar esta tarea?', 'Esta acción no se puede deshacer.', '⚠️');
}

/**
 * Toggle completado
 */
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        
        if (todo.completed) {
            showNotification('🎉 ¡Tarea completada!', 'success');
        } else {
            showNotification('↩️ Tarea reactivada', 'info');
        }
    }
}

/**
 * Limpiar tareas completadas
 */
function clearCompleted() {
    const completedTodos = todos.filter(t => t.completed);
    
    if (completedTodos.length === 0) {
        showNotification('ℹ️ No hay tareas completadas', 'info');
        return;
    }
    
    pendingAction = () => {
        const count = completedTodos.length;
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
        showNotification(`🗑️ ${count} tarea${count > 1 ? 's' : ''} eliminada${count > 1 ? 's' : ''}`, 'success');
    };
    
    showModal(
        `¿Eliminar ${completedTodos.length} tarea${completedTodos.length > 1 ? 's' : ''} completada${completedTodos.length > 1 ? 's' : ''}?`,
        'Esta acción no se puede deshacer.',
        '🗑️'
    );
}

/**
 * Limpiar todas las tareas
 */
function clearAll() {
    if (todos.length === 0) {
        showNotification('ℹ️ No hay tareas para eliminar', 'info');
        return;
    }
    
    pendingAction = () => {
        const count = todos.length;
        todos = [];
        saveTodos();
        renderTodos();
        showNotification(`🚨 ${count} tarea${count > 1 ? 's' : ''} eliminada${count > 1 ? 's' : ''}`, 'success');
    };
    
    showModal(
        `¿Eliminar TODAS las ${todos.length} tareas?`,
        'Esta acción eliminará todas tus tareas y no se puede deshacer.',
        '🚨'
    );
}

/**
 * Filtrar tareas
 */
function filterTodos() {
    let filtered = todos;
    
    // Aplicar filtro de estado
    if (currentFilter === 'active') {
        filtered = filtered.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filtered = filtered.filter(t => t.completed);
    }
    
    // Aplicar búsqueda
    if (searchTerm) {
        filtered = filtered.filter(t => 
            t.text.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    return filtered;
}

/**
 * Renderizar lista de tareas
 */
function renderTodos() {
    const filteredTodos = filterTodos();
    
    // Limpiar lista
    todoList.innerHTML = '';
    
    // Renderizar cada tarea
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        const time = formatTime(new Date(todo.createdAt));
        
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.completed ? 'checked' : ''}
                data-id="${todo.id}"
            >
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <span class="todo-time">${time}</span>
            <button class="delete-btn" data-id="${todo.id}">
                Eliminar
            </button>
        `;
        
        todoList.appendChild(li);
    });
    
    updateCounts();
    updateProgress();
}

/**
 * Actualizar contadores
 */
function updateCounts() {
    const total = todos.length;
    const active = todos.filter(t => !t.completed).length;
    const completed = todos.filter(t => t.completed).length;
    
    allCount.textContent = total;
    activeCount.textContent = active;
    completedCount.textContent = completed;
}

/**
 * Actualizar barra de progreso
 */
function updateProgress() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    
    if (total === 0) {
        progressBar.style.width = '0%';
        progressPercent.textContent = '0%';
        progressText.textContent = '0 de 0 completadas';
        return;
    }
    
    const percentage = Math.round((completed / total) * 100);
    progressBar.style.width = percentage + '%';
    progressPercent.textContent = percentage + '%';
    progressText.textContent = `${completed} de ${total} completadas`;
}

/**
 * Guardar en localStorage
 */
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

/**
 * Cambiar filtro
 */
function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    renderTodos();
}

/**
 * Búsqueda de tareas
 */
function searchTodos(term) {
    searchTerm = term;
    renderTodos();
    
    if (term) {
        clearSearchBtn.classList.add('show');
    } else {
        clearSearchBtn.classList.remove('show');
    }
}

/**
 * Limpiar búsqueda
 */
function clearSearch() {
    searchInput.value = '';
    searchTodos('');
    searchInput.focus();
}

/**
 * Mostrar modal
 */
function showModal(title, message, icon = '⚠️') {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalIcon.textContent = icon;
    confirmModal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

/**
 * Cerrar modal
 */
function closeModal() {
    confirmModal.classList.remove('show');
    document.body.style.overflow = 'auto';
    pendingAction = null;
}

/**
 * Ejecutar acción confirmada
 */
function executeConfirm() {
    if (pendingAction) {
        pendingAction();
        closeModal();
    }
}

/**
 * Mostrar notificación
 */
function showNotification(message, type = 'success') {
    notifText.textContent = message;
    
    // Cambiar icono y color según tipo
    if (type === 'warning') {
        notifIcon.textContent = '⚠️';
        notification.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
    } else if (type === 'info') {
        notifIcon.textContent = 'ℹ️';
        notification.style.background = 'linear-gradient(135deg, #3b82f6, #2563eb)';
    } else if (type === 'error') {
        notifIcon.textContent = '❌';
        notification.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    } else {
        notifIcon.textContent = '✅';
        notification.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    }
    
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

/**
 * Reconocimiento de voz
 */
function startVoiceRecognition() {
    if (!('webkitSpeechRecognition' in window)) {
        showNotification('❌ Tu navegador no soporta reconocimiento de voz', 'error');
        return;
    }
    
    const recognition = new webkitSpeechRecognition();
    recognition.lang = 'es-ES';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    voiceBtn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    voiceBtn.style.animation = 'pulse 1s infinite';
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        todoInput.value = transcript;
        showNotification('🎤 Texto capturado correctamente', 'success');
    };
    
    recognition.onerror = () => {
        showNotification('❌ Error al capturar voz', 'error');
    };
    
    recognition.onend = () => {
        voiceBtn.style.background = '';
        voiceBtn.style.animation = '';
    };
    
    recognition.start();
    showNotification('🎤 Escuchando... Di tu tarea', 'info');
}

/**
 * Formatear tiempo
 */
function formatTime(date) {
    const now = new Date();
    const diff = now - date;
    
    // Minutos
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return minutes <= 0 ? 'Ahora' : `Hace ${minutes} min`;
    }
    
    // Horas
    if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
    }
    
    // Días
    const days = Math.floor(diff / 86400000);
    if (days === 1) return 'Ayer';
    if (days < 7) return `Hace ${days} días`;
    
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

/**
 * Escapar HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Actualizar fecha y hora
 */
function updateDateTime() {
    const now = new Date();
    
    // Fecha
    const dateOptions = { weekday: 'long', day: 'numeric', month: 'long' };
    currentDate.textContent = now.toLocaleDateString('es-ES', dateOptions);
    
    // Hora
    const timeOptions = { hour: '2-digit', minute: '2-digit' };
    currentTime.textContent = now.toLocaleTimeString('es-ES', timeOptions);
}

// ==================== EVENT LISTENERS ====================

// Añadir tarea
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// Reconocimiento de voz
voiceBtn.addEventListener('click', startVoiceRecognition);

// Event delegation para checkboxes y botones de eliminar
todoList.addEventListener('click', (e) => {
    // Checkbox
    if (e.target.classList.contains('todo-checkbox')) {
        const id = parseInt(e.target.dataset.id);
        toggleTodo(id);
    }
    
    // Botón eliminar
    if (e.target.classList.contains('delete-btn')) {
        const id = parseInt(e.target.dataset.id);
        deleteTodo(id);
    }
});

// Filtros
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// Búsqueda
searchInput.addEventListener('input', (e) => {
    searchTodos(e.target.value);
});

clearSearchBtn.addEventListener('click', clearSearch);

// Limpiar tareas
clearCompletedBtn.addEventListener('click', clearCompleted);
clearAllBtn.addEventListener('click', clearAll);

// Modal
cancelBtn.addEventListener('click', closeModal);
confirmBtn.addEventListener('click', executeConfirm);

document.querySelector('.modal-overlay').addEventListener('click', closeModal);

// Cerrar modal con ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && confirmModal.classList.contains('show')) {
        closeModal();
    }
});

// ==================== INICIALIZACIÓN ====================

// Renderizar tareas iniciales
renderTodos();

// Actualizar fecha y hora
updateDateTime();
setInterval(updateDateTime, 60000); // Actualizar cada minuto

// Mensaje de bienvenida
setTimeout(() => {
    if (todos.length === 0) {
        showNotification('👋 ¡Bienvenido! Añade tu primera tarea', 'info');
    } else {
        const pending = todos.filter(t => !t.completed).length;
        if (pending > 0) {
            showNotification(`📋 Tienes ${pending} tarea${pending > 1 ? 's' : ''} pendiente${pending > 1 ? 's' : ''}`, 'info');
        } else {
            showNotification('🎉 ¡Todas las tareas completadas!', 'success');
        }
    }
}, 1000);

// CSS para animación de pulso del botón de voz
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
        }
        50% {
            transform: scale(1.05);
            box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
        }
    }
`;
document.head.appendChild(style);

// Console Art
console.log('%c📋 ToDo App Pro', 'color: #6366f1; font-size: 28px; font-weight: bold;');
console.log('%c✨ Aplicación de Tareas Avanzada', 'color: #94a3b8; font-size: 16px;');
console.log('%c', '');
console.log('%c💡 Características:', 'color: #f59e0b; font-size: 16px; font-weight: bold;');
console.log('%c✓ Añadir, completar y eliminar tareas', 'color: #22c55e;');
console.log('%c✓ Filtros (Todas, Activas, Completadas)', 'color: #22c55e;');
console.log('%c✓ Búsqueda en tiempo real', 'color: #22c55e;');
console.log('%c✓ Reconocimiento de voz', 'color: #22c55e;');
console.log('%c✓ LocalStorage persistente', 'color: #22c55e;');
console.log('%c✓ Modal de confirmación', 'color: #22c55e;');
console.log('%c✓ Notificaciones toast', 'color: #22c55e;');
console.log('%c✓ Barra de progreso', 'color: #22c55e;');
console.log('%c✓ Fecha y hora en tiempo real', 'color: #22c55e;');
console.log('%c✓ Diseño responsive', 'color: #22c55e;');
console.log('%c', '');
console.log('%c⌨️ Atajos:', 'color: #ec4899; font-size: 16px; font-weight: bold;');
console.log('%cEnter - Añadir tarea', 'color: #94a3b8;');
console.log('%cESC - Cerrar modal', 'color: #94a3b8;');
console.log('%c🎤 - Click en micrófono para voz', 'color: #94a3b8;');