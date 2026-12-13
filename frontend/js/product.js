document.addEventListener('DOMContentLoaded', async () => {
  CartStore.renderNavbar('products');
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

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

    container.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div class="bg-slate-50 rounded-2xl p-6 sm:p-10 flex items-center justify-center border border-slate-100">
          <img
            src="${AppAPI.escapeHtml(AppAPI.resolveImageUrl(product.imageUrl))}"
            alt="${AppAPI.escapeHtml(product.name)}"
            class="w-full max-h-80 object-contain"
          />
        </div>

        <div>
          <div class="flex items-center gap-3 mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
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

          <p class="mt-4 text-3xl font-extrabold text-indigo-600">
            ${AppAPI.formatCurrency(product.price)}
          </p>

          <p class="mt-5 text-slate-600 leading-relaxed">
            ${AppAPI.escapeHtml(product.description)}
          </p>

          <div class="mt-8 pt-6 border-t border-slate-100 space-y-5">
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
