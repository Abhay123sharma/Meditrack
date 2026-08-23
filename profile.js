
auth.onAuthStateChanged(user => {
  if (user) loadProfile(user);
  else window.location.href = "index.html";
});

function loadProfile(user) {
  document.getElementById("userName").value = user.displayName || "";
  document.getElementById("userEmail").value = user.email || "";
  document.getElementById("userPhoto").src = user.photoURL || "default-user.png";
}

const editBtn = document.getElementById("editBtn");
const saveBtn = document.getElementById("saveBtn");

editBtn.addEventListener("click", () => {
  document.getElementById("userName").disabled = false;
  editBtn.style.display = "none";
  saveBtn.style.display = "inline-block";
});

saveBtn.addEventListener("click", () => {
  const newName = document.getElementById("userName").value.trim();
  const user = auth.currentUser;

  if (!newName) return alert("Name cannot be empty!");

  user.updateProfile({ displayName: newName }).then(() => {
    alert("Name Updated!");
    document.getElementById("userName").disabled = true;
    saveBtn.style.display = "none";
    editBtn.style.display = "inline-block";
  });
});

function previewPhoto(event) {
  const output = document.getElementById("userPhoto");
  output.src = URL.createObjectURL(event.target.files[0]);
}

const photoInput = document.getElementById("photoUpload");

photoInput.addEventListener("change", async () => {
  const file = photoInput.files[0];
  if (!file) return;

  const user = auth.currentUser;

  const storageRef = firebase.storage().ref(`profilePhotos/${user.uid}.jpg`);
  
  storageRef.put(file).then(async snapshot => {
    const downloadURL = await snapshot.ref.getDownloadURL();
    await user.updateProfile({ photoURL: downloadURL });

    document.getElementById("userPhoto").src = downloadURL;

    alert("Profile photo updated!");
  }).catch(err => {
    console.error(err);
    alert("Upload failed!");
  });
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  auth.signOut().then(() => {
    window.location.href = "index.html";
  });
});