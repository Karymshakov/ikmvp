/**
 * home.js — Главная страница:
 * Конструктор тура, слайдеры, отзывы, форма бронирования
 */

// ─── Tour Constructor ─────────────────────────────────────
// ─── Tour Constructor ─────────────────────────────────────
const PRICES = {
  rooms: {
    twin:    { price: 4500, label: 'Стандарт' },
    comfort: { price: 9200, label: 'Комфорт' },
    family:  { price: 14800, label: 'Семейный' }
  },
  meals: {
    breakfast: { price: 700,  label: 'Только завтраки' },
    full:      { price: 2200, label: 'Полный пансион (3-разовое)' },
    special:   { price: 2800, label: 'А-ля карт / Спец. рацион' }
  },
  extras: {
    pool_gym:      { price: 800,  label: 'Бассейн и зал', icon: '🏊' },
    gamezone:      { price: 500,  label: 'Game Zone доступ', icon: '🎮' },
    kids_animator: { price: 600,  label: 'Детская комната / Аниматор', icon: '🧒' },
    coworking:     { price: 400,  label: 'Коворкинг', icon: '💻' },
    massage:       { price: 1500, label: 'Массаж', icon: '💆' }
  },
  excursions: {
    none:      { price: 0,    label: 'Без экскурсии' },
    skazka:    { price: 2000, label: 'Каньон «Сказка»' },
    barskoon:  { price: 2500, label: 'Водопады Барскоон' },
    jety_oguz: { price: 3000, label: 'Ущелье Джети-Огуз' }
  }
};

const state = {
  room:      'twin',
  meal:      'breakfast',
  nights:    3,
  guests:    2,
  extras:    new Set(),
  excursion: 'none'
};

function calcTotal() {
  const roomPrice  = PRICES.rooms[state.room].price * state.nights * state.guests;
  const mealPrice  = PRICES.meals[state.meal].price * state.nights * state.guests;
  let extrasPrice  = 0;
  state.extras.forEach(key => {
    extrasPrice += PRICES.extras[key].price * state.nights;
  });

  const excursionPrice = PRICES.excursions[state.excursion].price * state.guests;

  let total = roomPrice + mealPrice + extrasPrice + excursionPrice;

  // Group bonus: >= 10 guests get 15% discount
  let bonusText = '';
  if (state.guests >= 10) {
    total = Math.round(total * 0.85);
    bonusText = 'Применяется групповая скидка 15%';
  }

  return { total, roomPrice, mealPrice, extrasPrice, excursionPrice, bonusText };
}

