/**
 * home.js — Главная страница:
 * Конструктор тура, слайдеры, отзывы, форма бронирования
 */

// ─── Tour Constructor ─────────────────────────────────────
const PRICES = {
  rooms: {
    twin:    { price: 4500, label: 'Стандарт Twin' },
    queen:   { price: 6800, label: 'Стандарт Queen' },
    comfort: { price: 9200, label: 'Комфорт' }
  },
  meals: {
    none:      { price: 0,    label: 'Без питания' },
    breakfast: { price: 700,  label: 'Завтраки' },
    half:      { price: 1500, label: 'Полупансион' },
    full:      { price: 2200, label: 'Всё включено' }
  },
  extras: {
    sport:       { price: 800,  label: 'Спорт-блок',       icon: '🏊' },
    excursion:   { price: 1200, label: 'Экскурсии',         icon: '🏔' },
    gamezone:    { price: 500,  label: 'Game Zone',          icon: '🎮' },
    transfer:    { price: 1500, label: 'Трансфер',           icon: '🚐' }
  }
};

const GROUP_BONUS = {
  5:  { discount: 0.05, label: '5% скидка для группы 5+' },
  10: { discount: 0.10, label: '10% скидка для группы 10+' },
  20: { discount: 0.15, label: '15% скидка для группы 20+' }
};

const state = {
  room:    'twin',
  meal:    'none',
  nights:  3,
  guests:  2,
  extras:  new Set()
};

function calcTotal() {
  const roomPrice  = PRICES.rooms[state.room].price * state.nights * state.guests;
  const mealPrice  = PRICES.meals[state.meal].price * state.nights * state.guests;
  let extrasPrice  = 0;
  state.extras.forEach(key => {
    extrasPrice += PRICES.extras[key].price * state.nights;
  });

  let total = roomPrice + mealPrice + extrasPrice;

  // Group bonus
  let bonusText = '';
  const bonusKeys = Object.keys(GROUP_BONUS).map(Number).sort((a,b) => b - a);
  for (const minGuests of bonusKeys) {
    if (state.guests >= minGuests) {
      const disc = GROUP_BONUS[minGuests];
      total = Math.round(total * (1 - disc.discount));
      bonusText = disc.label;
      break;
    }
  }

  return { total, roomPrice, mealPrice, extrasPrice, bonusText };
}

function updateSummary() {
  const { total, roomPrice, mealPrice, extrasPrice, bonusText } = calcTotal();

  const fmt = n => n.toLocaleString('ru-RU') + ' сом';

  const el = id => document.getElementById(id);

  if (el('sum-room'))    el('sum-room').textContent    = fmt(roomPrice);
  if (el('sum-meal'))    el('sum-meal').textContent    = fmt(mealPrice);
  if (el('sum-extras'))  el('sum-extras').textContent  = fmt(extrasPrice);
  if (el('sum-total'))   el('sum-total').textContent   = fmt(total);
  if (el('sum-nights'))  el('sum-nights').textContent  = `${state.nights} ночей`;
  if (el('sum-guests'))  el('sum-guests').textContent  = `${state.guests} гостей`;

  // Room label
  if (el('sum-room-label')) {
    el('sum-room-label').textContent = PRICES.rooms[state.room].label;
  }

  // Meal label
  if (el('sum-meal-label')) {
    el('sum-meal-label').textContent = PRICES.meals[state.meal].label;
  }

  // Bonus
  const bonusEl = el('sum-bonus');
  if (bonusEl) {
    if (bonusText) {
      bonusEl.textContent = '🎉 ' + bonusText;
      bonusEl.style.display = 'block';
    } else {
      bonusEl.style.display = 'none';
    }
  }
}

