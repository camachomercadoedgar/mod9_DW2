// Base de datos de productos
const products = [
    {
        id: 1,
        name: 'Laptop Pro',
        price: 12999,
        description: 'Laptop de alto rendimiento para profesionales',
        emoji: '💻',
        stock: 5,
        category: 'electronics'
    },
    {
        id: 2,
        name: 'Smartphone',
        price: 8999,
        description: 'Teléfono inteligente de última generación',
        emoji: '📱',
        stock: 10,
        category: 'electronics'
    },
    {
        id: 3,
        name: 'Auriculares',
        price: 2499,
        description: 'Auriculares inalámbricos con cancelación de ruido',
        emoji: '🎧',
        stock: 15,
        category: 'accessories'
    },
    {
        id: 4,
        name: 'Tablet',
        price: 6999,
        description: 'Tablet de 10 pulgadas perfecta para trabajo',
        emoji: '📱',
        stock: 8,
        category: 'electronics'
    },
    {
        id: 5,
        name: 'Smartwatch',
        price: 4999,
        description: 'Reloj inteligente con GPS y monitor cardíaco',
        emoji: '⌚',
        stock: 12,
        category: 'accessories'
    },
    {
        id: 6,
        name: 'Cámara',
        price: 15999,
        description: 'Cámara profesional 4K con múltiples lentes',
        emoji: '📷',
        stock: 3,
        category: 'electronics'
    }
];

// Estado de la aplicación
let cart = [];
let currentFilter = 'all';
let currentSort = 'default';
let searchTerm = '';

// Elementos del DOM
const productsGrid = document.getElementById('productsGrid');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const navCartBadge = document.getElementById('navCartBadge');
const cartSummary = document.getElementById('cartSummary');
const subtotal = document.getElementById('subtotal');
const tax = document.getElementById('tax');
const shipping = document.getElementById('shipping');
const total = document.getElementById('total');
const checkoutBtn = document.getElementById('checkoutBtn');
const clearCartBtn = document.getElementById('clearCartBtn');
const confirmModal = document.getElementById('confirmModal');
const orderTotal = document.getElementById('orderTotal');
const orderNumber = document.getElementById('orderNumber');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const productsCount = document.getElementById('productsCount');
const toastContainer = document.getElementById('toastContainer');

// Constantes
const SHIPPING_COST = 50;
const TAX_RATE = 0.16;

/**
 * Inicializar aplicación
 */
function init() {
    // Cargar carrito desde memoria
    loadCart();
    
    // Renderizar productos
    renderProducts();
    
    // Renderizar carrito
    renderCart();
    
    // Actualizar contador
    updateCartCount();
    
    // Event Listeners
    setupEventListeners();
    
    console.log('🛒 TechStore inicializado');
    console.log(`📦 Productos disponibles: ${products.length}`);
    console.log(`🛍️ Items en carrito: ${cart.length}`);
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Botones de navegación
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.dataset.view;
            switchView(view);
        });
    });
    
    // Búsqueda
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value.toLowerCase();
        renderProducts();
    });
    
    // Filtros
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            renderProducts();
        });
    });
    
    // Ordenamiento
    sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderProducts();
    });
    
    // Botones del carrito
    checkoutBtn.addEventListener('click', checkout);
    clearCartBtn.addEventListener('click', clearCart);
    
    // Toggle del carrito (desktop)
    const cartToggle = document.getElementById('cartToggle');
    const cartContent = document.getElementById('cartContent');
    if (cartToggle) {
        cartToggle.addEventListener('click', () => {
            cartContent.classList.toggle('collapsed');
            const icon = cartToggle.querySelector('.toggle-icon');
            icon.textContent = cartContent.classList.contains('collapsed') ? '▲' : '▼';
        });
    }
    
    // Cerrar modal
    const modalOverlay = confirmModal.querySelector('.modal-overlay');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', closeModal);
    }
    
    // Icono del carrito
    const cartIconBtn = document.getElementById('cartIconBtn');
    if (cartIconBtn) {
        cartIconBtn.addEventListener('click', () => switchView('cart'));
    }
}

/**
 * Cambiar vista (móvil)
 */
function switchView(view) {
    const productsView = document.getElementById('productsView');
    const cartMobileView = document.getElementById('cartMobileView');
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.view === view) {
            btn.classList.add('active');
        }
    });
    
    if (view === 'products') {
        productsView.style.display = 'block';
        cartMobileView.style.display = 'none';
    } else if (view === 'cart') {
        productsView.style.display = 'none';
        cartMobileView.style.display = 'block';
        renderCartMobile();
    }
}

/**
 * Volver a productos
 */
function showProducts() {
    switchView('products');
}

/**
 * Filtrar y ordenar productos
 */
