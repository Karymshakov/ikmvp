/**
 * main.js — Глобальный JS: Header scroll, Burger menu, Fade-in animations
 */

// ─── Header sticky scroll ─────────────────────────────────
function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const isTransparent = header.classList.contains('header-transparent');

  function updateHeader() {
    if (!isTransparent) return;
    if (window.scrollY > 60) {
      header.classList.add('header-scrolled');
    } else {
      header.classList.remove('header-scrolled');
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
}

// ─── Mobile burger menu ───────────────────────────────────
function initBurger() {
  const burger = document.querySelector('.header-burger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!burger || !mobileNav) return;

  burger.addEventListener('click', () => {
    const isOpen = burger.classList.toggle('is-active');
    if (isOpen) {
      mobileNav.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    } else {
      closeMobileNav();
    }
  });

  // Close on nav link click
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  function closeMobileNav() {
    burger.classList.remove('is-active');
    mobileNav.classList.remove('is-open');
    document.body.style.overflow = '';
  }
}

// ─── Fade-in on scroll (IntersectionObserver) ────────────
function initFadeIn() {
  const elements = document.querySelectorAll('.fade-up');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ─── Smooth anchor scroll ─────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const headerHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--header-height')
      ) || 90;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

// ─── Active nav highlight ─────────────────────────────────
function initActiveNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.header-nav a, .mobile-nav a').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === currentPath || (currentPath === 'index.html' && href === 'index.html')) {
      link.classList.add('nav-active');
    }
  });
}

// ─── Init all ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initBurger();
  initFadeIn();
  initSmoothScroll();
  initActiveNav();
  initCustomSelects();
});

