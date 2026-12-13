(function (global) {
  const CART_KEY = 'codealpha_cart';
  const WISHLIST_KEY = 'codealpha_wishlist';

  const STORE_CATEGORIES = [
    'Audio',
    'Peripherals',
    'Accessories',
    'Lifestyle',
    'Bags',
    'Wearables',
    'Gaming',
    'Smart Home',
  ];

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
    });
  }

  function getWishlist() {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function isWishlisted(productId) {
    return getWishlist().includes(productId);
  }

  function toggleWishlist(productId, productName = 'Item') {
    const list = getWishlist();
    const idx = list.indexOf(productId);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(productId);
      added = true;
    }
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    updateWishlistBadge();
    showToast(
      added ? `Saved "${productName}" to Wishlist` : `Removed "${productName}" from Wishlist`,
      added ? 'success' : 'info'
    );
    return added;
  }

  function updateWishlistBadge() {
    const count = getWishlist().length;
    document.querySelectorAll('[data-wishlist-count]').forEach((el) => {
      el.textContent = String(count);
      el.classList.toggle('hidden', count === 0);
    });
  }

  function renderStars(rating = 4.7, reviewCount = null) {
    const score = Math.min(5, Math.max(0, Number(rating) || 4.7));
    const fullStars = Math.round(score);
    const stars = Array.from({ length: 5 }, (_, i) => {
      const filled = i < fullStars;
      return `
        <svg class="w-3.5 h-3.5 ${filled ? 'text-amber-400' : 'text-slate-200'}" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      `;
    }).join('');

    return `
      <div class="flex items-center gap-1.5">
        <div class="flex items-center">${stars}</div>
        <span class="text-xs font-semibold text-slate-700">${score.toFixed(1)}</span>
        ${reviewCount !== null ? `<span class="text-xs text-slate-400">(${reviewCount})</span>` : ''}
      </div>
    `;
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

  function renderNavbar(activePage = '', options = {}) {
    const navMount = document.getElementById('navbar');
    if (!navMount) return;

    const user = global.AppAPI.getUser();
    const loggedIn = global.AppAPI.isLoggedIn();
    const cartCount = getCartCount();
    const wishlistCount = getWishlist().length;
    const initialSearch = options.search || '';

    const linkClass = (page) =>
      activePage === page
        ? 'text-indigo-600 font-semibold'
        : 'text-slate-600 hover:text-indigo-600 font-medium transition-colors';

    navMount.innerHTML = `
      <!-- Promo Banner -->
      <div class="bg-slate-900 text-slate-100 text-xs py-2 px-4 text-center font-medium tracking-wide">
        <span class="inline-flex items-center gap-2">
          <span class="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
          Free shipping on orders over <strong class="text-white">$50</strong> &bull; 30-Day Returns &bull; 24/7 Support
        </span>
      </div>

      <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between gap-4 h-16">
            <!-- Left: Brand + Categories Dropdown -->
            <div class="flex items-center gap-5 flex-shrink-0">
              <a href="index.html" class="flex items-center gap-2.5 group">
                <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-extrabold text-lg shadow-sm group-hover:scale-105 transition-transform">
                  S
                </div>
                <span class="text-lg font-extrabold tracking-tight text-slate-900">ShopAlpha</span>
              </a>

              <!-- Categories Dropdown -->
              <div class="relative hidden lg:block" id="nav-categories-wrapper">
                <button
                  id="nav-categories-btn"
                  type="button"
                  aria-expanded="false"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50 transition-colors"
                >
                  <span>Categories</span>
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                <div
                  id="nav-categories-menu"
                  class="hidden absolute left-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50"
                >
                  <a
                    href="index.html#products-section"
                    data-nav-category="All"
                    class="block px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                  >
                    All Products
                  </a>
                  <div class="my-1 border-t border-slate-100"></div>
                  ${STORE_CATEGORIES.map(
                    (cat) => `
                    <a
                      href="index.html?category=${encodeURIComponent(cat)}#products-section"
                      data-nav-category="${global.AppAPI.escapeHtml(cat)}"
                      class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                    >
                      ${global.AppAPI.escapeHtml(cat)}
                    </a>
                  `
                  ).join('')}
                </div>
              </div>
            </div>

            <!-- Center: Search Bar -->
            <form id="nav-search-form" class="hidden md:flex flex-1 max-w-md mx-2">
              <div class="relative w-full">
                <input
                  id="nav-search-input"
                  type="search"
                  value="${global.AppAPI.escapeHtml(initialSearch)}"
                  placeholder="Search headphones, keyboards, smart home..."
                  class="w-full pl-10 pr-4 py-2 text-sm bg-slate-100/80 border border-slate-200 rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
                <svg class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z" />
                </svg>
              </div>
            </form>

            <!-- Right: Nav Actions -->
            <nav class="flex items-center gap-3 sm:gap-5 text-sm flex-shrink-0">
              <a href="index.html#products-section" class="hidden sm:inline ${linkClass('products')}">Products</a>

              <!-- Wishlist Icon -->
              <button
                id="nav-wishlist-btn"
                type="button"
                title="Wishlist"
                class="relative p-2 rounded-xl text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
                <span data-wishlist-count class="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-rose-500 text-white ${wishlistCount === 0 ? 'hidden' : ''}">${wishlistCount}</span>
              </button>

              <!-- Cart Link with Prominent Badge -->
              <a
                href="cart.html"
                class="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border ${
                  activePage === 'cart'
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700 font-semibold'
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-700 font-medium'
                } transition-colors"
              >
                <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
                <span class="hidden sm:inline">Cart</span>
                <span data-cart-count class="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 text-xs font-extrabold rounded-full bg-indigo-600 text-white shadow-sm">${cartCount}</span>
              </a>

              ${
                loggedIn
                  ? `
                  <div class="flex items-center gap-2.5 pl-2 border-l border-slate-200">
                    <span class="hidden xl:inline text-slate-700 font-medium">Hi, ${global.AppAPI.escapeHtml(user.name)}</span>
                    <button id="logout-btn" type="button" class="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors">
                      Logout
                    </button>
                  </div>
                `
                  : `
                  <div class="flex items-center pl-2 border-l border-slate-200">
                    <a href="login.html" class="px-4 py-1.5 rounded-xl ${activePage === 'login' ? 'bg-indigo-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'} font-semibold shadow-sm transition-colors">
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

    // Categories dropdown toggle
    const catBtn = document.getElementById('nav-categories-btn');
    const catMenu = document.getElementById('nav-categories-menu');
    if (catBtn && catMenu) {
      catBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = catMenu.classList.contains('hidden');
        catMenu.classList.toggle('hidden', !isHidden);
        catBtn.setAttribute('aria-expanded', String(isHidden));
      });

      document.addEventListener('click', (e) => {
        if (!catMenu.contains(e.target) && e.target !== catBtn) {
          catMenu.classList.add('hidden');
          catBtn.setAttribute('aria-expanded', 'false');
        }
      });

      catMenu.querySelectorAll('a[data-nav-category]').forEach((link) => {
        link.addEventListener('click', (e) => {
          if (typeof options.onCategorySelect === 'function') {
            e.preventDefault();
            catMenu.classList.add('hidden');
            options.onCategorySelect(link.dataset.navCategory);
            document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });
    }

    // Center search bar behavior
    const navSearchForm = document.getElementById('nav-search-form');
    const navSearchInput = document.getElementById('nav-search-input');
    if (navSearchForm && navSearchInput) {
      if (typeof options.onSearch === 'function') {
        navSearchInput.addEventListener('input', (e) => {
          options.onSearch(e.target.value);
        });
      }
      navSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const term = navSearchInput.value.trim();
        if (typeof options.onSearch === 'function') {
          options.onSearch(term);
          document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.location.href = term
            ? `index.html?search=${encodeURIComponent(term)}#products-section`
            : 'index.html#products-section';
        }
      });
    }

    // Wishlist button feedback
    const wishlistBtn = document.getElementById('nav-wishlist-btn');
    wishlistBtn?.addEventListener('click', () => {
      const count = getWishlist().length;
      showToast(
        count > 0
          ? `You have ${count} item${count > 1 ? 's' : ''} saved in your Wishlist.`
          : 'Your Wishlist is empty. Tap the heart icon on any product!',
        'info'
      );
    });

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        global.AppAPI.clearAuth();
        showToast('Logged out successfully.', 'info');
        renderNavbar(activePage, options);
        if (window.location.pathname.endsWith('cart.html')) {
          window.dispatchEvent(new Event('auth-changed'));
        }
      });
    }
  }

  function renderFooter() {
    const footerMount = document.getElementById('footer');
    if (!footerMount) return;

    const year = new Date().getFullYear();
    footerMount.innerHTML = `
      <footer class="bg-slate-900 text-slate-300 mt-auto border-t border-slate-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <!-- Column 1: Shop -->
            <div>
              <h3 class="text-sm font-bold uppercase tracking-wider text-white mb-4">Shop</h3>
              <ul class="space-y-2.5 text-sm">
                <li><a href="index.html#products-section" class="hover:text-white transition-colors">All Products</a></li>
                <li><a href="index.html?category=Audio#products-section" class="hover:text-white transition-colors">Audio &amp; Headphones</a></li>
                <li><a href="index.html?category=Peripherals#products-section" class="hover:text-white transition-colors">Keyboards &amp; Mice</a></li>
                <li><a href="index.html?category=Gaming#products-section" class="hover:text-white transition-colors">Gaming Gear</a></li>
                <li><a href="index.html?category=Smart%20Home#products-section" class="hover:text-white transition-colors">Smart Home</a></li>
              </ul>
            </div>

            <!-- Column 2: Support -->
            <div>
              <h3 class="text-sm font-bold uppercase tracking-wider text-white mb-4">Support</h3>
              <ul class="space-y-2.5 text-sm">
                <li><a href="cart.html" class="hover:text-white transition-colors">Shopping Cart</a></li>
                <li><a href="index.html#why-us" class="hover:text-white transition-colors">Shipping &amp; Delivery</a></li>
                <li><a href="index.html#why-us" class="hover:text-white transition-colors">Returns &amp; Warranty</a></li>
                <li><a href="login.html" class="hover:text-white transition-colors">Account Sign In</a></li>
                <li><a href="register.html" class="hover:text-white transition-colors">Create Account</a></li>
              </ul>
            </div>

            <!-- Column 3: Company -->
            <div>
              <h3 class="text-sm font-bold uppercase tracking-wider text-white mb-4">Company</h3>
              <ul class="space-y-2.5 text-sm">
                <li><a href="index.html" class="hover:text-white transition-colors">About ShopAlpha</a></li>
                <li><a href="index.html#featured-categories" class="hover:text-white transition-colors">Featured Categories</a></li>
                <li><a href="index.html#new-arrivals" class="hover:text-white transition-colors">New Arrivals</a></li>
                <li><a href="index.html#testimonials" class="hover:text-white transition-colors">Customer Reviews</a></li>
              </ul>
            </div>

            <!-- Column 4: Connect + Newsletter -->
            <div>
              <h3 class="text-sm font-bold uppercase tracking-wider text-white mb-4">Connect</h3>
              <p class="text-sm text-slate-400 mb-3">
                Subscribe for early access to new drops and exclusive member deals.
              </p>
              <form id="newsletter-form" class="flex gap-2 mb-5">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  class="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors flex-shrink-0"
                >
                  Join
                </button>
              </form>

              <div class="flex items-center gap-3">
                <a href="#footer" aria-label="Instagram" class="w-9 h-9 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M7.75 2h8.5A5.75 5.75 0 0122 7.75v8.5A5.75 5.75 0 0116.25 22h-8.5A5.75 5.75 0 012 16.25v-8.5A5.75 5.75 0 017.75 2zm0 2A3.75 3.75 0 004 7.75v8.5A3.75 3.75 0 007.75 20h8.5A3.75 3.75 0 0020 16.25v-8.5A3.75 3.75 0 0016.25 4h-8.5zm8.75 1.5a1 1 0 110 2 1 1 0 010-2zM12 7a5 5 0 110 10 5 5 0 010-10zm0 2a3 3 0 100 6 3 3 0 000-6z"/>
                  </svg>
                </a>
                <a href="#footer" aria-label="X / Twitter" class="w-9 h-9 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
                <a href="#footer" aria-label="YouTube" class="w-9 h-9 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
                <a href="https://github.com/Loknath998/CodeAlpha_E-Commerce" target="_blank" rel="noopener noreferrer" aria-label="GitHub" class="w-9 h-9 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div class="mt-10 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-md bg-indigo-600 text-white font-bold flex items-center justify-center">S</span>
              <span>&copy; ${year} ShopAlpha. All rights reserved.</span>
            </div>
            <p>CodeAlpha Full-Stack Internship Storefront &bull; Express, MongoDB &amp; Tailwind CSS</p>
          </div>
        </div>
      </footer>
    `;

    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterEmail = document.getElementById('newsletter-email');
    newsletterForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!newsletterEmail.value.trim()) return;
      showToast('Thanks for subscribing to ShopAlpha updates!');
      newsletterEmail.value = '';
    });
  }

  global.CartStore = {
    STORE_CATEGORIES,
    getCart,
    saveCart,
    getCartCount,
    getCartTotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    updateCartBadge,
    getWishlist,
    isWishlisted,
    toggleWishlist,
    updateWishlistBadge,
    renderStars,
    showToast,
    renderNavbar,
    renderFooter,
  };
})(window);
