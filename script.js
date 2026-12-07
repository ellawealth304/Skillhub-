/* =========================================================
   SkillHub — script.js
   Vanilla JS only. Powers every page: nav, filters, forms,
   tabs, modals, messaging, toasts. Front-end prototype —
   no backend required.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initPasswordToggles();
  initFormValidation();
  initJobFilters();
  initFreelancerFilters();
  initTabs();
  initModals();
  initMessaging();
  initSettingsNav();
  initDropdowns();
  initFileInputLabel();
});

/* ---------------------------------------------------------
   Toast notifications — used across pages for feedback
--------------------------------------------------------- */
function showToast(message, type = 'success') {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/* ---------------------------------------------------------
   Mobile navigation menu
--------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });
}

/* ---------------------------------------------------------
   Password visibility toggle (login / signup)
--------------------------------------------------------- */
function initPasswordToggles() {
  document.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-pass');
      const input = document.getElementById(targetId);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.textContent = isHidden ? 'Hide' : 'Show';
    });
  });
}

/* ---------------------------------------------------------
   Form validation — login, signup, post-job, contact, settings
--------------------------------------------------------- */
function initFormValidation() {
  const forms = document.querySelectorAll('form[data-validate]');
  forms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      form.querySelectorAll('[required]').forEach((input) => {
        const field = input.closest('.field') || input.parentElement;
        const value = input.type === 'checkbox' ? input.checked : input.value.trim();
        if (!value) {
          valid = false;
          if (field) field.classList.add('invalid');
        } else if (field) {
          field.classList.remove('invalid');
        }
      });

      // password confirmation check (signup)
      const pass = form.querySelector('#password');
      const confirm = form.querySelector('#confirmPassword');
      if (pass && confirm) {
        const confirmField = confirm.closest('.field');
        if (pass.value !== confirm.value) {
          valid = false;
          if (confirmField) {
            confirmField.classList.add('invalid');
            const err = confirmField.querySelector('.error-text');
            if (err) err.textContent = 'Passwords do not match';
          }
        }
      }

      // basic email pattern check
      const email = form.querySelector('input[type="email"]');
      if (email && email.value) {
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const field = email.closest('.field');
        if (!pattern.test(email.value)) {
          valid = false;
          if (field) field.classList.add('invalid');
        }
      }

      if (!valid) {
        showToast('Please check the highlighted fields', 'error');
        return;
      }

      const successMsg = form.getAttribute('data-success') || 'Success!';
      showToast(successMsg, 'success');
      form.reset();

      const redirect = form.getAttribute('data-redirect');
      if (redirect) {
        setTimeout(() => { window.location.href = redirect; }, 900);
      }
    });
  });
}

/* ---------------------------------------------------------
   Job filtering — jobs.html
--------------------------------------------------------- */
function initJobFilters() {
  const searchInput = document.getElementById('jobSearch');
  const categorySelect = document.getElementById('jobCategory');
  const budgetSelect = document.getElementById('jobBudget');
  const levelSelect = document.getElementById('jobLevel');
  const typeSelect = document.getElementById('jobType');
  const searchBtn = document.getElementById('jobSearchBtn');
  const jobCards = document.querySelectorAll('#jobsList .job-card');
  const emptyState = document.getElementById('jobsEmpty');

  if (!jobCards.length) return;

  function applyFilters() {
    const term = (searchInput?.value || '').toLowerCase().trim();
    const category = categorySelect?.value || 'all';
    const budget = budgetSelect?.value || 'all';
    const level = levelSelect?.value || 'all';
    const type = typeSelect?.value || 'all';
    let visibleCount = 0;

    jobCards.forEach((card) => {
      const title = (card.getAttribute('data-title') || '').toLowerCase();
      const skills = (card.getAttribute('data-skills') || '').toLowerCase();
      const cardCategory = card.getAttribute('data-category') || 'all';
      const cardBudgetTier = card.getAttribute('data-budget-tier') || 'all';
      const cardLevel = card.getAttribute('data-level') || 'all';
      const cardType = card.getAttribute('data-type') || 'all';

      const matchesTerm = !term || title.includes(term) || skills.includes(term);
      const matchesCategory = category === 'all' || cardCategory === category;
      const matchesBudget = budget === 'all' || cardBudgetTier === budget;
      const matchesLevel = level === 'all' || cardLevel === level;
      const matchesType = type === 'all' || cardType === type;

      const show = matchesTerm && matchesCategory && matchesBudget && matchesLevel && matchesType;
      card.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });

    if (emptyState) emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
  }

  [searchInput, categorySelect, budgetSelect, levelSelect, typeSelect].forEach((el) => {
    if (el) el.addEventListener('input', applyFilters);
  });
  if (searchBtn) searchBtn.addEventListener('click', applyFilters);
}

