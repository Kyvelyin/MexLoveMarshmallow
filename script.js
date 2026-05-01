// ==========================
// FIREBASE IMPORTS
// ==========================
import { auth, db } from "./firebase.js";
import { doc, setDoc, getDoc } 
from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";

import { onAuthStateChanged } 
from "https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js";


// ==========================
// GET LEVEL FROM URL
// ==========================
const urlParams = new URLSearchParams(window.location.search);
const level = parseInt(urlParams.get("level")) || 1;

const levelText = document.getElementById("levelNumber");
if(levelText){
  levelText.innerText = level;
}


// ==========================
// SAVE PROGRESS TO FIREBASE
// ==========================
async function saveProgress(level){

  const user = auth.currentUser;
  if(!user){
  document.getElementById("authWarning").style.display = "flex";
  return;
  }

  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  let currentLevel = 1;

  if(snap.exists()){
    currentLevel = snap.data().unlockedLevel || 1;
  }

  if(level + 1 > currentLevel){
    await setDoc(ref, {
      unlockedLevel: level + 1
    }, { merge: true });
  }
}


// ==========================
// LEVEL WIDTHS (KEEP SAME)
// ==========================
const levelWidths = {
  1: 1000,
  2: 1000,
  3: 1400,
  4: 1600,
  5: 1600,
  6: 2000,
  7: 2200,
  8: 2400,
  9: 2500,
  10: 2600
};


// ==========================
// 🔥 FIREBASE USER DATA (NEW)
// ==========================
let selectedTheme = "blue";
let selectedCharacter = "cat.gif";

async function loadUserData(user){

  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if(snap.exists()){
    const data = snap.data();

    selectedTheme = data.theme || "blue";
    selectedCharacter = data.character || "cat.gif";
  }
}


// ==========================
// Matter Setup (TEMP DEFAULT)
// ==========================
const { Engine, Render, Runner, Bodies, Composite, Body, Events } = Matter;

const engine = Engine.create();
const { world } = engine;

const render = Render.create({
  element: document.getElementById("gameContainer"),
  engine: engine,
  options: {
    width: 1000,
    height: 600,
    wireframes: false,
    background: "images/theme1.png" // temporary, will update later
  }
});

Render.run(render);
Runner.run(Runner.create(), engine);


// ==========================
// GLOBAL VARIABLES
// ==========================
let cake;
let levelCompleted = false;
let gameReady = false;
let levelObjects = [];

const keys = { left:false, right:false };


// ==========================
// GAME SOUNDS
// ==========================
const jumpSound = document.getElementById("jumpSound");
const winSound = document.getElementById("winSound");
const loseSound = document.getElementById("loseSound");


// ==========================
// CHARACTER (TEMP DEFAULT)
// ==========================
const cat = Bodies.rectangle(100,500,60,60,{
  restitution:0,
  friction:0.1,
  label:"cat",
  render:{
    sprite:{
      texture:"images/cat.gif", // temporary, will update later
      xScale:0.25,
      yScale:0.25
    }
  }
});

Composite.add(world,cat);

