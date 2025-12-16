// Estado de la aplicación
let modalOpenCount = 0;
let currentLightboxIndex = 0;
const galleryImages = [];

// Elementos del DOM
const modalTriggers = document.querySelectorAll('[data-modal]');
const modals = document.querySelectorAll('.modal');
const body = document.body;
const modalCountDisplay = document.getElementById('modalOpenCount');
const toastContainer = document.getElementById('toastContainer');
const shortcutsBtn = document.getElementById('shortcutsBtn');
const shortcutsPanel = document.getElementById('shortcutsPanel');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');

/**
 * Inicializar aplicación
 */
function init() {
    setupEventListeners();
    initializeGallery();
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    console.log('✅ Sistema de modales inicializado');
    console.log(`📊 Total de modales: ${modals.length}`);
    console.log('⌨️ Presiona ESC para cerrar modales');
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Event listeners para abrir modales
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const modalId = trigger.dataset.modal;
            openModal(modalId);
        });
    });
    
    // Event listeners para cada modal
    modals.forEach(modal => {
        setupModalListeners(modal);
    });
    
    // Cerrar con tecla ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
            closeLightbox();
        }
    });
    
    // Shortcuts toggle
    if (shortcutsBtn) {
        shortcutsBtn.addEventListener('click', () => {
            shortcutsPanel.classList.toggle('active');
        });
    }
    
    // Formulario de contacto
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
    
    // Botón de confirmación (Modal 2)
    const confirmBtn = document.getElementById('confirmBtn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', handleConfirmation);
    }
    
    // Input de confirmación de eliminación (Modal 5)
    const confirmText = document.getElementById('confirmText');
    const deleteBtn = document.getElementById('deleteBtn');
    if (confirmText && deleteBtn) {
        confirmText.addEventListener('input', (e) => {
            deleteBtn.disabled = e.target.value !== 'ELIMINAR';
        });
        
        deleteBtn.addEventListener('click', handleDelete);
    }
    
    // Lightbox controls
    setupLightbox();
}

/**
 * Configurar listeners para un modal específico
 */
function setupModalListeners(modal) {
    // Botón de cerrar (X)
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeModal(modal);
        });
    }
    
    // Botones de cancelar
    const cancelBtns = modal.querySelectorAll('.cancel-btn');
    cancelBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(modal);
        });
    });
    
    // Click en el overlay
    const overlay = modal.querySelector('.modal-overlay');
    if (overlay) {
        overlay.addEventListener('click', () => {
            closeModal(modal);
        });
    }
    
    // Prevenir cierre al hacer click dentro del contenido
    const content = modal.querySelector('.modal-content');
    if (content) {
        content.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
    
    // Botones "Entendido" o similares
    const actionBtns = modal.querySelectorAll('.btn-primary:not([type="submit"])');
    actionBtns.forEach(btn => {
        if (!btn.closest('form')) {
            btn.addEventListener('click', () => {
                closeModal(modal);
            });
        }
    });
}

