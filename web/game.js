// ===================== CONFIG =====================
const API_BASE = window.location.origin + "/api";
const MAX_ROUNDS = 3;

// ===================== STATE =====================
let scorePlayer = 0, scoreAI = 0, roundNum = 0;
let currentFilename = null;
let aiResult = null;
let playerAnswer = null;
let usedImages = [];
let isProcessing = false;

// ===================== SCREENS =====================
const screens = {
  menu:    document.getElementById("screen-menu"),
  loading: document.getElementById("screen-loading"),
  playing: document.getElementById("screen-playing"),
  result:  document.getElementById("screen-result"),
};

function showScreen(name) {
  Object.values(screens).forEach(s => {
    s.classList.remove("active");
    s.setAttribute("aria-hidden", "true");
  });
  screens[name].classList.add("active");
  screens[name].setAttribute("aria-hidden", "false");
}

// ===================== MENU =====================
document.getElementById("btn-start").addEventListener("click", () => {
  roundNum = 0; scorePlayer = 0; scoreAI = 0;
  usedImages = [];
  document.getElementById("menu-score").classList.add("hidden");
  startRound();
});

// ===================== PLAYING =====================
const btnConfirm = document.getElementById("btn-confirm");
const playerInput = document.getElementById("player-input");

btnConfirm.addEventListener("click", confirmAnswer);
playerInput.addEventListener("keydown", e => {
  if (e.key === "Enter") confirmAnswer();
});

function confirmAnswer() {
  if (isProcessing) return;
  
  const val = playerInput.value.trim();
  if (val === "" || isNaN(val)) {
    playerInput.classList.add("input-error");
    playerInput.focus();
    setTimeout(() => playerInput.classList.remove("input-error"), 500);
    return;
  }
  
  isProcessing = true;
  btnConfirm.disabled = true;
  btnConfirm.textContent = "DANG XU LY...";
  
  playerAnswer = parseInt(val, 10);
  calcAndShowResult();
  
  // Reset state after showing result
  setTimeout(() => {
    isProcessing = false;
    btnConfirm.disabled = false;
    btnConfirm.textContent = "XAC NHAN";
  }, 300);
}

// ===================== RESULT =====================
document.getElementById("btn-next").addEventListener("click", () => {
  roundNum++;
  if (roundNum >= MAX_ROUNDS) {
    const el = document.getElementById("menu-score");
    el.textContent = `Kết quả: Bạn ${scorePlayer} - AI ${scoreAI}`;
    el.classList.remove("hidden");
    showScreen("menu");
  } else {
    startRound();
  }
});

// ===================== ROUND LOGIC =====================
function startRound() {
  showScreen("loading");
  document.getElementById("loading-text").textContent = "Đang tải ảnh...";
  document.getElementById("player-input").value = "";
  aiResult = null;
  playerAnswer = null;
  loadRandomImage();
}

async function loadRandomImage() {
  const loadingText = document.getElementById("loading-text");
  const gameImage = document.getElementById("game-image");
  const roundInfo = document.getElementById("round-info");
  
  try {
    let filename;
    let tries = 0;
    do {
      const res = await fetch(`${API_BASE}/random-image`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      filename = data.filename;
      tries++;
    } while (usedImages.includes(filename) && tries < 5);

    usedImages.push(filename);
    currentFilename = filename;

    // Preload image
    const imgUrl = `${API_BASE}/image/${encodeURIComponent(filename)}`;
    await new Promise((resolve, reject) => {
      const tempImg = new Image();
      tempImg.crossOrigin = "anonymous";
      tempImg.onload = resolve;
      tempImg.onerror = reject;
      tempImg.src = imgUrl;
    });
    
    gameImage.src = imgUrl;
    loadingText.textContent = "AI dang phan tich...";

    const res = await fetch(`${API_BASE}/analyze/${encodeURIComponent(filename)}`);
    if (!res.ok) throw new Error(`Analysis failed: ${res.status}`);
    aiResult = await res.json();

    roundInfo.textContent = `Vong ${roundNum + 1}/${MAX_ROUNDS}  |  Diem: Ban ${scorePlayer} - AI ${scoreAI}`;

    showScreen("playing");
    playerInput.value = "";
    playerInput.focus();
  } catch (err) {
    console.error("Load image error:", err);
    loadingText.textContent = "Loi ket noi server!";
    setTimeout(() => {
      showScreen("menu");
    }, 2000);
  }
}

// ===================== TÍNH ĐIỂM & HIỆN KẾT QUẢ =====================
function calcAndShowResult() {
  const correct   = aiResult.correct;   // đáp án đúng từ labels.json
  const aiGuess   = aiResult.total;     // AI đoán
  const playerDiff = Math.abs(playerAnswer - correct);
  const aiDiff     = Math.abs(aiGuess   - correct);

  // Chấm điểm người
  let playerMsg = "";
  if (playerDiff === 0)     { scorePlayer += 10; playerMsg = "+10 🎉"; }
  else if (playerDiff <= 1) { scorePlayer += 5;  playerMsg = "+5 👍"; }
  else                      { playerMsg = "+0 😅"; }

  // Chấm điểm AI thật sự
  let aiMsg = "";
  if (aiDiff === 0)         { scoreAI += 10; aiMsg = "+10 🎉"; }
  else if (aiDiff <= 1)     { scoreAI += 5;  aiMsg = "+5 👍"; }
  else                      { aiMsg = "+0 😅"; }

  // Ve anh annotated
  const canvas = document.getElementById("annotated-canvas");
  const ctx = canvas.getContext("2d");
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const maxW = 480, maxH = 320;
    const scale = Math.min(maxW / img.width, maxH / img.height, 1);
    canvas.width  = img.width  * scale;
    canvas.height = img.height * scale;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  };
  img.onerror = () => {
    console.error("Failed to load annotated image");
    canvas.width = 480;
    canvas.height = 320;
    ctx.fillStyle = "#f0f0f0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#999";
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Khong the tai anh", canvas.width / 2, canvas.height / 2);
  };
  img.src = aiResult.annotated;

  // Card người
  const cardPlayer = document.getElementById("card-player");
  cardPlayer.className = "result-card " + (playerDiff === 0 ? "correct" : playerDiff <= 1 ? "close" : "wrong");

  // Card AI
  const cardAI = document.getElementById("card-ai");
  cardAI.className = "result-card " + (aiDiff === 0 ? "correct" : aiDiff <= 1 ? "close" : "wrong");

  document.getElementById("result-round-info").textContent  = `Vòng ${roundNum + 1}/${MAX_ROUNDS}`;
  document.getElementById("correct-answer").textContent     = `✅ Đáp án đúng: ${correct} con vật`;
  document.getElementById("animal-detail").textContent      = `AI phát hiện — Chó: ${aiResult.dog}  |  Mèo: ${aiResult.cat}`;
  document.getElementById("player-answer-text").textContent = `Trả lời: ${playerAnswer}  ${playerMsg}`;
  document.getElementById("ai-answer-text").textContent     = `Trả lời: ${aiGuess}  ${aiMsg}`;
  document.getElementById("result-message").textContent     = playerDiff === 0 ? "Chính xác!" : playerDiff <= 1 ? "Gần đúng!" : "Sai rồi!";
  document.getElementById("total-score").textContent        = `Tổng điểm: Bạn ${scorePlayer} - AI ${scoreAI}`;
  document.getElementById("btn-next").textContent           = roundNum + 1 < MAX_ROUNDS ? "VÒNG TIẾP THEO" : "VỀ MENU";

  showScreen("result");
}
