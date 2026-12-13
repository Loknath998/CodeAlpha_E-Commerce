document.addEventListener('DOMContentLoaded', async () => {
  CartStore.renderNavbar('products');
  CartStore.renderFooter();

  const container = document.getElementById('product-container');
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  if (!productId) {
    container.innerHTML = `
      <div class="text-center py-10">
        <p class="text-lg font-semibold text-slate-900">No product specified</p>
        <p class="text-sm text-slate-500 mt-1 mb-5">Choose a product from the catalog to view its details.</p>
        <a href="index.html" class="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">
          Browse Products
        </a>
      </div>
    `;
    return;
  }

  try {
    const product = await AppAPI.apiFetch(`/api/products/${encodeURIComponent(productId)}`);
    document.title = `${product.name} | ShopAlpha`;

    const outOfStock = Number(product.stock) <= 0;
    const maxQty = Math.max(1, Number(product.stock));
    const wishlisted = CartStore.isWishlisted(product._id);

    const badgeHtml =
      product.badge === 'Sale'
        ? `<span class="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-rose-600 text-white shadow">Sale</span>`
        : product.badge === 'New'
        ? `<span class="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-emerald-600 text-white shadow">New</span>`
        : '';

    container.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div class="relative bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 aspect-square">
          <img
            src="${AppAPI.escapeHtml(AppAPI.resolveImageUrl(product.imageUrl))}"
            alt="${AppAPI.escapeHtml(product.name)}"
            onerror="this.src='${AppAPI.FALLBACK_IMAGE}'"
            class="w-full h-full object-cover"
          />
          ${badgeHtml}
          <button
            id="detail-wishlist-btn"
            type="button"
            aria-label="Save to wishlist"
            class="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 backdrop-blur shadow flex items-center justify-center transition-colors ${
              wishlisted ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
            }"
          >
            <svg class="w-5 h-5" fill="${wishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </button>
        </div>

        <div>
          <div class="flex flex-wrap items-center gap-3 mb-3">
            <span class="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              ${AppAPI.escapeHtml(product.category || 'General')}
            </span>
            <span class="text-xs font-semibold px-3 py-1 rounded-full ${
              outOfStock ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
            }">
              ${outOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
            </span>
          </div>

          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            ${AppAPI.escapeHtml(product.name)}
          </h1>

          <div class="mt-3">
            ${CartStore.renderStars(product.rating, product.reviewCount)}
          </div>

          <div class="mt-4 flex items-baseline gap-3">
            <span class="text-3xl font-extrabold text-indigo-600">
              ${AppAPI.formatCurrency(product.price)}
            </span>
            ${
              product.originalPrice && product.originalPrice > product.price
                ? `<span class="text-base text-slate-400 line-through">${AppAPI.formatCurrency(product.originalPrice)}</span>`
                : ''
            }
          </div>

          <p class="mt-5 text-slate-600 leading-relaxed">
            ${AppAPI.escapeHtml(product.description)}
          </p>

          <div class="mt-5 rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-600 flex items-center gap-2.5">
            <svg class="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
            </svg>
            <span>Free express shipping on orders over <strong>$50</strong> &bull; 30-day money-back guarantee</span>
          </div>

          <div class="mt-7 pt-6 border-t border-slate-100 space-y-5">
            <div class="flex items-center gap-4">
              <label for="qty-input" class="text-sm font-semibold text-slate-700">Quantity</label>
              <div class="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                <button id="qty-dec" type="button" class="px-3.5 py-2 text-slate-600 hover:bg-slate-50 rounded-l-xl font-semibold">-</button>
                <input
                  id="qty-input"
                  type="number"
                  value="1"
                  min="1"
                  max="${maxQty}"
                  class="w-14 text-center text-sm font-semibold text-slate-900 focus:outline-none"
                />
                <button id="qty-inc" type="button" class="px-3.5 py-2 text-slate-600 hover:bg-slate-50 rounded-r-xl font-semibold">+</button>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row gap-3">
              <button
                id="add-to-cart-btn"
                type="button"
                ${outOfStock ? 'disabled' : ''}
                class="flex-1 py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ${outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <a
                href="cart.html"
                class="py-3 px-6 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm text-center transition-colors"
              >
                Go to Cart
              </a>
            </div>
          </div>
        </div>
      </div>
    `;

    const qtyInput = document.getElementById('qty-input');
    document.getElementById('qty-dec')?.addEventListener('click', () => {
      const current = Number(qtyInput.value) || 1;
      qtyInput.value = String(Math.max(1, current - 1));
    });

    document.getElementById('qty-inc')?.addEventListener('click', () => {
      const current = Number(qtyInput.value) || 1;
      qtyInput.value = String(Math.min(maxQty, current + 1));
    });

    document.getElementById('add-to-cart-btn')?.addEventListener('click', () => {
      const qty = Math.min(maxQty, Math.max(1, Number(qtyInput.value) || 1));
      CartStore.addToCart(product, qty);
      CartStore.showToast(`Added ${qty} x "${product.name}" to cart`);
    });

    const detailWishlistBtn = document.getElementById('detail-wishlist-btn');
    detailWishlistBtn?.addEventListener('click', () => {
      const added = CartStore.toggleWishlist(product._id, product.name);
      const svg = detailWishlistBtn.querySelector('svg');
      if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
      detailWishlistBtn.classList.toggle('text-rose-500', added);
      detailWishlistBtn.classList.toggle('text-slate-400', !added);
    });
  } catch (error) {
    container.innerHTML = `
      <div class="text-center py-10">
        <p class="text-lg font-semibold text-rose-600">Product not found</p>
        <p class="text-sm text-slate-500 mt-1 mb-5">${AppAPI.escapeHtml(error.message)}</p>
        <a href="index.html" class="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">
          Back to Catalog
        </a>
      </div>
    `;
  }
});
