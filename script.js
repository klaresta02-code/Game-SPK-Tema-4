const COMPONENTS = ["Tabel", "Primary Key", "Foreign Key", "Relasi (ERD)", "Query SQL", "Normalisasi"];

const BOARD_TILES = [
  { type: "start", label: "START" },
  { type: "easy", label: "Mudah" },
  { type: "easy", label: "Mudah" },
  { type: "upgrade", label: "Optimasi +2" },
  { type: "medium", label: "Sedang" },
  { type: "easy", label: "Mudah" },
  { type: "overheat", label: "Deadlock -2" },
  { type: "medium", label: "Sedang" },
  { type: "case", label: "Kasus" },
  { type: "easy", label: "Mudah" },
  { type: "medium", label: "Sedang" },
  { type: "upgrade", label: "Optimasi +2" },
  { type: "case", label: "Kasus" },
  { type: "easy", label: "Mudah" },
  { type: "medium", label: "Sedang" },
  { type: "overheat", label: "Deadlock -2" },
  { type: "case", label: "Kasus" },
  { type: "medium", label: "Sedang" },
  { type: "easy", label: "Mudah" },
  { type: "medium", label: "Sedang" },
  { type: "case", label: "Kasus" },
  { type: "easy", label: "Mudah" },
  { type: "medium", label: "Sedang" },
  { type: "finish", label: "FINISH" }
];

const QUESTIONS = {
  easy: [
    { q: "Kumpulan data yang terorganisir dan disimpan secara elektronik disebut?", o: ["Basis Data (Database)", "Sistem Operasi", "Jaringan", "Compiler"], a: 0 },
    { q: "Struktur utama dalam database relasional yang terdiri dari baris dan kolom adalah?", o: ["Tabel", "Folder", "Browser", "Slide"], a: 0 },
    { q: "Satu baris data dalam sebuah tabel disebut juga?", o: ["Record / Tuple", "Field / Atribut", "Primary Key", "Index"], a: 0 },
    { q: "Satu kolom dalam tabel yang menyatakan jenis data disebut?", o: ["Field / Atribut", "Record", "Schema", "Query"], a: 0 },
    { q: "Perintah SQL untuk menampilkan data dari tabel adalah?", o: ["SELECT", "DELETE", "INSERT", "UPDATE"], a: 0 },
    { q: "Perintah SQL untuk menambahkan data baru ke tabel adalah?", o: ["INSERT", "SELECT", "DROP", "ALTER"], a: 0 },
    { q: "Software pengelola basis data seperti MySQL disebut?", o: ["DBMS", "IDE", "OS", "CMS"], a: 0 },
    { q: "Tipe data yang cocok untuk menyimpan nama siswa adalah?", o: ["VARCHAR", "INT", "BOOLEAN", "DATE"], a: 0 }
  ],
  medium: [
    { q: "Kunci unik yang mengidentifikasi setiap baris dalam satu tabel disebut?", o: ["Primary Key", "Foreign Key", "Secondary Key", "Unique Key"], a: 0 },
    { q: "Kunci yang menghubungkan satu tabel dengan Primary Key di tabel lain adalah?", o: ["Foreign Key", "Primary Key", "Auto Increment", "Constraint"], a: 0 },
    { q: "Perintah SQL untuk mengubah data yang sudah ada di tabel adalah?", o: ["UPDATE", "INSERT", "CREATE", "SHOW"], a: 0 },
    { q: "Perintah SQL untuk menghapus seluruh struktur tabel secara permanen adalah?", o: ["DROP TABLE", "DELETE FROM", "TRUNCATE ROW", "REMOVE"], a: 0 },
    { q: "Relasi antara 'Siswa' dan 'Kelas' (banyak siswa di satu kelas) adalah?", o: ["Many-to-One (N:1)", "One-to-One (1:1)", "Many-to-Many (M:N)", "Self Join"], a: 0 },
    { q: "Diagram yang menggambarkan hubungan antar entitas dalam basis data disebut?", o: ["ERD", "Flowchart", "Use Case", "Topologi"], a: 0 },
    { q: "Klausa SQL untuk memfilter hasil pencarian data adalah?", o: ["WHERE", "ORDER BY", "GROUP BY", "JOIN"], a: 0 },
    { q: "Proses merapikan struktur tabel untuk mengurangi duplikasi data disebut?", o: ["Normalisasi", "Enkripsi", "Backup", "Hashing"], a: 0 }
  ],
  case: [
    { q: "Kasus: Dua siswa memiliki NIS sama dan menyebabkan error. Kolom NIS seharusnya diberi aturan apa?", o: ["PRIMARY KEY", "NULL", "DEFAULT", "TEXT"], a: 0 },
    { q: "Kasus: Kamu ingin menampilkan data siswa hanya dari kelas 'X TJKT'. Klausa apa yang wajib dipakai?", o: ["WHERE kelas = 'X TJKT'", "ORDER BY kelas", "DROP kelas", "INSERT kelas"], a: 0 },
    { q: "Kasus: Ada data nilai di tabel Nilai tapi ID siswanya tidak ada di tabel Siswa. Fitur apa yang harus dipasang?", o: ["Foreign Key Constraint", "Auto Increment", "Varchar", "Backup"], a: 0 },
    { q: "Kasus: Data alamat sekolah berulang-ulang di setiap baris transaksi. Solusi desain database terbaik adalah?", o: ["Normalisasi (pisah ke tabel sendiri)", "Hapus semua transaksi", "Ubah jadi tipe INT", "Biarkan saja"], a: 0 }
  ]
};