// ==========================
// LEVEL DATA
// ==========================
const levels = {

1:{
  platforms:[{x:500,y:400,w:200,h:20}],
  spikes:[
    {x:300,y:550,size:1},
    {x:360,y:550,size:1},
    {x:680,y:550,size:1}
  ],
  cake:{x:900,y:520}
},

2:{
  platforms:[
    {x:350,y:420,w:200,h:20},
    {x:650,y:320,w:200,h:20}
  ],
  spikes:[
    {x:220,y:550,size:1},
    {x:520,y:550,size:1},
    {x:800,y:550,size:1},
    {x:880,y:170,size:1.2}
  ],
  cake:{x:900,y:520}
},

3:{
  platforms:[
    {x:250,y:450,w:150,h:20},
    {x:600,y:370,w:150,h:20},
    {x:900,y:290,w:150,h:20},
    {x:1220,y:210,w:150,h:20}
  ],
  spikes:[
    {x:430,y:400,size:1},
    {x:740,y:550,size:1},
    {x:790,y:550,size:1},
    {x:1210,y:550,size:1},
    {x:1250,y:550,size:1},
    {x:1050,y:240,size:1.5},
    {x:650,y:345,size:1.2}
  ],
  cake:{x:1220,y:150}
},

4:{
  platforms:[
    {x:300,y:450,w:200,h:20},
    {x:600,y:250,w:200,h:20},
    {x:900,y:350,w:200,h:20},
    {x:1200,y:200,w:200,h:20},
    {x:1500,y:450,w:190,h:20}
  ],
  spikes:[
    {x:220,y:425,size:1},
    {x:480,y:550,size:1},
    {x:760,y:550,size:1},
    {x:1100,y:550,size:1},
    {x:1350,y:550,size:1},
    {x:1390,y:550,size:1},
    {x:980,y:325,size:1.2},
    {x:1200,y:175,size:1.2}
  ],
  cake:{x:1500,y:390}
},

5:{
  platforms:[
    {x:500,y:450,w:200,h:20},
    {x:800,y:350,w:200,h:20},
    {x:1100,y:250,w:200,h:20},
    {x:1500,y:400,w:180,h:20}
  ],
  spikes:[
    {x:250,y:550,size:1},
    {x:350,y:550,size:1},
    {x:720,y:325,size:1},
    {x:1020,y:225,size:1},
    {x:1300,y:550,size:1},
    {x:1435,y:375,size:1},
    {x:655,y:550,size:1.2},
    {x:955,y:550,size:1.2}
  ],
  cake:{x:1500,y:520}
},

6:{
  platforms:[
    {x:440,y:420,w:120,h:20},
    {x:570,y:300,w:120,h:20},
    {x:700,y:420,w:120,h:20},
    {x:830,y:300,w:120,h:20},
    {x:960,y:420,w:120,h:20},
    {x:1090,y:300,w:120,h:20},
    {x:1220,y:420,w:120,h:20},
    {x:1350,y:300,w:120,h:20},
    {x:1480,y:420,w:120,h:20},
    {x:1622,y:120,w:25,h:500},
    {x:1700,y:380,w:180,h:20},
    {x:1900,y:220,w:180,h:20}
  ],
  spikes:[
    {x:500,y:550,size:1},
    {x:550,y:550,size:1},
    {x:600,y:550,size:1},
    {x:650,y:550,size:1},
    {x:570,y:275,size:1},
    {x:750,y:550,size:1},
    {x:800,y:550,size:1},
    {x:850,y:550,size:1},
    {x:900,y:550,size:1},
    {x:960,y:395,size:1},
    {x:1000,y:550,size:1},
    {x:1050,y:550,size:1},
    {x:1100,y:550,size:1},
    {x:1150,y:550,size:1},
    {x:1090,y:275,size:1},
    {x:1250,y:550,size:1},
    {x:1300,y:550,size:1},
    {x:1350,y:550,size:1},
    {x:1400,y:550,size:1},
    {x:1480,y:395,size:1},
    {x:1500,y:550,size:1},
    {x:1550,y:550,size:1},
    {x:1600,y:550,size:1},
   
    {x:1980,y:550,size:1.2},
    {x:1660,y:358,size:1}
  ],
  cake:{x:1900,y:150}
},

7:{
  platforms:[
    // START SECTION
    {x:300,y:450,w:150,h:20},

    // STEP PATTERN (like level 6 but harder spacing)
    {x:500,y:380,w:150,h:20},
    {x:700,y:310,w:150,h:20},
    {x:900,y:380,w:150,h:20},

    // MID TRICK AREA
    {x:1100,y:300,w:150,h:20},
    {x:1300,y:220,w:150,h:20},

    // DROP DOWN TRAP
    {x:1500,y:380,w:150,h:20},

    // FINAL PLATFORM BEFORE CAKE
    {x:1780,y:280,w:180,h:20},
    {x:1980,y:460,w:25,h:200}
  ],

  spikes:[
    // GROUND SPIKES (continuous pressure)
    {x:400,y:550,size:1},
    {x:500,y:550,size:1},
    {x:600,y:550,size:1},
    {x:700,y:550,size:1},
    {x:800,y:550,size:1},
    {x:900,y:550,size:1},
    {x:1000,y:550,size:1},

    // PLATFORM TRAPS
    {x:700,y:285,size:1},
    {x:1100,y:275,size:1},
    {x:1300,y:195,size:1},

    // DROP TRAP AREA
    {x:1500,y:350,size:1},

    // FINAL GUARD
    {x:1700,y:550,size:1},
    {x:1750,y:550,size:1},

    {x:2100,y:290,size:1.2}
  ],

  cake:{x:2100,y:520}
},

8:{
  platforms:[
    // START PLATFORM
    {x:300,y:450,w:200,h:20},

    // =========================
    // SPLIT PATH (CHOICE POINT)
    // =========================

    // TOP PATH (SAFE but harder jumps)
    {x:500,y:280,w:150,h:20},
    {x:850,y:280,w:150,h:20},
    {x:1100,y:220,w:150,h:20},

    // CONTINUE TOP PATH
    {x:1400,y:260,w:150,h:20},
    {x:1700,y:300,w:150,h:20},

    // FINAL PLATFORM
    {x:1950,y:250,w:100,h:20},
    {x:2200,y:250,w:100,h:20},


    // =========================
    // FAKE GROUND PATH (TRAP)
    // =========================

    // looks easy but leads to spikes trap
    {x:650,y:450,w:250,h:20},
    {x:1000,y:450,w:250,h:20},
    {x:1350,y:450,w:250,h:20},

    // DEAD END WALL (forces fail)
    {x:1600,y:300,w:30,h:400}
  ],

  spikes:[
    // =========================
    // GROUND PATH TRAP
    // =========================
    {x:700,y:550,size:1},
    {x:750,y:550,size:1},
    {x:800,y:550,size:1},
    {x:1050,y:550,size:1},
    {x:1100,y:550,size:1},
    {x:1150,y:550,size:1},
    {x:1400,y:550,size:1},
    {x:1450,y:550,size:1},
    {x:1500,y:550,size:1},

    // DEAD END SPIKES
    {x:1600,y:550,size:1.3},
    {x:1600,y:500,size:1.3},

    // =========================
    // TOP PATH RISK (FAIR)
    // =========================
    {x:850,y:260,size:1},
    {x:1100,y:200,size:1},
    {x:1700,y:280,size:1},

    // FINAL GUARD
    {x:1900,y:550,size:1},
    {x:1950,y:550,size:1},
    {x:2000,y:550,size:1},

    // FINAL TRAP ZONE
    {x:2150,y:550,size:1},
    {x:2200,y:550,size:1},
    {x:2250,y:550,size:1},
    {x:2300,y:550,size:1},
    {x:2350,y:550,size:1},
  ],

  cake:{x:2080,y:540}
},

9:{
  platforms:[

    // START BOX
    {x:300,y:450,w:200,h:20},
    {x:300,y:200,w:30,h:500},

    // CORRIDOR 1
    {x:580,y:450,w:120,h:20},
    {x:650,y:350,w:120,h:20},
    {x:840,y:450,w:120,h:20},

    // WALL
    {x:900,y:320,w:30,h:480},

    // CORRIDOR 2
    {x:1050,y:350,w:120,h:20},
    {x:1200,y:280,w:120,h:20},
    {x:1350,y:350,w:120,h:20},

    // DROP WALL
    {x:1450,y:320,w:30,h:480},

    // =========================
    // NEW FINAL SECTION (FIX)
    // =========================

    // landing platform
    {x:1650,y:400,w:150,h:20},

    // rising steps
    {x:1800,y:330,w:120,h:20},
    {x:1950,y:260,w:120,h:20},
    {x:2100,y:330,w:120,h:20},

    // final platform
    {x:2300,y:300,w:150,h:20}
  ],

  spikes:[

    // corridor pressure
    {x:500,y:550,size:1},
    {x:550,y:550,size:1},
    {x:600,y:550,size:1},

    {x:750,y:550,size:1},
    {x:800,y:550,size:1},

    {x:1050,y:550,size:1},
    {x:1100,y:550,size:1},

    // mid traps
    {x:610,y:330,size:1},
    {x:1160,y:260,size:1},

    // drop zone
    {x:1500,y:550,size:1.2},
    {x:1550,y:550,size:1.2},
    {x:1600,y:550,size:1.2},

    // =========================
    // FINAL SECTION TRAPS
    // =========================

    {x:1700,y:550,size:1},
    {x:1750,y:550,size:1},

    {x:1900,y:550,size:1},
    {x:2000,y:550,size:1},

    // platform traps
    {x:1800,y:310,size:1},
    {x:2100,y:310,size:1},

    // final guard
    {x:2300,y:550,size:1},
    {x:2350,y:550,size:1}
  ],

  // NOW PROPERLY AT END
  cake:{x:2400,y:260}
},

10:{
  platforms:[

    // =========================
    // START BOX (tight control)
    // =========================
    {x:300,y:450,w:150,h:20},
    {x:300,y:200,w:30,h:500},

    // =========================
    // SECTION 1: VERTICAL CLIMB
    // =========================
    {x:500,y:420,w:100,h:20},
    {x:500,y:300,w:100,h:20},
    {x:500,y:190,w:100,h:20},

    // RIGHT WALL (forces climb)
    {x:650,y:320,w:30,h:480},

    // =========================
    // SECTION 2: DROP BAIT
    // =========================
    {x:800,y:450,w:200,h:20}, // looks safe

    // REAL PATH ABOVE
    {x:900,y:320,w:120,h:20},
    {x:1100,y:250,w:120,h:20},

    // BLOCK WALL
    {x:1150,y:320,w:30,h:480},

    // =========================
    // SECTION 3: ZIG-ZAG CORRIDOR
    // =========================
    {x:1300,y:350,w:120,h:20},
    {x:1450,y:280,w:120,h:20},
    {x:1600,y:350,w:120,h:20},

    // =========================
    // SECTION 4: FINAL BOSS ZONE (UPGRADED)
    // =========================

    // entry platform
    {x:1800,y:420,w:130,h:20},

    // tight zig-zag climb
    {x:1920,y:340,w:100,h:20},
    {x:2040,y:420,w:100,h:20},
    {x:2160,y:300,w:100,h:20},

    // small precision step
    {x:2300,y:250,w:100,h:20},

    // final landing before cake
    {x:2450,y:200,w:120,h:20}
  ],

  spikes:[

    // =========================
    // CLIMB PRESSURE
    // =========================
    {x:535,y:400,size:0.8},
    {x:465,y:170,size:0.8},

    // =========================
    // BAIT PUNISHMENT
    // =========================
    {x:900,y:550,size:1.2},
    {x:950,y:550,size:1.2},
    {x:1000,y:550,size:1.2},
    {x:1050,y:550,size:1.2},

    // =========================
    // MID TRAPS
    // =========================
    {x:1060,y:230,size:1},
    {x:1450,y:260,size:1},

    // =========================
    // CORRIDOR FLOOR
    // =========================
    {x:1350,y:550,size:1},
    {x:1500,y:550,size:1},
    {x:1650,y:550,size:1},

    // =========================
    // FINAL BOSS SPIKES (DENSE + PRESSURE)
    // =========================

    // ground punishment
    {x:1850,y:550,size:1},
    {x:1900,y:550,size:1},
    {x:1950,y:550,size:1},
    {x:2000,y:550,size:1},
    {x:2050,y:550,size:1},
    {x:2100,y:550,size:1},

    // mid-air traps (forces clean jumps)
    {x:1950,y:320,size:0.9},
    {x:2080,y:400,size:0.9},
    {x:2200,y:280,size:1},

    // final pressure before cake
    {x:2330,y:230,size:1},
    {x:2480,y:180,size:1.2}
      ],

  cake:{x:2450,y:150}
}

};

