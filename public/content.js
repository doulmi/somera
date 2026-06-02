/* Content loader & renderer */
(function () {
  'use strict';

  const DELAYS = [0, 100, 200];

  function esc(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function nl2br(str) {
    return esc(str).replace(/\n/g, '<br />');
  }

  function logoHtml(site) {
    if (site.logo) {
      return `<img src="${esc(site.logo)}" alt="${esc(site.name)}" class="logo-img" />`;
    }
    return esc(site.name);
  }

  function renderServiceCard(item, index, planityUrl, bookLabel) {
    const delay = DELAYS[index % DELAYS.length];
    return `
      <article class="service-card fade-up" data-delay="${delay}">
        <div class="service-img">
          <div class="service-img-inner" style="background-image:url('${esc(item.image)}')"></div>
        </div>
        <div class="service-body">
          <span class="service-tag">${esc(item.tag)}</span>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.description)}</p>
          <div class="service-meta">
            <span>${esc(item.duration)}</span>
            <span>${esc(item.price)}</span>
          </div>
          <a href="${esc(planityUrl)}" target="_blank" rel="noopener" class="btn-service">${esc(bookLabel)}</a>
        </div>
      </article>`;
  }

  function renderTestimonial(item, index) {
    const delay = index === 0 ? 0 : index === 1 ? 150 : 300;
    return `
      <div class="testimonial fade-up" data-delay="${delay}">
        <p>"${esc(item.quote)}"</p>
        <cite>— ${esc(item.author)}</cite>
      </div>`;
  }

  function renderPage(data) {
    const { site, nav, hero, services, about, testimonials, contact, booking } = data;
    const planity = site.planityUrl;
    const logo = logoHtml(site);

    document.title = site.title;
    document.documentElement.lang = 'fr';

    document.body.innerHTML = `
    <nav id="navbar">
      <div class="nav-inner">
        <a href="#home" class="logo">${logo}</a>
        <ul class="nav-links">
          <li><a href="#home">${esc(nav.home)}</a></li>
          <li><a href="#services">${esc(nav.services)}</a></li>
          <li><a href="#about">${esc(nav.about)}</a></li>
          <li><a href="#contact">${esc(nav.contact)}</a></li>
        </ul>
        <a href="${esc(planity)}" target="_blank" rel="noopener" class="btn-nav">${esc(nav.book)}</a>
        <button class="hamburger" id="hamburger" aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
      <div class="mobile-menu" id="mobileMenu">
        <a href="#home" class="mobile-link">${esc(nav.home)}</a>
        <a href="#services" class="mobile-link">${esc(nav.services)}</a>
        <a href="#about" class="mobile-link">${esc(nav.about)}</a>
        <a href="#contact" class="mobile-link">${esc(nav.contact)}</a>
        <a href="${esc(planity)}" target="_blank" rel="noopener" class="btn-mobile">${esc(nav.bookMobile)}</a>
      </div>
    </nav>

    <section id="home" class="hero">
      <div class="hero-bg" style="background-image:url('${esc(hero.backgroundImage)}')">
        <div class="hero-overlay"></div>
      </div>
      <div class="hero-content fade-up">
        <span class="eyebrow">${esc(hero.eyebrow)}</span>
        <h1>${esc(hero.titleLine1)}<br /><em>${esc(hero.titleEm)}</em></h1>
        <p class="hero-sub">${esc(hero.subtitle)}</p>
        <div class="hero-actions">
          <a href="${esc(planity)}" target="_blank" rel="noopener" class="btn-primary">${esc(hero.btnBook)}</a>
          <a href="#services" class="btn-ghost">${esc(hero.btnServices)}</a>
        </div>
      </div>
      <div class="scroll-hint">
        <span>${esc(hero.scrollHint)}</span>
        <div class="scroll-line"></div>
      </div>
    </section>

    <section id="services" class="services">
      <div class="container">
        <div class="section-header fade-up">
          <span class="eyebrow">${esc(services.eyebrow)}</span>
          <h2>${esc(services.titleLine1)}<br /><em>${esc(services.titleEm)}</em></h2>
        </div>
        <div class="services-grid">
          ${services.items.map((item, i) => renderServiceCard(item, i, planity, services.bookButton)).join('')}
        </div>
        <div class="services-cta fade-up">
          <p>${esc(services.ctaText)}</p>
          <a href="${esc(planity)}" target="_blank" rel="noopener" class="btn-primary">${esc(services.ctaButton)}</a>
        </div>
      </div>
    </section>

    <section id="about" class="about">
      <div class="about-inner">
        <div class="about-visual fade-left">
          <div class="about-img-wrap">
            <div class="about-img-main" style="background-image:url('${esc(about.mainImage)}')"></div>
            <div class="about-img-accent" style="background-image:url('${esc(about.accentImage)}')"></div>
          </div>
        </div>
        <div class="about-text fade-right">
          <span class="eyebrow">${esc(about.eyebrow)}</span>
          <h2>${esc(about.titleLine1)}<br /><em>${esc(about.titleEm)}</em></h2>
          ${about.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}
          <ul class="about-values">
            ${about.values.map(v => `<li><span class="value-dot"></span>${esc(v)}</li>`).join('')}
          </ul>
          <a href="${esc(planity)}" target="_blank" rel="noopener" class="btn-primary">${esc(about.btnBook)}</a>
        </div>
      </div>
    </section>

    <section class="testimonials">
      <div class="container">
        <div class="testimonials-track">
          ${testimonials.map((t, i) => {
            const card = renderTestimonial(t, i);
            const divider = i < testimonials.length - 1 ? '<div class="testimonial-divider"></div>' : '';
            return card + divider;
          }).join('')}
        </div>
      </div>
    </section>

    <section id="contact" class="contact">
      <div class="container">
        <div class="contact-grid">
          <div class="contact-info fade-up">
            <span class="eyebrow">${esc(contact.eyebrow)}</span>
            <h2>${esc(contact.titleLine1)}<br /><em>${esc(contact.titleEm)}</em></h2>
            <ul class="contact-details">
              <li>
                <span class="detail-label">${esc(contact.labels.address)}</span>
                <span>${esc(contact.address)}</span>
              </li>
              <li>
                <span class="detail-label">${esc(contact.labels.phone)}</span>
                <span><a href="tel:${esc(contact.phone.replace(/\s/g, ''))}">${esc(contact.phone)}</a></span>
              </li>
              <li>
                <span class="detail-label">${esc(contact.labels.email)}</span>
                <span><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></span>
              </li>
              <li>
                <span class="detail-label">${esc(contact.labels.hours)}</span>
                <span>${nl2br(contact.hours)}</span>
              </li>
            </ul>
            <a href="${esc(planity)}" target="_blank" rel="noopener" class="btn-primary">${esc(contact.btnBook)}</a>
          </div>
          <div class="contact-booking fade-up" data-delay="150">
            <div class="booking-card">
              <h3>${esc(booking.title)}</h3>
              <p>${esc(booking.description)}</p>
              <ul class="booking-perks">
                ${booking.perks.map(p => `<li>✓ ${esc(p)}</li>`).join('')}
              </ul>
              <a href="${esc(planity)}" target="_blank" rel="noopener" class="btn-booking">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                ${esc(booking.btnText)}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="container">
        <div class="footer-inner">
          <div class="footer-brand">
            <a href="#home" class="logo">${logo}</a>
            <p>${esc(site.tagline)}</p>
          </div>
          <nav class="footer-nav">
            <a href="#home">${esc(nav.home)}</a>
            <a href="#services">${esc(nav.services)}</a>
            <a href="#about">${esc(nav.about)}</a>
            <a href="#contact">${esc(nav.contact)}</a>
            <a href="${esc(planity)}" target="_blank" rel="noopener">${esc(nav.book)}</a>
          </nav>
          <p class="footer-copy">${esc(site.copyright)}</p>
        </div>
      </div>
    </footer>`;
  }

  let contentHash = '';
  const POLL_MS = 10000;

  async function loadContent(isPoll) {
    const res = await fetch('/api/content', { cache: 'no-store' });
    if (!res.ok) throw new Error('Impossible de charger le contenu');
    const data = await res.json();
    const hash = JSON.stringify(data);
    if (isPoll && hash === contentHash) return;
    contentHash = hash;
    const scrollY = window.scrollY;
    renderPage(data);
    window.dispatchEvent(new Event('content-ready'));
    if (isPoll) window.scrollTo(0, scrollY);
  }

  loadContent(false).catch(err => {
    document.body.innerHTML = `<div style="padding:2rem;font-family:sans-serif;color:#3d2e22">
      <h1>Erreur de chargement</h1>
      <p>${esc(err.message)}</p>
      <p>Lancez le serveur avec <code>npm start</code></p>
    </div>`;
  });

  setInterval(() => {
    if (document.hidden) return;
    loadContent(true).catch(() => {});
  }, POLL_MS);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) loadContent(true).catch(() => {});
  });
})();