function updateSummary() {
  const { total, roomPrice, mealPrice, extrasPrice, excursionPrice, bonusText } = calcTotal();

  const fmt = n => n.toLocaleString('ru-RU') + ' сом';

  const el = id => document.getElementById(id);

  if (el('sum-room'))    el('sum-room').textContent    = fmt(roomPrice);
  if (el('sum-meal'))    el('sum-meal').textContent    = fmt(mealPrice);
  if (el('sum-extras'))  el('sum-extras').textContent  = fmt(extrasPrice);
  if (el('sum-excursion')) el('sum-excursion').textContent = fmt(excursionPrice);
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

  // Excursion label
  if (el('sum-excursion-label')) {
    el('sum-excursion-label').textContent = PRICES.excursions[state.excursion].label;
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

function initConstructorDates() {
  const checkIn = document.getElementById('const-checkin');
  const checkOut = document.getElementById('const-checkout');
  if (!checkIn || !checkOut) return;

  const today = new Date();
  const nextDay = new Date(today);
  nextDay.setDate(today.getDate() + 1);
  const endDay = new Date(today);
  endDay.setDate(today.getDate() + 4);

  let fpIn, fpOut;

  const updateNightsFromDates = () => {
    if (!checkIn.value || !checkOut.value) return;
    const inDate = new Date(checkIn.value);
    const outDate = new Date(checkOut.value);
    const timeDiff = outDate.getTime() - inDate.getTime();
    let computedNights = Math.ceil(timeDiff / (1000 * 3600 * 24));
    if (isNaN(computedNights) || computedNights < 1) {
      computedNights = 1;
    }
    state.nights = computedNights;
    updateSummary();
  };

  fpIn = flatpickr(checkIn, {
    locale: "ru",
    dateFormat: "Y-m-d",
    altInput: true,
    altFormat: "d.m.Y",
    altInputClass: "constructor-date-input",
    minDate: "today",
    defaultDate: nextDay,
    onChange: function(selectedDates) {
      if (selectedDates.length > 0) {
        const minOut = new Date(selectedDates[0]);
        minOut.setDate(minOut.getDate() + 1);
        fpOut.set("minDate", minOut);
        
        // If current checkout is <= new checkin, auto-update it
        const currentOut = fpOut.selectedDates[0];
        if (currentOut && currentOut <= selectedDates[0]) {
          fpOut.setDate(minOut);
        }
      }
      updateNightsFromDates();
    }
  });

  fpOut = flatpickr(checkOut, {
    locale: "ru",
    dateFormat: "Y-m-d",
    altInput: true,
    altFormat: "d.m.Y",
    altInputClass: "constructor-date-input",
    minDate: nextDay,
    defaultDate: endDay,
    onChange: function() {
      updateNightsFromDates();
    }
  });

  updateNightsFromDates();
}

function initConstructor() {
  const container = document.querySelector('.constructor-section');
  if (!container) return;

  // Init Dates
  initConstructorDates();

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

  // Excursions select
  const excursionSelect = document.getElementById('constructor-excursion');
  if (excursionSelect) {
    excursionSelect.addEventListener('change', () => {
      state.excursion = excursionSelect.value;
      updateSummary();
    });
  }

  // Initial state active classes
  const firstRoom = container.querySelector('[data-room="twin"]');
  const firstMeal = container.querySelector('[data-meal="breakfast"]');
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

  const today = new Date();
  const nextDay = new Date(today);
  nextDay.setDate(today.getDate() + 1);
  const endDay = new Date(today);
  endDay.setDate(today.getDate() + 4);

  let fpIn, fpOut;

  fpIn = flatpickr(checkIn, {
    locale: "ru",
    dateFormat: "Y-m-d",
    altInput: true,
    altFormat: "d.m.Y",
    altInputClass: "booking-bar-input",
    minDate: "today",
    defaultDate: nextDay,
    onChange: function(selectedDates) {
      if (selectedDates.length > 0) {
        const minOut = new Date(selectedDates[0]);
        minOut.setDate(minOut.getDate() + 1);
        fpOut.set("minDate", minOut);
        
        // If current checkout is <= new checkin, auto-update it
        const currentOut = fpOut.selectedDates[0];
        if (currentOut && currentOut <= selectedDates[0]) {
          fpOut.setDate(minOut);
        }
      }
    }
  });

  fpOut = flatpickr(checkOut, {
    locale: "ru",
    dateFormat: "Y-m-d",
    altInput: true,
    altFormat: "d.m.Y",
    altInputClass: "booking-bar-input",
    minDate: nextDay,
    defaultDate: endDay
  });
}

// ─── Booking form submission ──────────────────────────────
function initBookingForm() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const checkinInput = form.querySelector('[name="checkin"]');
    const checkoutInput = form.querySelector('[name="checkout"]');

    const name = nameInput ? nameInput.value.trim() : '';
    const phone = phoneInput ? phoneInput.value.trim() : '';
    const checkin = checkinInput ? checkinInput.value : '';
    const checkout = checkoutInput ? checkoutInput.value : '';

    let errors = [];
    if (!checkin) errors.push('Дата заезда не выбрана.');
    if (!checkout) errors.push('Дата выезда не выбрана.');
    if (checkin && checkout && new Date(checkout) <= new Date(checkin)) {
      errors.push('Дата выезда должна быть позже даты заезда.');
    }
    if (!name || name.length < 2) errors.push('Введите корректное имя (не менее 2 символов).');
    if (!phone || phone.length < 5) errors.push('Введите корректный номер телефона.');

    if (errors.length > 0) {
      alert('Пожалуйста, заполните все данные:\n- ' + errors.join('\n- '));
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Отправка...';
    }

    const data = {
      name,
      phone,
      checkin,
      checkout,
      guests:   form.querySelector('[name="guests"]')?.value || 2,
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
    // Hide inputs/labels in booking bar fields and the submit button
    form.querySelectorAll('.booking-bar-field, .booking-bar-btn').forEach(el => el.style.display = 'none');
    success.classList.add('is-visible');
  }
}

// ─── Tour constructor submit ──────────────────────────────
function initConstructorSubmit() {
  const btn = document.getElementById('constructor-book-btn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const name = prompt('Введите ваше имя:');
    if (name === null) return; // user cancelled
    const cleanName = name.trim();
    if (!cleanName) {
      alert('Пожалуйста, введите имя для бронирования.');
      return;
    }

    const phone = prompt('Введите ваш номер телефона для связи:');
    if (phone === null) return; // user cancelled
    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      alert('Пожалуйста, введите номер телефона для связи.');
      return;
    }

    const extrasArray = Array.from(state.extras).map(k => PRICES.extras[k].label);
    if (state.excursion && state.excursion !== 'none') {
      extrasArray.push(`Экскурсия: ${PRICES.excursions[state.excursion].label}`);
    }

    const { total } = calcTotal();
    const data = {
      type:    'tour',
      name:    cleanName,
      phone:   cleanPhone,
      room:    PRICES.rooms[state.room].label,
      meal:    PRICES.meals[state.meal].label,
      nights:  state.nights,
      guests:  state.guests,
      extras:  extrasArray,
      total:   total
    };

    try {
      const res = await fetch('/api/tour', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        alert(`Ваша заявка на ${total.toLocaleString('ru-RU')} сом принята! Наш менеджер свяжется с вами по номеру ${cleanPhone}.`);
      } else {
        alert('Ошибка при отправке заявки. Пожалуйста, свяжитесь с нами по телефону.');
      }
    } catch {
      alert('Ошибка соединения с сервером. Пожалуйста, попробуйте позже.');
    }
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
