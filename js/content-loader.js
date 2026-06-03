/**
 * js/content-loader.js
 * Dynamically loads content from /api/content and hydrates all pages.
 */

document.addEventListener('DOMContentLoaded', () => {
  loadSiteContent();
});

async function loadSiteContent() {
  try {
    const res = await fetch('/api/content');
    if (!res.ok) return;
    const content = await res.json();
    
    // Hydrate contacts globally in header and footer
    hydrateGlobalContacts(content.contacts);
    
    // Determine the current page
    const path = window.location.pathname.toLowerCase();
    
    if (path.includes('rooms.html')) {
      hydrateRoomsPage(content.rooms);
    } else if (path.includes('sport.html')) {
      hydrateSportPage(content.sport);
    } else if (path.includes('kids.html')) {
      hydrateKidsPage(content.kids);
    } else if (path.includes('corporate.html')) {
      hydrateCorporatePage(content.corporate);
    } else if (path.includes('programs.html')) {
      hydrateProgramsPage(content.programs);
    } else if (path.includes('about.html')) {
      hydrateAboutPage(content.about);
    } else if (path.includes('contacts.html')) {
      hydrateContactsPage(content.contacts);
    }
    
    // Check if index page (root page)
    if (path.endsWith('/') || path.includes('index.html')) {
      hydrateHomePage(content);
    }
  } catch (err) {
    console.warn('Fallback: running in offline/demo mode with static HTML content.');
  }
}

// Global contacts hydration helper
function hydrateGlobalContacts(contacts) {
  if (!contacts) return;

  // Phone links
  document.querySelectorAll('a[href^="tel:"]').forEach(el => {
    const cleanPhone = contacts.phone.replace(/[^+\d]/g, '');
    el.href = `tel:${cleanPhone}`;
    if (!el.classList.contains('map-messenger-btn') && !el.textContent.includes('📞') && !el.textContent.includes('Позвонить')) {
      el.textContent = contacts.phone;
    }
  });

  // Email links
  document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
    el.href = `mailto:${contacts.email}`;
    el.textContent = contacts.email;
  });

  // Messengers
  document.querySelectorAll('a[href*="wa.me"]').forEach(el => {
    el.href = contacts.whatsapp;
  });
  document.querySelectorAll('a[href*="t.me"]').forEach(el => {
    el.href = contacts.telegram;
  });
  document.querySelectorAll('a[href*="instagram.com"]').forEach(el => {
    el.href = contacts.instagram;
  });
}

// Hydrate rooms page
function hydrateRoomsPage(rooms) {
  const container = document.querySelector('.rooms-page-grid');
  if (!container || !rooms) return;

  container.innerHTML = '';
  rooms.forEach((room, idx) => {
    const isReverse = idx % 2 !== 0;
    const block = document.createElement('div');
    block.className = `room-block ${isReverse ? 'room-block--reverse' : ''} fade-up`;
    block.id = room.id;

    const mainImg = room.images && room.images[0] ? room.images[0] : 'css/media/hotelMain.png';
    const subImg1 = room.images && room.images[1] ? room.images[1] : 'css/media/soutLake.jpg';
    const subImg2 = room.images && room.images[2] ? room.images[2] : 'css/media/main.jpg';

    const galleryHtml = `
      <div class="room-block-gallery">
        <div class="gallery-main"><img src="${mainImg}" alt="${room.title}" style="width:100%;height:100%;object-fit:cover;"></div>
        <div class="gallery-sub"><img src="${subImg1}" alt="Интерьер" style="width:100%;height:100%;object-fit:cover;"></div>
        <div class="gallery-sub"><img src="${subImg2}" alt="Вид" style="width:100%;height:100%;object-fit:cover;"></div>
      </div>
    `;

    const amenitiesHtml = Array.isArray(room.amenities)
      ? room.amenities.map(a => `<div class="room-amenity"><span class="room-amenity-check">✓</span> ${a}</div>`).join('')
      : '';

    block.innerHTML = `
      ${galleryHtml}
      <div class="room-block-info">
        <div class="room-block-category">${room.category}</div>
        <h3 class="room-block-title">${room.title}</h3>
        <div class="room-block-params">
          <div class="room-param"><span class="room-param-icon">📐</span> <span class="room-param-val">${room.area}</span></div>
          <div class="room-param"><span class="room-param-icon">🚪</span> <span class="room-param-val">${room.rooms}</span></div>
          <div class="room-param"><span class="room-param-icon">👥</span> <span class="room-param-val">${room.guests}</span></div>
          <div class="room-param"><span class="room-param-icon">🛏</span> <span class="room-param-val">${room.beds}</span></div>
        </div>
        <div class="room-block-desc">
          ${room.description.split('\n').map(p => `<p style="margin-bottom: 0.5rem;">${p}</p>`).join('')}
        </div>
        <div class="room-amenities-grid">
          ${amenitiesHtml}
        </div>
        <div class="room-price-bar">
          <div class="room-price-info">
            <div class="room-price-from">Стоимость от</div>
            <div class="room-price-value">${Number(room.price).toLocaleString('ru-RU')} <span>сом / ночь</span></div>
          </div>
          <a href="index.html#booking" class="btn btn-primary">Забронировать</a>
        </div>
      </div>
    `;
    container.appendChild(block);
  });

  triggerAnimations();
}

