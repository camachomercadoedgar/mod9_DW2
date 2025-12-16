// ==================== ELEMENTOS DEL DOM ====================
const itemInput = document.getElementById('itemInput');
const addBtn = document.getElementById('addBtn');
const itemList = document.getElementById('itemList');
const itemCount = document.getElementById('itemCount');
const completedCount = document.getElementById('completedCount');
const clearAllBtn = document.getElementById('clearAllBtn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const confirmModal = document.getElementById('confirmModal');
const cancelBtn = document.getElementById('cancelBtn');
const confirmBtn = document.getElementById('confirmBtn');
const modalMessage = document.getElementById('modalMessage');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');

// ==================== VARIABLES GLOBALES ====================
let items = [];
let currentFilter = 'all';
let pendingAction = null;

// ==================== FUNCIONES PRINCIPALES ====================

/**
 * Actualizar contadores
 */
function updateCounters() {
    const total = items.length;
    const completed = items.filter(item => item.completed).length;
    
    itemCount.textContent = total;
    completedCount.textContent = completed;
}

/**
 * Generar ID único
 */
function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

/**
 * Crear elemento de lista
 */
function createListItem(item) {
    const li = document.createElement('li');
    li.className = `list-item ${item.completed ? 'completed' : ''}`;
    li.dataset.id = item.id;
    li.dataset.filter = item.completed ? 'completed' : 'active';
    
    li.innerHTML = `
        <div class="checkbox-wrapper">
            <div class="custom-checkbox" onclick="toggleComplete('${item.id}')">
                ${item.completed ? '✓' : ''}
            </div>
        </div>
        <span class="item-text">${escapeHtml(item.text)}</span>
        <input type="text" class="edit-input" value="${escapeHtml(item.text)}">
        <div class="item-buttons">
            <button class="btn-icon-small btn-edit" onclick="enableEdit('${item.id}')" title="Editar">
                ✏️
            </button>
            <button class="btn-icon-small btn-save" onclick="saveEdit('${item.id}')" title="Guardar">
                ✅
            </button>
            <button class="btn-icon-small btn-delete" onclick="confirmDelete('${item.id}')" title="Eliminar">
                🗑️
            </button>
        </div>
    `;
    
    return li;
}

/**
 * Escapar HTML para prevenir XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Renderizar lista
 */
function renderList() {
    itemList.innerHTML = '';
    
    const filteredItems = items.filter(item => {
        if (currentFilter === 'all') return true;
        if (currentFilter === 'active') return !item.completed;
        if (currentFilter === 'completed') return item.completed;
    });
    
    filteredItems.forEach(item => {
        const listItem = createListItem(item);
        itemList.appendChild(listItem);
    });
    
    updateCounters();
}

/**
 * Añadir nuevo item
 */
function addItem() {
    const text = itemInput.value.trim();
    
    if (text === '') {
        showNotification('⚠️ Por favor escribe algo antes de añadir', 'warning');
        itemInput.focus();
        return;
    }
    
    const newItem = {
        id: generateId(),
        text: text,
        completed: false
    };
    
    items.push(newItem);
    itemInput.value = '';
    itemInput.focus();
    
    renderList();
    showNotification('✅ Item añadido correctamente', 'success');
    saveToLocalStorage();
}

/**
 * Toggle completado
 */
function toggleComplete(id) {
    const item = items.find(i => i.id === id);
    if (item) {
        item.completed = !item.completed;
        renderList();
        showNotification(item.completed ? '✅ Item completado' : '↩️ Item reactivado', 'success');
        saveToLocalStorage();
    }
}

/**
 * Activar modo edición
 */
function enableEdit(id) {
    const listItem = document.querySelector(`[data-id="${id}"]`);
    if (listItem) {
        listItem.classList.add('editing');
        const editInput = listItem.querySelector('.edit-input');
        editInput.focus();
        editInput.select();
    }
}

/**
 * Guardar edición
 */
function saveEdit(id) {
    const listItem = document.querySelector(`[data-id="${id}"]`);
    if (!listItem) return;
    
    const editInput = listItem.querySelector('.edit-input');
    const newText = editInput.value.trim();
    
    if (newText === '') {
        showNotification('⚠️ El texto no puede estar vacío', 'warning');
        return;
    }
    
    const item = items.find(i => i.id === id);
    if (item) {
        item.text = newText;
        listItem.classList.remove('editing');
        renderList();
        showNotification('✏️ Item editado correctamente', 'success');
        saveToLocalStorage();
    }
}

/**
 * Confirmar eliminación
 */
function confirmDelete(id) {
    pendingAction = () => deleteItem(id);
    showModal('¿Eliminar este item?', 'Esta acción no se puede deshacer.');
}

/**
 * Eliminar item
 */
function deleteItem(id) {
    items = items.filter(i => i.id !== id);
    renderList();
    showNotification('🗑️ Item eliminado', 'success');
    saveToLocalStorage();
}

/**
 * Limpiar completados
 */
function clearCompleted() {
    const completedItems = items.filter(i => i.completed).length;
    
    if (completedItems === 0) {
        showNotification('ℹ️ No hay items completados para eliminar', 'info');
        return;
    }
    
    pendingAction = () => {
        items = items.filter(i => !i.completed);
        renderList();
        showNotification(`🗑️ ${completedItems} items eliminados`, 'success');
        saveToLocalStorage();
    };
    
    showModal(
        `¿Limpiar ${completedItems} item${completedItems > 1 ? 's' : ''} completado${completedItems > 1 ? 's' : ''}?`,
        'Esta acción no se puede deshacer.'
    );
}

/**
 * Limpiar todo
 */
function clearAll() {
    if (items.length === 0) {
        showNotification('ℹ️ La lista ya está vacía', 'info');
        return;
    }
    
    pendingAction = () => {
        const count = items.length;
        items = [];
        renderList();
        showNotification(`🗑️ ${count} items eliminados`, 'success');
        saveToLocalStorage();
    };
    
    showModal(
        `¿Eliminar todos los ${items.length} items?`,
        'Esta acción eliminará todos los items de la lista.'
    );
}

/**
 * Cambiar filtro
 */
function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    renderList();
}

