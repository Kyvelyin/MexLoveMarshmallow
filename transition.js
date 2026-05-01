const links = document.querySelectorAll("a[href]");

links.forEach(link => {

link.addEventListener("click", function(e){

const target = this.getAttribute("href");

/* ignore external links and anchors */

if(!target || target.startsWith("#") || target.startsWith("http")){
return;
}

e.preventDefault();

const loader = document.getElementById("loadingScreen");

if(loader){
loader.style.display = "flex";
}

setTimeout(()=>{
window.location.href = target;
},600);

});

});

// ==========================
// HUD LINK CLICK SOUND
// ==========================
const hudLinks = document.querySelectorAll(".hudLink");
const clickSound = document.getElementById("clickSound");

hudLinks.forEach(link => {

link.addEventListener("click", function(event){

event.preventDefault();

if(clickSound){
clickSound.currentTime = 0;
clickSound.play();
}

const destination = this.href;

setTimeout(()=>{
window.location.href = destination;
},250);

});

});