// Hydrate sports page
function hydrateSportPage(sport) {
  if (!sport) return;

  const titleEl = document.querySelector('.inner-hero-title');
  if (titleEl) titleEl.textContent = sport.heroTitle;
  const descEl = document.querySelector('.inner-hero-desc');
  if (descEl) descEl.textContent = sport.heroDesc;

  // Venues
  const venuesGrid = document.querySelector('.sport-venues-grid');
  if (venuesGrid && Array.isArray(sport.venues)) {
    venuesGrid.innerHTML = '';
    sport.venues.forEach((v, idx) => {
      const card = document.createElement('div');
      card.className = `venue-card fade-up ${idx % 3 === 1 ? 'fade-up-delay-1' : idx % 3 === 2 ? 'fade-up-delay-2' : ''}`;
      
      const specsHtml = v.specs.split('·').map(s => `<span class="venue-spec-tag">${s.trim()}</span>`).join('');

      card.innerHTML = `
        <div class="venue-card-img" style="background-image: url('${v.image}'); background-size: cover; background-position: center; display: flex; align-items: center; justify-content: center; color: transparent;">
          ${v.title}
        </div>
        <div class="venue-card-body">
          <h3 class="venue-card-title">${v.title}</h3>
          <p class="venue-card-desc">${v.desc}</p>
          <div class="venue-card-specs">
            ${specsHtml}
          </div>
        </div>
      `;
      venuesGrid.appendChild(card);
    });
  }

  // Sports
  const sportsGrid = document.querySelector('.sports-grid');
  if (sportsGrid && Array.isArray(sport.sports)) {
    const icons = {
      'Плавание': '🏊', 'Мини-футбол': '⚽', 'Волейбол': '🏐', 'Баскетбол': '🏀',
      'Падел': '🎾', 'Фитнес': '🏋', 'Единоборства': '🥊', 'Йога': '🧘',
      'Горный байк': '🚵', 'Конные прогулки': '🏇', 'Сапбординг': '🏄', 'Треккинг': '🥾'
    };
    sportsGrid.innerHTML = '';
    sport.sports.forEach(s => {
      const icon = icons[s] || '🎯';
      const item = document.createElement('div');
      item.className = 'sport-item';
      item.innerHTML = `<div class="sport-item-icon">${icon}</div><div class="sport-item-name">${s}</div>`;
      sportsGrid.appendChild(item);
    });
  }

  // Team Features
  const teamGrid = document.querySelector('.team-features');
  if (teamGrid && Array.isArray(sport.teamFeatures)) {
    const icons = ['🏠', '🍽', '📋', '💊'];
    teamGrid.innerHTML = '';
    sport.teamFeatures.forEach((f, idx) => {
      const item = document.createElement('div');
      item.className = 'team-feature';
      const icon = icons[idx % icons.length];
      item.innerHTML = `
        <div class="team-feature-icon">${icon}</div>
        <div>
          <div class="team-feature-title">${f.title}</div>
          <div class="team-feature-text">${f.text}</div>
        </div>
      `;
      teamGrid.appendChild(item);
    });
  }

  // Manager
  const mgrCard = document.querySelector('.manager-card');
  if (mgrCard && sport.manager) {
    mgrCard.innerHTML = `
      <div class="manager-avatar" aria-hidden="true">👤</div>
      <div>
        <div class="manager-name">${sport.manager.name}</div>
        <div class="manager-role">${sport.manager.role}</div>
        <div class="manager-actions">
          <a href="tel:${sport.manager.phone.replace(/[^+\d]/g, '')}" class="btn btn-primary">📞 Позвонить</a>
          <a href="${sport.manager.whatsapp}" class="btn btn-outline-dark" target="_blank" rel="noopener">💬 WhatsApp</a>
          <a href="${sport.manager.telegram}" class="btn btn-outline-dark" target="_blank" rel="noopener">✈️ Telegram</a>
        </div>
      </div>
    `;
  }

  triggerAnimations();
}

