const users = {
    'ClienteUCV': { password: 'Central_123', role: 'client' },
    'caja_01': { password: 'Cajero#123', role: 'cashier' },
    'adminRoot': { password: 'cafetinAdmin', role: 'admin' }
};

let products = [
    { id: 1, name: 'Café Espresso', price: 1.50, emoji: '☕' },
    { id: 2, name: 'Arepa con Queso', price: 2.00, emoji: '🥙' },
    { id: 3, name: 'Pastel de Chocolate', price: 3.00, emoji: '🍰' },
    { id: 4, name: 'Jugo Natural', price: 1.75, emoji: '🧃' },
    { id: 5, name: 'Sándwich Mixto', price: 3.50, emoji: '🥪' },
    { id: 6, name: 'Galletas', price: 0.75, emoji: '🍪' }
];

let currentUser = null;
let cart = [];
let purchases = [];
let loyaltyPoints = 150;
let currentSale = [];

// LOGIN
function login(e) {
    e.preventDefault();
    const user = document.getElementById('usuario').value;
    const pass = document.getElementById('contraseña').value;

    if (users[user] && users[user].password === pass) {
        currentUser = { username: user, role: users[user].role };
        document.getElementById('userDisplay').textContent = 'Bienvenido, ' + user;
        document.getElementById('userInfo').style.display = 'flex';
        
        document.getElementById('loginSection').classList.remove('active');
        
        if (currentUser.role === 'client') {
            document.getElementById('clientSection').classList.add('active');
            renderClientProducts();
            renderClientCart();
            renderClientHistory();
            renderClientPoints();
        } else if (currentUser.role === 'cashier') {
            document.getElementById('cajaSection').classList.add('active');
            renderCajaProducts();
            renderCajaSale();
        } else if (currentUser.role === 'admin') {
            document.getElementById('adminSection').classList.add('active');
            renderAdminProducts();
        }
    } else {
        alert('Usuario o contraseña incorrectos');
    }
}

function logout() {
    currentUser = null;
    cart = [];
    currentSale = [];
    document.getElementById('usuario').value = '';
    document.getElementById('contraseña').value = '';
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('loginSection').classList.add('active');
    document.getElementById('userInfo').style.display = 'none';
}

// CLIENTE FUNCIONESS
function renderClientProducts() {
    const html = products.map(p => `
        <div class="product-card">
            <div class="emoji">${p.emoji}</div>
            <div><strong>${p.name}</strong></div>
            <div class="price">$${p.price.toFixed(2)}</div>
            <button onclick="addToCart(${p.id})">Agregar</button>
        </div>
    `).join('');
    document.getElementById('clientProducts').innerHTML = html;
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(p => p.id === id);
    
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    renderClientCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    renderClientCart();
}

