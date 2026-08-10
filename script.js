/* ==========================================================================
   Hercules Fitness World — Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileNav();
  initLiveStatus();
  initProgramTriggers();
  initFormHandler();
  initGalleryFilterAndLightbox();
  initStatsCounter();
  initBMRCalculator();
});

/* 1. Header Scroll effect */
function initHeader() {
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  });
}

/* 2. Mobile Navigation Toggle */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileNavToggle');
  const navLinks = document.getElementById('navLinks');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const isOpen = navLinks.classList.contains('active');
      toggleBtn.innerHTML = isOpen ? '✕' : '☰';
    });

    // Close menu when link clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        toggleBtn.innerHTML = '☰';
      });
    });
  }
}

/* 3. Live Open/Closed Status Indicator (5:30 AM to 10:00 PM IST) */
function initLiveStatus() {
  const statusContainer = document.getElementById('liveGymStatus');
  if (!statusContainer) return;

  function updateStatus() {
    const now = new Date();
    // Get Indian Standard Time hours & minutes
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
    const istOffset = 5.5 * 3600000;
    const istDate = new Date(utcTime + istOffset);

    const hours = istDate.getHours();
    const minutes = istDate.getMinutes();
    const currentMins = hours * 60 + minutes;

    // Open hours: 5:30 AM (330 mins) to 10:00 PM (1320 mins)
    const openTime = 5 * 60 + 30; // 330
    const closeTime = 22 * 60;    // 1320

    if (currentMins >= openTime && currentMins < closeTime) {
      statusContainer.innerHTML = `
        <span class="status-dot"></span>
        <span style="color: #4ade80;">OPEN NOW</span> · Closes at 10:00 PM IST
      `;
    } else {
      statusContainer.innerHTML = `
        <span class="status-dot" style="background-color: #ef4444; box-shadow: 0 0 10px #ef4444;"></span>
        <span style="color: #f87171;">CLOSED NOW</span> · Opens at 5:30 AM IST
      `;
    }
  }

  updateStatus();
  setInterval(updateStatus, 60000);
}

/* 4. Program "Join Now" click pre-selects form program */
function initProgramTriggers() {
  const programBtns = document.querySelectorAll('.join-program-btn');
  const goalSelect = document.getElementById('fitnessGoalSelect');

  programBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const programName = btn.getAttribute('data-program');
      if (goalSelect && programName) {
        goalSelect.value = programName;
      }
      const formSection = document.getElementById('membership-form');
      if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* 5. Membership Form Submission */
function initFormHandler() {
  const form = document.getElementById('membershipEnquiryForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('fullNameInput')?.value || '';
    const phone = document.getElementById('mobileNumberInput')?.value || '';
    const goal = document.getElementById('fitnessGoalSelect')?.value || 'General Fitness';
    const level = document.getElementById('fitnessLevelSelect')?.value || 'Beginner';
    const time = document.getElementById('preferredTimeSelect')?.value || 'Anytime';
    const message = document.getElementById('messageInput')?.value || '';

    if (!name || !phone) {
      showToast('Please provide your name and mobile number.', 'error');
      return;
    }

    // Prepare WhatsApp Message text
    const waText = encodeURIComponent(
      `Hello Hercules Fitness World! I would like to enquire about membership.\n\n` +
      `👤 *Name:* ${name}\n` +
      `📱 *Phone:* ${phone}\n` +
      `🎯 *Goal:* ${goal}\n` +
      `🏋️ *Fitness Level:* ${level}\n` +
      `⏰ *Preferred Time:* ${time}\n` +
      (message ? `💬 *Message:* ${message}` : '')
    );

    const waUrl = `https://wa.me/919126524729?text=${waText}`;

    // Show Success Modal
    showSuccessModal(name, waUrl);
    form.reset();
  });
}