/* ---------------------------------------------------------
   Freelancer filtering — freelancers.html
--------------------------------------------------------- */
function initFreelancerFilters() {
  const searchInput = document.getElementById('freelancerSearch');
  const categorySelect = document.getElementById('freelancerCategory');
  const skillSelect = document.getElementById('freelancerSkill');
  const ratingSelect = document.getElementById('freelancerRating');
  const rateSelect = document.getElementById('freelancerRate');
  const cards = document.querySelectorAll('#freelancersList .freelancer-card');
  const emptyState = document.getElementById('freelancersEmpty');

  if (!cards.length) return;

  function applyFilters() {
    const term = (searchInput?.value || '').toLowerCase().trim();
    const category = categorySelect?.value || 'all';
    const skill = skillSelect?.value || 'all';
    const rating = parseFloat(ratingSelect?.value) || 0;
    const rate = rateSelect?.value || 'all';
    let visibleCount = 0;

    cards.forEach((card) => {
      const name = (card.getAttribute('data-name') || '').toLowerCase();
      const cardCategory = card.getAttribute('data-category') || 'all';
      const skills = (card.getAttribute('data-skills') || '').toLowerCase();
      const cardRating = parseFloat(card.getAttribute('data-rating')) || 0;
      const cardRateTier = card.getAttribute('data-rate-tier') || 'all';

      const matchesTerm = !term || name.includes(term) || skills.includes(term);
      const matchesCategory = category === 'all' || cardCategory === category;
      const matchesSkill = skill === 'all' || skills.includes(skill.toLowerCase());
      const matchesRating = cardRating >= rating;
      const matchesRate = rate === 'all' || cardRateTier === rate;

      const show = matchesTerm && matchesCategory && matchesSkill && matchesRating && matchesRate;
      card.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });

    if (emptyState) emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
  }

  [searchInput, categorySelect, skillSelect, ratingSelect, rateSelect].forEach((el) => {
    if (el) el.addEventListener('input', applyFilters);
  });
}

/* ---------------------------------------------------------
   Tabs — my-projects.html, settings.html
--------------------------------------------------------- */
function initTabs() {
  document.querySelectorAll('.tabs').forEach((tabGroup) => {
    const buttons = tabGroup.querySelectorAll('.tab-btn');
    const panelWrapId = tabGroup.getAttribute('data-panels');
    const panelWrap = panelWrapId ? document.getElementById(panelWrapId) : tabGroup.parentElement;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.getAttribute('data-tab');
        if (!panelWrap) return;
        panelWrap.querySelectorAll('.tab-panel').forEach((panel) => {
          panel.classList.toggle('active', panel.id === target);
        });
      });
    });
  });
}

/* ---------------------------------------------------------
   Settings sidebar navigation
--------------------------------------------------------- */
function initSettingsNav() {
  const navLinks = document.querySelectorAll('.settings-nav a');
  if (!navLinks.length) return;
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-settings-target');
      navLinks.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
      document.querySelectorAll('.settings-section').forEach((section) => {
        section.classList.toggle('active', section.id === target);
      });
    });
  });
}