let teams = [];
let currentTurn = 0;
let timerId = null;
let gameOver = false;
let soundEnabled = true;

// Efek suara sederhana via Web Audio API (tanpa file mp3 eksternal)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, duration = 0.12, type = "sine") {
  if (!soundEnabled) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById("soundBtn").textContent = soundEnabled ? "🔊 Suara: ON" : "🔇 Suara: OFF";
}

function initGame() {
  teams = [
    { name: "Tim 1 (Biru)", color: "#38bdf8", pos: 0, score: 0, parts: [] },
    { name: "Tim 2 (Hijau)", color: "#4ade80", pos: 0, score: 0, parts: [] },
    { name: "Tim 3 (Kuning)", color: "#facc15", pos: 0, score: 0, parts: [] },
    { name: "Tim 4 (Merah)", color: "#f87171", pos: 0, score: 0, parts: [] }
  ];
  currentTurn = 0;
  gameOver = false;
  document.getElementById("logBox").innerHTML = "<div>Permainan siap! Lempar dadu untuk Tim 1.</div>";
  document.getElementById("diceBox").textContent = "🎲";
  document.getElementById("rollBtn").disabled = false;
  render();
}

function addLog(msg) {
  const box = document.getElementById("logBox");
  box.innerHTML = `<div>• ${msg}</div>` + box.innerHTML;
}

function render(highlightIdx = -1) {
  const board = document.getElementById("board");
  board.innerHTML = "";
  BOARD_TILES.forEach((tile, idx) => {
    const div = document.createElement("div");
    div.className = `tile ${tile.type} ${idx === highlightIdx ? "highlight" : ""}`;
    div.innerHTML = `
      <div>
        <div class="tile-num">#${idx}</div>
        <div class="tile-label">${tile.label}</div>
      </div>
      <div class="pions" id="pions-${idx}"></div>
    `;
    board.appendChild(div);
  });

  teams.forEach(t => {
    const pBox = document.getElementById(`pions-${t.pos}`);
    if (pBox) {
      const dot = document.createElement("span");
      dot.className = "pion";
      dot.style.background = t.color;
      dot.title = t.name;
      pBox.appendChild(dot);
    }
  });

  const turnName = document.getElementById("turnName");
  turnName.textContent = teams[currentTurn].name;
  turnName.style.color = teams[currentTurn].color;

  const list = document.getElementById("teamsList");
  list.innerHTML = "";
  teams.forEach((t, i) => {
    const card = document.createElement("div");
    card.className = `team-card ${i === currentTurn ? "active" : ""}`;
    card.style.borderLeftColor = t.color;
    const badges = COMPONENTS.map(c => `<span class="badge ${t.parts.includes(c) ? "owned" : ""}">${c}</span>`).join("");
    card.innerHTML = `
      <div class="team-top">
        <strong>${t.name}</strong>
        <span>${t.score} pts • ${t.parts.length}/6</span>
      </div>
      <div class="badges">${badges}</div>
    `;
    list.appendChild(card);
  });
}

