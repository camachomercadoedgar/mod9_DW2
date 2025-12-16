// ==================== DATOS DE IMÁGENES ====================
const images = [
    {
        id: 1,
        url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
        title: 'Montañas al Amanecer',
        category: 'naturaleza',
        description: 'Hermoso paisaje montañoso con los primeros rayos del sol'
    },
    {
        id: 2,
        url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800',
        title: 'Ciudad Moderna',
        category: 'ciudad',
        description: 'Rascacielos iluminados en una gran metrópoli'
    },
    {
        id: 3,
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
        title: 'Tecnología Digital',
        category: 'tecnologia',
        description: 'Circuitos y componentes de tecnología avanzada'
    },
    {
        id: 4,
        url: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800',
        title: 'Retrato Profesional',
        category: 'personas',
        description: 'Fotografía de retrato con iluminación profesional'
    },
    {
        id: 5,
        url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800',
        title: 'Bosque Mágico',
        category: 'naturaleza',
        description: 'Sendero místico entre árboles centenarios'
    },
    {
        id: 6,
        url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800',
        title: 'Skyline Nocturno',
        category: 'ciudad',
        description: 'Horizonte urbano iluminado bajo las estrellas'
    },
    {
        id: 7,
        url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800',
        title: 'Gadgets Modernos',
        category: 'tecnologia',
        description: 'Colección de dispositivos tecnológicos de última generación'
    },
    {
        id: 8,
        url: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800',
        title: 'Equipo de Trabajo',
        category: 'personas',
        description: 'Grupo colaborativo en ambiente profesional'
    }
];

// ==================== VARIABLES GLOBALES ====================
let currentFilter = 'all';
let currentView = 'grid';
let currentSort = 'default';
let searchTerm = '';
let filteredImages = [...images];
let currentLightboxIndex = 0;

// ==================== ELEMENTOS DEL DOM ====================
const gallery = document.getElementById('gallery');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const filterBtns = document.querySelectorAll('.filter-btn');
const viewBtns = document.querySelectorAll('.view-btn');
const sortSelect = document.getElementById('sortSelect');
const resetFiltersBtn = document.getElementById('resetFilters');
const imageCount = document.getElementById('imageCount');
const totalCount = document.getElementById('totalCount');
const totalImages = document.getElementById('totalImages');
const noResults = document.getElementById('noResults');

// Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxCategory = document.getElementById('lightboxCategory');
const lightboxDescription = document.getElementById('lightboxDescription');
const lightboxCounter = document.getElementById('lightboxCounter');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxThumbnails = document.getElementById('lightboxThumbnails');

// Notificación
const notification = document.getElementById('notification');
const notifIcon = document.getElementById('notifIcon');
const notifText = document.getElementById('notifText');

// ==================== FUNCIONES PRINCIPALES ====================

/**
 * Renderizar galería
 */
function renderGallery() {
    gallery.innerHTML = '';
    
    if (filteredImages.length === 0) {
        noResults.classList.add('show');
        gallery.style.display = 'none';
        return;
    }
    
    noResults.classList.remove('show');
    gallery.style.display = 'grid';
    
    filteredImages.forEach((image, index) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.dataset.id = image.id;
        item.dataset.index = index;
        item.dataset.category = image.category;
        
        item.innerHTML = `
            <img src="${image.url}" alt="${image.title}" loading="lazy">
            <div class="gallery-info">
                <span class="gallery-category">${getCategoryIcon(image.category)} ${capitalizeFirst(image.category)}</span>
                <h3>${image.title}</h3>
                <p class="gallery-description">${image.description}</p>
            </div>
        `;
        
        item.addEventListener('click', () => {
            openLightbox(index);
            showNotification('🖼️ Imagen abierta', 'info');
        });
        
        gallery.appendChild(item);
    });
    
    updateCounts();
}

/**
 * Aplicar filtros y búsqueda
 */
function applyFilters() {
    filteredImages = images.filter(image => {
        const matchesCategory = currentFilter === 'all' || image.category === currentFilter;
        const matchesSearch = searchTerm === '' || 
            image.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            image.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            image.category.toLowerCase().includes(searchTerm.toLowerCase());
        
        return matchesCategory && matchesSearch;
    });
    
    applySorting();
    renderGallery();
}

/**
 * Aplicar ordenamiento
 */