function getFilteredProducts() {
    let filtered = [...products];
    
    // Filtrar por categoría
    if (currentFilter !== 'all') {
        filtered = filtered.filter(p => p.category === currentFilter);
    }
    
    // Filtrar por búsqueda
    if (searchTerm) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm)
        );
    }
    
    // Ordenar
    switch (currentSort) {
        case 'price-asc':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            filtered.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }
    
    return filtered;
}

/**
 * Renderizar productos
 */
function renderProducts() {
    const filtered = getFilteredProducts();
    
    productsCount.textContent = filtered.length;
    productsGrid.innerHTML = '';
    
    if (filtered.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--gray);">
                <span style="font-size: 4rem; display: block; margin-bottom: 1rem;">🔍</span>
                <p style="font-size: 1.2rem; font-weight: 600;">No se encontraron productos</p>
                <p>Intenta con otros términos de búsqueda</p>
            </div>
        `;
        return;
    }
    
    filtered.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        const stockClass = product.stock < 5 ? 'low' : '';
        const stockText = product.stock < 5 ? `¡Solo ${product.stock} disponibles!` : `${product.stock} disponibles`;
        const isOutOfStock = product.stock === 0;
        
        productCard.innerHTML = `
            <div class="product-image">${product.emoji}</div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <p class="product-price">$${product.price.toLocaleString('es-MX')}</p>
                <p class="product-stock ${stockClass}">${stockText}</p>
                <button 
                    class="btn-add-cart" 
                    onclick="addToCart(${product.id})" 
                    ${isOutOfStock ? 'disabled' : ''}
                >
                    ${isOutOfStock ? '❌ Agotado' : '🛒 Añadir al Carrito'}
                </button>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
    });
}

/**
 * Añadir producto al carrito
 */
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    if (!product || product.stock === 0) {
        showToast('Producto no disponible', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity >= product.stock) {
            showToast(`No hay más stock disponible de ${product.name}`, 'error');
            return;
        }
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            emoji: product.emoji,
            quantity: 1
        });
    }
    
    saveCart();
    renderCart();
    updateCartCount();
    animateCartIcon();
    
    showToast(`${product.name} añadido al carrito`, 'success');
}

/**
 * Renderizar carrito (desktop)
 */
function renderCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart-state">
                <span class="empty-icon">🛒</span>
                <p>Tu carrito está vacío</p>
                <span class="empty-subtitle">¡Agrega productos para comenzar!</span>
            </div>
        `;
        cartSummary.style.display = 'none';
        return;
    }
    
    cartItems.innerHTML = '';
    cartSummary.style.display = 'block';
    
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        cartItem.innerHTML = `
            <div class="cart-item-image">${item.emoji}</div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${item.price.toLocaleString('es-MX')}</div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="decreaseQuantity(${item.id})">−</button>
                    <span class="qty-display">${item.quantity}</span>
                    <button class="qty-btn" onclick="increaseQuantity(${item.id})">+</button>
                    <button class="btn-remove" onclick="removeFromCart(${item.id})">🗑️ Eliminar</button>
                </div>
            </div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    updateTotals();
}

/**
 * Renderizar carrito móvil
 */
