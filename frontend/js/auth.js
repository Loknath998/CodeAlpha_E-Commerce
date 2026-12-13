document.addEventListener('DOMContentLoaded', () => {
  CartStore.renderNavbar('login');
  CartStore.renderFooter();

  const params = new URLSearchParams(window.location.search);
  const rawRedirect = params.get('redirect') || 'index.html';
  const safeRedirect = ['index.html', 'cart.html'].includes(rawRedirect) ? rawRedirect : 'index.html';

  const switchLink = document.getElementById('switch-auth-link');
  if (switchLink && params.get('redirect')) {
    const baseHref = switchLink.getAttribute('href').split('?')[0];
    switchLink.setAttribute('href', `${baseHref}?redirect=${encodeURIComponent(safeRedirect)}`);
  }

  const alertBox = document.getElementById('auth-alert');
  const submitBtn = document.getElementById('submit-btn');

  function showAlert(message, isError = true) {
    alertBox.textContent = message;
    alertBox.className = `mb-5 rounded-xl px-4 py-3 text-sm font-medium ${
      isError ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    }`;
    alertBox.classList.remove('hidden');
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.classList.add('hidden');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';

      try {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const data = await AppAPI.apiFetch('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });

        AppAPI.setAuth(data.token, data.user);
        showAlert('Signed in! Redirecting...', false);
        setTimeout(() => {
          window.location.href = safeRedirect;
        }, 400);
      } catch (err) {
        showAlert(err.message, true);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
      }
    });
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.classList.add('hidden');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account...';

      try {
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const data = await AppAPI.apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password }),
        });

        AppAPI.setAuth(data.token, data.user);
        showAlert('Account created! Redirecting...', false);
        setTimeout(() => {
          window.location.href = safeRedirect;
        }, 400);
      } catch (err) {
        showAlert(err.message, true);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
      }
    });
  }
});
