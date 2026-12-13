(function (global) {
  const CART_KEY = 'codealpha_cart';

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  }

  function getCartTotal() {
    return getCart().reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
      0
    );
  }

  function addToCart(product, quantity = 1) {
    const qty = Math.max(1, Number(quantity) || 1);
    const cart = getCart();
    const existing = cart.find((item) => item.productId === product._id);

    if (existing) {
      const maxStock = Number(product.stock ?? existing.stock ?? 99);
      existing.quantity = Math.min(maxStock, existing.quantity + qty);
      existing.stock = maxStock;
    } else {
      cart.push({
        productId: product._id,
        name: product.name,
        price: Number(product.price),
        imageUrl: product.imageUrl,
        stock: Number(product.stock ?? 99),
        quantity: Math.min(Number(product.stock ?? 99), qty),
      });
    }

    saveCart(cart);
    return cart;
  }

  function updateCartQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find((entry) => entry.productId === productId);
    if (!item) return cart;

    const nextQty = Number(quantity);
    if (!Number.isFinite(nextQty) || nextQty <= 0) {
      return removeFromCart(productId);
    }

    item.quantity = Math.min(Number(item.stock ?? 99), Math.floor(nextQty));
    saveCart(cart);
    return cart;
  }

  function removeFromCart(productId) {
    const nextCart = getCart().filter((item) => item.productId !== productId);
    saveCart(nextCart);
    return nextCart;
  }

  function clearCart() {
    localStorage.removeItem(CART_KEY);
    updateCartBadge();
  }

  function updateCartBadge() {
    const badges = document.querySelectorAll('[data-cart-count]');
    const count = getCartCount();
    badges.forEach((badge) => {
      badge.textContent = String(count);
      badge.classList.toggle('hidden', count === 0);
    });
  }

  function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm';
      document.body.appendChild(container);
    }

    const bgClass =
      type === 'error'
        ? 'bg-rose-600 text-white'
        : type === 'info'
        ? 'bg-slate-800 text-white'
        : 'bg-emerald-600 text-white';

    const toast = document.createElement('div');
    toast.className = `toast-enter px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 ${bgClass}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function renderNavbar(activePage = '') {
    const navMount = document.getElementById('navbar');
    if (!navMount) return;

    const user = global.AppAPI.getUser();
    const loggedIn = global.AppAPI.isLoggedIn();
    const count = getCartCount();

    const linkClass = (page) =>
      activePage === page
        ? 'text-indigo-600 font-semibold'
        : 'text-slate-600 hover:text-indigo-600 font-medium transition-colors';

    navMount.innerHTML = `
      <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-16">
            <a href="index.html" class="flex items-center gap-2.5 group">
              <div class="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm group-hover:bg-indigo-700 transition-colors">
                S
              </div>
              <div>
                <span class="text-lg font-bold tracking-tight text-slate-900">ShopAlpha</span>
                <span class="hidden sm:inline-block ml-1.5 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">Store</span>
              </div>
            </a>

            <nav class="flex items-center gap-5 sm:gap-7 text-sm">
              <a href="index.html" class="${linkClass('products')}">Products</a>

              <a href="cart.html" class="relative flex items-center gap-1.5 ${linkClass('cart')}">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
                <span>Cart</span>
                <span data-cart-count class="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold rounded-full bg-indigo-600 text-white ${count === 0 ? 'hidden' : ''}">${count}</span>
              </a>

              ${
                loggedIn
                  ? `
                  <div class="flex items-center gap-3 pl-2 border-l border-slate-200">
                    <span class="hidden md:inline text-slate-700 font-medium">Hi, ${global.AppAPI.escapeHtml(user.name)}</span>
                    <button id="logout-btn" type="button" class="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors">
                      Logout
                    </button>
                  </div>
                `
                  : `
                  <div class="flex items-center gap-2 pl-2 border-l border-slate-200">
                    <a href="login.html" class="px-3.5 py-1.5 rounded-lg ${activePage === 'login' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'} font-medium transition-colors">
                      Login
                    </a>
                  </div>
                `
              }
            </nav>
          </div>
        </div>
      </header>
    `;

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        global.AppAPI.clearAuth();
        showToast('Logged out successfully.', 'info');
        renderNavbar(activePage);
        if (window.location.pathname.endsWith('cart.html')) {
          window.dispatchEvent(new Event('auth-changed'));
        }
      });
    }
  }

  global.CartStore = {
    getCart,
    saveCart,
    getCartCount,
    getCartTotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    updateCartBadge,
    showToast,
    renderNavbar,
  };
})(window);
