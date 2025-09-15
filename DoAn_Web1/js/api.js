// Lightweight API client for backend
(function () {
    const API_BASE = 'http://localhost:5501/api';

    // Debug flag persistence via localStorage
    try {
        if (typeof window !== 'undefined' && window.DEBUG_API == null) {
            window.DEBUG_API = (window.localStorage.getItem('DEBUG_API') === '1');
        }
        if (typeof window !== 'undefined') {
            window.enableApiDebug = function() { try { window.localStorage.setItem('DEBUG_API', '1'); } catch(_) {} window.DEBUG_API = true; console.log('[api] debug enabled'); };
            window.disableApiDebug = function() { try { window.localStorage.removeItem('DEBUG_API'); } catch(_) {} window.DEBUG_API = false; console.log('[api] debug disabled'); };
        }
    } catch(_) {}

    function getToken() {
        try { return window.localStorage.getItem('JWT') || ''; } catch (_) { return ''; }
    }

    function setToken(token) {
        try { token ? window.localStorage.setItem('JWT', token) : window.localStorage.removeItem('JWT'); } catch (_) {}
    }

    async function request(path, options = {}) {
        const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
        const token = getToken();
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const dbg = !!(typeof window !== 'undefined' && window.DEBUG_API);
        if (dbg) {
            let bodyPreview = undefined;
            try { bodyPreview = options.body ? JSON.parse(options.body) : undefined; } catch(_) { bodyPreview = options.body; }
            console.log('[API request]', { url: API_BASE + path, method: options.method || 'GET', headers, body: bodyPreview });
        }
        const res = await fetch(API_BASE + path, Object.assign({}, options, { headers }));
        const data = await res.json().catch(() => ({}));
        if (dbg) {
            console.log('[API response]', { status: res.status, ok: res.ok, data });
        }
        if (!res.ok) {
            const details = Array.isArray(data.details) ? data.details.join('; ') : '';
            const msg = details || data.message || ('Request failed: ' + res.status);
            throw new Error(msg);
        }
        return data;
    }

    // Auth
    async function login(username, password) {
        const r = await request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
        setToken(r.token);
        return r;
    }
    async function register(payload) {
        const r = await request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
        setToken(r.token);
        return r;
    }
    async function adminLogin(username, password) {
        const r = await request('/auth/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) });
        setToken(r.token);
        return r;
    }
    async function me() {
        return request('/auth/me');
    }
    async function changePassword(currentPassword, newPassword) {
        return request('/auth/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) });
    }

    // Products
    async function getProducts(query = {}) {
        const params = new URLSearchParams(query).toString();
        const r = await request('/products' + (params ? ('?' + params) : ''));
        return r.data || [];
    }
    async function createProduct(product) {
        const r = await request('/products', { method: 'POST', body: JSON.stringify(product) });
        return r.data;
    }
    async function updateProduct(id, product) {
        const r = await request('/products/' + id, { method: 'PUT', body: JSON.stringify(product) });
        return r.data;
    }
    async function deleteProduct(id) {
        return request('/products/' + id, { method: 'DELETE' });
    }

    // Users (admin)
    async function listUsers() { const r = await request('/users'); return r.data || []; }
    async function lockUser(id) { const r = await request('/users/' + id + '/lock', { method: 'PATCH' }); return r.data; }
    async function unlockUser(id) { const r = await request('/users/' + id + '/unlock', { method: 'PATCH' }); return r.data; }

    // Cart
    async function getCart(userId) { const r = await request('/users/' + userId + '/cart'); return r.data || []; }
    async function addToCart(userId, ma, soluong) { const r = await request('/users/' + userId + '/cart', { method: 'POST', body: JSON.stringify({ ma, soluong }) }); return r.data; }
    async function setCartItem(userId, ma, soluong) { const r = await request('/users/' + userId + '/cart', { method: 'PUT', body: JSON.stringify({ ma, soluong }) }); return r.data; }
    async function removeFromCart(userId, ma) { const r = await request('/users/' + userId + '/cart/' + encodeURIComponent(ma), { method: 'DELETE' }); return r.data; }

    // Orders
    async function createOrder(items) { const r = await request('/orders', { method: 'POST', body: JSON.stringify({ items }) }); return r.data; }
    async function myOrders() { const r = await request('/orders/my'); return r.data || []; }

    window.API = {
        getToken, setToken,
        login, adminLogin, register, me, changePassword,
        getProducts, createProduct, updateProduct, deleteProduct,
        listUsers, lockUser, unlockUser,
        getCart, addToCart, setCartItem, removeFromCart,
        createOrder, myOrders
    };
})();




