const cat = document.getElementById("cat");
const popSound = document.getElementById("popSound");
const speedEl = document.getElementById("speed");
const bestEl = document.getElementById("best");
const comboEl = document.getElementById("combo");
const bigCounter = document.getElementById("big-counter");

let total = 0;
let combo = 0;
let clicks = 0;
let multiplier = 1;
let rage = false;
let timer = null;
let gameActive = false;
let lastSoundTime = 0;
const SOUND_DELAY = 80; // milliseconds - ลดมาจาก 150ms

let bestSpeed = Number(localStorage.getItem("bestSpeed")) || 0;
bestEl.textContent = bestSpeed;

/* POP */
function pop() {
  // ห้ามกดตอนกำลังนับถอยหลัง
  if (document.getElementById("countdownDisplay").classList.contains("show")) {
    return;
  }
  
  total += multiplier;
  combo++;
  clicks++;

  // sound - เล่นด้วย delay ที่สั้น
  const now = Date.now();
  if (now - lastSoundTime > SOUND_DELAY) {
    lastSoundTime = now;
    if (popSound) {
      popSound.currentTime = 0;
      popSound.play().catch(e => console.log("Audio play error:", e));
    }
  }

  // image
  cat.src = "assets/mink2.png";
  setTimeout(() => cat.src = "assets/mink1.png", 80);

  // big counter
  bigCounter.textContent = total;
  bigCounter.classList.add("bump");
  setTimeout(() => bigCounter.classList.remove("bump"), 80);

  if (combo >= 20 && !rage) activateRage();
  updateUI();
}

/* EVENTS */
cat.addEventListener("click", pop);

// Touch support for mobile
cat.addEventListener("touchstart", (e) => {
  e.preventDefault();
  pop();
}, { passive: false });

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    pop();
  }
});

// Pop button event
const popButton = document.querySelector(".pop-button");
if (popButton) {
  popButton.addEventListener("click", pop);
}

/* UI */
function updateUI() {
  comboEl.textContent = combo;
}

/* SPEED */
setInterval(() => {
  speedEl.textContent = clicks;

  if (clicks > bestSpeed) {
    bestSpeed = clicks;
    bestEl.textContent = bestSpeed;
    localStorage.setItem("bestSpeed", bestSpeed);
  }

  clicks = 0;
}, 1000);

/* RAGE MODE */
function activateRage() {
  rage = true;
  multiplier = 2;
  cat.classList.add("rage");

  setTimeout(() => {
    rage = false;
    multiplier = 1;
    cat.classList.remove("rage");
  }, 5000);
}

/* Toggle Time Menu */
function toggleTimeMenu() {
  const modal = document.getElementById("timeModal");
  modal.classList.toggle("show");
  modal.classList.toggle("hidden");
}

// Close modal when clicking outside
const timeModal = document.getElementById("timeModal");
if (timeModal) {
  timeModal.addEventListener("click", (e) => {
    if (e.target.id === "timeModal") {
      toggleTimeMenu();
    }
  });
}

/* TIME ATTACK */
function startTimeAttack(sec) {
  clearTimeout(timer);
  total = 0;
  combo = 0;
  bigCounter.textContent = 0;
  gameActive = false;
  
  // เปลี่ยนสไตล์พื้นหลัง
  document.body.classList.add("time-attack-active");
  
  // ปิด modal
  toggleTimeMenu();
  
  updateUI();

  const countdownDisplay = document.getElementById("countdownDisplay");
  const countdownNumber = document.getElementById("countdownNumber");
  
  countdownDisplay.classList.add("show");
  
  // นับ 3, 2, 1, GO
  const sequence = ["3", "2", "1"];
  let index = 0;
  
  function showNumber() {
    if (index < sequence.length) {
      countdownNumber.textContent = sequence[index];
      countdownNumber.classList.remove("go");
      countdownNumber.style.animation = "none";
      
      // force reflow to restart animation
      void countdownNumber.offsetWidth;
      countdownNumber.style.animation = "countdownPop 0.5s ease-out forwards";
      
      index++;
      setTimeout(showNumber, 500);
    } else {
      // แสดง GO!
      countdownNumber.textContent = "GO!";
      countdownNumber.classList.add("go");
      countdownNumber.style.animation = "none";
      
      setTimeout(() => {
        countdownDisplay.classList.remove("show");
        gameActive = true;
        
        // เริ่มจับเวลาจริง
        timer = setTimeout(() => {
          gameActive = false;
          document.body.classList.remove("time-attack-active");
          alert(`⏱ Time Up!\nScore: ${total}`);
        }, sec * 1000);
      }, 500);
    }
  }
  
  showNumber();
}