/**
 * Mostrar modal
 */
function showModal(title, message) {
    modalMessage.textContent = message;
    document.querySelector('.modal-title').textContent = title;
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
 * Confirmar acción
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
    notificationText.textContent = message;
    
    // Cambiar icono según tipo
    const icon = document.querySelector('.notification-icon');
    if (type === 'warning') {
        icon.textContent = '⚠️';
        notification.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
    } else if (type === 'info') {
        icon.textContent = 'ℹ️';
        notification.style.background = 'linear-gradient(135deg, #3b82f6, #2563eb)';
    } else {
        icon.textContent = '✅';
        notification.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    }
    
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

/**
 * LocalStorage
 */
function saveToLocalStorage() {
    localStorage.setItem('todoItems', JSON.stringify(items));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('todoItems');
    if (saved) {
        items = JSON.parse(saved);
        renderList();
    }
}

// ==================== EVENT LISTENERS ====================

// Añadir item con botón
addBtn.addEventListener('click', addItem);

// Añadir item con Enter
itemInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addItem();
    }
});

// Guardar edición con Enter
itemList.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.target.classList.contains('edit-input')) {
        const listItem = e.target.closest('.list-item');
        const id = listItem.dataset.id;
        saveEdit(id);
    }
});

// Cancelar edición con Escape
itemList.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && e.target.classList.contains('edit-input')) {
        const listItem = e.target.closest('.list-item');
        listItem.classList.remove('editing');
    }
});

// Filtros
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// Limpiar completados
clearCompletedBtn.addEventListener('click', clearCompleted);

// Limpiar todo
clearAllBtn.addEventListener('click', clearAll);

// Modal
cancelBtn.addEventListener('click', closeModal);
confirmBtn.addEventListener('click', executeConfirm);

// Cerrar modal al hacer clic en overlay
document.querySelector('.modal-overlay').addEventListener('click', closeModal);

// Cerrar modal con ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && confirmModal.classList.contains('show')) {
        closeModal();
    }
});

// ==================== FUNCIONES GLOBALES (llamadas desde HTML) ====================
window.toggleComplete = toggleComplete;
window.enableEdit = enableEdit;
window.saveEdit = saveEdit;
window.confirmDelete = confirmDelete;

// ==================== INICIALIZACIÓN ====================
loadFromLocalStorage();

// Mensaje de bienvenida
setTimeout(() => {
    if (items.length === 0) {
        showNotification('👋 ¡Bienvenido! Añade tu primer item', 'info');
    } else {
        showNotification(`📋 ${items.length} item${items.length > 1 ? 's' : ''} cargado${items.length > 1 ? 's' : ''}`, 'success');
    }
}, 500);

// Console art
console.log('%c📋 Manipulador de Lista Pro', 'color: #6366f1; font-size: 24px; font-weight: bold;');
console.log('%c✨ Lista de Tareas Avanzada', 'color: #94a3b8; font-size: 14px;');
console.log('%c', '');
console.log('%c💡 Características:', 'color: #f59e0b; font-size: 14px; font-weight: bold;');
console.log('%c✓ Añadir, editar y eliminar items', 'color: #22c55e;');
console.log('%c✓ Marcar como completado', 'color: #22c55e;');
console.log('%c✓ Filtros (Todos, Activos, Completados)', 'color: #22c55e;');
console.log('%c✓ LocalStorage persistente', 'color: #22c55e;');
console.log('%c✓ Modal de confirmación', 'color: #22c55e;');
console.log('%c✓ Notificaciones toast', 'color: #22c55e;');
console.log('%c✓ Contadores en tiempo real', 'color: #22c55e;');
console.log('%c', '');
console.log('%c⌨️ Atajos:', 'color: #ec4899; font-size: 14px; font-weight: bold;');
console.log('%cEnter - Añadir/Guardar', 'color: #94a3b8;');
console.log('%cESC - Cancelar edición/Cerrar modal', 'color: #94a3b8;');