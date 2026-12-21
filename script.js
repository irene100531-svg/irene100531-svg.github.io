// 將 audio 欄位改成你的歌曲檔案路徑，answer 填入正確動漫名稱。
// 例如：{ audio: "audio/song-01.mp3", answer: "鬼滅之刃" }
const questionBank = {
  easy: [
    { audio: "", answer: "範例動漫 A", hint: "簡單題目：請替換成自己的歌曲音檔與答案。" }
  ],
  normal: [
    { audio: "", answer: "範例動漫 B", hint: "普通題目：請替換成自己的歌曲音檔與答案。" }
  ],
  hard: [
    { audio: "", answer: "範例動漫 C", hint: "困難題目：請替換成自己的歌曲音檔與答案。" }
  ]
};

const levelSettings = {
  easy: { name: "簡單", seconds: 60 },
  normal: { name: "普通", seconds: 30 },
  hard: { name: "困難", seconds: 10 }
};

let currentLevel = "easy";
let currentQuestionIndex = 0;
let timerInterval = null;
let remainingSeconds = 60;
let answered = false;
let songHasPlayed = false;

const homeScreen = document.querySelector("#home-screen");
const gameScreen = document.querySelector("#game-screen");
const levelLabel = document.querySelector("#level-label");
const questionNumber = document.querySelector("#question-number");
const audioPlayer = document.querySelector("#song-audio");
const audioHint = document.querySelector("#audio-hint");
const playButton = document.querySelector("#play-btn");
const timerDisplay = document.querySelector("#timer");
const timerArea = document.querySelector(".timer-area");
const answerForm = document.querySelector("#answer-form");
const answerInput = document.querySelector("#answer-input");
const feedback = document.querySelector("#feedback");
const nextButton = document.querySelector("#next-btn");

document.querySelectorAll(".difficulty-btn").forEach((button) => {
  button.addEventListener("click", () => {
    currentLevel = button.dataset.level;
    currentQuestionIndex = 0;
    homeScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    levelLabel.textContent = `目前難度：${levelSettings[currentLevel].name}`;
    showQuestion();
  });
});

document.querySelector("#back-btn").addEventListener("click", () => {
  stopTimer();
  audioPlayer.pause();
  gameScreen.classList.add("hidden");
  homeScreen.classList.remove("hidden");
});

function showQuestion() {
  stopTimer();
  const question = questionBank[currentLevel][currentQuestionIndex];

  answered = false;
  songHasPlayed = false;
  remainingSeconds = levelSettings[currentLevel].seconds;

  questionNumber.textContent = `第 ${currentQuestionIndex + 1} 題`;
  timerDisplay.textContent = remainingSeconds;
  timerArea.classList.remove("warning");
  answerInput.value = "";
  answerInput.disabled = false;
  feedback.textContent = "";
  feedback.style.color = "";
  nextButton.classList.add("hidden");

  audioPlayer.pause();
  audioPlayer.removeAttribute("src");
  audioPlayer.load();

  if (question.audio) {
    audioPlayer.src = question.audio;
    playButton.disabled = false;
    playButton.textContent = "▶ 播放歌曲（只能播放一次）";
    audioHint.textContent = "按下播放後，歌曲只能播放一次，倒數計時也會開始。";
  } else {
    playButton.disabled = true;
    playButton.textContent = "尚未設定歌曲音檔";
    audioHint.textContent = question.hint + " 請先在 js/script.js 設定 audio 路徑。";
  }
}

playButton.addEventListener("click", async () => {
  if (songHasPlayed || answered) return;

  songHasPlayed = true;
  playButton.disabled = true;
  playButton.textContent = "歌曲播放中／已使用播放次數";

  startTimer();

  try {
    await audioPlayer.play();
  } catch (error) {
    audioHint.textContent = "音檔無法播放，請檢查音檔路徑與格式。這題的播放機會已使用。";
  }
});

audioPlayer.addEventListener("ended", () => {
  audioHint.textContent = "歌曲播放完畢，請在時間內輸入答案。";
});

function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    remainingSeconds -= 1;
    timerDisplay.textContent = remainingSeconds;

    if (remainingSeconds <= 5) {
      timerArea.classList.add("warning");
    }

    if (remainingSeconds <= 0) {
      finishByTimeout();
    }
  }, 1000);
}

function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function finishByTimeout() {
  stopTimer();
  answered = true;
  audioPlayer.pause();
  answerInput.disabled = true;
  playButton.disabled = true;
  feedback.textContent = `時間到！正確答案是：${questionBank[currentLevel][currentQuestionIndex].answer}`;
  feedback.style.color = "#b3261e";
  nextButton.classList.remove("hidden");
}

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (answered) return;

  // 尚未播放歌曲前不接受作答，避免計時尚未開始。
  if (!songHasPlayed) {
    feedback.textContent = "請先播放歌曲，計時才會開始！";
    feedback.style.color = "#b3261e";
    return;
  }

  stopTimer();
  answered = true;
  audioPlayer.pause();

  const question = questionBank[currentLevel][currentQuestionIndex];
  const userAnswer = answerInput.value.trim();

  if (userAnswer.toLowerCase() === question.answer.toLowerCase()) {
    feedback.textContent = "答對了！太厲害了！";
    feedback.style.color = "green";
  } else {
    feedback.textContent = `再接再厲！正確答案是：${question.answer}`;
    feedback.style.color = "#b3261e";
  }

  answerInput.disabled = true;
  nextButton.classList.remove("hidden");
});

nextButton.addEventListener("click", () => {
  const questions = questionBank[currentLevel];
  currentQuestionIndex = (currentQuestionIndex + 1) % questions.length;
  showQuestion();
});
