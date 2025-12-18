// js/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// 🔧 Konfigurasi hanya di file ini
const firebaseConfig = {
  apiKey: "AIzaSyDGpe37IdXSAMJGjEbYubG-bNw-VCZMA5M",
  authDomain: "abskuy-ead7d.firebaseapp.com",
  projectId: "abskuy-ead7d",
  storageBucket: "abskuy-ead7d.firebasestorage.app",
  messagingSenderId: "1090490706097",
  appId: "1:1090490706097:web:0812a39082c5e3a7b19a90",
  measurementId: "G-7K867073VH"
};

// ✅ Inisialisasi Firebase satu kali
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

export { app, auth, db, provider };