function applySorting() {
    switch(currentSort) {
        case 'title-asc':
            filteredImages.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'title-desc':
            filteredImages.sort((a, b) => b.title.localeCompare(a.title));
            break;
        case 'category':
            filteredImages.sort((a, b) => a.category.localeCompare(b.category));
            break;
        default:
            filteredImages = filteredImages.sort((a, b) => a.id - b.id);
    }
}

/**
 * Actualizar contadores
 */
function updateCounts() {
    imageCount.textContent = filteredImages.length;
    totalCount.textContent = images.length;
    
    // Actualizar contadores de categorías
    const counts = {
        all: images.length,
        naturaleza: images.filter(img => img.category === 'naturaleza').length,
        ciudad: images.filter(img => img.category === 'ciudad').length,
        tecnologia: images.filter(img => img.category === 'tecnologia').length,
        personas: images.filter(img => img.category === 'personas').length
    };
    
    Object.keys(counts).forEach(cat => {
        const countElement = document.getElementById(`count-${cat}`);
        if (countElement) {
            countElement.textContent = counts[cat];
        }
    });
}

/**
 * Cambiar filtro de categoría
 */
function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    applyFilters();
    showNotification(`🏷️ Filtro: ${capitalizeFirst(filter)}`, 'info');
}

/**
 * Cambiar vista
 */
function changeView(view) {
    currentView = view;
    viewBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });
    
    gallery.className = 'gallery';
    
    if (view === 'list') {
        gallery.classList.add('list-view');
    } else if (view === 'masonry') {
        gallery.classList.add('masonry-view');
    }
    
    showNotification(`👁️ Vista: ${view}`, 'info');
}

/**
 * Búsqueda
 */
function searchImages(term) {
    searchTerm = term.trim();
    
    if (searchTerm) {
        clearSearchBtn.classList.add('show');
    } else {
        clearSearchBtn.classList.remove('show');
    }
    
    applyFilters();
}

/**
 * Limpiar búsqueda
 */
function clearSearch() {
    searchInput.value = '';
    searchTerm = '';
    clearSearchBtn.classList.remove('show');
    applyFilters();
    searchInput.focus();
    showNotification('🔍 Búsqueda limpiada', 'info');
}

/**
 * Resetear todos los filtros
 */
function resetFilters() {
    searchInput.value = '';
    searchTerm = '';
    currentFilter = 'all';
    currentSort = 'default';
    sortSelect.value = 'default';
    
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === 'all');
    });
    
    clearSearchBtn.classList.remove('show');
    applyFilters();
    showNotification('🔄 Filtros reseteados', 'success');
}

/**
 * Cambiar ordenamiento
 */
function changeSorting(sort) {
    currentSort = sort;
    applyFilters();
    showNotification(`📊 Ordenado: ${getSortLabel(sort)}`, 'info');
}

// ==================== LIGHTBOX ====================

/**
 * Abrir lightbox
 */
function openLightbox(index) {
    currentLightboxIndex = index;
    updateLightbox();
    renderThumbnails();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Cerrar lightbox
 */
function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = 'auto';
}

/**
 * Actualizar contenido del lightbox
 */
