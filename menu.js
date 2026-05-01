// ==========================
// IMPORT (ONLY ONCE)
// ==========================
import { auth, db } from "./firebase.js";
import { doc, setDoc } 
from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";


// ==========================
// SHOW SAVE NOTIFICATION
// ==========================
function showSaveNotice(message){

  const box = document.getElementById("saveNotice");

  if(!box) return;

  box.innerText = message;
  box.classList.add("show");

  setTimeout(()=>{
    box.classList.remove("show");
  },1500);
}


// ==========================
// THEME SELECTION
// ==========================
window.setTheme = async function(theme){

  const user = auth.currentUser;

  if(!user){
  showMessage("⚠ Please login first!\nGo to login page to continue.");
  return;
  }

  await setDoc(doc(db, "users", user.uid), {
    theme: theme
  }, { merge: true });

  // 🔥 MODERN NOTIFICATION
  showSaveNotice("🎨 Theme Saved!");
};


// ==========================
// CHARACTER SELECTION
// ==========================
window.setCharacter = async function(character){

  const user = auth.currentUser;

  if(!user){
    showMessage("⚠ Please login first!\nGo to login page to continue.");
    return;
  }

  await setDoc(doc(db, "users", user.uid), {
    character: character
  }, { merge: true });

  // 🔥 MODERN NOTIFICATION
  showSaveNotice("🐱 Character Selected!");
};

//Error Message Box
window.showMessage = function(text){

  const box = document.getElementById("messageBox");
  const msg = document.getElementById("messageText");

  if(!box || !msg) return;

  msg.innerText = text;
  box.style.display = "flex";

  setTimeout(()=>{
    box.style.display = "none";
  },1500);
};

window.closeMessage = function(){
  document.getElementById("messageBox").style.display = "none";
};

window.goLogin = function(){
  window.location.href = "login.html";
}