// ==========================
// LOAD LEVEL
// ==========================
function loadLevel(levelNumber){

levelCompleted=false;
gameReady=false;

document.getElementById("winScreen").classList.remove("show");
document.getElementById("loseScreen").classList.remove("show");

levelObjects.forEach(obj=>Composite.remove(world,obj));
levelObjects=[];

Body.setPosition(cat,{x:100,y:500});
Body.setVelocity(cat,{x:0,y:0});

const levelWidth = levelWidths[levelNumber] || 1000;

// ==========================
// FIXED GROUND
// ==========================
const ground = Bodies.rectangle(
  levelWidth / 2,
  590,
  levelWidth,
  60,
  { isStatic:true, label:"ground" }
);

Composite.add(world,ground);
levelObjects.push(ground);

// ==========================
// FIXED WALLS + CEILING
// ==========================
const leftWall = Bodies.rectangle(-50, 300, 100, 1000, { isStatic:true });

const rightWall = Bodies.rectangle(
  levelWidth + 50,
  300,
  100,
  1000,
  { isStatic:true }
);

const ceiling = Bodies.rectangle(
  levelWidth / 2,
  -50,
  levelWidth,
  100,
  { isStatic:true }
);

Composite.add(world,leftWall,rightWall,ceiling);
levelObjects.push(leftWall,rightWall,ceiling);

// ==========================
// LEVEL DATA
// ==========================
const levelData=levels[levelNumber]||levels[1];

// PLATFORMS
levelData.platforms.forEach(p=>{
const platform=Bodies.rectangle(p.x,p.y,p.w,p.h,{
  isStatic:true,
  label:"platform",
  render:{
    fillStyle: platformColor,
    strokeStyle: "#00000020",
    lineWidth: 2
  }
});
Composite.add(world,platform);
levelObjects.push(platform);
});

// SPIKES
levelData.spikes.forEach(s=>{
const spike = Bodies.fromVertices(
  s.x,s.y,
  [[{x:0,y:40},{x:20,y:0},{x:40,y:40}]],
  {
    isStatic:true,
    label:"spike",
    render:{
      fillStyle: spikeColor,
      strokeStyle: "#00000030",
      lineWidth: 2
    }
  },
  true
);
Body.scale(spike,s.size||1,s.size||1);
Composite.add(world,spike);
levelObjects.push(spike);
});

// CAKE
cake=Bodies.rectangle(levelData.cake.x,levelData.cake.y,40,40,{
isStatic:true,label:"cake",
render:{sprite:{texture:"images/malloon.gif",xScale:0.25,yScale:0.25}}
});

// hide cake for level 3+
if(levelNumber >= 3){
cake.render.visible = false;
}

Composite.add(world,cake);
levelObjects.push(cake);

setTimeout(()=>{gameReady=true},500);
}

  let platformColor = "#8b5cf6";
  let spikeColor = "#ff4d6d";