function rollDice() {
  if (gameOver) return;
  const rollBtn = document.getElementById("rollBtn");
  const diceBox = document.getElementById("diceBox");
  rollBtn.disabled = true;

  diceBox.classList.remove("rolling");
  void diceBox.offsetWidth; // trigger reflow animasi
  diceBox.classList.add("rolling");
  playTone(320, 0.1, "triangle");

  let ticks = 0;
  const spinInterval = setInterval(() => {
    diceBox.textContent = Math.floor(Math.random() * 6) + 1;
    ticks++;
    if (ticks >= 7) {
      clearInterval(spinInterval);
      const roll = Math.floor(Math.random() * 6) + 1;
      diceBox.textContent = roll;
      playTone(520, 0.14, "sine");
      moveStepByStep(teams[currentTurn], roll);
    }
  }, 70);
}

// Animasi pion bergerak satu per satu
function moveStepByStep(team, steps) {
  let moved = 0;
  const stepInterval = setInterval(() => {
    if (moved >= steps || team.pos >= BOARD_TILES.length - 1) {
      clearInterval(stepInterval);
      handleLanding(team);
      return;
    }
    team.pos++;
    moved++;
    playTone(400 + moved * 30, 0.08, "sine");
    render(team.pos);
  }, 240);
}

function handleLanding(team) {
  const tile = BOARD_TILES[team.pos];
  addLog(`${team.name} berhenti di petak #${team.pos} (${tile.label}).`);

  if (tile.type === "finish") {
    endGame(team);
  } else if (tile.type === "upgrade") {
    addLog(`⚡ ${team.name} dapat Optimasi! Maju 2 petak.`);
    setTimeout(() => {
      team.pos = Math.min(team.pos + 2, BOARD_TILES.length - 1);
      playTone(680, 0.18, "triangle");
      render(team.pos);
      if (team.pos === BOARD_TILES.length - 1) endGame(team);
      else nextTurn();
    }, 450);
  } else if (tile.type === "overheat") {
    addLog(`⚠️ ${team.name} kena Deadlock! Mundur 2 petak.`);
    setTimeout(() => {
      team.pos = Math.max(team.pos - 2, 0);
      playTone(180, 0.25, "sawtooth");
      render(team.pos);
      nextTurn();
    }, 450);
  } else if (["easy", "medium", "case"].includes(tile.type)) {
    openQuestion(tile.type);
  } else {
    nextTurn();
  }
}

function openQuestion(level) {
  const pool = QUESTIONS[level];
  const item = pool[Math.floor(Math.random() * pool.length)];
  const pts = level === "easy" ? 10 : level === "medium" ? 15 : 20;

  const badge = document.getElementById("qBadge");
  badge.textContent = level === "easy" ? "MUDAH (+10)" : level === "medium" ? "SEDANG (+15)" : "KASUS (+20)";
  badge.style.background = level === "easy" ? "var(--easy)" : level === "medium" ? "var(--medium)" : "var(--case)";

  document.getElementById("qText").textContent = item.q;
  const optDiv = document.getElementById("qOptions");
  optDiv.innerHTML = "";

  // Acak urutan pilihan jawaban
  const mapped = item.o.map((text, idx) => ({ text, correct: idx === item.a }));
  mapped.sort(() => Math.random() - 0.5);

  mapped.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "opt-btn";
    btn.textContent = opt.text;
    btn.onclick = () => answerQuestion(opt.correct, pts);
    optDiv.appendChild(btn);
  });

  document.getElementById("questionModal").style.display = "flex";

  let timeLeft = 30;
  const timerBar = document.getElementById("timerBar");
  document.getElementById("timerDisplay").textContent = `${timeLeft}s`;
  timerBar.style.width = "100%";

  timerId = setInterval(() => {
    timeLeft--;
    document.getElementById("timerDisplay").textContent = `${timeLeft}s`;
    timerBar.style.width = `${(timeLeft / 30) * 100}%`;
    if (timeLeft <= 5 && timeLeft > 0) playTone(600, 0.05, "square");
    if (timeLeft <= 0) {
      clearInterval(timerId);
      answerQuestion(false, pts, true);
    }
  }, 1000);
}

