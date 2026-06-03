(function () {
  if (window.__nomadAlertInstalled) return;
  window.__nomadAlertInstalled = true;

  let modal;
  let messageNode;
  let titleNode;
  let okButton;

  function ensureModal() {
    if (modal) return;

    const style = document.createElement('style');
    style.textContent = `
      .nomad-alert-modal {
        position: fixed;
        inset: 0;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 1.25rem;
        background: rgba(6, 16, 22, 0.72);
        backdrop-filter: blur(10px);
        z-index: 5000;
      }
      .nomad-alert-modal.is-open {
        display: flex;
      }
      .nomad-alert-card {
        width: min(100%, 440px);
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: linear-gradient(180deg, rgba(13, 30, 40, 0.98), rgba(10, 24, 32, 0.98));
        box-shadow: 0 25px 70px rgba(0, 0, 0, 0.45);
        overflow: hidden;
        transform: translateY(10px) scale(0.98);
        animation: nomadAlertIn 0.22s ease forwards;
      }
      .nomad-alert-header {
        padding: 1.15rem 1.25rem 0.85rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .nomad-alert-title {
        margin: 0;
        font-family: 'Cormorant Garamond', serif;
        font-size: 1.55rem;
        line-height: 1.15;
        color: #fff;
      }
      .nomad-alert-body {
        padding: 1rem 1.25rem 1.25rem;
        color: rgba(255, 255, 255, 0.78);
        font-size: 0.98rem;
        line-height: 1.7;
        white-space: pre-wrap;
      }
      .nomad-alert-actions {
        padding: 0 1.25rem 1.25rem;
        display: flex;
        justify-content: flex-end;
      }
      .nomad-alert-btn {
        border: none;
        border-radius: 999px;
        padding: 0.8rem 1.3rem;
        font-weight: 700;
        cursor: pointer;
        background: #ef9206;
        color: #0d1e28;
        transition: transform 0.15s ease, background 0.15s ease;
      }
      .nomad-alert-btn:hover {
        transform: translateY(-1px);
        background: #d78105;
      }
      @keyframes nomadAlertIn {
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `;
    document.head.appendChild(style);

    modal = document.createElement('div');
    modal.className = 'nomad-alert-modal';
    modal.innerHTML = `
      <div class="nomad-alert-card" role="dialog" aria-modal="true" aria-labelledby="nomad-alert-title">
        <div class="nomad-alert-header">
          <h3 class="nomad-alert-title" id="nomad-alert-title">Сообщение</h3>
        </div>
        <div class="nomad-alert-body" id="nomad-alert-message"></div>
        <div class="nomad-alert-actions">
          <button type="button" class="nomad-alert-btn" id="nomad-alert-ok">ОК</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    titleNode = modal.querySelector('#nomad-alert-title');
    messageNode = modal.querySelector('#nomad-alert-message');
    okButton = modal.querySelector('#nomad-alert-ok');

    const closeModal = () => {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    okButton.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  window.showCustomAlert = function (message, title = 'Сообщение') {
    ensureModal();
    titleNode.textContent = title;
    messageNode.textContent = message == null ? '' : String(message);
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    okButton.focus();
  };

  window.alert = function (message) {
    window.showCustomAlert(message, 'Nomad Camp');
  };
})();