function showSuccessModal(name, waUrl) {
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed; inset: 0; z-index: 3000;
    background: rgba(0,0,0,0.85); backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center; padding: 1.5rem;
  `;

  modal.innerHTML = `
    <div style="background: #1B3A5C; border: 2px solid #D9A441; border-radius: 12px; padding: 2.5rem; max-width: 500px; width: 100%; text-align: center; color: white;">
      <div style="font-size: 3.5rem; margin-bottom: 1rem;">💪</div>
      <h3 style="font-family: 'Oswald', sans-serif; font-size: 2rem; color: #D9A441; margin-bottom: 0.5rem;">REQUEST RECEIVED!</h3>
      <p style="margin-bottom: 1.5rem; color: #E5E7EB;">Thank you, <strong>${escapeHtml(name)}</strong>! Your enquiry has been registered. Our team at Hercules Fitness World will reach out to you shortly.</p>
      
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp" style="width: 100%;">
          💬 Send Directly via WhatsApp
        </a>
        <button id="closeSuccessModal" class="btn btn-outline-gold" style="width: 100%;">
          Done
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById('closeSuccessModal')?.addEventListener('click', () => {
    modal.remove();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

/* 6. Gallery Filter and Lightbox */
function initGalleryFilterAndLightbox() {
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const items = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.getAttribute('data-filter');
      items.forEach(item => {
        if (category === 'all' || item.getAttribute('data-category') === category) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  items.forEach(item => {
    item.addEventListener('click', () => {
      const imgUrl = item.querySelector('img')?.getAttribute('src');
      if (imgUrl && lightboxImg && lightbox) {
        lightboxImg.setAttribute('src', imgUrl);
        lightbox.classList.add('active');
      }
    });
  });

  lightboxClose?.addEventListener('click', () => {
    lightbox?.classList.remove('active');
  });

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove('active');
    }
  });
}

/* 7. Animated Counter for Power Stats */
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        statNumbers.forEach(stat => {
          const target = stat.getAttribute('data-target');
          if (!target) return;
          
          if (target.includes('★')) {
            stat.textContent = target;
            return;
          }

          const numericVal = parseInt(target, 10);
          if (isNaN(numericVal)) {
            stat.textContent = target;
            return;
          }

          let count = 0;
          const duration = 1500;
          const step = Math.ceil(numericVal / (duration / 16));

          const counter = setInterval(() => {
            count += step;
            if (count >= numericVal) {
              count = numericVal;
              clearInterval(counter);
              stat.textContent = numericVal + (target.includes('+') ? '+' : (target.includes('%') ? '%' : ''));
            } else {
              stat.textContent = count + (target.includes('+') ? '+' : (target.includes('%') ? '%' : ''));
            }
          }, 16);
        });
      }
    });
  }, { threshold: 0.3 });

  const statsSection = document.getElementById('power-stats');
  if (statsSection) observer.observe(statsSection);
}

/* 8. Daily Calorie & Workout Goal Quick Calculator */
function initBMRCalculator() {
  const calcForm = document.getElementById('bmrCalculatorForm');
  const resultDiv = document.getElementById('bmrResult');

  if (!calcForm || !resultDiv) return;

  calcForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const age = parseFloat(document.getElementById('calcAge')?.value) || 25;
    const gender = document.getElementById('calcGender')?.value || 'male';
    const weight = parseFloat(document.getElementById('calcWeight')?.value) || 70;
    const height = parseFloat(document.getElementById('calcHeight')?.value) || 170;
    const goal = document.getElementById('calcGoal')?.value || 'maintenance';

    let bmr = 0;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    const tdee = Math.round(bmr * 1.55); // Moderate activity in serious gym
    let targetCalories = tdee;

    if (goal === 'muscle') targetCalories = tdee + 400;
    if (goal === 'fatloss') targetCalories = tdee - 500;

    const proteinGrams = Math.round(weight * 2.0); // 2g per kg for serious lifting

    resultDiv.innerHTML = `
      <div style="background: rgba(217, 164, 65, 0.1); border: 1px solid #D9A441; border-radius: 8px; padding: 1.25rem; margin-top: 1rem; text-align: center;">
        <h4 style="color: #D9A441; margin-bottom: 0.5rem; font-family: 'Oswald', sans-serif;">ESTIMATED DAILY REQUIREMENTS</h4>
        <div style="font-size: 2rem; font-weight: 800; color: #FFFFFF; margin-bottom: 0.25rem;">${targetCalories} <span style="font-size: 1rem; color: #D9A441;">KCAL / DAY</span></div>
        <p style="font-size: 0.9rem; color: #9CA3AF;">Recommended Protein: <strong>~${proteinGrams}g / day</strong> for strength & recovery.</p>
        <p style="font-size: 0.8rem; color: #D9A441; margin-top: 0.5rem;">Join Hercules Fitness World for a customized workout & meal program tailored to your goals!</p>
      </div>
    `;
  });
}

/* Helper Utilities */
function showToast(msg, type = 'info') {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
    background: ${type === 'error' ? '#ef4444' : '#1B3A5C'};
    color: white; border: 1px solid #D9A441; padding: 0.75rem 1.5rem;
    border-radius: 30px; font-weight: 600; z-index: 4000;
    box-shadow: 0 4px 20px rgba(0,0,0,0.5);
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function escapeHtml(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}
