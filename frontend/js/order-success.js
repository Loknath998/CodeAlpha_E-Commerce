document.addEventListener('DOMContentLoaded', () => {
  CartStore.renderNavbar('');
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const container = document.getElementById('success-container');
  const params = new URLSearchParams(window.location.search);
  const orderIdParam = params.get('orderId');

  let order = null;
  try {
    const raw = sessionStorage.getItem('codealpha_last_order');
    if (raw) {
      order = JSON.parse(raw);
    }
  } catch {
    order = null;
  }

  const displayOrderId = order?._id || orderIdParam;

  if (!displayOrderId) {
    container.innerHTML = `
      <h1 class="text-2xl font-bold text-slate-900">No recent order found</h1>
      <p class="text-sm text-slate-500 mt-2 mb-6">Browse our catalog to place a new order.</p>
      <a href="index.html" class="inline-block px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
        Back to Store
      </a>
    `;
    return;
  }

  const itemsHtml = order?.items?.length
    ? `
      <div class="mt-6 text-left border-t border-slate-100 pt-6">
        <h2 class="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">Order Items</h2>
        <div class="divide-y divide-slate-100">
          ${order.items
            .map(
              (item) => `
              <div class="py-3 flex items-center justify-between text-sm">
                <div>
                  <p class="font-semibold text-slate-900">${AppAPI.escapeHtml(item.name)}</p>
                  <p class="text-slate-500">Qty: ${Number(item.quantity)} &times; ${AppAPI.formatCurrency(item.price)}</p>
                </div>
                <span class="font-bold text-slate-900">${AppAPI.formatCurrency(item.price * item.quantity)}</span>
              </div>
            `
            )
            .join('')}
        </div>
        <div class="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between text-base font-extrabold text-slate-900">
          <span>Total Paid</span>
          <span class="text-indigo-600">${AppAPI.formatCurrency(order.totalAmount)}</span>
        </div>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="w-16 h-16 mx-auto mb-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
      <svg class="w-9 h-9" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    </div>

    <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Order Confirmed!</h1>
    <p class="text-slate-600 mt-2">
      Thank you for shopping with ShopAlpha. Your order has been placed and is currently
      <span class="font-semibold text-indigo-600">${AppAPI.escapeHtml(order?.status || 'Pending')}</span>.
    </p>

    <div class="mt-5 inline-block px-4 py-2 rounded-xl bg-slate-100 text-xs font-mono text-slate-700">
      Order ID: ${AppAPI.escapeHtml(displayOrderId)}
    </div>

    ${itemsHtml}

    <div class="mt-8 flex flex-wrap justify-center gap-3">
      <a href="index.html" class="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors">
        Continue Shopping
      </a>
    </div>
  `;
});
