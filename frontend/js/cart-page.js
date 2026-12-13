document.addEventListener('DOMContentLoaded', () => {
  CartStore.renderNavbar('cart');
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const contentEl = document.getElementById('cart-content');

  function renderCartPage() {
    const cart = CartStore.getCart();
    const loggedIn = AppAPI.isLoggedIn();
    const user = AppAPI.getUser();

    if (cart.length === 0) {
      contentEl.innerHTML = `
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-10 text-center">
          <div class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
          </div>
          <h2 class="text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p class="text-sm text-slate-500 mt-1 mb-6">Looks like you haven&apos;t added any products yet.</p>
          <a href="index.html" class="inline-block px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors">
            Explore Products
          </a>
        </div>
      `;
      return;
    }

    const subtotal = CartStore.getCartTotal();
    const totalCount = CartStore.getCartCount();

    contentEl.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <!-- Cart Items -->
        <div class="lg:col-span-2 space-y-4">
          ${cart
            .map(
              (item) => `
              <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <a href="product.html?id=${encodeURIComponent(item.productId)}" class="w-full sm:w-24 h-24 bg-slate-50 rounded-xl p-2 flex-shrink-0 flex items-center justify-center">
                  <img
                    src="${AppAPI.escapeHtml(AppAPI.resolveImageUrl(item.imageUrl))}"
                    alt="${AppAPI.escapeHtml(item.name)}"
                    class="max-h-full object-contain"
                  />
                </a>

                <div class="flex-1 min-w-0">
                  <h3 class="text-base font-bold text-slate-900 truncate">
                    <a href="product.html?id=${encodeURIComponent(item.productId)}" class="hover:text-indigo-600">
                      ${AppAPI.escapeHtml(item.name)}
                    </a>
                  </h3>
                  <p class="text-sm text-slate-500 mt-0.5">
                    Unit price: <span class="font-semibold text-slate-700">${AppAPI.formatCurrency(item.price)}</span>
                  </p>

                  <div class="mt-3 flex flex-wrap items-center gap-4">
                    <div class="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                      <button
                        type="button"
                        data-dec="${AppAPI.escapeHtml(item.productId)}"
                        class="px-3 py-1 text-slate-600 hover:bg-slate-50 rounded-l-xl font-semibold"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        max="${Number(item.stock || 99)}"
                        value="${Number(item.quantity)}"
                        data-qty-input="${AppAPI.escapeHtml(item.productId)}"
                        class="w-12 text-center text-sm font-semibold text-slate-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        data-inc="${AppAPI.escapeHtml(item.productId)}"
                        class="px-3 py-1 text-slate-600 hover:bg-slate-50 rounded-r-xl font-semibold"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      data-remove="${AppAPI.escapeHtml(item.productId)}"
                      class="text-xs font-semibold text-rose-600 hover:text-rose-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div class="sm:text-right">
                  <p class="text-xs text-slate-400 uppercase font-semibold">Line Total</p>
                  <p class="text-lg font-extrabold text-slate-900">
                    ${AppAPI.formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            `
            )
            .join('')}
        </div>

        <!-- Order Summary & Checkout -->
        <aside class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
          <h2 class="text-lg font-bold text-slate-900">Order Summary</h2>

          <div class="space-y-2.5 text-sm border-b border-slate-100 pb-4">
            <div class="flex justify-between text-slate-600">
              <span>Items (${totalCount})</span>
              <span class="font-medium text-slate-900">${AppAPI.formatCurrency(subtotal)}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span class="font-medium text-emerald-600">Free</span>
            </div>
          </div>

          <div class="flex justify-between items-center text-base font-extrabold text-slate-900">
            <span>Total</span>
            <span class="text-xl text-indigo-600">${AppAPI.formatCurrency(subtotal)}</span>
          </div>

          <div id="checkout-error" class="hidden rounded-xl bg-rose-50 text-rose-700 px-3.5 py-2.5 text-xs font-medium"></div>

          ${
            loggedIn
              ? `
              <form id="checkout-form" class="space-y-3 pt-2 border-t border-slate-100">
                <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Shipping Details</p>
                <input
                  id="ship-name"
                  type="text"
                  required
                  value="${AppAPI.escapeHtml(user?.name || '')}"
                  placeholder="Full Name"
                  class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  id="ship-address"
                  type="text"
                  required
                  placeholder="Street Address"
                  class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div class="grid grid-cols-2 gap-2.5">
                  <input
                    id="ship-city"
                    type="text"
                    required
                    placeholder="City"
                    class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <input
                    id="ship-postal"
                    type="text"
                    required
                    placeholder="Postal Code"
                    class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  id="place-order-btn"
                  type="submit"
                  class="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60"
                >
                  Place Order
                </button>
              </form>
            `
              : `
              <div class="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 space-y-3">
                <p class="font-medium">Please sign in to complete your checkout.</p>
                <a
                  href="login.html?redirect=cart.html"
                  class="block w-full text-center py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors"
                >
                  Login to Checkout
                </a>
              </div>
            `
          }
        </aside>
      </div>
    `;

    // Bind quantity & remove events
    contentEl.querySelectorAll('button[data-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.dec;
        const item = CartStore.getCart().find((i) => i.productId === id);
        if (!item) return;
        if (item.quantity <= 1) {
          CartStore.removeFromCart(id);
        } else {
          CartStore.updateCartQuantity(id, item.quantity - 1);
        }
        renderCartPage();
      });
    });

    contentEl.querySelectorAll('button[data-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.inc;
        const item = CartStore.getCart().find((i) => i.productId === id);
        if (!item) return;
        CartStore.updateCartQuantity(id, item.quantity + 1);
        renderCartPage();
      });
    });

    contentEl.querySelectorAll('input[data-qty-input]').forEach((input) => {
      input.addEventListener('change', () => {
        const id = input.dataset.qtyInput;
        CartStore.updateCartQuantity(id, Number(input.value));
        renderCartPage();
      });
    });

    contentEl.querySelectorAll('button[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        CartStore.removeFromCart(btn.dataset.remove);
        CartStore.showToast('Item removed from cart', 'info');
        renderCartPage();
      });
    });

    const checkoutForm = document.getElementById('checkout-form');
    checkoutForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorBox = document.getElementById('checkout-error');
      const placeOrderBtn = document.getElementById('place-order-btn');

      errorBox.classList.add('hidden');
      placeOrderBtn.disabled = true;
      placeOrderBtn.textContent = 'Processing Order...';

      try {
        const currentCart = CartStore.getCart();
        const payload = {
          items: currentCart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          shippingAddress: {
            fullName: document.getElementById('ship-name').value.trim(),
            address: document.getElementById('ship-address').value.trim(),
            city: document.getElementById('ship-city').value.trim(),
            postalCode: document.getElementById('ship-postal').value.trim(),
          },
        };

        const data = await AppAPI.apiFetch('/api/orders', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

        sessionStorage.setItem('codealpha_last_order', JSON.stringify(data.order));
        CartStore.clearCart();
        window.location.href = `order-success.html?orderId=${encodeURIComponent(data.order._id)}`;
      } catch (err) {
        errorBox.textContent = err.message;
        errorBox.classList.remove('hidden');
        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = 'Place Order';
      }
    });
  }

  window.addEventListener('auth-changed', renderCartPage);
  renderCartPage();
});