function answerQuestion(isCorrect, pts, timeout = false) {
  clearInterval(timerId);
  document.getElementById("questionModal").style.display = "none";
  const team = teams[currentTurn];

  if (isCorrect) {
    team.score += pts;
    playTone(740, 0.14, "sine");
    setTimeout(() => playTone(980, 0.2, "sine"), 100);
    addLog(`✅ ${team.name} menjawab BENAR (+${pts} poin)!`);
    const missing = COMPONENTS.filter(c => !team.parts.includes(c));
    if (missing.length > 0) openPartPicker(missing);
    else { render(); nextTurn(); }
  } else {
    playTone(170, 0.25, "sawtooth");
    addLog(`❌ ${team.name} ${timeout ? "kehabisan waktu" : "menjawab SALAH"}.`);
    nextTurn();
  }
}

function openPartPicker(missing) {
  const div = document.getElementById("partOptions");
  div.innerHTML = "";
  missing.forEach(part => {
    const btn = document.createElement("button");
    btn.className = "opt-btn";
    btn.textContent = `+ Ambil Modul: ${part}`;
    btn.onclick = () => {
      teams[currentTurn].parts.push(part);
      playTone(620, 0.12, "triangle");
      addLog(`📦 ${teams[currentTurn].name} dapat modul ${part}.`);
      document.getElementById("partModal").style.display = "none";
      render();
      nextTurn();
    };
    div.appendChild(btn);
  });
  document.getElementById("partModal").style.display = "flex";
}

function nextTurn() {
  currentTurn = (currentTurn + 1) % teams.length;
  document.getElementById("rollBtn").disabled = false;
  render();
}

function endGame(finisher) {
  gameOver = true;
  document.getElementById("rollBtn").disabled = true;
  let winner = finisher;
  if (finisher.parts.length < 6) {
    const sorted = [...teams].sort((a, b) => b.parts.length - a.parts.length || b.score - a.score);
    winner = sorted[0];
  }
  addLog(`🏆 Pemenang: ${winner.name} (${winner.parts.length}/6 modul, ${winner.score} poin).`);
  document.getElementById("winTitle").textContent = `🏆 ${winner.name} Menang!`;
  document.getElementById("winDesc").textContent = `Berhasil mengumpulkan ${winner.parts.length}/6 modul database dengan total ${winner.score} poin.`;
  document.getElementById("winModal").style.display = "flex";
  launchConfetti();
  playTone(523, 0.15);
  setTimeout(() => playTone(659, 0.15), 140);
  setTimeout(() => playTone(784, 0.3), 280);
}

function resetGame() {
  clearInterval(timerId);
  document.getElementById("questionModal").style.display = "none";
  document.getElementById("partModal").style.display = "none";
  document.getElementById("winModal").style.display = "none";
  initGame();
}

// Efek Konfeti sederhana
function launchConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const pieces = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    r: Math.random() * 6 + 4,
    c: ["#38bdf8", "#4ade80", "#facc15", "#f87171", "#c084fc"][Math.floor(Math.random() * 5)],
    v: Math.random() * 3 + 2
  }));
  let frames = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.r, p.r);
      p.y += p.v;
    });
    frames++;
    if (frames < 180) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

initGame();
