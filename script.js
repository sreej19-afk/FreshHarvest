// ===== PRODUCT DATA =====
const products = [
    // Tropical
    { id: 1, name: "Alphonso Mangoes", price: 280, emoji: "🥭", category: "tropical", desc: "Rich, juicy, 100% premium harvest" },
    { id: 2, name: "Papaya", price: 80, emoji: "🧡", category: "tropical", desc: "Sweet, refreshing tropical delight" },
    { id: 3, name: "Pineapple", price: 120, emoji: "🍍", category: "tropical", desc: "Golden, juicy, perfect ripeness" },
    { id: 4, name: "Dragon Fruit", price: 250, emoji: "🐉", category: "tropical", desc: "Exotic, vibrant, nutrient-rich" },
    
    // Citrus
    { id: 5, name: "Oranges", price: 120, emoji: "🍊", category: "citrus", desc: "Fresh, sweet, vitamin C loaded" },
    { id: 6, name: "Lemons", price: 80, emoji: "🍋", category: "citrus", desc: "Zesty, tangy, perfect acidity" },
    { id: 7, name: "Watermelon", price: 40, emoji: "🍉", category: "citrus", desc: "Refreshing, hydrating, summer favorite" },
    
    // Berries
    { id: 8, name: "Strawberries", price: 280, emoji: "🍓", category: "berries", desc: "Fresh, sweet, antioxidant powerhouse" },
    { id: 9, name: "Grapes", price: 160, emoji: "🍇", category: "berries", desc: "Plump, juicy, seedless clusters" },
    { id: 10, name: "Blueberries", price: 320, emoji: "🫐", category: "berries", desc: "Small, mighty, superfood status" },
    
    // Other
    { id: 11, name: "Organic Apples", price: 180, emoji: "🍎", category: "other", desc: "Crisp, sweet, orchard-perfect" },
    { id: 12, name: "Bananas", price: 60, emoji: "🍌", category: "other", desc: "Golden ripe, energy-packed" },
    { id: 13, name: "Pomegranate", price: 300, emoji: "🔴", category: "other", desc: "Jeweled seeds, antioxidant rich" },
    { id: 14, name: "Coconut", price: 80, emoji: "🥥", category: "other", desc: "Fresh, creamy, tropical classic" },
];

// ===== STATE MANAGEMENT =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('user')) || null;
let currentFilter = 'all';

// ===== DOM ELEMENTS =====
const authModal = document.getElementById('authModal');
const authBtn = document.getElementById('authBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartBtn = document.getElementById('cartBtn') || document.querySelector('.cart-icon-btn');
const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const authTabs = document.querySelectorAll('.auth-tab');
const contactForm = document.getElementById('contactForm');
const closeModal = document.querySelector('.close-modal');
const closeCart = document.querySelector('.close-cart');

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    updateAuthBtn();
});

// ===== AUTH MODAL LOGIC =====
authBtn.addEventListener('click', () => {
    authModal.classList.remove('hidden');
});

closeModal.addEventListener('click', () => {
    authModal.classList.add('hidden');
});

authModal.addEventListener('click', (e) => {
    if (e.target === authModal) authModal.classList.add('hidden');
});

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const tabName = tab.dataset.tab;
        document.getElementById('loginForm').classList.toggle('hidden', tabName !== 'login');
        document.getElementById('signupForm').classList.toggle('hidden', tabName !== 'signup');
    });
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginForm.querySelector('input[type="email"]').value;
    currentUser = { email, name: email.split('@')[0] };
    localStorage.setItem('user', JSON.stringify(currentUser));
    authModal.classList.add('hidden');
    updateAuthBtn();
    alert(`Welcome back, ${currentUser.name}!`);
});

signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = signupForm.querySelector('input[type="text"]').value;
    const email = signupForm.querySelector('input[type="email"]').value;
    currentUser = { email, name };
    localStorage.setItem('user', JSON.stringify(currentUser));
    authModal.classList.add('hidden');
    updateAuthBtn();
    alert(`Welcome, ${name}! Account created successfully.`);
});

function updateAuthBtn() {
    if (currentUser) {
        authBtn.textContent = `${currentUser.name}`;
        authBtn.style.background = '#ff8c00';
        authBtn.style.color = 'white';
    } else {
        authBtn.textContent = 'Login';
        authBtn.style.background = '';
        authBtn.style.color = '';
    }
}

// ===== CART LOGIC =====
cartBtn.addEventListener('click', () => {
    cartSidebar.classList.toggle('hidden');
});

closeCart.addEventListener('click', () => {
    cartSidebar.classList.add('hidden');
});

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    cartSidebar.classList.remove('hidden');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

function updateQty(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.qty += change;
        if (item.qty <= 0) removeFromCart(productId);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
    }
}

function updateCartUI() {
    const cartItems = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');
    
    cartCount.textContent = cart.length;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="color:#999; padding: 2rem; text-align: center;">Your cart is empty</p>';
        cartTotal.textContent = '₹0';
        return;
    }
    
    let total = 0;
    cartItems.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.emoji} ${item.name}</h4>
                    <p>₹${item.price}/unit</p>
                </div>
                <div class="cart-item-qty">
                    <button onclick="updateQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button onclick="updateQty(${item.id}, 1)">+</button>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
    }).join('');
    
    cartTotal.textContent = `₹${total}`;
}

// ===== PRODUCTS LOGIC =====
function renderProducts(filter = 'all', search = '') {
    if (!productGrid) return;
    let filtered = products;
    
    if (filter !== 'all') {
        filtered = filtered.filter(p => p.category === filter);
    }
    
    if (search) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.desc.toLowerCase().includes(search.toLowerCase())
        );
    }
    
    productGrid.innerHTML = filtered.map(product => `
        <div class="product-card">
            <div class="product-category">${product.category}</div>
            <div class="img-placeholder">${product.emoji}</div>
            <h3>${product.name}</h3>
            <p>${product.desc}</p>
            <div class="product-price">₹${product.price}/kg</div>
            <button class="product-btn" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
    `).join('');
}

// ===== SEARCH & FILTER =====
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderProducts(currentFilter, searchInput.value);
    });
});

searchBtn.addEventListener('click', () => {
    renderProducts(currentFilter, searchInput.value);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        renderProducts(currentFilter, searchInput.value);
    }
});

// ===== CONTACT FORM =====
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    
    if (!currentUser) {
        alert('Please login first to send a message');
        authModal.classList.remove('hidden');
        return;
    }
    
    alert(`Thank you for reaching out! We'll get back to ${currentUser.email} soon.`);
    contactForm.reset();
});

// ===== CHECKOUT =====
document.getElementById('checkoutBtn')?.addEventListener('click', () => {
    if (!currentUser) {
        alert('Please login to proceed with checkout');
        authModal.classList.remove('hidden');
        return;
    }
    
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    alert(`Order placed successfully! Total: ₹${total}\n\nWe'll contact ${currentUser.email} to confirm delivery.`);
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    cartSidebar.classList.add('hidden');
});