function updateLightbox() {
    const image = filteredImages[currentLightboxIndex];
    
    lightboxImg.src = image.url;
    lightboxTitle.textContent = image.title;
    lightboxCategory.textContent = `${getCategoryIcon(image.category)} ${capitalizeFirst(image.category)}`;
    lightboxDescription.textContent = image.description;
    lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${filteredImages.length}`;
    
    updateThumbnailsActive();
}

/**
 * Renderizar miniaturas
 */
function renderThumbnails() {
    lightboxThumbnails.innerHTML = '';
    
    filteredImages.forEach((image, index) => {
        const thumb = document.createElement('div');
        thumb.className = `thumb-item ${index === currentLightboxIndex ? 'active' : ''}`;
        thumb.innerHTML = `<img src="${image.url}" alt="${image.title}">`;
        
        thumb.addEventListener('click', () => {
            currentLightboxIndex = index;
            updateLightbox();
        });
        
        lightboxThumbnails.appendChild(thumb);
    });
}

/**
 * Actualizar miniatura activa
 */
function updateThumbnailsActive() {
    const thumbs = lightboxThumbnails.querySelectorAll('.thumb-item');
    thumbs.forEach((thumb, index) => {
        thumb.classList.toggle('active', index === currentLightboxIndex);
    });
}

/**
 * Siguiente imagen
 */
function nextImage() {
    currentLightboxIndex = (currentLightboxIndex + 1) % filteredImages.length;
    updateLightbox();
}

/**
 * Imagen anterior
 */
function prevImage() {
    currentLightboxIndex = (currentLightboxIndex - 1 + filteredImages.length) % filteredImages.length;
    updateLightbox();
}

// ==================== NOTIFICACIONES ====================

/**
 * Mostrar notificación
 */
function showNotification(message, type = 'info') {
    notifText.textContent = message;
    
    if (type === 'info') {
        notifIcon.textContent = 'ℹ️';
        notification.style.background = 'linear-gradient(135deg, #3b82f6, #2563eb)';
    } else if (type === 'success') {
        notifIcon.textContent = '✅';
        notification.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    } else if (type === 'warning') {
        notifIcon.textContent = '⚠️';
        notification.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
    }
    
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ==================== UTILIDADES ====================

/**
 * Capitalizar primera letra
 */
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Obtener icono de categoría
 */
function getCategoryIcon(category) {
    const icons = {
        naturaleza: '🌿',
        ciudad: '🏙️',
        tecnologia: '💻',
        personas: '👥'
    };
    return icons[category] || '📷';
}

/**
 * Obtener etiqueta de ordenamiento
 */
function getSortLabel(sort) {
    const labels = {
        'default': 'Por defecto',
        'title-asc': 'Título A-Z',
        'title-desc': 'Título Z-A',
        'category': 'Por categoría'
    };
    return labels[sort] || 'Por defecto';
}

// ==================== EVENT LISTENERS ====================

// Búsqueda
searchInput.addEventListener('input', (e) => {
    searchImages(e.target.value);
});

clearSearchBtn.addEventListener('click', clearSearch);

// Filtros
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// Vista
viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        changeView(btn.dataset.view);
    });
});

// Ordenamiento
sortSelect.addEventListener('change', (e) => {
    changeSorting(e.target.value);
});

// Reset
resetFiltersBtn.addEventListener('click', resetFilters);

// Lightbox controles
lightboxClose.addEventListener('click', closeLightbox);
lightboxNext.addEventListener('click', nextImage);
lightboxPrev.addEventListener('click', prevImage);

// Cerrar lightbox al hacer clic en el fondo
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
        closeLightbox();
    }
});

// Navegación con teclado
document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    
    if (e.key === 'Escape') {
        closeLightbox();
    } else if (e.key === 'ArrowRight') {
        nextImage();
    } else if (e.key === 'ArrowLeft') {
        prevImage();
    }
});

// Hacer función resetFilters global para el botón HTML
window.resetFilters = resetFilters;

// ==================== INICIALIZACIÓN ====================

// Renderizar galería inicial
renderGallery();
totalImages.textContent = images.length;

// Mensaje de bienvenida
setTimeout(() => {
    showNotification('📸 ¡Galería cargada! Explora las imágenes', 'success');
}, 500);

// Console Art
console.log('%c📸 Galería Interactiva Pro', 'color: #6366f1; font-size: 28px; font-weight: bold;');
console.log('%c✨ Sistema de Galería Avanzado', 'color: #94a3b8; font-size: 16px;');
console.log('%c', '');
console.log('%c💡 Características:', 'color: #f59e0b; font-size: 16px; font-weight: bold;');
console.log('%c✓ Búsqueda en tiempo real', 'color: #22c55e;');
console.log('%c✓ Filtros por categoría', 'color: #22c55e;');
console.log('%c✓ 3 vistas (Grid, Lista, Masonry)', 'color: #22c55e;');
console.log('%c✓ Ordenamiento múltiple', 'color: #22c55e;');
console.log('%c✓ Lightbox con navegación', 'color: #22c55e;');
console.log('%c✓ Miniaturas en lightbox', 'color: #22c55e;');
console.log('%c✓ Contador de imágenes', 'color: #22c55e;');
console.log('%c✓ Notificaciones toast', 'color: #22c55e;');
console.log('%c✓ Navegación por teclado', 'color: #22c55e;');
console.log('%c✓ Diseño responsive', 'color: #22c55e;');
console.log('%c', '');
console.log('%c⌨️ Atajos en Lightbox:', 'color: #ec4899; font-size: 16px; font-weight: bold;');
console.log('%c← → - Navegar entre imágenes', 'color: #94a3b8;');
console.log('%cESC - Cerrar lightbox', 'color: #94a3b8;');
console.log('%cClick en miniaturas - Ir a imagen', 'color: #94a3b8;');