// ─── Custom Select Transformer ─────────────────────────────
function initCustomSelects(container = document) {
  const selects = container.querySelectorAll('select.form-select, select.booking-bar-input, select.form-input');
  
  selects.forEach(select => {
    if (select.dataset.customSelectInitialized) return;
    select.dataset.customSelectInitialized = 'true';
    
    // Hide original select
    select.style.display = 'none';
    
    // Create wrapper
    const wrapper = document.createElement('div');
    wrapper.className = 'custom-select-container';
    
    // Determine theme
    if (
      select.classList.contains('form-select--dark') || 
      select.id === 'modal-gallery-folder' || 
      select.id === 'media-folder-select' || 
      select.closest('.booking-bar') ||
      select.closest('.login-container')
    ) {
      wrapper.classList.add('custom-select-container--dark');
    }
    
    // Create trigger
    const trigger = document.createElement('div');
    trigger.className = 'custom-select-trigger';
    trigger.setAttribute('tabindex', '0');
    
    const triggerText = document.createElement('span');
    triggerText.className = 'custom-select-label';
    
    const arrow = document.createElement('span');
    arrow.className = 'custom-select-arrow';
    arrow.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`;
    
    trigger.appendChild(triggerText);
    trigger.appendChild(arrow);
    wrapper.appendChild(trigger);
    
    // Create dropdown container
    const dropdown = document.createElement('div');
    dropdown.className = 'custom-select-dropdown';
    wrapper.appendChild(dropdown);
    
    // Insert wrapper into DOM
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);
    
    // Focus tracking index
    let focusedOptionIndex = -1;
    
    // Function to build options list
    function buildOptions() {
      dropdown.innerHTML = '';
      const options = select.querySelectorAll('option');
      
      options.forEach(opt => {
        const customOpt = document.createElement('div');
        customOpt.className = 'custom-select-option';
        customOpt.dataset.value = opt.value;
        customOpt.textContent = opt.textContent;
        
        if (opt.value === select.value) {
          customOpt.classList.add('active');
          triggerText.textContent = opt.textContent;
        }
        
        customOpt.addEventListener('click', (e) => {
          e.stopPropagation();
          select.value = opt.value;
          
          // Trigger change event
          const event = new Event('change', { bubbles: true });
          select.dispatchEvent(event);
          
          closeDropdown();
        });
        
        dropdown.appendChild(customOpt);
      });
      
      // Sync label in case nothing matches exactly
      const selectedOpt = select.options[select.selectedIndex];
      if (selectedOpt) {
        triggerText.textContent = selectedOpt.textContent;
      } else {
        triggerText.textContent = '';
      }
    }
    
    // Initialize list
    buildOptions();
    
    // Observe dynamic changes of option elements
    const observer = new MutationObserver(() => {
      buildOptions();
    });
    observer.observe(select, { childList: true });
    
    // Overriding value and selectedIndex descriptors to sync custom UI with programmatic changes
    const originalValueDescriptor = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    Object.defineProperty(select, 'value', {
      get() {
        return originalValueDescriptor.get.call(this);
      },
      set(val) {
        originalValueDescriptor.set.call(this, val);
        syncUI();
      },
      configurable: true
    });
    
    const originalIndexDescriptor = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
    Object.defineProperty(select, 'selectedIndex', {
      get() {
        return originalIndexDescriptor.get.call(this);
      },
      set(idx) {
        originalIndexDescriptor.set.call(this, idx);
        syncUI();
      },
      configurable: true
    });
    
    function syncUI() {
      const val = select.value;
      const customOpts = dropdown.querySelectorAll('.custom-select-option');
      let selectedFound = false;
      
      customOpts.forEach(cOpt => {
        if (cOpt.dataset.value === val) {
          cOpt.classList.add('active');
          triggerText.textContent = cOpt.textContent;
          selectedFound = true;
        } else {
          cOpt.classList.remove('active');
        }
      });
      
      if (!selectedFound) {
        const selectedOpt = select.options[select.selectedIndex];
        if (selectedOpt) {
          triggerText.textContent = selectedOpt.textContent;
        }
      }
    }
    
    // Handle form reset event
    const parentForm = select.closest('form');
    if (parentForm) {
      parentForm.addEventListener('reset', () => {
        setTimeout(() => {
          syncUI();
        }, 0);
      });
    }
    
    // Toggle dropdown on click
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrapper.classList.contains('open');
      closeAllCustomSelects();
      if (!isOpen) {
        wrapper.classList.add('open');
        focusedOptionIndex = Array.from(dropdown.querySelectorAll('.custom-select-option')).findIndex(opt => opt.dataset.value === select.value);
        updateFocusState();
      }
    });
    
    function closeDropdown() {
      wrapper.classList.remove('open');
      dropdown.querySelectorAll('.custom-select-option').forEach(el => el.classList.remove('focus'));
      focusedOptionIndex = -1;
    }
    
    function updateFocusState() {
      const customOpts = dropdown.querySelectorAll('.custom-select-option');
      customOpts.forEach((cOpt, idx) => {
        if (idx === focusedOptionIndex) {
          cOpt.classList.add('focus');
          cOpt.scrollIntoView({ block: 'nearest' });
        } else {
          cOpt.classList.remove('focus');
        }
      });
    }
    
    // Keyboard navigation
    trigger.addEventListener('keydown', (e) => {
      const customOpts = Array.from(dropdown.querySelectorAll('.custom-select-option'));
      if (!customOpts.length) return;
      
      const isOpen = wrapper.classList.contains('open');
      
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          if (!isOpen) {
            wrapper.classList.add('open');
            focusedOptionIndex = customOpts.findIndex(opt => opt.dataset.value === select.value);
          } else {
            focusedOptionIndex = (focusedOptionIndex + 1) % customOpts.length;
          }
          updateFocusState();
          break;
          
        case 'ArrowUp':
          e.preventDefault();
          if (!isOpen) {
            wrapper.classList.add('open');
            focusedOptionIndex = customOpts.findIndex(opt => opt.dataset.value === select.value);
          } else {
            focusedOptionIndex = (focusedOptionIndex - 1 + customOpts.length) % customOpts.length;
          }
          updateFocusState();
          break;
          
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (isOpen) {
            if (focusedOptionIndex >= 0 && focusedOptionIndex < customOpts.length) {
              customOpts[focusedOptionIndex].click();
            } else {
              closeDropdown();
            }
          } else {
            wrapper.classList.add('open');
            focusedOptionIndex = customOpts.findIndex(opt => opt.dataset.value === select.value);
            updateFocusState();
          }
          break;
          
        case 'Escape':
          e.preventDefault();
          closeDropdown();
          trigger.focus();
          break;
          
        case 'Tab':
          closeDropdown();
          break;
      }
    });
    
    // Auto-close on blur to other focusable element
    trigger.addEventListener('blur', () => {
      setTimeout(() => {
        if (!wrapper.contains(document.activeElement)) {
          closeDropdown();
        }
      }, 150);
    });
  });
}

function closeAllCustomSelects() {
  document.querySelectorAll('.custom-select-container.open').forEach(el => {
    el.classList.remove('open');
  });
}

document.addEventListener('click', closeAllCustomSelects);