/**
 * Abrir modal
 */
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    
    if (!modal) {
        console.error(`Modal ${modalId} no encontrado`);
        return;
    }
    
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('modal-open');
    
    modalOpenCount++;
    updateModalCount();
    
    // Focus en el primer elemento interactivo
    setTimeout(() => {
        const firstInput = modal.querySelector('input, textarea, button:not(.modal-close)');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
    
    console.log(`📂 Modal abierto: ${modalId}`);
    showToast(`Modal ${modalId} abierto`, 'info');
}

/**
 * Cerrar modal
 */
function closeModal(modal) {
    if (!modal) return;
    
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    body.classList.remove('modal-open');
    
    // Reset de formularios si existen
    const form = modal.querySelector('form');
    if (form) {
        form.reset();
    }
    
    // Reset de inputs de confirmación
    const confirmInput = modal.querySelector('#confirmText');
    const deleteBtn = modal.querySelector('#deleteBtn');
    if (confirmInput && deleteBtn) {
        confirmInput.value = '';
        deleteBtn.disabled = true;
    }
    
    console.log('✅ Modal cerrado');
}

/**
 * Cerrar todos los modales
 */
function closeAllModals() {
    modals.forEach(modal => {
        closeModal(modal);
    });
}

/**
 * Actualizar contador de modales
 */
function updateModalCount() {
    if (modalCountDisplay) {
        modalCountDisplay.textContent = modalOpenCount;
        
        // Animación del contador
        modalCountDisplay.style.transform = 'scale(1.3)';
        setTimeout(() => {
            modalCountDisplay.style.transform = 'scale(1)';
        }, 300);
    }
}

/**
 * Manejar envío del formulario de contacto
 */
function handleContactSubmit(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value;
    
    // Validación
    if (!firstName || !lastName || !email || !subject || !message) {
        showToast('Por favor completa todos los campos requeridos', 'error');
        return;
    }
    
    // Simular envío
    showToast('Enviando mensaje...', 'info');
    
    setTimeout(() => {
        closeAllModals();
        showToast('¡Mensaje enviado con éxito! Te contactaremos pronto.', 'success');
        
        console.log('📧 Formulario enviado:', {
            firstName,
            lastName,
            email,
            phone,
            subject,
            message
        });
    }, 1500);
}

/**
 * Manejar confirmación (Modal 2)
 */
function handleConfirmation() {
    closeAllModals();
    showToast('¡Acción confirmada exitosamente!', 'success');
    
    // Aquí iría la lógica real de confirmación
    console.log('✅ Acción confirmada');
}

/**
 * Manejar eliminación (Modal 5)
 */
function handleDelete() {
    const confirmText = document.getElementById('confirmText').value;
    
    if (confirmText !== 'ELIMINAR') {
        showToast('Texto de confirmación incorrecto', 'error');
        return;
    }
    
    // Simular eliminación
    showToast('Eliminando...', 'warning');
    
    setTimeout(() => {
        closeAllModals();
        showToast('Elementos eliminados permanentemente', 'success');
        
        console.log('🗑️ Elementos eliminados');
    }, 1500);
}

/**
 * Actualizar fecha y hora (Modal 2)
 */
function updateDateTime() {
    const currentDate = document.getElementById('currentDate');
    const currentTime = document.getElementById('currentTime');
    
    if (currentDate && currentTime) {
        const now = new Date();
        
        const dateOptions = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        currentDate.textContent = now.toLocaleDateString('es-ES', dateOptions);
        
        const timeOptions = { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit' 
        };
        currentTime.textContent = now.toLocaleTimeString('es-ES', timeOptions);
    }
}

/**
 * Inicializar galería
 */
function initializeGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        if (img) {
            galleryImages.push({
                src: img.src,
                alt: img.alt,
                caption: item.querySelector('.gallery-overlay p')?.textContent || ''
            });
            
            item.addEventListener('click', () => {
                openLightbox(index);
            });
        }
    });
}

/**
 * Configurar lightbox
 */
function setupLightbox() {
    if (!lightbox) return;
    
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const lightboxOverlay = lightbox.querySelector('.lightbox-overlay');
    const lightboxPrev = lightbox.querySelector('.lightbox-prev');
    const lightboxNext = lightbox.querySelector('.lightbox-next');
    
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    
    if (lightboxOverlay) {
        lightboxOverlay.addEventListener('click', closeLightbox);
    }
    
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => showPrevImage());
    }
    
    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => showNextImage());
    }
    
    // Navegación con teclado
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        switch(e.key) {
            case 'ArrowLeft':
                showPrevImage();
                break;
            case 'ArrowRight':
                showNextImage();
                break;
        }
    });
}

/**
 * Abrir lightbox
 */
function openLightbox(index) {
    if (!galleryImages.length) return;
    
    currentLightboxIndex = index;
    updateLightboxImage();
    lightbox.classList.add('active');
    body.classList.add('modal-open');
    
    console.log(`🖼️ Lightbox abierto: imagen ${index + 1}`);
}

/**
 * Cerrar lightbox
 */
function closeLightbox() {
    lightbox.classList.remove('active');
    body.classList.remove('modal-open');
}

/**
 * Actualizar imagen del lightbox
 */
function updateLightboxImage() {
    const image = galleryImages[currentLightboxIndex];
    if (image && lightboxImage && lightboxCaption) {
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        lightboxCaption.textContent = image.caption;
    }
}

/**
 * Mostrar imagen anterior
 */
function showPrevImage() {
    currentLightboxIndex = (currentLightboxIndex - 1 + galleryImages.length) % galleryImages.length;
    updateLightboxImage();
}

/**
 * Mostrar imagen siguiente
 */
function showNextImage() {
    currentLightboxIndex = (currentLightboxIndex + 1) % galleryImages.length;
    updateLightboxImage();
}

/**
 * Mostrar notificación toast
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.info}</span>
        <span class="toast-message">${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remover después de 4 segundos
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// Animación de salida para toast
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Exportar funciones para uso externo
window.modalApp = {
    openModal,
    closeModal,
    closeAllModals,
    showToast
};