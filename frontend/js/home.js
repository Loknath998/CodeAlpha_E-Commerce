document.addEventListener('DOMContentLoaded', () => {
  CartStore.renderNavbar('products');
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const gridEl = document.getElementById('products-grid');
  const statusEl = document.getElementById('products-status');
  const countEl = document.getElementById('product-count');
  const filtersEl = document.getElementById('category-filters');
  const searchInput = document.getElementById('search-input');

  let allProducts = [];
  let activeCategory = 'All';
  let searchQuery = '';

  async function loadProducts() {
    try {
      gridEl.innerHTML = Array.from({ length: 8 })
        .map(
          () => `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 animate-pulse">
            <div class="bg-slate-100 rounded-xl h-48 mb-4"></div>
            <div class="h-4 bg-slate-100 rounded w-1/3 mb-2"></div>
            <div class="h-5 bg-slate-100 rounded w-3/4 mb-4"></div>
            <div class="h-9 bg-slate-100 rounded"></div>
          </div>
        `
        )
        .join('');

      allProducts = await AppAPI.apiFetch('/api/products');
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
        activeCategory = btn.dataset.category;
        renderCategoryFilters();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const query = searchQuery.trim().toLowerCase();
    const filtered = allProducts.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || (product.category || 'General') === activeCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    countEl.textContent = `Showing ${filtered.length} of ${allProducts.length} products`;

    if (filtered.length === 0) {
      gridEl.innerHTML = '';
      statusEl.classList.remove('hidden');
      statusEl.innerHTML = `
        <p class="text-slate-700 font-semibold">No matching products found</p>
        <p class="text-sm text-slate-500 mt-1">Try clearing your search or selecting another category.</p>
      `;
      return;
    }

    statusEl.classList.add('hidden');
    gridEl.innerHTML = filtered
      .map((product) => {
        const outOfStock = Number(product.stock) <= 0;
        return `
          <article class="product-card bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
            <a href="product.html?id=${encodeURIComponent(product._id)}" class="block bg-slate-50 p-4">
              <img
                src="${AppAPI.escapeHtml(AppAPI.resolveImageUrl(product.imageUrl))}"
                alt="${AppAPI.escapeHtml(product.name)}"
                class="w-full h-48 object-contain"
                loading="lazy"
              />
            </a>

            <div class="p-5 flex-1 flex flex-col">
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                  ${AppAPI.escapeHtml(product.category || 'General')}
                </span>
                <span class="text-xs font-medium ${outOfStock ? 'text-rose-600' : 'text-emerald-600'}">
                  ${outOfStock ? 'Out of stock' : `${product.stock} in stock`}
                </span>
              </div>

              <h3 class="text-base font-bold text-slate-900 leading-snug mb-1">
                <a href="product.html?id=${encodeURIComponent(product._id)}" class="hover:text-indigo-600 transition-colors">
                  ${AppAPI.escapeHtml(product.name)}
                </a>
              </h3>

              <p class="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">
                ${AppAPI.escapeHtml(product.description)}
              </p>

              <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span class="text-lg font-extrabold text-slate-900">
                  ${AppAPI.formatCurrency(product.price)}
                </span>

                <div class="flex items-center gap-2">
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
      })
      .join('');

    gridEl.querySelectorAll('button[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const product = allProducts.find((p) => p._id === btn.dataset.quickAdd);
        if (!product || product.stock <= 0) return;
        CartStore.addToCart(product, 1);
        CartStore.showToast(`Added "${product.name}" to cart`);
      });
    });
  }

  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  loadProducts();
});