/* ---------------------------------------------------------
   Modal windows
--------------------------------------------------------- */
function initModals() {
  document.querySelectorAll('[data-modal-target]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const modal = document.getElementById(trigger.getAttribute('data-modal-target'));
      if (modal) modal.classList.add('open');
    });
  });
  document.querySelectorAll('[data-close-modal]').forEach((closer) => {
    closer.addEventListener('click', () => {
      closer.closest('.modal-overlay')?.classList.remove('open');
    });
  });
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });
}

/* ---------------------------------------------------------
   Messaging interface — messages.html
--------------------------------------------------------- */
function initMessaging() {
  const convItems = document.querySelectorAll('.conv-item');
  const chatBody = document.getElementById('chatBody');
  const chatName = document.getElementById('chatContactName');
  const chatRole = document.getElementById('chatContactRole');
  const chatAvatar = document.getElementById('chatContactAvatar');
  const sendBtn = document.getElementById('sendMessageBtn');
  const chatInput = document.getElementById('chatMessageInput');

  if (!convItems.length) return;

  convItems.forEach((item) => {
    item.addEventListener('click', () => {
      convItems.forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
      item.querySelector('.unread-dot')?.remove();

      const name = item.getAttribute('data-name');
      const role = item.getAttribute('data-role');
      const initials = item.getAttribute('data-initials');

      if (chatName) chatName.textContent = name;
      if (chatRole) chatRole.textContent = role;
      if (chatAvatar) chatAvatar.textContent = initials;

      if (chatBody) {
        chatBody.innerHTML = `
          <div class="bubble in">Hi! Thanks for reaching out about the project.</div>
          <div class="bubble out">Of course — happy to walk you through the details whenever you're free.</div>
          <div class="bubble in">Great, does tomorrow afternoon work for a quick call?</div>
        `;
        chatBody.scrollTop = chatBody.scrollHeight;
      }
    });
  });

  function sendMessage() {
    if (!chatInput || !chatInput.value.trim() || !chatBody) return;
    const bubble = document.createElement('div');
    bubble.className = 'bubble out';
    bubble.textContent = chatInput.value.trim();
    chatBody.appendChild(bubble);
    chatInput.value = '';
    chatBody.scrollTop = chatBody.scrollHeight;

    setTimeout(() => {
      const reply = document.createElement('div');
      reply.className = 'bubble in';
      reply.textContent = 'Sounds good, I will get back to you shortly!';
      chatBody.appendChild(reply);
      chatBody.scrollTop = chatBody.scrollHeight;
    }, 900);
  }

  if (sendBtn) sendBtn.addEventListener('click', sendMessage);
  if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendMessage();
    });
  }
}

/* ---------------------------------------------------------
   Notification / account dropdowns (dashboard etc.)
--------------------------------------------------------- */
function initDropdowns() {
  document.querySelectorAll('[data-dropdown-toggle]').forEach((toggle) => {
    const menu = document.getElementById(toggle.getAttribute('data-dropdown-toggle'));
    if (!menu) return;
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('open');
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.dropdown-menu.open').forEach((m) => m.classList.remove('open'));
  });
}

/* ---------------------------------------------------------
   File input filename label — post-job.html
--------------------------------------------------------- */
function initFileInputLabel() {
  const fileInput = document.getElementById('jobAttachment');
  const label = document.getElementById('fileInputLabel');
  if (!fileInput || !label) return;
  fileInput.addEventListener('change', () => {
    label.textContent = fileInput.files.length
      ? `${fileInput.files.length} file(s) selected`
      : 'No file chosen';
  });
}

/* ---------------------------------------------------------
   Withdraw button — payments.html
--------------------------------------------------------- */
document.addEventListener('click', (e) => {
  if (e.target.matches('#withdrawBtn')) {
    showToast('Withdrawal request submitted', 'success');
  }
  if (e.target.matches('#hireBtn, #hireMeBtn')) {
    showToast('Invitation sent to freelancer', 'success');
  }
  if (e.target.matches('#applyNowBtn')) {
    showToast('Proposal submitted for this job', 'success');
  }
});
