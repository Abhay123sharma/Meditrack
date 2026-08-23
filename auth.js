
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
const auth = firebase.auth();


const btnSign = document.getElementById("btnSign");

if (btnSign) {
  const signEmail = document.getElementById("signEmail");
  const signPass = document.getElementById("signPass");
  const authMsg  = document.getElementById("authMsg");

  btnSign.addEventListener("click", () => {
    const email = signEmail.value.trim();
    const pass  = signPass.value;

    if (!email || pass.length < 6) {
      authMsg.style.color = "crimson";
      authMsg.textContent = "Password must be at least 6 characters";
      return;
    }

    auth.createUserWithEmailAndPassword(email, pass)
      .then(() => {
        authMsg.style.color = "green";
        authMsg.textContent = "Signup successful! Redirecting...";
        setTimeout(() => (location.href = "dashboard.html"), 700);
      })
      .catch(err => {
        authMsg.style.color = "crimson";
        authMsg.textContent = err.message;
      });
  });
}

const btnLogin = document.getElementById("btnLogin");

if (btnLogin) {
  const loginEmail = document.getElementById("loginEmail");
  const loginPass  = document.getElementById("loginPass");
  const authMsg    = document.getElementById("authMsg");

  btnLogin.addEventListener("click", () => {
    const email = loginEmail.value.trim();
    const pass  = loginPass.value;

    if (!email || !pass) {
      authMsg.style.color = "crimson";
      authMsg.textContent = "Enter email and password";
      return;
    }

    auth.signInWithEmailAndPassword(email, pass)
      .then(() => {
        authMsg.style.color = "green";
        authMsg.textContent = "Login successful! Redirecting...";
        setTimeout(() => (location.href = "dashboard.html"), 600);
      })
      .catch(err => {
        authMsg.style.color = "crimson";
        authMsg.textContent = err.message;
      });
  });
}

auth.onAuthStateChanged(user => {
  if (!user) return;

  const page = location.pathname.split("/").pop();

  if (
      page === "login.html" ||
      page === "signup.html" ||
      page === "" ||
      page === "index.html"
  ) {
    location.href = "dashboard.html";
  }
});