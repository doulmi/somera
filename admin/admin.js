(function () {
  'use strict';

  const STORAGE_KEY = 'admin_password';
  let content = null;
  let adminControlsReady = false;

  const loginScreen = document.getElementById('login-screen');
  const adminApp = document.getElementById('admin-app');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');

  function getPassword() {
    return sessionStorage.getItem(STORAGE_KEY) || '';
  }

  function setPassword(pwd) {
    if (pwd) sessionStorage.setItem(STORAGE_KEY, pwd);
    else sessionStorage.removeItem(STORAGE_KEY);
  }

  function showLoginView(message) {
    loginScreen.classList.remove('is-hidden');
    adminApp.classList.add('is-hidden');
    if (message) {
      loginError.textContent = message;
      loginError.hidden = false;
    }
  }

  function showAdminView() {
    loginScreen.classList.add('is-hidden');
    adminApp.classList.remove('is-hidden');
    loginError.hidden = true;
  }

  function getByPath(obj, path) {
    return path.split('.').reduce((o, k) => (o != null ? o[k] : undefined), obj);
  }

  function setByPath(obj, path, value) {
    const keys = path.split('.');
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      const nextKey = keys[i + 1];
      if (cur[key] == null) {
        cur[key] = /^\d+$/.test(nextKey) ? [] : {};
      }
      cur = cur[key];
    }
    cur[keys[keys.length - 1]] = value;
  }

  function authHeaders() {
    return {
      'Content-Type': 'application/json',
      'X-Admin-Password': getPassword(),
    };
  }

  async function apiLogin(password) {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Mot de passe incorrect');
    return data;
  }

  async function loadContent() {
    const res = await fetch('/api/content', { cache: 'no-store' });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      throw new Error((data && data.error) || 'Impossible de charger le contenu');
    }
    content = data;
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escapeAttr(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  function bindFields() {
    document.querySelectorAll('[data-path]').forEach(el => {
      const path = el.dataset.path;
      const val = getByPath(content, path);
      el.value = val ?? '';
      if (el.dataset.bound === 'true') return;
      el.dataset.bound = 'true';
      el.addEventListener('input', () => setByPath(content, path, el.value));
    });
  }

  function updateLogoPreview() {
    const logoPreview = document.getElementById('logo-preview');
    const logoPlaceholder = document.getElementById('logo-placeholder');
    const logo = content.site.logo;
    if (logo) {
      logoPreview.src = logo;
      logoPreview.hidden = false;
      logoPlaceholder.hidden = true;
    } else {
      logoPreview.hidden = true;
      logoPreview.removeAttribute('src');
      logoPlaceholder.hidden = false;
    }
  }

  function renderTestimonials() {
    const testimonialsEditor = document.getElementById('testimonials-editor');
    testimonialsEditor.innerHTML = content.testimonials.map((t, i) => `
      <div class="testimonial-editor" data-index="${i}">
        <label>Citation ${i + 1}<textarea data-tfield="quote" rows="2">${escapeHtml(t.quote)}</textarea></label>
        <label style="margin-top:12px">Auteur<input type="text" data-tfield="author" value="${escapeAttr(t.author)}" /></label>
      </div>
    `).join('');

    testimonialsEditor.querySelectorAll('.testimonial-editor').forEach(block => {
      const i = parseInt(block.dataset.index, 10);
      block.querySelectorAll('[data-tfield]').forEach(el => {
        el.addEventListener('input', () => {
          content.testimonials[i][el.dataset.tfield] = el.value;
        });
      });
    });
  }

  function renderServices() {
    const servicesEditor = document.getElementById('services-editor');
    servicesEditor.innerHTML = content.services.items.map((s, i) => `
      <div class="service-editor" data-index="${i}">
        <div class="service-editor-header">
          <h3>Service ${i + 1}${s.title ? ' — ' + escapeHtml(s.title) : ''}</h3>
          <button type="button" class="btn-danger btn-remove-service">Supprimer</button>
        </div>
        <div class="form-grid">
          <label class="full">Titre<input type="text" data-sfield="title" value="${escapeAttr(s.title)}" /></label>
          <label class="full">Description<textarea data-sfield="description" rows="4">${escapeHtml(s.description)}</textarea></label>
          <label>Catégorie<input type="text" data-sfield="tag" value="${escapeAttr(s.tag)}" /></label>
          <label>Durée<input type="text" data-sfield="duration" value="${escapeAttr(s.duration)}" /></label>
          <label>Prix<input type="text" data-sfield="price" value="${escapeAttr(s.price)}" /></label>
          <label class="full">Image (URL)<input type="url" data-sfield="image" value="${escapeAttr(s.image)}" /></label>
        </div>
      </div>
    `).join('');

    servicesEditor.querySelectorAll('.service-editor').forEach(block => {
      const i = parseInt(block.dataset.index, 10);
      block.querySelectorAll('[data-sfield]').forEach(el => {
        el.addEventListener('input', () => {
          content.services.items[i][el.dataset.sfield] = el.value;
          if (el.dataset.sfield === 'title') {
            block.querySelector('h3').textContent = `Service ${i + 1}${el.value ? ' — ' + el.value : ''}`;
          }
        });
      });
      block.querySelector('.btn-remove-service').addEventListener('click', () => {
        if (content.services.items.length <= 1) {
          alert('Il faut au moins un service.');
          return;
        }
        if (confirm('Supprimer ce service ?')) {
          content.services.items.splice(i, 1);
          renderServices();
        }
      });
    });
  }

  function collectFormData() {
    document.querySelectorAll('[data-path]').forEach(el => {
      setByPath(content, el.dataset.path, el.value);
    });
    document.querySelectorAll('#services-editor .service-editor').forEach(block => {
      const i = parseInt(block.dataset.index, 10);
      block.querySelectorAll('[data-sfield]').forEach(el => {
        content.services.items[i][el.dataset.sfield] = el.value;
      });
    });
    document.querySelectorAll('#testimonials-editor .testimonial-editor').forEach(block => {
      const i = parseInt(block.dataset.index, 10);
      block.querySelectorAll('[data-tfield]').forEach(el => {
        content.testimonials[i][el.dataset.tfield] = el.value;
      });
    });
  }

  async function saveContent() {
    collectFormData();
    const res = await fetch('/api/content', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(content),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Erreur de sauvegarde');
  }

  function showStatus(msg, type) {
    const saveStatus = document.getElementById('save-status');
    saveStatus.textContent = msg;
    saveStatus.className = 'save-status' + (type ? ' ' + type : '');
    if (type === 'ok') {
      setTimeout(() => {
        saveStatus.textContent = '';
        saveStatus.className = 'save-status';
      }, 3000);
    }
  }

  function initTabs() {
    document.querySelectorAll('.admin-tabs .tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.admin-tabs .tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.admin-main .panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
      });
    });
  }

  function initAdminControls() {
    if (adminControlsReady) return;
    adminControlsReady = true;

    document.getElementById('btn-logout').addEventListener('click', () => {
      setPassword('');
      location.reload();
    });

    document.getElementById('btn-save').addEventListener('click', async () => {
      try {
        await saveContent();
        showStatus('Enregistré ✓', 'ok');
      } catch (err) {
        showStatus(err.message, 'err');
      }
    });

    document.getElementById('btn-add-service').addEventListener('click', () => {
      content.services.items.push({
        id: 'service-' + Date.now(),
        image: '',
        tag: 'Massage & bien-être',
        title: 'Nouveau soin',
        description: '',
        duration: '60 min',
        price: '0 €',
      });
      renderServices();
    });

    document.getElementById('btn-upload-logo').addEventListener('click', async () => {
      const fileInput = document.getElementById('logo-file');
      if (!fileInput.files.length) {
        alert('Sélectionnez une image.');
        return;
      }
      const formData = new FormData();
      formData.append('logo', fileInput.files[0]);
      try {
        const res = await fetch('/api/upload/logo', {
          method: 'POST',
          headers: { 'X-Admin-Password': getPassword() },
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erreur upload');
        content.site.logo = data.logo;
        updateLogoPreview();
        showStatus('Logo mis à jour ✓', 'ok');
        fileInput.value = '';
      } catch (err) {
        showStatus(err.message, 'err');
      }
    });

    document.getElementById('btn-remove-logo').addEventListener('click', async () => {
      content.site.logo = '';
      updateLogoPreview();
      try {
        await saveContent();
        showStatus('Logo supprimé ✓', 'ok');
      } catch (err) {
        showStatus(err.message, 'err');
      }
    });

    initTabs();
  }

  async function showAdmin() {
    showAdminView();
    initAdminControls();

    try {
      await loadContent();
      bindFields();
      renderServices();
      renderTestimonials();
      updateLogoPreview();
    } catch (err) {
      showStatus(err.message, 'err');
      throw err;
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = document.getElementById('login-password').value;
    loginError.hidden = true;

    try {
      await apiLogin(password);
      setPassword(password);
      await showAdmin();
    } catch (err) {
      setPassword('');
      showLoginView(err.message || 'Erreur de connexion');
    }
  });

  if (getPassword()) {
    showAdmin().catch(() => {
      setPassword('');
      showLoginView();
    });
  }
})();
