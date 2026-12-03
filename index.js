/* ============================================================
   Marina's Clinic clone — interactivity
   ============================================================ */

// ---------- FAQ accordion ----------
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const answer = item.querySelector('.faq-a');
    const isOpen = item.classList.contains('open');

    document.querySelectorAll('.faq-item.open').forEach(open => {
      open.classList.remove('open');
      open.querySelector('.faq-a').style.maxHeight = null;
    });

    if (!isOpen) {
      item.classList.add('open');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });
});

// ---------- Symptom self-check counter ----------
const checks = document.querySelectorAll('.symptom-check');
const scoreCount = document.getElementById('scoreCount');
const scoreHint = document.getElementById('scoreHint');

function updateScore() {
  const n = [...checks].filter(c => c.checked).length;
  scoreCount.textContent = n;
  if (n === 0) {
    scoreHint.textContent = 'Tick what applies above to see whether an assessment is worth your time.';
  } else if (n <= 2) {
    scoreHint.textContent = 'Even one persistent symptom is worth a proper explanation.';
  } else {
    scoreHint.textContent = 'Several symptoms together — a focused consultation is strongly worth booking.';
  }
}
checks.forEach(c => c.addEventListener('change', updateScore));
updateScore();

// ---------- Marquee: duplicate items for seamless loop ----------
const track = document.getElementById('marqueeTrack');
if (track) track.innerHTML += track.innerHTML;

// ---------- Scroll reveal ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- Countdown urgency timer ----------
let secs = 11 * 60 + 52;
const cd = document.getElementById('countdown');
setInterval(() => {
  secs = secs > 0 ? secs - 1 : 11 * 60 + 52;
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  if (cd) cd.textContent = m + ':' + s;
}, 1000);

// ---------- Booking form -> Google Sheet ----------
// Replace with your deployed Apps Script web app URL (see apps-script/Code.gs).
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz5fFutjiQYB3bbiydXgmSWcDb_IDpMYkjaWjILoMgoAm7-ZI16dcZ-Wpz13WfBY806/exec';

const form = document.getElementById('bookingForm');
const bookingFormWrapper = document.getElementById('bookingFormWrapper');
const thankYouCard = document.getElementById('thankYouCard');
const resetFormBtn = document.getElementById('resetFormBtn');

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const condition = form.condition.value;
    const time = form.time.value;
    const message = form.message.value.trim();

    if (!name || !phone || !condition) {
      alert('Please fill your name, phone number and condition so the team can call you.');
      return;
    }
    if (!/^[0-9+\-\s]{10,15}$/.test(phone)) {
      alert('Please enter a valid phone number.');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    const body = new FormData();
    body.append('name', name);
    body.append('phone', phone);
    body.append('condition', condition);
    body.append('time', time);
    body.append('message', message);

    // mode: 'no-cors' avoids Apps Script's exec redirect getting blocked by CORS.
    // We can't read the response this way, so we optimistically treat a resolved
    // fetch (no network error) as success.
    fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', body })
      .then(() => {
        if (bookingFormWrapper && thankYouCard) {
          bookingFormWrapper.hidden = true;
          thankYouCard.hidden = false;
          // Restart checkmark animation cleanly
          const checkmark = thankYouCard.querySelector('.checkmark');
          const checkmarkCircle = thankYouCard.querySelector('.checkmark__circle');
          const checkmarkCheck = thankYouCard.querySelector('.checkmark__check');
          [checkmark, checkmarkCircle, checkmarkCheck].forEach(el => {
            if (el) {
              el.style.animation = 'none';
              el.offsetHeight; /* trigger reflow */
              el.style.animation = '';
            }
          });
        } else {
          document.getElementById('formSuccess').hidden = false;
        }
        form.reset();
      })
      .catch(err => {
        console.error('Booking form request failed:', err);
        alert('Could not send your request. Please check your connection and try again.');
      })
      .finally(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Request my consultation';
        }
      });
  });
}

if (resetFormBtn) {
  resetFormBtn.addEventListener('click', () => {
    if (bookingFormWrapper && thankYouCard) {
      thankYouCard.hidden = true;
      bookingFormWrapper.hidden = false;
    }
  });
}

// ---------- Video topic buttons ----------
document.querySelectorAll('.topic').forEach(topic => {
  topic.addEventListener('click', () => {
    document.querySelectorAll('.topic').forEach(t => t.classList.remove('active'));
    topic.classList.add('active');
    // TODO: swap the video source here when you wire in real videos
  });
});

// ---------- Play buttons (placeholder) ----------
document.querySelectorAll('.play-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    alert('Replace this placeholder with your embedded video (YouTube iframe or <video> tag).');
  });
});

// ---------- Gallery: continuous slide on mobile (like the marquee strip) ----------
// Wraps the photos in a track and appends a hidden copy so the loop is seamless.
// CSS only animates it on phones; on desktop the copy stays hidden.
(() => {
  const gallery = document.getElementById('gallery');
  if (!gallery) return;
  const track = document.createElement('div');
  track.className = 'gallery-track';
  while (gallery.firstChild) track.appendChild(gallery.firstChild);
  [...track.querySelectorAll('.gcard')].forEach(card => {
    const copy = card.cloneNode(true);
    copy.classList.add('gcard-copy');
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('img').forEach(img => { img.alt = ''; });
    track.appendChild(copy);
  });
  gallery.appendChild(track);
})();
