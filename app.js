// ================= Firebase Config =================
const firebaseConfig = {
  apiKey: "AIzaSyBwQ7ep_c2JsqnY4Np3wHkX879IateriTo",
  authDomain: "medicine-tracker-project-5ba72.firebaseapp.com",
  projectId: "medicine-tracker-project-5ba72",
  storageBucket: "medicine-tracker-project-5ba72.firebasestorage.app",
  messagingSenderId: "859875075716",
  appId: "1:859875075716:web:55aae667864131ab4244d1",
  measurementId: "G-1C57NQE6LE"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();


// ================= Dynamic Time Inputs =================
function createTimeInputs(count) {
  const container = document.getElementById("timeInputs");
  container.innerHTML = "";

  let labels = [];
  if (count === 1) labels = ["Any Time"];
  if (count === 2) labels = ["Morning", "Night"];
  if (count === 3) labels = ["Morning", "Afternoon", "Night"];

  for (let i = 1; i <= count; i++) {
    container.innerHTML += `
      <div class="time-box" style="margin-bottom:10px;">
        <label class="time-label">${labels[i - 1]}</label>
        <input type="time" id="time${i}" class="time-input">
      </div>
    `;
  }
}

document.getElementById("timeType").addEventListener("change", (e) => {
  createTimeInputs(Number(e.target.value));
});

createTimeInputs(Number(document.getElementById("timeType").value));


// ================= Add Medicine (Dashboard) =================
document.getElementById("addMed").addEventListener("click", async () => {
  const name = document.getElementById("medName").value.trim();
  const dose = document.getElementById("med-qty").value.trim();
  const times = Number(document.getElementById("timeType").value);

  if (!name || !dose) return alert("Please enter all details.");

  let timeArray = [];
  for (let i = 1; i <= times; i++) {
    const t = document.getElementById(`time${i}`).value;
    if (t) timeArray.push(t);
  }

  const user = auth.currentUser;
  if (!user) return alert("Please Login First");

  const medRef = await db.collection("users")
    .doc(user.uid)
    .collection("medicines")
    .add({
      name,
      dose,
      times: timeArray,
      createdAt: new Date()
    });

  await db.collection("users")
    .doc(user.uid)
    .collection("reminders")
    .doc(medRef.id)
    .set({
      name,
      dose,
      times: timeArray,
      addedAt: new Date()
    });

  alert("Medicine Added!");

  document.getElementById("medName").value = "";
  document.getElementById("med-qty").value = "";
});


auth.onAuthStateChanged((user) => {
  if (user) {
    document.getElementById("userEmail").innerText = user.email;
  } else {
    window.location.href = "index.html";
  }
});


auth.onAuthStateChanged((user) => {
  if (!user) return;

  const list = document.getElementById("medList");

  db.collection("users")
    .doc(user.uid)
    .collection("medicines")
    .orderBy("createdAt", "desc")
    .onSnapshot((snap) => {
      list.innerHTML = "";

      snap.forEach((doc) => {
        const m = doc.data();

        list.innerHTML += `
          <div class="med-card">
            <h3>${m.name}</h3>
            <p><b>Dosage:</b> ${m.dose}</p>
            <p><b>Times:</b> ${m.times.join(", ")}</p>

            <button class="btn small" onclick="deleteMed('${doc.id}')">Delete</button>
          </div>
        `;
      });

      if (snap.empty) {
        list.innerHTML = `<p style="opacity:0.6;">No medicines added yet.</p>`;
      }
    });
});


async function deleteMed(id) {
  const user = auth.currentUser;
  if (!user) return;

  await db.collection("users")
    .doc(user.uid)
    .collection("medicines")
    .doc(id)
    .delete();
}
window.deleteMed = deleteMed;

document.getElementById("btnLogout").addEventListener("click", async () => {
  await auth.signOut();
  window.location.href = "index.html";
});

document.getElementById("enableNotif").addEventListener("click", () => {
  Notification.requestPermission().then((perm) => {
    if (perm === "granted") {
      alert("Notifications Enabled!");
    } else {
      alert("Please allow notification manually from browser settings.");
    }
  });
});

function playBeep() {
  if (document.getElementById("soundCheck").checked) {
    const beep = document.getElementById("beep");
    beep.currentTime = 0;
    beep.play();
  }
}

setInterval(async () => {
  const user = auth.currentUser;
  if (!user) return;

  let now = new Date();
  let currentTime = now.toTimeString().slice(0, 5);

  const snap = await db.collection("users")
    .doc(user.uid)
    .collection("medicines")
    .get();

  snap.forEach((doc) => {
    const med = doc.data();

    med.times.forEach((time) => {
      if (time === currentTime) {
        playBeep();

        if (Notification.permission === "granted") {
          new Notification("Medicine Reminder", {
            body: `${med.name} — ${med.dose}`,
          });
        }
      }
    });
  });
}, 30000);