//Firebase load level
onAuthStateChanged(auth, async (user) => {

  if(!user) return;

  await loadUserData(user);

  // apply theme
  let bgImage = "images/theme1.png";
  if(selectedTheme === "pink"){
    bgImage = "images/theme2.png";
  }

  // ADD THIS HERE
  if(selectedTheme === "pink"){
    platformColor = "#ec4899";   // soft pink
    spikeColor = "#f43f5e";      // softer red-pink
  }else{
    platformColor = "#7c3aed";   // purple
    spikeColor = "#ef4444";      // red but softer
  }

  render.options.background = bgImage;

  // apply character
  cat.render.sprite.texture = "images/" + selectedCharacter;

  // LOAD LEVEL
  loadLevel(level);

  // ✅ SHOW GAME AFTER EVERYTHING READY
  const container = document.getElementById("gameContainer");
  if(container){
    container.style.opacity = "1";
  }

});

// ==========================
// MOVEMENT
// ==========================
const moveSpeed=0.5;
const jumpPower=-14;

document.addEventListener("keydown",(event)=>{
if(event.key==="ArrowLeft"){keys.left=true;cat.render.sprite.xScale=-0.25;}
if(event.key==="ArrowRight"){keys.right=true;cat.render.sprite.xScale=0.25;}

if(event.key==="ArrowUp"){
Body.setVelocity(cat,{x:cat.velocity.x,y:jumpPower});
if(jumpSound){jumpSound.currentTime=0;jumpSound.play();}
}
});

