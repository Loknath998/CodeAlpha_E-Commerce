document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('category') || 'All';
  let searchQuery = params.get('search') || '';
  let sortMode = 'featured';
  let allProducts = [];

  const gridEl = document.getElementById('products-grid');
  const statusEl = document.getElementById('products-status');
  const countEl = document.getElementById('product-count');
  const filtersEl = document.getElementById('category-filters');
  const searchInput = document.getElementById('search-input');
  const sortSelect = document.getElementById('sort-select');
  const dealContainer = document.getElementById('deal-of-the-day');
  const featuredCatGrid = document.getElementById('featured-categories-grid');
  const arrivalsTrack = document.getElementById('new-arrivals-track');

  if (searchInput && searchQuery) {
    searchInput.value = searchQuery;
  }

  function applyCategory(cat) {
    activeCategory = cat || 'All';
    renderCategoryFilters();
    renderProducts();
  }

  function applySearch(q) {
    searchQuery = q || '';
    if (searchInput && searchInput.value !== searchQuery) {
      searchInput.value = searchQuery;
    }
    renderProducts();
  }

  CartStore.renderNavbar('products', {
    search: searchQuery,
    onCategorySelect: applyCategory,
    onSearch: applySearch,
  });
  CartStore.renderFooter();

  const FEATURED_CATEGORIES = [
    {
      name: 'Audio',
      tagline: 'Headphones & Speakers',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Peripherals',
      tagline: 'Keyboards & Mice',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Gaming',
      tagline: 'Controllers & Rigs',
      image: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Wearables',
      tagline: 'Watches & Fitness',
      image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Smart Home',
      tagline: 'Speakers & Lighting',
      image: 'https://images.unsplash.com/photo-1594917410061-764dd057717a?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Bags',
      tagline: 'Backpacks & Slings',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    },
  ];

  function renderFeaturedCategories() {
    if (!featuredCatGrid) return;
    featuredCatGrid.innerHTML = FEATURED_CATEGORIES.map(
      (cat) => `
      <button
        type="button"
        data-featured-cat="${AppAPI.escapeHtml(cat.name)}"
        class="group relative overflow-hidden rounded-2xl bg-slate-900 aspect-[4/5] text-left shadow-sm hover:shadow-xl transition-all"
      >
        <img
          src="${AppAPI.escapeHtml(cat.image)}"
          alt="${AppAPI.escapeHtml(cat.name)}"
          class="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent"></div>
        <div class="relative h-full p-4 flex flex-col justify-end">
          <h3 class="text-white font-bold text-base leading-tight">${AppAPI.escapeHtml(cat.name)}</h3>
          <p class="text-xs text-slate-300 mt-0.5">${AppAPI.escapeHtml(cat.tagline)}</p>
        </div>
      </button>
    `
    ).join('');

    featuredCatGrid.querySelectorAll('button[data-featured-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyCategory(btn.dataset.featuredCat);
        document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function renderDealOfTheDay() {
    if (!dealContainer || allProducts.length === 0) return;
    const deal =
      allProducts.find((p) => p.badge === 'Sale' && p.originalPrice) ||
      allProducts.find((p) => p.badge === 'Sale') ||
      allProducts[0];

    const discountPct =
      deal.originalPrice && deal.originalPrice > deal.price
        ? Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)
        : 20;

    dealContainer.innerHTML = `
      <div class="flex items-center justify-between mb-3">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-50 text-rose-600">
          <span class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          Deal of the Day
        </span>
        <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800">
          Save ${discountPct}%
        </span>
      </div>

      <a href="product.html?id=${encodeURIComponent(deal._id)}" class="block overflow-hidden rounded-2xl bg-slate-100 mb-4 group">
        <img
          src="${AppAPI.escapeHtml(AppAPI.resolveImageUrl(deal.imageUrl))}"
          alt="${AppAPI.escapeHtml(deal.name)}"
          onerror="this.src='${AppAPI.FALLBACK_IMAGE}'"
          class="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </a>

      <div class="flex items-center justify-between gap-2 mb-1">
        <span class="text-xs font-semibold uppercase tracking-wider text-indigo-600">${AppAPI.escapeHtml(deal.category || 'Featured')}</span>
        ${CartStore.renderStars(deal.rating, deal.reviewCount)}
      </div>

      <h3 class="text-lg font-extrabold text-slate-900 leading-snug">
        <a href="product.html?id=${encodeURIComponent(deal._id)}" class="hover:text-indigo-600 transition-colors">
          ${AppAPI.escapeHtml(deal.name)}
        </a>
      </h3>

      <div class="mt-3 flex items-baseline gap-2.5">
        <span class="text-2xl font-extrabold text-indigo-600">${AppAPI.formatCurrency(deal.price)}</span>
        ${
          deal.originalPrice
            ? `<span class="text-sm text-slate-400 line-through">${AppAPI.formatCurrency(deal.originalPrice)}</span>`
            : ''
        }
      </div>

      <div class="mt-4 grid grid-cols-2 gap-2.5">
        <a
          href="product.html?id=${encodeURIComponent(deal._id)}"
          class="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold text-center transition-colors"
        >
          View Deal
        </a>
        <button
          type="button"
          id="deal-add-btn"
          class="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
        >
          Add to Cart
        </button>
      </div>
    `;

    document.getElementById('deal-add-btn')?.addEventListener('click', () => {
      CartStore.addToCart(deal, 1);
      CartStore.showToast(`Added "${deal.name}" to cart`);
    });
  }

  function renderNewArrivals() {
    if (!arrivalsTrack || allProducts.length === 0) return;
    const arrivals = allProducts.filter((p) => p.badge === 'New');
    const list = arrivals.length >= 4 ? arrivals : allProducts.slice(0, 8);

    arrivalsTrack.innerHTML = list
      .map(
        (product) => `
        <article class="min-w-[260px] max-w-[260px] flex-shrink-0 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
          <a href="product.html?id=${encodeURIComponent(product._id)}" class="relative block h-44 bg-slate-100 overflow-hidden group">
            <img
              src="${AppAPI.escapeHtml(AppAPI.resolveImageUrl(product.imageUrl))}"
              alt="${AppAPI.escapeHtml(product.name)}"
              onerror="this.src='${AppAPI.FALLBACK_IMAGE}'"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-emerald-500 text-white shadow">
              New
            </span>
          </a>

          <div class="p-4 flex-1 flex flex-col">
            <div class="mb-1">${CartStore.renderStars(product.rating)}</div>
            <h3 class="text-sm font-bold text-slate-900 line-clamp-2 mb-2 flex-1">
              <a href="product.html?id=${encodeURIComponent(product._id)}" class="hover:text-indigo-600">
                ${AppAPI.escapeHtml(product.name)}
              </a>
            </h3>
            <div class="flex items-center justify-between pt-2 border-t border-slate-100">
              <span class="text-base font-extrabold text-slate-900">${AppAPI.formatCurrency(product.price)}</span>
              <button
                type="button"
                data-arrival-add="${AppAPI.escapeHtml(product._id)}"
                class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-semibold transition-colors"
              >
                + Add
              </button>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    arrivalsTrack.querySelectorAll('button[data-arrival-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = allProducts.find((p) => p._id === btn.dataset.arrivalAdd);
        if (!prod) return;
        CartStore.addToCart(prod, 1);
        CartStore.showToast(`Added "${prod.name}" to cart`);
      });
    });

    document.getElementById('arrivals-prev')?.addEventListener('click', () => {
      arrivalsTrack.scrollBy({ left: -300, behavior: 'smooth' });
    });
    document.getElementById('arrivals-next')?.addEventListener('click', () => {
      arrivalsTrack.scrollBy({ left: 300, behavior: 'smooth' });
    });
  }

  function renderCategoryFilters() {
    const categories = ['All', ...new Set(allProducts.map((p) => p.category || 'General'))];
    filtersEl.innerHTML = categories
      .map((cat) => {
        const active = cat === activeCategory;
        return `
          <button
            type="button"
            data-category="${AppAPI.escapeHtml(cat)}"
            class="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              active
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
            }"
          >
            ${AppAPI.escapeHtml(cat)}
          </button>
        `;
      })
      .join('');

    filtersEl.querySelectorAll('button[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyCategory(btn.dataset.category);
      });
    });
  }

  function renderProductCard(product) {
    const outOfStock = Number(product.stock) <= 0;
    const wishlisted = CartStore.isWishlisted(product._id);
    const badgeHtml =
      product.badge === 'Sale'
        ? `<span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-rose-600 text-white shadow-sm">Sale</span>`
        : product.badge === 'New'
        ? `<span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-emerald-600 text-white shadow-sm">New</span>`
        : '';

    return `
      <article class="product-card group bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
        <div class="relative bg-slate-100 overflow-hidden">
          <a href="product.html?id=${encodeURIComponent(product._id)}" class="block h-56 overflow-hidden">
            <img
              src="${AppAPI.escapeHtml(AppAPI.resolveImageUrl(product.imageUrl))}"
              alt="${AppAPI.escapeHtml(product.name)}"
              onerror="this.src='${AppAPI.FALLBACK_IMAGE}'"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </a>
          ${badgeHtml}
          <button
            type="button"
            data-wishlist="${AppAPI.escapeHtml(product._id)}"
            aria-label="Toggle wishlist"
            class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur shadow-sm flex items-center justify-center transition-colors ${
              wishlisted ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
            }"
          >
            <svg class="w-4 h-4" fill="${wishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </button>
        </div>

        <div class="p-5 flex-1 flex flex-col">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              ${AppAPI.escapeHtml(product.category || 'General')}
            </span>
            <span class="text-xs font-medium ${outOfStock ? 'text-rose-600' : 'text-emerald-600'}">
              ${outOfStock ? 'Out of stock' : `${product.stock} left`}
            </span>
          </div>

          <h3 class="text-base font-bold text-slate-900 leading-snug mb-1.5">
            <a href="product.html?id=${encodeURIComponent(product._id)}" class="hover:text-indigo-600 transition-colors">
              ${AppAPI.escapeHtml(product.name)}
            </a>
          </h3>

          <div class="mb-2.5">
            ${CartStore.renderStars(product.rating, product.reviewCount)}
          </div>

          <p class="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">
            ${AppAPI.escapeHtml(product.description)}
          </p>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <div class="flex items-baseline gap-1.5">
              <span class="text-lg font-extrabold text-slate-900">
                ${AppAPI.formatCurrency(product.price)}
              </span>
              ${
                product.originalPrice && product.originalPrice > product.price
                  ? `<span class="text-xs text-slate-400 line-through">${AppAPI.formatCurrency(product.originalPrice)}</span>`
                  : ''
              }
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                data-quick-add="${AppAPI.escapeHtml(product._id)}"
                ${outOfStock ? 'disabled' : ''}
                title="Add to Cart"
                class="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </button>
              <a
                href="product.html?id=${encodeURIComponent(product._id)}"
                class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
              >
                View Details
              </a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderProducts() {
    const query = searchQuery.trim().toLowerCase();
    let filtered = allProducts.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || (product.category || 'General') === activeCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        (product.category || '').toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (sortMode === 'price-asc') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortMode === 'price-desc') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    } else if (sortMode === 'rating-desc') {
      filtered = [...filtered].sort((a, b) => (b.rating || 4.7) - (a.rating || 4.7));
    }

    countEl.textContent = `Showing ${filtered.length} of ${allProducts.length} products${
      activeCategory !== 'All' ? ` in ${activeCategory}` : ''
    }`;

    if (filtered.length === 0) {
      gridEl.innerHTML = '';
      statusEl.classList.remove('hidden');
      statusEl.innerHTML = `
        <p class="text-slate-800 font-semibold">No matching products found</p>
        <p class="text-sm text-slate-500 mt-1 mb-4">Try clearing your search or selecting another category.</p>
        <button id="reset-filters-btn" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">
          Reset Filters
        </button>
      `;
      document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        const navSearch = document.getElementById('nav-search-input');
        if (navSearch) navSearch.value = '';
        applyCategory('All');
      });
      return;
    }

    statusEl.classList.add('hidden');
    gridEl.innerHTML = filtered.map(renderProductCard).join('');

    gridEl.querySelectorAll('button[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const product = allProducts.find((p) => p._id === btn.dataset.quickAdd);
        if (!product || product.stock <= 0) return;
        CartStore.addToCart(product, 1);
        CartStore.showToast(`Added "${product.name}" to cart`);
      });
    });

    gridEl.querySelectorAll('button[data-wishlist]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const product = allProducts.find((p) => p._id === btn.dataset.wishlist);
        if (!product) return;
        const added = CartStore.toggleWishlist(product._id, product.name);
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
        btn.classList.toggle('text-rose-500', added);
        btn.classList.toggle('text-slate-400', !added);
      });
    });
  }

  async function loadProducts() {
    try {
      gridEl.innerHTML = Array.from({ length: 8 })
        .map(
          () => `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 animate-pulse">
            <div class="bg-slate-100 rounded-xl h-52 mb-4"></div>
            <div class="h-4 bg-slate-100 rounded w-1/3 mb-2"></div>
            <div class="h-5 bg-slate-100 rounded w-3/4 mb-4"></div>
            <div class="h-9 bg-slate-100 rounded"></div>
          </div>
        `
        )
        .join('');

      allProducts = await AppAPI.apiFetch('/api/products');
      renderDealOfTheDay();
      renderNewArrivals();
      renderCategoryFilters();
      renderProducts();
    } catch (error) {
      gridEl.innerHTML = '';
      countEl.textContent = 'Unable to load products';
      statusEl.classList.remove('hidden');
      statusEl.innerHTML = `
        <p class="text-rose-600 font-semibold mb-2">Could not connect to the store API</p>
        <p class="text-sm text-slate-500 mb-4">${AppAPI.escapeHtml(error.message)}</p>
        <button id="retry-btn" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
          Retry
        </button>
      `;
      document.getElementById('retry-btn')?.addEventListener('click', () => {
        statusEl.classList.add('hidden');
        loadProducts();
      });
    }
  }

  searchInput?.addEventListener('input', (e) => {
    const navSearch = document.getElementById('nav-search-input');
    if (navSearch) navSearch.value = e.target.value;
    applySearch(e.target.value);
  });

  sortSelect?.addEventListener('change', (e) => {
    sortMode = e.target.value;
    renderProducts();
  });

  renderFeaturedCategories();
  loadProducts();
});