function renderClientCart() {
    if (cart.length === 0) {
        document.getElementById('clientCart').innerHTML = '<p class="empty-message">Carrito vacío</p>';
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.12;
    const total = subtotal + tax;

    const html = `
        ${cart.map((item, i) => `
            <div class="cart-item">
                <div>
                    <strong>${item.emoji} ${item.name}</strong><br>
                    <span>$${item.price.toFixed(2)} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <button class="btn-danger" onclick="removeFromCart(${i})">Quitar</button>
            </div>
        `).join('')}

        <div class="total-box">
            Subtotal: $${subtotal.toFixed(2)}<br>
            Impuesto (12%): $${tax.toFixed(2)}<br>
            <span style="color: #27ae60; font-size: 20px;">Total: $${total.toFixed(2)}</span>
        </div>

        <button class="btn-success" style="width: 100%; padding: 15px; font-size: 16px;" onclick="checkout()">
            Completar Compra
        </button>
    `;
    document.getElementById('clientCart').innerHTML = html;
}

function checkout() {
    if (cart.length === 0) {
        alert('Carrito vacío');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 1.12;
    
    purchases.push({
        date: new Date().toLocaleDateString('es-ES'),
        items: [...cart],
        total: total
    });

    loyaltyPoints += Math.floor(total * 10);
    cart = [];
    
    renderClientCart();
    renderClientHistory();
    renderClientPoints();
    alert('Compra completada. Total: $' + total.toFixed(2));
}

function renderClientHistory() {
    if (purchases.length === 0) {
        document.getElementById('clientHistory').innerHTML = '<p class="empty-message">No tienes compras registradas aún</p>';
        return;
    }

    const html = purchases.map((p, index) => `
        <div class="history-item">
            <div class="history-date">Compra #${purchases.length - index} - ${p.date}</div>
            <div style="margin: 10px 0;">
                ${p.items.map(item => `<div style="font-size: 13px; color: #666;">
                    ${item.emoji} ${item.name} x${item.quantity} = $${(item.price * item.quantity).toFixed(2)}
                </div>`).join('')}
            </div>
            <div style="font-weight: bold; color: var(--verde); text-align: right;">Total: $${p.total.toFixed(2)}</div>
        </div>
    `).join('');
    document.getElementById('clientHistory').innerHTML = html;
}

function renderClientPoints() {
    document.getElementById('clientPoints').innerHTML = `
        <div class="loyalty-box">
            ⭐ ${loyaltyPoints} PUNTOS
        </div>
        <p>Acumula 10 puntos por cada dólar gastado</p>
    `;
}

// CASHIER FUNCIONES
function renderCajaProducts() {
    const html = products.map(p => `
        <div class="product-card">
            <div class="emoji">${p.emoji}</div>
            <div><strong>${p.name}</strong></div>
            <div class="price">$${p.price.toFixed(2)}</div>
            <button onclick="addToSale(${p.id})">Agregar</button>
        </div>
    `).join('');
    document.getElementById('cajaProducts').innerHTML = html;
}

function addToSale(id) {
    const product = products.find(p => p.id === id);
    const existing = currentSale.find(p => p.id === id);
    
    if (existing) {
        existing.quantity++;
    } else {
        currentSale.push({ ...product, quantity: 1 });
    }
    renderCajaSale();
}

function removeFromSale(index) {
    currentSale.splice(index, 1);
    renderCajaSale();
}

function renderCajaSale() {
    if (currentSale.length === 0) {
        document.getElementById('cajaSale').innerHTML = '<p class="empty-message">Venta vacía</p>';
        return;
    }

    const total = currentSale.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const html = `
        ${currentSale.map((item, i) => `
            <div class="cart-item">
                <div>
                    <strong>${item.emoji} ${item.name}</strong><br>
                    <span>$${item.price.toFixed(2)} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <button class="btn-danger" onclick="removeFromSale(${i})">Quitar</button>
            </div>
        `).join('')}

        <div class="total-box">
            Total: $${total.toFixed(2)}
        </div>

        <button class="btn-success" style="width: 100%; padding: 15px; font-size: 16px;" onclick="issueReceipt()">
            Emitir Recibo
        </button>
    `;
    document.getElementById('cajaSale').innerHTML = html;
}

function issueReceipt() {
    if (currentSale.length === 0) {
        alert('Venta vacía');
        return;
    }

    const total = currentSale.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    alert('Recibo emitido. Total: $' + total.toFixed(2) + '\nGracias por su compra');
    currentSale = [];
    renderCajaSale();
}

// FUNCIONES DE ADMINISTRADOR
function renderAdminProducts() {
    const html = products.map(p => `
        <div class="product-item">
            <div>
                <strong>${p.emoji} ${p.name}</strong><br>
                <span>Precio: $</span>
                <input type="number" value="${p.price}" step="0.01" id="price-${p.id}" placeholder="Precio">
            </div>
            <div>
                <button onclick="editPrice(${p.id})" style="padding: 6px 12px; font-size: 12px;">Actualizar</button>
                <button class="btn-danger" onclick="deleteProduct(${p.id})" style="padding: 6px 12px; font-size: 12px; margin-left: 5px;">Eliminar</button>
            </div>
        </div>
    `).join('');
    document.getElementById('adminProducts').innerHTML = html;
}

function addProduct(e) {
    e.preventDefault();
    const name = document.getElementById('adminName').value;
    const price = parseFloat(document.getElementById('adminPrice').value);

    if (name && price > 0) {
        const id = Math.max(...products.map(p => p.id), 0) + 1;
        products.push({ id: id, name: name, price: price, emoji: '📦' });

        document.getElementById('adminName').value = '';
        document.getElementById('adminPrice').value = '';
        renderAdminProducts();
        alert('Producto agregado');
    }
}

function editPrice(id) {
    const newPrice = parseFloat(document.getElementById('price-' + id).value);
    if (newPrice > 0) {
        const product = products.find(p => p.id === id);
        product.price = newPrice;
        alert('Precio actualizado a $' + newPrice.toFixed(2));
        renderAdminProducts();
    } else {
        alert('Ingresa un precio válido');
    }
}

function deleteProduct(id) {
    const product = products.find(p => p.id === id);
    if (confirm('¿Eliminar ' + product.name + '?')) {
        products = products.filter(p => p.id !== id);
        renderAdminProducts();
    }
}