function renderCartMobile() {
    const cartItemsMobile = document.getElementById('cartItemsMobile');
    const cartSummaryMobile = document.getElementById('cartSummaryMobile');
    
    if (cart.length === 0) {
        cartItemsMobile.innerHTML = `
            <div class="empty-cart-state">
                <span class="empty-icon">🛒</span>
                <p>Tu carrito está vacío</p>
                <button class="btn-secondary" onclick="showProducts()">
                    Explorar productos
                </button>
            </div>
        `;
        cartSummaryMobile.style.display = 'none';
        return;
    }
    
    // Renderizar items
    let itemsHTML = '';
    cart.forEach(item => {
        itemsHTML += `
            <div class="cart-item">
                <div class="cart-item-image">${item.emoji}</div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toLocaleString('es-MX')}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="decreaseQuantity(${item.id})">−</button>
                        <span class="qty-display">${item.quantity}</span>
                        <button class="qty-btn" onclick="increaseQuantity(${item.id})">+</button>
                        <button class="btn-remove" onclick="removeFromCart(${item.id})">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    });
    
    cartItemsMobile.innerHTML = itemsHTML;
    
    // Renderizar resumen
    const subtotalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxAmount = subtotalAmount * TAX_RATE;
    const shippingAmount = SHIPPING_COST;
    const totalAmount = subtotalAmount + taxAmount + shippingAmount;
    
    cartSummaryMobile.innerHTML = `
        <div class="cart-summary">
            <div class="summary-row">
                <span>Subtotal:</span>
                <span>$${subtotalAmount.toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
            </div>
            <div class="summary-row">
                <span>IVA (16%):</span>
                <span>$${taxAmount.toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
            </div>
            <div class="summary-row shipping-row">
                <span>Envío:</span>
                <span>$${shippingAmount.toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-row total">
                <span>Total:</span>
                <span>$${totalAmount.toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
            </div>
            
            <button class="btn-checkout" onclick="checkout()">
                <span>💳</span>
                Proceder al Pago
            </button>
            
            <button class="btn-clear" onclick="clearCart()">
                <span>🗑️</span>
                Vaciar Carrito
            </button>
        </div>
    `;
    
    cartSummaryMobile.style.display = 'block';
}

/**
 * Aumentar cantidad
 */
function increaseQuantity(productId) {
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);
    
    if (cartItem.quantity >= product.stock) {
        showToast(`No hay más stock disponible de ${product.name}`, 'error');
        return;
    }
    
    cartItem.quantity++;
    saveCart();
    renderCart();
    renderCartMobile();
    updateCartCount();
}

/**
 * Disminuir cantidad
 */
function decreaseQuantity(productId) {
    const cartItem = cart.find(item => item.id === productId);
    
    if (cartItem.quantity > 1) {
        cartItem.quantity--;
        saveCart();
        renderCart();
        renderCartMobile();
        updateCartCount();
    } else {
        removeFromCart(productId);
    }
}

/**
 * Eliminar producto del carrito
 */
function removeFromCart(productId) {
    const item = cart.find(i => i.id === productId);
    const itemName = item ? item.name : 'Producto';
    
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
    renderCartMobile();
    updateCartCount();
    
    showToast(`${itemName} eliminado del carrito`, 'info');
}

/**
 * Actualizar totales
 */
function updateTotals() {
    const subtotalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxAmount = subtotalAmount * TAX_RATE;
    const shippingAmount = cart.length > 0 ? SHIPPING_COST : 0;
    const totalAmount = subtotalAmount + taxAmount + shippingAmount;
    
    subtotal.textContent = `$${subtotalAmount.toLocaleString('es-MX', {minimumFractionDigits: 2})}`;
    tax.textContent = `$${taxAmount.toLocaleString('es-MX', {minimumFractionDigits: 2})}`;
    shipping.textContent = `$${shippingAmount.toLocaleString('es-MX', {minimumFractionDigits: 2})}`;
    total.textContent = `$${totalAmount.toLocaleString('es-MX', {minimumFractionDigits: 2})}`;
}

/**
 * Actualizar contador del carrito
 */
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = count;
    navCartBadge.textContent = count;
    
    if (count > 0) {
        navCartBadge.style.display = 'inline-flex';
    } else {
        navCartBadge.style.display = 'none';
    }
}

/**
 * Animar icono del carrito
 */
function animateCartIcon() {
    cartCount.style.transform = 'scale(1.5)';
    setTimeout(() => {
        cartCount.style.transform = 'scale(1)';
    }, 300);
}

/**
 * Guardar carrito en memoria
 */
function saveCart() {
    // En lugar de localStorage, guardamos en memoria
    // El carrito se mantiene durante la sesión actual
}

/**
 * Cargar carrito desde memoria
 */
function loadCart() {
    // Iniciar con carrito vacío
    cart = [];
}

/**
 * Vaciar carrito
 */
function clearCart() {
    if (cart.length === 0) {
        showToast('El carrito ya está vacío', 'info');
        return;
    }
    
    if (confirm('¿Estás seguro de vaciar el carrito?')) {
        cart = [];
        saveCart();
        renderCart();
        renderCartMobile();
        updateCartCount();
        showToast('Carrito vaciado', 'success');
    }
}

/**
 * Realizar checkout
 */
function checkout() {
    if (cart.length === 0) {
        showToast('El carrito está vacío', 'error');
        return;
    }
    
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxAmount = totalAmount * TAX_RATE;
    const finalTotal = totalAmount + taxAmount + SHIPPING_COST;
    
    // Generar número de orden aleatorio
    const randomOrderNumber = '#' + Math.floor(Math.random() * 90000 + 10000);
    
    // Mostrar modal de confirmación
    orderTotal.textContent = `$${finalTotal.toLocaleString('es-MX', {minimumFractionDigits: 2})}`;
    orderNumber.textContent = randomOrderNumber;
    confirmModal.classList.add('active');
    
    // Limpiar carrito después del pedido
    setTimeout(() => {
        cart = [];
        saveCart();
        renderCart();
        renderCartMobile();
        updateCartCount();
    }, 500);
}

/**
 * Cerrar modal
 */
function closeModal() {
    confirmModal.classList.remove('active');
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
        info: 'ℹ️'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remover después de 3 segundos
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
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