// =====================
// IMPORTS
// =====================
import { auth, db } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js";

import { doc, setDoc } 
from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";


// =====================
// LOGIN
// =====================
window.login = function(){

  const email = document.getElementById("loginUser").value;
  const pass = document.getElementById("loginPass").value;

  if(!email || !pass){
    showMessage("Please fill all fields!");
    return;
  }

  signInWithEmailAndPassword(auth, email, pass)
  .then((userCredential) => {

    const user = userCredential.user;

    console.log("Logged in:", user.email);

    // Firebase keeps session automatically
    window.location.href = "index.html";

  })
  .catch((error) => {
    showMessage("❌ Login failed: " + error.message);
  });

};


// =====================
// SIGNUP (FIXED)
// =====================
window.signup = function(){

  const email = document.getElementById("newUser").value;
  const pass = document.getElementById("newPass").value;

  if(!email || !pass){
    showMessage("Please fill all fields!");
    return;
  }

  if(pass.length < 6){
    showMessage("Password must be at least 6 characters!");
    return;
  }

  createUserWithEmailAndPassword(auth, email, pass)
  .then(async (userCredential) => {

    const user = userCredential.user;

    console.log("Account created:", user.email);

    // CREATE USER DATA IN FIRESTORE
    await setDoc(doc(db, "users", user.uid), {
      unlockedLevel: 1,
      theme: "blue",
      character: "cat.gif"
    });

    // NEW MESSAGE BOX
    showMessage("🎉 Account created successfully!");

    // delay so user can see it
    setTimeout(()=>{
      window.location.href = "login.html";
    },1500);

  })
    .catch((error) => {
      showMessage("❌ Sign up failed: " + error.message);
  });

};


// =====================
// LOGOUT
// =====================
window.logout = function(){

  signOut(auth)
  .then(() => {

    console.log("Logged out");

    window.location.href = "index.html";

  })
  .catch((error) => {
    showMessage("❌ Logo Out failed: " + error.message);
  });

};

//Error Messsage Box
window.showMessage=function(text){
  const box = document.getElementById("messageBox");
  const msg = document.getElementById("messageText");

  msg.innerText = text;
  box.style.display = "flex";

    setTimeout(()=>{
    box.style.display = "none";
  },2000);
}

window.closeMessage=function(){
  document.getElementById("messageBox").style.display = "none";
}