function initConstructor() {
  const container = document.querySelector('.constructor-section');
  if (!container) return;

  // Room options
  container.querySelectorAll('[data-room]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-room]').forEach(b => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      state.room = btn.dataset.room;
      updateSummary();
    });
  });

  // Meal options
  container.querySelectorAll('[data-meal]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-meal]').forEach(b => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      state.meal = btn.dataset.meal;
      updateSummary();
    });
  });

  // Nights
  const nightsMinus = document.getElementById('nights-minus');
  const nightsPlus  = document.getElementById('nights-plus');
  const nightsVal   = document.getElementById('nights-value');

  if (nightsMinus && nightsPlus && nightsVal) {
    nightsMinus.addEventListener('click', () => {
      if (state.nights > 1) {
        state.nights--;
        nightsVal.textContent = state.nights;
        updateSummary();
      }
    });
    nightsPlus.addEventListener('click', () => {
      if (state.nights < 30) {
        state.nights++;
        nightsVal.textContent = state.nights;
        updateSummary();
      }
    });
  }

  // Guests
  const guestsMinus = document.getElementById('guests-minus');
  const guestsPlus  = document.getElementById('guests-plus');
  const guestsVal   = document.getElementById('guests-value');

  if (guestsMinus && guestsPlus && guestsVal) {
    guestsMinus.addEventListener('click', () => {
      if (state.guests > 1) {
        state.guests--;
        guestsVal.textContent = state.guests;
        updateSummary();
      }
    });
    guestsPlus.addEventListener('click', () => {
      state.guests++;
      guestsVal.textContent = state.guests;
      updateSummary();
    });
  }

  // Extras toggles
  container.querySelectorAll('[data-extra]').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const key = toggle.dataset.extra;
      const isOn = toggle.classList.toggle('is-on');
      if (isOn) {
        state.extras.add(key);
      } else {
        state.extras.delete(key);
      }
      updateSummary();
    });
  });

  // Initial state
  const firstRoom = container.querySelector('[data-room="twin"]');
  const firstMeal = container.querySelector('[data-meal="none"]');
  if (firstRoom) firstRoom.classList.add('is-selected');
  if (firstMeal) firstMeal.classList.add('is-selected');

  updateSummary();
}

// ─── Format tabs ──────────────────────────────────────────
function initFormatTabs() {
  const tabs   = document.querySelectorAll('.formats-tab');
  const panels = document.querySelectorAll('.formats-panel');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      panels.forEach(p => p.classList.remove('is-active'));
      tab.classList.add('is-active');
      const target = document.querySelector(`.formats-panel[data-panel="${tab.dataset.tab}"]`);
      if (target) target.classList.add('is-active');
    });
  });

  // Activate first
  if (tabs[0]) tabs[0].click();
}

// ─── Booking bar datepicker-like ──────────────────────────
function initBookingBar() {
  const checkIn  = document.getElementById('checkin-date');
  const checkOut = document.getElementById('checkout-date');
  if (!checkIn || !checkOut) return;

  // Set default dates: today + 1, today + 4
  const today = new Date();
  const nextDay = new Date(today);
  nextDay.setDate(today.getDate() + 1);
  const endDay = new Date(today);
  endDay.setDate(today.getDate() + 4);

  const fmt = d => d.toISOString().split('T')[0];
  checkIn.min  = fmt(today);
  checkIn.value = fmt(nextDay);
  checkOut.min  = fmt(nextDay);
  checkOut.value = fmt(endDay);

  checkIn.addEventListener('change', () => {
    const minOut = new Date(checkIn.value);
    minOut.setDate(minOut.getDate() + 1);
    checkOut.min   = fmt(minOut);
    if (checkOut.value <= checkIn.value) {
      checkOut.value = fmt(minOut);
    }
  });
}

// ─── Booking form submission ──────────────────────────────
function initBookingForm() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Отправка...';
    }

    const data = {
      name:     form.querySelector('[name="name"]')?.value || '',
      phone:    form.querySelector('[name="phone"]')?.value || '',
      checkin:  form.querySelector('[name="checkin"]')?.value || '',
      checkout: form.querySelector('[name="checkout"]')?.value || '',
      guests:   form.querySelector('[name="guests"]')?.value || 1,
    };

    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        showFormSuccess(form);
      } else {
        alert('Ошибка отправки. Позвоните нам по телефону.');
      }
    } catch {
      // Offline / no backend — show success anyway (demo mode)
      showFormSuccess(form);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Забронировать';
      }
    }
  });
}

function showFormSuccess(form) {
  const success = form.querySelector('.form-success');
  if (success) {
    form.querySelectorAll('.form-group, .btn').forEach(el => el.style.display = 'none');
    success.classList.add('is-visible');
  }
}

// ─── Tour constructor submit ──────────────────────────────
function initConstructorSubmit() {
  const btn = document.getElementById('constructor-book-btn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const { total } = calcTotal();
    const data = {
      type:    'tour',
      room:    PRICES.rooms[state.room].label,
      meal:    PRICES.meals[state.meal].label,
      nights:  state.nights,
      guests:  state.guests,
      extras:  Array.from(state.extras).map(k => PRICES.extras[k].label),
      total:   total
    };

    try {
      await fetch('/api/tour', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch {}

    // Show modal or redirect
    alert(`Ваша заявка на ${total.toLocaleString('ru-RU')} сом принята! Наш менеджер свяжется с вами.`);
  });
}

// ─── Init ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initConstructor();
  initFormatTabs();
  initBookingBar();
  initBookingForm();
  initConstructorSubmit();
});
