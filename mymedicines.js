
auth.onAuthStateChanged(user => {
    if (user) {
        loadMedicines(user.uid);
    } else {
        window.location.href = "index.html";
    }
});

function addMedicine() {
    const name = document.getElementById("medName").value.trim();
    const qty = document.getElementById("med-qty").value.trim();
    const notes = document.getElementById("med-notes").value.trim();

    if (!name || !qty) {
        alert("Please enter medicine name & quantity!");
        return;
    }

    const user = auth.currentUser;

    db.collection("users")
        .doc(user.uid)
        .collection("medicines")
        .add({
            name,
            qty,
            notes,
            createdAt: Date.now()
        })
        .then(() => {
            document.getElementById("medName").value = "";
            document.getElementById("med-qty").value = "";
            document.getElementById("med-notes").value = "";
        })
        .catch(err => {
            console.error("Error adding medicine:", err);
        });
}

function loadMedicines(uid) {
    db.collection("users")
        .doc(uid)
        .collection("medicines")
        .orderBy("createdAt", "desc")
        .onSnapshot(snapshot => {
            const list = document.getElementById("med-list");
            list.innerHTML = "";

            snapshot.forEach(doc => {
                const data = doc.data();

                const item = document.createElement("div");
                item.className = "med-item";

                item.innerHTML = `
                    <div>
                        <b>${data.name}</b><br>
                        ${data.qty} pcs<br>
                        <span style="opacity:0.7;">${data.notes || "No notes"}</span>
                    </div>

                    <div class="med-actions">
                        <button class="btn" style="padding:6px 15px; background:#2ecc71;"
                            onclick="editMedicine('${doc.id}', '${data.name}', '${data.qty}', \`${data.notes || ""}\`)">
                            Edit
                        </button>

                        <button class="btn" style="padding:6px 15px; background:#e74c3c;"
                            onclick="deleteMedicine('${doc.id}')">
                            Delete
                        </button>
                    </div>
                `;

                list.appendChild(item);
            });
        });
}

function deleteMedicine(id) {
    const user = auth.currentUser;

    db.collection("users")
        .doc(user.uid)
        .collection("medicines")
        .doc(id)
        .delete()
        .catch(err => console.error("Delete error:", err));
}

function editMedicine(id, oldName, oldQty, oldNotes) {
    const name = prompt("Medicine Name:", oldName);
    if (name === null) return;

    const qty = prompt("Quantity:", oldQty);
    if (qty === null) return;

    const notes = prompt("Notes:", oldNotes);
    if (notes === null) return;

    const user = auth.currentUser;

    db.collection("users")
        .doc(user.uid)
        .collection("medicines")
        .doc(id)
        .update({ name, qty, notes })
        .catch(err => console.error("Update error:", err));
}

function logout() {
    auth.signOut();
}