document.addEventListener("keyup",(event)=>{
if(event.key==="ArrowLeft") keys.left=false;
if(event.key==="ArrowRight") keys.right=false;
});

// ==========================
// GAME LOOP
// ==========================
Events.on(engine,"afterUpdate",function(){

if(levelCompleted) return;

// movement
Body.setVelocity(cat,{x:cat.velocity.x*0.9,y:cat.velocity.y});
if(keys.left){Body.setVelocity(cat,{x:cat.velocity.x-moveSpeed,y:cat.velocity.y});}
if(keys.right){Body.setVelocity(cat,{x:cat.velocity.x+moveSpeed,y:cat.velocity.y});}

// CAMERA
if(level >= 3){

let camX = cat.position.x - 500;

const maxCam = Math.max(0, levelWidths[level] - 1000);

if(camX < 0) camX = 0;
if(camX > maxCam) camX = maxCam;

render.bounds.min.x = camX;
render.bounds.max.x = camX + 1000;

Render.lookAt(render,{
  min:{x:camX,y:0},
  max:{x:camX+1000,y:600}
});

}else{

render.bounds.min.x = 0;
render.bounds.max.x = 1000;

Render.lookAt(render,{
  min:{x:0,y:0},
  max:{x:1000,y:600}
});

if(cat.position.x < 50){
  Body.setPosition(cat,{x:50,y:cat.position.y});
}
if(cat.position.x > 950){
  Body.setPosition(cat,{x:950,y:cat.position.y});
}

}

// show cake later
if(level >= 3){
  const revealPoint = levelWidths[level] * 0.6;

  if(cat.position.x > revealPoint){
    cake.render.visible = true;
  }
}

// vertical limits
if(cat.position.y > 580){
Body.setPosition(cat,{x:cat.position.x,y:580});
}
if(cat.position.y < 50){
Body.setPosition(cat,{x:cat.position.x,y:50});
}

// ==========================
// HARD LIMIT PLAYER INSIDE LEVEL (FIX)
// ==========================
const levelWidth = levelWidths[level] || 1000;

if(level >= 3){

  // LEFT LIMIT
  if(cat.position.x < 40){
    Body.setPosition(cat,{x:40,y:cat.position.y});
  }

  // RIGHT LIMIT (MAIN FIX)
  if(cat.position.x > levelWidth - 40){
    Body.setPosition(cat,{x:levelWidth - 40,y:cat.position.y});
  }

}

});

// ==========================
// COLLISION
// ==========================
Events.on(engine,"collisionStart",(event)=>{

if(!gameReady||levelCompleted) return;

event.pairs.forEach(pair=>{

//Win
if((pair.bodyA.label==="cat"&&pair.bodyB.label==="cake")||
(pair.bodyB.label==="cat"&&pair.bodyA.label==="cake")){
levelCompleted=true;
if(winSound){winSound.play();}

// ==========================
// SAVE PROGRESS (NEW)
// ==========================

saveProgress(level);

document.getElementById("winScreen").classList.add("show");
}

//Lose
if((pair.bodyA.label==="cat"&&pair.bodyB.label==="spike")||
(pair.bodyB.label==="cat"&&pair.bodyA.label==="spike")){
levelCompleted=true;
if(loseSound){loseSound.play();}
document.getElementById("loseScreen").classList.add("show");
}

});

});

// ==========================
// BUTTONS
// ==========================
window.nextLevel = function(){
  window.location.href = "game.html?level=" + (level + 1);
}

window.restartLevel = function(){
  window.location.href = "game.html?level=" + level;
}