
const STORAGE_KEY = 'medicines_v1';
let medicines = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

const medListEl = document.getElementById('medList');
const addBtn = document.getElementById('addBtn');
const reqPermBtn = document.getElementById('reqPerm');
const testBtn = document.getElementById('testNow');
const soundToggle = document.getElementById('soundToggle');
const beepAudio = document.getElementById('beep');

(function injectBeep() {
  const base64 = "SUQzAwAAAAAA..."; 

  if (beepAudio && base64 && base64.length>100) {
    beepAudio.src = "data:audio/mp3;base64," + base64;
    beepAudio.load();
  }
})();

function render() {
  medListEl.innerHTML = '';
  if (medicines.length === 0) {
    medListEl.innerHTML = '<p style="color:#6b7280">No medicines yet.</p>';
    return;
  }
  medicines.forEach((m, i) => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <div class="meta">
        <b>${escapeHtml(m.name)}</b>
        ${escapeHtml(m.dose)} • ⏰ ${m.time}
      </div>
      <div class="actions">
        <button class="btn-del" data-i="${i}">Delete</button>
      </div>
    `;
    medListEl.appendChild(div);
  });
}

function escapeHtml(s) {
  return (s+'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(medicines));
  render();
}

addBtn.addEventListener('click', () => {
  const name = document.getElementById('medName').value.trim();
  const dose = document.getElementById('medDose').value.trim();
  const time = document.getElementById('medTime').value;

  if (!name || !dose || !time) {
    alert('Please fill all fields');
    return;
  }
  medicines.push({name, dose, time});
  save();
  document.getElementById('medName').value='';
  document.getElementById('medDose').value='';
  document.getElementById('medTime').value='';
});

medListEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.i !== undefined) {
    const i = Number(btn.dataset.i);
    medicines.splice(i, 1);
    save();
  }
});

async function requestPermission() {
  if (!('Notification' in window)) {
    alert('This browser does not support notifications.');
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    alert('Notifications enabled ✅');
  } else {
    alert('Notifications denied or dismissed.');
  }
}
reqPermBtn.addEventListener('click', requestPermission);

testBtn.addEventListener('click', () => {
  triggerNotification('Test: Take medicine', 'This is a test notification.').catch(err => {
    console.error(err);
    alert('Could not show notification: '+err);
  });
});

let swRegistration = null;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    swRegistration = reg;
    console.log('SW registered', reg);
  }).catch(console.error);
}

async function triggerNotification(title, body, tag='med-alert') {

  if (swRegistration && swRegistration.showNotification) {
    return swRegistration.showNotification(title, {
      body,
      tag,
      renotify: true,
      vibrate: [200, 100, 200],
      badge: undefined,
    });

  } else if ('Notification' in window && Notification.permission === 'granted') {
    return new Notification(title, {body, tag});
  } else {
    alert(`${title}\n\n${body}`);
  }
}

setInterval(() => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2,'0');
  const mm = String(now.getMinutes()).padStart(2,'0');
  const nowStr = `${hh}:${mm}`;

  medicines.forEach(m => {
    if (m.time === nowStr && !m._firedFor) {
      m._firedFor = nowStr;
      save(); 
      const title = `Time to take: ${m.name}`;
      const body = `${m.dose} • ${m.time}`;
      triggerNotification(title, body).then(() => {
        if (soundToggle.checked) {
          try { beepAudio.currentTime = 0; beepAudio.play(); } catch(e){ console.warn(e); }
        }
      });
    }

    if (m._firedFor && m._firedFor !== nowStr) {
      delete m._firedFor;
    }
  });
}, 15000);

render();

if (Notification && Notification.permission === 'granted') {
  reqPermBtn.textContent = 'Notifications Enabled';
  reqPermBtn.disabled = true;
}
