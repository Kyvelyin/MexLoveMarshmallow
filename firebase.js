import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDpHbtr8atR21_4N39v7FI2N5BBtLCwLxg",
  authDomain: "mex-marshmallow.firebaseapp.com",
  projectId: "mex-marshmallow",
  storageBucket: "mex-marshmallow.firebasestorage.app",
  messagingSenderId: "349063260258",
  appId: "1:349063260258:web:a71835ff55163a5f93093b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);