// Hydrate kids page
function hydrateKidsPage(kids) {
  if (!kids) return;

  const titleEl = document.querySelector('.inner-hero-title');
  if (titleEl) titleEl.textContent = kids.heroTitle;
  const descEl = document.querySelector('.inner-hero-desc');
  if (descEl) descEl.textContent = kids.heroDesc;

  // Intro
  const sectionHeader = document.querySelector('.section-header');
  if (sectionHeader) {
    const title = sectionHeader.querySelector('.section-title');
    if (title) title.textContent = kids.introTitle;
    const sub = sectionHeader.querySelector('.section-subtitle') || sectionHeader.nextElementSibling;
    if (sub && sub.tagName === 'P') sub.textContent = kids.introText;
  }

  // Zones
  const zonesGrid = document.querySelector('.advantages-grid');
  if (zonesGrid && Array.isArray(kids.zones)) {
    zonesGrid.innerHTML = '';
    kids.zones.forEach((z, idx) => {
      const card = document.createElement('div');
      card.className = `advantage-card fade-up ${idx === 1 ? 'fade-up-delay-1' : ''}`;
      card.innerHTML = `
        <div class="advantage-icon" style="background-image: url('${z.image}'); background-size: cover; background-position: center; border-radius: var(--radius-md); height: 180px; margin-bottom: 1rem;"></div>
        <div class="advantage-title" style="margin-top: 0.5rem;">${z.title}</div>
        <div class="advantage-text">${z.desc}</div>
      `;
      zonesGrid.appendChild(card);
    });
  }

  // Masterclasses
  const tbody = document.querySelector('table tbody');
  if (tbody && Array.isArray(kids.masterclasses)) {
    tbody.innerHTML = '';
    kids.masterclasses.forEach(mc => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight: 600; color: var(--color-accent);">${mc.time}</td>
        <td style="font-weight: 600; color: var(--color-primary);">${mc.title}</td>
        <td style="color: var(--color-text-muted); font-size: 0.85rem;">${mc.age}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  triggerAnimations();
}

// Hydrate corporate page
function hydrateCorporatePage(corp) {
  if (!corp) return;

  const titleEl = document.querySelector('.inner-hero-title') || document.getElementById('corp-hero-title');
  if (titleEl) titleEl.innerHTML = corp.heroTitle.replace('\n', '<br>');
  const descEl = document.querySelector('.inner-hero-desc') || document.querySelector('.corporate-hero-section .section-subtitle');
  if (descEl) descEl.textContent = corp.heroDesc;

  // Intro
  const introBlock = document.querySelector('.about-section') || document.querySelector('.stats-row')?.parentElement?.nextElementSibling;
  if (introBlock) {
    const title = introBlock.querySelector('.section-title');
    const text = introBlock.querySelector('p');
    if (title && corp.introTitle) title.textContent = corp.introTitle;
    if (text && corp.introText) text.textContent = corp.introText;
  }

  // Venues
  const venuesGrid = document.querySelector('.corporate-benefits-grid') || document.querySelector('.advantages-grid');
  if (venuesGrid && Array.isArray(corp.venues)) {
    const icons = ['📊', '🔥', '⚽'];
    venuesGrid.innerHTML = '';
    corp.venues.forEach((v, idx) => {
      const card = document.createElement('div');
      card.className = `corp-benefit fade-up ${idx % 3 === 1 ? 'fade-up-delay-1' : idx % 3 === 2 ? 'fade-up-delay-2' : ''}`;
      const icon = icons[idx % icons.length];
      card.innerHTML = `
        <div class="corp-benefit-icon">${icon}</div>
        <h3 class="corp-benefit-title">${v.title}</h3>
        <p class="corp-benefit-text">${v.desc}</p>
      `;
      venuesGrid.appendChild(card);
    });
  }

  // Packages
  const pkgGrid = document.querySelector('.corp-packages-grid');
  if (pkgGrid && Array.isArray(corp.packages)) {
    pkgGrid.innerHTML = '';
    corp.packages.forEach((pkg, idx) => {
      const card = document.createElement('div');
      card.className = `corp-package fade-up ${idx === 1 ? 'fade-up-delay-1' : idx === 2 ? 'fade-up-delay-2' : ''}`;
      
      const featuresHtml = pkg.features.map(f => `<div class="corp-package-item">${f}</div>`).join('');
      
      const isFeatured = idx === 1;
      const headerClass = isFeatured ? 'corp-package-header corp-package-header--featured' : 'corp-package-header';

      card.innerHTML = `
        <div class="${headerClass}">
          <div class="corp-package-name">${pkg.title}</div>
          <div class="corp-package-size">Всё включено</div>
        </div>
        <div class="corp-package-body">
          <div class="corp-package-price">${pkg.price.includes('сом') ? pkg.price.replace(' сом', '') : pkg.price} <span>сом/чел</span></div>
          <div class="corp-package-includes">
            ${featuresHtml}
          </div>
          <a href="#corp-form" class="btn ${isFeatured ? 'btn-primary' : 'btn-outline-dark'} btn-sm" style="width:100%;justify-content:center">Оставить заявку</a>
        </div>
      `;
      pkgGrid.appendChild(card);
    });
  }

  triggerAnimations();
}

// Hydrate programs page
function hydrateProgramsPage(programs) {
  const container = document.querySelector('.programs-grid') || document.querySelector('.events-grid');
  if (!container || !programs || !Array.isArray(programs.items)) return;

  const items = programs.items;
  container.innerHTML = '';
  items.forEach((prog, idx) => {
    const card = document.createElement('div');
    card.className = `program-card fade-up ${idx % 3 === 1 ? 'fade-up-delay-1' : idx % 3 === 2 ? 'fade-up-delay-2' : ''}`;
    
    card.innerHTML = `
      <div class="program-img" style="background-image: url('${prog.image || 'css/media/soutLake.jpg'}'); background-size: cover; background-position: center; display: flex; align-items: center; justify-content: center; color: transparent; border-radius: var(--radius-lg); height: 220px;">
        ${prog.title}
      </div>
      <div class="program-body" style="padding: 1.5rem 0.5rem; display: flex; flex-direction: column; height: calc(100% - 220px);">
        <div class="program-meta" style="font-size: 0.8rem; color: var(--color-accent); font-weight: 600; text-transform: uppercase; margin-bottom: 0.5rem;">${prog.duration || ''}</div>
        <h3 class="program-title" style="font-size: 1.4rem; color: var(--color-primary); font-family: var(--font-heading); margin-bottom: 0.75rem;">${prog.title}</h3>
        <p class="program-desc" style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.6; margin-bottom: 1.25rem; flex-grow: 1;">${prog.desc}</p>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-top: auto; border-top: 1px solid var(--color-bg-section2); padding-top: 1rem;">
          <div class="program-price" style="font-weight: 700; color: var(--color-primary); font-size: 1.2rem;">${prog.price}</div>
          <a href="contacts.html" class="btn btn-primary btn-sm">Записаться</a>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  triggerAnimations();
}

// Hydrate about page
function hydrateAboutPage(about) {
  if (!about) return;

  const titleEl = document.querySelector('.inner-hero-title');
  if (titleEl) titleEl.textContent = about.heroTitle;
  const descEl = document.querySelector('.inner-hero-desc');
  if (descEl) descEl.textContent = about.heroDesc;

  // Concept
  const conceptTitleEl = document.querySelector('.concept-section-title') || document.querySelector('.section-title');
  const conceptTextEl = document.querySelector('.concept-section-text') || document.querySelector('.section-title')?.nextElementSibling;
  if (conceptTitleEl) conceptTitleEl.textContent = about.conceptTitle;
  if (conceptTextEl && conceptTextEl.tagName === 'P') conceptTextEl.textContent = about.conceptText;

  // Stats
  const statsRow = document.querySelector('.stats-row');
  if (statsRow && Array.isArray(about.stats)) {
    statsRow.innerHTML = '';
    about.stats.forEach(s => {
      const item = document.createElement('div');
      item.className = 'stat-item';
      item.innerHTML = `<div class="stat-number">${s.value}</div><div class="stat-label">${s.label}</div>`;
      statsRow.appendChild(item);
    });
  }

  triggerAnimations();
}

// Hydrate contacts page
function hydrateContactsPage(contacts) {
  if (!contacts) return;

  // Render contacts info cards
  const phoneContainer = document.getElementById('contact-phone-container');
  if (phoneContainer) {
    phoneContainer.href = `tel:${contacts.phone.replace(/[^+\d]/g, '')}`;
    phoneContainer.textContent = contacts.phone;
  }
  const emailContainer = document.getElementById('contact-email-container');
  if (emailContainer) {
    emailContainer.href = `mailto:${contacts.email}`;
    emailContainer.textContent = contacts.email;
  }
  const addrContainer = document.getElementById('contact-address-container');
  if (addrContainer) {
    addrContainer.textContent = contacts.address;
  }

  // Update Yandex Maps coords if possible
  const mapIframe = document.querySelector('.map-wrapper iframe');
  if (mapIframe && contacts.mapCoords) {
    const coords = contacts.mapCoords;
    mapIframe.src = `https://yandex.ru/map-widget/v1/?ll=${coords.split(',')[1]}%2C${coords.split(',')[0]}&z=14&mode=whatshere&whatshere%5Bpoint%5D=${coords.split(',')[1]}%2C${coords.split(',')[0]}`;
  }
}

// Hydrate home page rooms preview and dynamic inputs
function hydrateHomePage(content) {
  if (content.rooms) {
    const roomsGrid = document.querySelector('.rooms-grid');
    if (roomsGrid) {
      roomsGrid.innerHTML = '';
      content.rooms.forEach((room, idx) => {
        const imgUrl = room.images && room.images[0] ? room.images[0] : 'css/media/hotelMain.png';
        const card = document.createElement('div');
        card.className = `room-card fade-up ${idx === 1 ? 'fade-up-delay-1' : idx === 2 ? 'fade-up-delay-2' : ''}`;
        
        const amenitiesHtml = room.amenities
          ? room.amenities.slice(0, 5).map(a => `<span class="room-amenity-tag">${a}</span>`).join('')
          : '';

        card.innerHTML = `
          <div class="room-card-img" style="background-image: url('${imgUrl}'); background-size: cover; background-position: center; display: flex; align-items: center; justify-content: center; color: transparent;">
            <div class="room-card-badge">${room.category}</div>
            ${room.title}
          </div>
          <div class="room-card-body">
            <h3 class="room-card-title">${room.title}</h3>
            <div class="room-card-area">${room.area} · ${room.beds}</div>
            <div class="room-card-amenities">
              ${amenitiesHtml}
            </div>
            <div class="room-card-footer">
              <div>
                <div class="room-card-price-label">от</div>
                <div class="room-card-price">${Number(room.price).toLocaleString('ru-RU')} <sup>сом/ночь</sup></div>
              </div>
              <a href="rooms.html#${room.id}" class="btn btn-outline-dark btn-sm">Подробнее</a>
            </div>
          </div>
        `;
        roomsGrid.appendChild(card);
      });
    }
  }

  // Hydrate home.js PRICES dynamically if constructor scripts are loaded
  if (content.rooms && typeof PRICES !== 'undefined' && PRICES.rooms) {
    PRICES.rooms = {};
    content.rooms.forEach(r => {
      PRICES.rooms[r.id] = { price: r.price, label: r.title };
    });

    // Rebuild constructor option nodes
    const optionContainers = document.querySelectorAll('.constructor-options');
    optionContainers.forEach(container => {
      const title = container.previousElementSibling?.textContent || '';
      if (title.includes('Тип номера') || title.includes('Категория номера')) {
        container.innerHTML = '';
        content.rooms.forEach(r => {
          const div = document.createElement('div');
          div.className = 'constructor-option';
          div.setAttribute('data-room', r.id);
          div.textContent = r.title;
          
          div.addEventListener('click', () => {
            container.querySelectorAll('[data-room]').forEach(b => b.classList.remove('is-selected'));
            div.classList.add('is-selected');
            state.room = r.id;
            updateSummary();
          });
          container.appendChild(div);
        });

        // Select active
        const activeOpt = container.querySelector(`[data-room="${state.room}"]`);
        if (activeOpt) activeOpt.classList.add('is-selected');
      }
    });

    if (typeof updateSummary === 'function') {
      updateSummary();
    }
  }

  triggerAnimations();
}

// Global scroll animation observer builder
function triggerAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}
