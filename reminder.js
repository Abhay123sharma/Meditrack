
auth.onAuthStateChanged((user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  const list = document.getElementById("remList");

  db.collection("users")
    .doc(user.uid)
    .collection("reminders")
    .orderBy("addedAt", "desc")
    .onSnapshot((snap) => {
      list.innerHTML = "";

      if (snap.empty) {
        list.innerHTML = `<p class="muted" style="opacity:0.6;">No reminder history yet.</p>`;
        return;
      }

      snap.forEach((doc) => {
        const r = doc.data();

        list.innerHTML += `
          <div class="med-card">
            <h3>${r.name}</h3>
            <p><b>Dosage:</b> ${r.dose}</p>
            <p><b>Times:</b> ${r.times.join(", ")}</p>

            <button class="btn small danger" onclick="deleteReminder('${doc.id}')">
              Delete
            </button>
          </div>
        `;
      });
    });
});

async function deleteReminder(id) {
  const user = auth.currentUser;
  if (!user) return;

  try {
    await db
      .collection("users")
      .doc(user.uid)
      .collection("reminders")
      .doc(id)
      .delete();

    alert("Reminder deleted from history.");
  } catch (err) {
    console.error(err);
    alert("Error deleting reminder.");
  }
}

window.deleteReminder = deleteReminder;
