// Engine Permainan — Database Mission (Kelompok 5 • PTI 2025A • Tema No. 4)
// Menggunakan data dari data.js

const DEFAULT_TEAM_PRESETS = [
  { name: "Tim 1 (Biru)", color: "#38bdf8", short: "T1", members: "Anggota 1, Anggota 2, Anggota 3" },
  { name: "Tim 2 (Hijau)", color: "#4ade80", short: "T2", members: "Anggota 1, Anggota 2, Anggota 3" },
  { name: "Tim 3 (Kuning)", color: "#facc15", short: "T3", members: "Anggota 1, Anggota 2, Anggota 3" },
  { name: "Tim 4 (Merah)", color: "#f87171", short: "T4", members: "Anggota 1, Anggota 2, Anggota 3" }
];

const PIP_MAP = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

let state = {
  teams: [],
  currentTurn: 0,
  round: 1,
  questionSeconds: 30,
  sessionTotalSeconds: 35 * 60,
  sessionLeftSeconds: 35 * 60,
  sessionPaused: false,
  gameStarted: false,
  gameOver: false,
  decks: { easy: [], medium: [], case: [] },
  missedQuestions: [],
  lastRollOrder: null
};

let questionTimerId = null;
let sessionTimerId = null;
let toastTimerId = null;
let pendingCorrectModulePick = false;
let pendingAdvanceAfterFeedback = false;
let isAnimatingMove = false;
let soundEnabled = true;
let audioCtx = null;

// --- Utility ---
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showToast(msg, duration = 2800) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimerId);
  toastTimerId = setTimeout(() => el.classList.remove("show"), duration);
}

// --- Audio (Web Audio API, lazy init) ---
function playTone(freq, duration = 0.12, type = "sine", vol = 0.11) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Abaikan jika browser memblokir audio
  }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById("soundBtn").textContent = soundEnabled ? "🔊 ON" : "🔇 OFF";
}

// --- Dadu dengan titik (pips) ---
function renderDiceFace(value) {
  const box = document.getElementById("diceBox");
  const pips = PIP_MAP[value];
  if (!pips) {
    box.innerHTML = `<span class="dice-idle">🎲</span>`;
    return;
  }
  let html = `<div class="dice-face" aria-label="Angka dadu ${value}">`;
  for (let i = 0; i < 9; i++) {
    html += pips.includes(i) ? `<span class="pip"></span>` : `<span></span>`;
  }
  html += `</div>`;
  box.innerHTML = html;
}

// --- Manajemen Tumpukan Kartu (Shuffle & Auto-Reshuffle) ---
function resetDecks() {
  state.decks = {
    easy: shuffle(QUESTIONS.easy),
    medium: shuffle(QUESTIONS.medium),
    case: shuffle(QUESTIONS.case)
  };
}

function drawCard(level) {
  if (!state.decks[level] || state.decks[level].length === 0) {
    state.decks[level] = shuffle(QUESTIONS[level]);
    const label = level === "easy" ? "Mudah" : level === "medium" ? "Sedang" : "Kasus";
    addLog(`🔀 Kartu ${label} habis — tumpukan dikocok ulang!`);
    showToast(`Kartu ${label} habis! Tumpukan otomatis dikocok ulang.`);
  }
  return state.decks[level].pop();
}

// --- Setup & Penentuan Urutan Bermain ---
function openSetupModal(allowCancel = false) {
  clearInterval(questionTimerId);
  const modal = document.getElementById("setupModal");
  document.getElementById("winModal").style.display = "none";
  document.getElementById("questionModal").style.display = "none";
  document.getElementById("partModal").style.display = "none";
  document.getElementById("cancelSetupBtn").hidden = !allowCancel || !state.gameStarted || state.gameOver;
  state.lastRollOrder = null;
  document.getElementById("orderRollResults").innerHTML =
    `<span class="muted-sm">Klik tombol di samping agar angka dadu tertinggi bermain lebih dulu, atau langsung mulai sesuai urutan tim.</span>`;
  renderSetupTeams();
  modal.style.display = "flex";
}

function closeSetupModal() {
  document.getElementById("setupModal").style.display = "none";
}

function renderSetupTeams() {
  const count = parseInt(document.getElementById("teamCountSelect").value, 10);
  const list = document.getElementById("setupTeamsList");
  const prevInputs = [...list.querySelectorAll(".setup-team-row")].map(row => ({
    name: row.querySelector(".inp-team-name").value,
    members: row.querySelector(".inp-team-members").value
  }));

  list.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const preset = DEFAULT_TEAM_PRESETS[i];
    const nameVal = prevInputs[i]?.name ?? preset.name;
    const memVal = prevInputs[i]?.members ?? preset.members;
    const row = document.createElement("div");
    row.className = "setup-team-row";
    row.innerHTML = `
      <span class="setup-color-dot" style="background:${preset.color}">${preset.short}</span>
      <input type="text" class="inp-team-name" value="${escapeHtml(nameVal)}" placeholder="Nama tim" maxlength="24" />
      <input type="text" class="inp-team-members" value="${escapeHtml(memVal)}" placeholder="Anggota 1, Anggota 2, ..." />
    `;
    list.appendChild(row);
  }
  state.lastRollOrder = null;
}

function collectSetupTeams() {
  const rows = [...document.querySelectorAll("#setupTeamsList .setup-team-row")];
  return rows.map((row, idx) => {
    const preset = DEFAULT_TEAM_PRESETS[idx];
    const rawName = row.querySelector(".inp-team-name").value.trim() || preset.name;
    const rawMembers = row.querySelector(".inp-team-members").value
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);
    return {
      name: rawName,
      color: preset.color,
      short: preset.short,
      members: rawMembers.length ? rawMembers : ["Anggota 1", "Anggota 2"],
      speakerIdx: 0,
      pos: 0,
      score: 0,
      parts: [],
      correctCount: 0,
      wrongCount: 0
    };
  });
}

function rollTurnOrder() {
  const tempTeams = collectSetupTeams();
  playTone(400, 0.1, "triangle");

  // Lempar dadu unik dengan tie-break otomatis jika ada angka sama
  const rolled = tempTeams.map((t, origIdx) => ({
    origIdx,
    name: t.name,
    color: t.color,
    roll: Math.floor(Math.random() * 6) + 1,
    tieBreaker: Math.random()
  }));

  rolled.sort((a, b) => b.roll - a.roll || b.tieBreaker - a.tieBreaker);
  state.lastRollOrder = rolled.map(r => r.origIdx);

  const resEl = document.getElementById("orderRollResults");
  resEl.innerHTML = rolled
    .map((r, pos) => `
      <span class="order-chip" style="border-color:${r.color}">
        #${pos + 1} ${escapeHtml(r.name)} — 🎲 ${r.roll}
      </span>
    `)
    .join("");
  showToast("Urutan bermain ditentukan dari lemparan dadu tertinggi!");
}

function startFromSetup() {
  const rawTeams = collectSetupTeams();
  const orderedTeams = state.lastRollOrder && state.lastRollOrder.length === rawTeams.length
    ? state.lastRollOrder.map(i => rawTeams[i])
    : rawTeams;

  state.teams = orderedTeams;
  state.questionSeconds = parseInt(document.getElementById("questionTimeSelect").value, 10) || 30;
  const sessionMins = parseInt(document.getElementById("sessionTimeSelect").value, 10) || 0;
  state.sessionTotalSeconds = sessionMins * 60;
  state.sessionLeftSeconds = sessionMins * 60;
  state.sessionPaused = false;

  startNewMatch();
  closeSetupModal();
}

function replaySameTeams() {
  document.getElementById("winModal").style.display = "none";
  state.teams = state.teams.map(t => ({
    ...t,
    pos: 0,
    score: 0,
    parts: [],
    speakerIdx: 0,
    correctCount: 0,
    wrongCount: 0
  }));
  state.sessionLeftSeconds = state.sessionTotalSeconds;
  state.sessionPaused = false;
  startNewMatch();
}

function startNewMatch() {
  clearInterval(questionTimerId);
  clearInterval(sessionTimerId);
  state.currentTurn = 0;
  state.round = 1;
  state.gameStarted = true;
  state.gameOver = false;
  state.missedQuestions = [];
  isAnimatingMove = false;
  pendingCorrectModulePick = false;
  pendingAdvanceAfterFeedback = false;

  resetDecks();
  renderDiceFace(0);
  document.getElementById("logBox").innerHTML = "";
  addLog(`🚀 Permainan dimulai! Urutan pertama: ${state.teams[0].name}.`);
  document.getElementById("rollBtn").disabled = false;

  setupSessionTimer();
  render();
}

// --- Timer Sesi Kelas (Opsional 35 Menit) ---
function setupSessionTimer() {
  const wrap = document.getElementById("sessionTimerWrap");
  clearInterval(sessionTimerId);
  if (state.sessionTotalSeconds <= 0) {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  updateSessionTimerUI();

  sessionTimerId = setInterval(() => {
    if (state.gameOver || state.sessionPaused) return;
    state.sessionLeftSeconds = Math.max(0, state.sessionLeftSeconds - 1);
    updateSessionTimerUI();

    if (state.sessionLeftSeconds === 60) {
      showToast("⏰ Sisa waktu bermain 1 menit lagi!");
      playTone(580, 0.14, "square");
    }
    if (state.sessionLeftSeconds <= 0) {
      clearInterval(sessionTimerId);
      // Jika sedang tidak di modal soal/modul, langsung akhiri; jika sedang di modal, tutup & akhiri
      clearInterval(questionTimerId);
      document.getElementById("questionModal").style.display = "none";
      document.getElementById("partModal").style.display = "none";
      endGame(null, "Waktu bermain telah habis! Pemenang ditentukan dari jumlah modul terbanyak, lalu poin tertinggi.");
    }
  }, 1000);
}

function updateSessionTimerUI() {
  const m = Math.floor(state.sessionLeftSeconds / 60);
  const s = state.sessionLeftSeconds % 60;
  document.getElementById("sessionTimerVal").textContent =
    `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  const wrap = document.getElementById("sessionTimerWrap");
  wrap.classList.toggle("urgent", state.sessionLeftSeconds > 0 && state.sessionLeftSeconds <= 120);
  document.getElementById("pauseSessionBtn").textContent = state.sessionPaused ? "▶️" : "⏸️";
}

function toggleSessionPause() {
  state.sessionPaused = !state.sessionPaused;
  updateSessionTimerUI();
  showToast(state.sessionPaused ? "Timer sesi dijeda." : "Timer sesi dilanjutkan.");
}

// --- Log & Helpers ---
function addLog(msg) {
  const box = document.getElementById("logBox");
  const item = document.createElement("div");
  item.textContent = `• ${msg}`;
  box.prepend(item);
}

function getCurrentSpeaker(team) {
  return team.members[team.speakerIdx % team.members.length] || "Anggota 1";
}

// --- Render Papan 4 Zona Serpentine & Sidebar ---
function render(highlightIdx = -1) {
  const board = document.getElementById("board");
  board.innerHTML = "";

  // Render 4 zona (6 petak per baris, zig-zag)
  ZONES.forEach((zone, rowIdx) => {
    const startIdx = rowIdx * 6;
    const indices = [];
    for (let k = 0; k < 6; k++) indices.push(startIdx + k);
    const reverse = rowIdx % 2 === 1;
    const displayIndices = reverse ? [...indices].reverse() : indices;

    const band = document.createElement("div");
    band.className = "zone-band";
    band.style.setProperty("--zone-color", zone.color);

    const dirText = reverse ? "Arah jalur: Kanan ← Kiri" : "Arah jalur: Kiri → Kanan";
    band.innerHTML = `
      <div class="zone-header">
        <span>${escapeHtml(zone.name)}</span>
        <span class="zone-dir">${dirText}</span>
      </div>
      <div class="zone-row"></div>
    `;

    const rowEl = band.querySelector(".zone-row");
    displayIndices.forEach((tileIdx, visualPos) => {
      const tile = BOARD_TILES[tileIdx];
      let arrow = "";
      if (tileIdx < BOARD_TILES.length - 1) {
        const isRowEnd = (!reverse && visualPos === 5) || (reverse && visualPos === 0);
        if (isRowEnd) arrow = "↓";
        else arrow = reverse ? "←" : "→";
      } else {
        arrow = "🏁";
      }

      const div = document.createElement("div");
      div.className = `tile ${tile.type} ${tileIdx === highlightIdx ? "highlight" : ""}`;
      div.title = `Petak #${tileIdx} — ${tile.note}`;
      div.innerHTML = `
        <div>
          <div class="tile-head">
            <span class="tile-num">#${tileIdx}</span>
            <span class="tile-arrow">${arrow}</span>
          </div>
          <div class="tile-label">${escapeHtml(tile.label)}</div>
          <div class="tile-sub">${escapeHtml(tile.note)}</div>
        </div>
        <div class="pions" id="pions-${tileIdx}"></div>
      `;
      rowEl.appendChild(div);
    });

    board.appendChild(band);
  });

  // Render pion semua tim
  state.teams.forEach((t, idx) => {
    const pBox = document.getElementById(`pions-${t.pos}`);
    if (!pBox) return;
    const dot = document.createElement("span");
    dot.className = `pion ${idx === state.currentTurn && !state.gameOver ? "active-pion" : ""}`;
    dot.style.background = t.color;
    dot.textContent = t.short;
    dot.title = `${t.name} (Petak #${t.pos})`;
    pBox.appendChild(dot);
  });

  // Render sisa kartu di tiap tumpukan
  document.getElementById("deckCounter").innerHTML = `
    <span class="deck-pill easy">Mudah: ${state.decks.easy.length}/${QUESTIONS.easy.length}</span>
    <span class="deck-pill medium">Sedang: ${state.decks.medium.length}/${QUESTIONS.medium.length}</span>
    <span class="deck-pill case">Kasus: ${state.decks.case.length}/${QUESTIONS.case.length}</span>
  `;

  // Panel giliran
  const activeTeam = state.teams[state.currentTurn];
  if (activeTeam) {
    const turnName = document.getElementById("turnName");
    turnName.textContent = activeTeam.name;
    turnName.style.color = activeTeam.color;
    document.getElementById("spokespersonName").textContent = getCurrentSpeaker(activeTeam);
  }
  document.getElementById("turnCountPill").textContent = `Putaran ${state.round}`;

  // Daftar tim & modul
  const list = document.getElementById("teamsList");
  list.innerHTML = "";
  state.teams.forEach((t, i) => {
    const card = document.createElement("div");
    card.className = `team-card ${i === state.currentTurn && !state.gameOver ? "active" : ""}`;
    card.style.borderLeftColor = t.color;

    const badges = COMPONENTS.map(c => {
      const owned = t.parts.includes(c.id);
      return `<span class="badge ${owned ? "owned" : ""}" title="${escapeHtml(c.desc)}">${c.icon} ${escapeHtml(c.short)}</span>`;
    }).join("");

    card.innerHTML = `
      <div class="team-top">
        <strong>${escapeHtml(t.name)}</strong>
        <span class="team-stats">#${t.pos} • ${t.score} pts • ${t.parts.length}/6</span>
      </div>
      <div class="badges">${badges}</div>
    `;
    list.appendChild(card);
  });
}

// --- Mekanika Lempar Dadu & Gerak Pion ---
function rollDice() {
  if (state.gameOver || isAnimatingMove || !state.gameStarted) return;
  isAnimatingMove = true;
  document.getElementById("rollBtn").disabled = true;
  document.getElementById("turnHint").textContent = "Mengocok dadu...";

  const diceBox = document.getElementById("diceBox");
  diceBox.classList.remove("rolling");
  void diceBox.offsetWidth;
  diceBox.classList.add("rolling");
  playTone(300, 0.09, "triangle");

  let ticks = 0;
  const spinInterval = setInterval(() => {
    renderDiceFace(Math.floor(Math.random() * 6) + 1);
    ticks++;
    if (ticks >= 7) {
      clearInterval(spinInterval);
      const roll = Math.floor(Math.random() * 6) + 1;
      renderDiceFace(roll);
      playTone(540, 0.14, "sine");
      const team = state.teams[state.currentTurn];
      document.getElementById("turnHint").textContent = `${team.name} mendapat angka ${roll}!`;
      moveStepByStep(team, roll, 1, () => handleLanding(team));
    }
  }, 65);
}

function moveStepByStep(team, steps, dir, onDone) {
  let moved = 0;
  const stepInterval = setInterval(() => {
    if (
      moved >= steps ||
      (dir > 0 && team.pos >= BOARD_TILES.length - 1) ||
      (dir < 0 && team.pos <= 0)
    ) {
      clearInterval(stepInterval);
      onDone();
      return;
    }
    team.pos += dir;
    moved++;
    playTone(dir > 0 ? 390 + moved * 32 : 290 - moved * 25, 0.075, "sine");
    render(team.pos);
  }, 210);
}

function handleLanding(team) {
  const tile = BOARD_TILES[team.pos];
  addLog(`${team.name} berhenti di petak #${team.pos} (${tile.label}).`);

  if (tile.type === "finish") {
    const reason = team.parts.length >= 6
      ? `${team.name} mencapai petak FINISH dengan 6/6 modul database lengkap!`
      : `${team.name} mencapai FINISH lebih dulu, namun modul belum lengkap (${team.parts.length}/6). Pemenang dihitung dari modul terbanyak lalu poin tertinggi.`;
    endGame(team, reason);
  } else if (tile.type === "upgrade") {
    addLog(`⚡ ${team.name} dapat Optimasi! Maju 2 petak (petak tujuan tidak dijalankan lagi).`);
    showToast(`⚡ Optimasi! ${team.name} maju 2 petak.`);
    playTone(680, 0.16, "triangle");
    setTimeout(() => {
      moveStepByStep(team, 2, 1, () => {
        if (team.pos === BOARD_TILES.length - 1) {
          const reason = team.parts.length >= 6
            ? `${team.name} mencapai petak FINISH lewat Optimasi dengan 6/6 modul lengkap!`
            : `${team.name} mencapai FINISH lewat Optimasi, namun modul belum lengkap. Pemenang dihitung dari modul terbanyak lalu poin.`;
          endGame(team, reason);
        } else {
          nextTurn();
        }
      });
    }, 450);
  } else if (tile.type === "overheat") {
    addLog(`⚠️ ${team.name} terkena Deadlock! Mundur 2 petak (petak tujuan tidak dijalankan lagi).`);
    showToast(`⚠️ Deadlock! ${team.name} mundur 2 petak.`);
    playTone(175, 0.24, "sawtooth");
    setTimeout(() => {
      moveStepByStep(team, 2, -1, () => nextTurn());
    }, 450);
  } else if (["easy", "medium", "case"].includes(tile.type)) {
    openQuestion(tile.type);
  } else {
    nextTurn();
  }
}

// --- Modal Soal, Timer 30s & Feedback Penjelasan ---
function openQuestion(level) {
  const item = drawCard(level);
  const pts = level === "easy" ? 10 : level === "medium" ? 15 : 20;
  const team = state.teams[state.currentTurn];
  const speaker = getCurrentSpeaker(team);

  const badge = document.getElementById("qBadge");
  badge.textContent = level === "easy" ? "MUDAH (+10)" : level === "medium" ? "SEDANG (+15)" : "KASUS (+20)";
  badge.style.background = level === "easy" ? "var(--easy)" : level === "medium" ? "var(--medium)" : "var(--case)";
  badge.style.color = level === "case" ? "#fff" : "#060a14";

  document.getElementById("qCode").textContent = item.code;
  document.getElementById("qTopic").textContent = item.topic;
  document.getElementById("qTeamTurn").textContent = `Giliran: ${team.name}`;
  document.getElementById("qSpokesperson").textContent = `🎤 Juru Jawab: ${speaker}`;
  document.getElementById("qText").textContent = item.q;

  const snippetEl = document.getElementById("qSnippet");
  if (item.snippet) {
    snippetEl.textContent = item.snippet;
    snippetEl.hidden = false;
  } else {
    snippetEl.hidden = true;
  }

  // Sembunyikan feedback lama
  const fb = document.getElementById("qFeedback");
  fb.hidden = true;
  fb.className = "feedback-box";

  // Render opsi jawaban acak dengan huruf A–D
  const optDiv = document.getElementById("qOptions");
  optDiv.innerHTML = "";
  const letters = ["A", "B", "C", "D"];
  const mapped = shuffle(item.o.map((text, idx) => ({ text, correct: idx === item.a })));

  mapped.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "opt-btn";
    btn.dataset.correct = opt.correct ? "1" : "0";
    btn.innerHTML = `<span class="opt-letter">${letters[i]}</span><span>${escapeHtml(opt.text)}</span>`;
    btn.onclick = () => resolveAnswer(btn, opt.correct, pts, item, level, false);
    optDiv.appendChild(btn);
  });

  document.getElementById("questionModal").style.display = "flex";
  render(); // perbarui badge sisa kartu

  let timeLeft = state.questionSeconds;
  const timerEl = document.getElementById("timerDisplay");
  const timerBar = document.getElementById("timerBar");
  timerEl.textContent = `${timeLeft}s`;
  timerEl.classList.remove("danger");
  timerBar.style.width = "100%";

  clearInterval(questionTimerId);
  questionTimerId = setInterval(() => {
    if (state.sessionPaused) return;
    timeLeft--;
    timerEl.textContent = `${timeLeft}s`;
    timerBar.style.width = `${Math.max(0, (timeLeft / state.questionSeconds) * 100)}%`;
    if (timeLeft <= 5 && timeLeft > 0) {
      timerEl.classList.add("danger");
      playTone(620, 0.05, "square", 0.08);
    }
    if (timeLeft <= 0) {
      clearInterval(questionTimerId);
      resolveAnswer(null, false, pts, item, level, true);
    }
  }, 1000);
}

function resolveAnswer(clickedBtn, isCorrect, pts, item, level, timeout) {
  clearInterval(questionTimerId);
  const team = state.teams[state.currentTurn];
  const buttons = [...document.querySelectorAll("#qOptions .opt-btn")];
  buttons.forEach(b => {
    b.disabled = true;
    if (b.dataset.correct === "1") b.classList.add("correct");
  });
  if (clickedBtn && !isCorrect) clickedBtn.classList.add("wrong");

  const fb = document.getElementById("qFeedback");
  const fbTitle = document.getElementById("fbTitle");
  const fbExp = document.getElementById("fbExp");
  const fbNextBtn = document.getElementById("fbNextBtn");

  if (isCorrect) {
    team.score += pts;
    team.correctCount++;
    playTone(720, 0.12, "sine");
    setTimeout(() => playTone(960, 0.2, "sine"), 110);
    addLog(`✅ [${item.code}] ${team.name} BENAR (+${pts} poin)!`);

    const missing = COMPONENTS.filter(c => !team.parts.includes(c.id));
    pendingCorrectModulePick = missing.length > 0;
    pendingAdvanceAfterFeedback = true;

    fb.className = "feedback-box ok";
    fbTitle.textContent = `✅ Benar! +${pts} poin untuk ${team.name}`;
    fbExp.textContent = item.exp;
    fbNextBtn.textContent = missing.length > 0 ? "🎁 Pilih 1 Modul Database" : "➡️ Lanjut ke Tim Berikutnya";
  } else {
    team.wrongCount++;
    playTone(170, 0.25, "sawtooth");
    addLog(`❌ [${item.code}] ${team.name} ${timeout ? "kehabisan waktu" : "SALAH"}. Jawaban: ${item.o[item.a]}.`);

    if (!state.missedQuestions.some(m => m.code === item.code)) {
      state.missedQuestions.push({
        code: item.code,
        level,
        q: item.q,
        answer: item.o[item.a],
        exp: item.exp
      });
    }

    pendingCorrectModulePick = false;
    pendingAdvanceAfterFeedback = true;

    fb.className = "feedback-box bad";
    fbTitle.textContent = timeout
      ? `⏰ Waktu Habis! Jawaban benar: ${item.o[item.a]}`
      : `❌ Kurang tepat! Jawaban benar: ${item.o[item.a]}`;
    fbExp.textContent = `Penjelasan guru: ${item.exp}`;
    fbNextBtn.textContent = "➡️ Lanjut ke Tim Berikutnya";
  }

  fb.hidden = false;
  render();
}

function continueAfterFeedback() {
  if (!pendingAdvanceAfterFeedback) return;
  pendingAdvanceAfterFeedback = false;
  document.getElementById("questionModal").style.display = "none";

  const team = state.teams[state.currentTurn];
  const missing = COMPONENTS.filter(c => !team.parts.includes(c.id));
  if (pendingCorrectModulePick && missing.length > 0) {
    pendingCorrectModulePick = false;
    openPartPicker(missing);
  } else {
    nextTurn();
  }
}

function openPartPicker(missing) {
  const div = document.getElementById("partOptions");
  div.innerHTML = "";
  missing.forEach(part => {
    const btn = document.createElement("button");
    btn.className = "module-btn";
    btn.innerHTML = `
      <span class="module-btn-head">${part.icon} ${escapeHtml(part.name)}</span>
      <span class="module-btn-desc">${escapeHtml(part.desc)}</span>
    `;
    btn.onclick = () => {
      const team = state.teams[state.currentTurn];
      team.parts.push(part.id);
      playTone(620, 0.13, "triangle");
      addLog(`📦 ${team.name} mengambil modul ${part.name} (${team.parts.length}/6).`);
      document.getElementById("partModal").style.display = "none";
      render();
      nextTurn();
    };
    div.appendChild(btn);
  });
  document.getElementById("partModal").style.display = "flex";
}

function nextTurn() {
  // Rotasi juru jawab tim yang baru selesai (Cooperative Learning)
  const prevTeam = state.teams[state.currentTurn];
  if (prevTeam) prevTeam.speakerIdx = (prevTeam.speakerIdx + 1) % prevTeam.members.length;

  state.currentTurn = (state.currentTurn + 1) % state.teams.length;
  if (state.currentTurn === 0) state.round++;

  isAnimatingMove = false;
  document.getElementById("rollBtn").disabled = false;
  document.getElementById("turnHint").textContent = "Lempar dadu untuk melangkah!";
  render();
}

// --- Akhir Permainan & Refleksi ---
function endGame(finisher, reasonText) {
  state.gameOver = true;
  isAnimatingMove = false;
  clearInterval(questionTimerId);
  clearInterval(sessionTimerId);
  document.getElementById("rollBtn").disabled = true;

  const sorted = [...state.teams].sort((a, b) => {
    const aCompleteFinish = finisher === a && a.parts.length >= 6 ? 1 : 0;
    const bCompleteFinish = finisher === b && b.parts.length >= 6 ? 1 : 0;
    if (bCompleteFinish !== aCompleteFinish) return bCompleteFinish - aCompleteFinish;
    if (b.parts.length !== a.parts.length) return b.parts.length - a.parts.length;
    if (b.score !== a.score) return b.score - a.score;
    return b.pos - a.pos;
  });

  const winner = sorted[0];
  addLog(`🏆 Permainan selesai! Pemenang: ${winner.name} (${winner.parts.length}/6 modul, ${winner.score} poin).`);
  document.getElementById("winTitle").textContent = `${winner.name} Menang!`;
  document.getElementById("winDesc").textContent = reasonText;

  const medals = ["🥇", "🥈", "🥉", "4️⃣"];
  document.getElementById("leaderboard").innerHTML = sorted
    .map((t, i) => `
      <div class="lb-row ${i === 0 ? "first" : ""}" style="border-left-color:${t.color}">
        <div class="lb-left">
          <span class="lb-rank">${medals[i] || i + 1}</span>
          <span>${escapeHtml(t.name)}</span>
        </div>
        <div class="lb-right">
          <strong>${t.parts.length}/6 Modul • ${t.score} pts</strong><br />
          <span>Petak #${t.pos} • Benar ${t.correctCount} / Salah ${t.wrongCount}</span>
        </div>
      </div>
    `)
    .join("");

  const reviewWrap = document.getElementById("reviewWrap");
  const reviewList = document.getElementById("reviewList");
  if (state.missedQuestions.length > 0) {
    reviewWrap.hidden = false;
    reviewList.innerHTML = state.missedQuestions
      .map(m => `
        <div class="review-item">
          <strong>[${m.code}]</strong> ${escapeHtml(m.q)}<br />
          <span style="color:#86efac;">Jawaban: ${escapeHtml(m.answer)}</span> — ${escapeHtml(m.exp)}
        </div>
      `)
      .join("");
  } else {
    reviewWrap.hidden = true;
  }

  document.getElementById("winModal").style.display = "flex";
  render();
  launchConfetti();
  playTone(523, 0.14);
  setTimeout(() => playTone(659, 0.14), 130);
  setTimeout(() => playTone(784, 0.28), 260);
}

// --- Modal Panduan, Strategi Pembelajaran UAS & Kunci Jawaban ---
function openGuideModal(tab = "rules") {
  switchGuideTab(tab);
  document.getElementById("guideModal").style.display = "flex";
}

function closeGuideModal() {
  document.getElementById("guideModal").style.display = "none";
}

function switchGuideTab(tab) {
  document.querySelectorAll("#guideModal .tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });

  const el = document.getElementById("guideTabContent");
  if (tab === "rules") {
    el.innerHTML = `
      <h4>1. Profil &amp; Tujuan Pembelajaran</h4>
      <p><strong>Database Mission</strong> adalah board game edukatif Tema No. 4 (Basis Data) untuk <strong>${escapeHtml(GAME_META.targetAudience)}</strong>. Setelah bermain, siswa mampu:</p>
      <ol>
        <li>Mengenali konsep tabel, baris (record), kolom (field), dan tipe data SQL.</li>
        <li>Menjelaskan fungsi Primary Key, Foreign Key, serta jenis relasi pada ERD (1:1, 1:N, M:N).</li>
        <li>Menyusun perintah SQL dasar (SELECT, INSERT, UPDATE, WHERE, ORDER BY, JOIN) dan langkah normalisasi/troubleshooting.</li>
      </ol>

      <h4>2. Alur Giliran Bermain</h4>
      <ol>
        <li>4 tim melempar dadu untuk menentukan urutan bermain (angka tertinggi main dulu).</li>
        <li>Setiap giliran, tim melempar dadu, memindahkan pion mengikuti jalur zig-zag 4 zona, dan menjalankan perintah petak.</li>
        <li>Jika mendapat kartu soal, tim berdiskusi maksimal <strong>30 detik</strong> lalu <strong>juru jawab bergantian</strong> menyampaikan jawaban.</li>
        <li>Kartu yang sudah habis otomatis dikocok ulang.</li>
      </ol>

      <h4>3. Jenis Petak &amp; Sistem Poin</h4>
      <table class="guide-table">
        <thead><tr><th>Petak</th><th>Warna</th><th>Efek &amp; Poin</th></tr></thead>
        <tbody>
          <tr><td>Pertanyaan Mudah</td><td>Hijau</td><td>Ambil kartu Mudah (M-01–M-12) • Benar: <strong>+10 poin</strong> &amp; pilih 1 modul</td></tr>
          <tr><td>Pertanyaan Sedang</td><td>Kuning</td><td>Ambil kartu Sedang (S-01–S-12) • Benar: <strong>+15 poin</strong> &amp; pilih 1 modul</td></tr>
          <tr><td>Studi Kasus</td><td>Merah</td><td>Ambil kartu Kasus (K-01–K-06) • Benar: <strong>+20 poin</strong> &amp; pilih 1 modul</td></tr>
          <tr><td>Optimasi Query/Index</td><td>Biru</td><td>Maju 2 petak (petak tujuan tidak dijalankan lagi)</td></tr>
          <tr><td>Deadlock</td><td>Hitam/Abu</td><td>Mundur 2 petak (petak tujuan tidak dijalankan lagi)</td></tr>
        </tbody>
      </table>
      <p>Jawaban salah/waktu habis tidak mendapat poin maupun modul, lalu guru menjelaskan jawaban benar.</p>

      <h4>4. Ketentuan Kemenangan</h4>
      <p>Permainan berakhir saat satu tim mencapai <strong>FINISH</strong> (angka dadu boleh berlebih) atau saat timer <strong>35 menit</strong> habis. Jika tim di Finish memiliki <strong>6/6 modul lengkap</strong>, tim tersebut menang. Jika belum lengkap atau waktu habis, pemenang adalah tim dengan <strong>modul terbanyak</strong>, lalu <strong>poin tertinggi</strong>.</p>
    `;
  } else if (tab === "strategy") {
    el.innerHTML = `
      <h4>A. Strategi Pembelajaran Kejuruan yang Diterapkan</h4>
      <ul>
        <li><strong>Game-Based Learning (GBL):</strong> Menggunakan papan, dadu, skor, modul, dan umpan balik langsung agar latihan konsep basis data terasa aktif dan kompetitif.</li>
        <li><strong>Cooperative Learning:</strong> Siswa bekerja dalam tim kecil, berdiskusi 30 detik, dan bergantian menjadi <em>juru jawab</em> agar tidak ada siswa yang pasif.</li>
        <li><strong>Problem-Based Learning (PBL):</strong> Kartu Kasus (K-01–K-06) melatih siswa menganalisis error integritas data, anomali redundansi, dan kesalahan query SQL nyata.</li>
      </ul>

      <h4>B. Alasan Pemilihan Strategi</h4>
      <p>Materi basis data memuat banyak istilah teknis (PK/FK, kardinalitas ERD, klausa SQL, normalisasi) yang rawan tertukar jika hanya dihafal. Kombinasi GBL, Cooperative Learning, dan PBL mendorong pengulangan materi secara menyenangkan sekaligus melatih penalaran pemecahan masalah.</p>

      <h4>C. Skenario Penerapan di Kelas SMK (60 Menit)</h4>
      <table class="guide-table">
        <thead><tr><th>Tahap</th><th>Durasi</th><th>Kegiatan Guru &amp; Siswa</th></tr></thead>
        <tbody>
          <tr><td>Pembukaan</td><td>10 menit</td><td>Guru menyampaikan tujuan, membagi 4 tim, menjelaskan aturan, dan lempar dadu penentuan urutan.</td></tr>
          <tr><td>Pelaksanaan Bermain</td><td>35 menit</td><td>Siswa bermain bergiliran (timer 35 menit aktif), guru memfasilitasi &amp; menjelaskan saat jawaban salah.</td></tr>
          <tr><td>Diskusi &amp; Refleksi</td><td>10 menit</td><td>Membahas daftar <em>Soal Sulit</em> yang muncul di layar akhir permainan.</td></tr>
          <tr><td>Kesimpulan</td><td>5 menit</td><td>Siswa merangkum 6 modul basis data, guru menguatkan konsep inti &amp; evaluasi singkat.</td></tr>
        </tbody>
      </table>

      <h4>D. Peran Guru, Siswa &amp; Evaluasi</h4>
      <p>Guru berperan sebagai fasilitator, pemberi umpan balik, dan penilai proses. Penilaian mencakup aspek <strong>pengetahuan</strong> (ketepatan menjawab &amp; kuis akhir) serta <strong>sikap</strong> (kerja sama tim, keaktifan diskusi, dan kedisiplinan bergantian menjadi juru jawab).</p>
    `;
  } else if (tab === "key") {
    el.innerHTML = `
      <div class="key-filter-bar">
        <input id="keySearch" type="text" placeholder="Cari kode (M-01), topik, soal, atau jawaban..." oninput="renderAnswerKeyTable()" />
        <button class="tab-btn active" data-lvl="all" onclick="setKeyLevelFilter(this, 'all')">Semua (30)</button>
        <button class="tab-btn" data-lvl="easy" onclick="setKeyLevelFilter(this, 'easy')">Mudah (12)</button>
        <button class="tab-btn" data-lvl="medium" onclick="setKeyLevelFilter(this, 'medium')">Sedang (12)</button>
        <button class="tab-btn" data-lvl="case" onclick="setKeyLevelFilter(this, 'case')">Kasus (6)</button>
      </div>
      <div id="answerKeyWrap"></div>
    `;
    window._keyLevel = "all";
    renderAnswerKeyTable();
  } else if (tab === "about") {
    const memberRows = GAME_META.members
      .map((m, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(m.name)}</td><td>${escapeHtml(m.npm)}</td></tr>`)
      .join("");
    el.innerHTML = `
      <h4>Identitas Proyek UAS</h4>
      <ul>
        <li><strong>Judul Game:</strong> ${escapeHtml(GAME_META.title)}</li>
        <li><strong>Tema Pilihan:</strong> No. 4 — Database Mission (Basis Data)</li>
        <li><strong>Mata Kuliah:</strong> ${escapeHtml(GAME_META.course)}</li>
        <li><strong>Kelas:</strong> ${escapeHtml(GAME_META.className)}</li>
        <li><strong>Dosen Pengampu:</strong> ${escapeHtml(GAME_META.lecturer)}</li>
      </ul>
      <h4>Daftar Anggota Kelompok 5</h4>
      <table class="guide-table">
        <thead><tr><th>No</th><th>Nama</th><th>NPM</th></tr></thead>
        <tbody>${memberRows}</tbody>
      </table>
      <div class="placeholder-note">
        ⚠️ <strong>Catatan:</strong> Daftar nama &amp; NPM di atas masih berupa placeholder. Silakan ubah bagian <code>GAME_META.members</code> di file <code>data.js</code> sebelum dikumpulkan.
      </div>
    `;
  }
}

function setKeyLevelFilter(btn, lvl) {
  window._keyLevel = lvl;
  btn.parentElement.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderAnswerKeyTable();
}

function renderAnswerKeyTable() {
  const q = (document.getElementById("keySearch")?.value || "").toLowerCase();
  const lvl = window._keyLevel || "all";
  const all = [
    ...QUESTIONS.easy.map(x => ({ ...x, lvl: "easy", label: "Mudah" })),
    ...QUESTIONS.medium.map(x => ({ ...x, lvl: "medium", label: "Sedang" })),
    ...QUESTIONS.case.map(x => ({ ...x, lvl: "case", label: "Kasus" }))
  ];
  const filtered = all.filter(item => {
    if (lvl !== "all" && item.lvl !== lvl) return false;
    if (!q) return true;
    const hay = `${item.code} ${item.topic} ${item.q} ${item.o[item.a]} ${item.exp}`.toLowerCase();
    return hay.includes(q);
  });

  const rows = filtered
    .map(it => `
      <tr>
        <td><strong>${escapeHtml(it.code)}</strong></td>
        <td>${escapeHtml(it.label)}</td>
        <td>${escapeHtml(it.topic)}</td>
        <td>${escapeHtml(it.q)}</td>
        <td><strong style="color:#86efac;">${escapeHtml(it.o[it.a])}</strong><br /><span class="muted-sm">${escapeHtml(it.exp)}</span></td>
      </tr>
    `)
    .join("");

  document.getElementById("answerKeyWrap").innerHTML = `
    <table class="guide-table">
      <thead><tr><th>Kode</th><th>Tingkat</th><th>Topik</th><th>Pertanyaan</th><th>Kunci &amp; Pembahasan</th></tr></thead>
      <tbody>${rows || `<tr><td colspan="5" style="text-align:center;">Tidak ada kartu yang cocok.</td></tr>`}</tbody>
    </table>
  `;
}

// --- Konfeti ---
function launchConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#38bdf8", "#4ade80", "#facc15", "#f87171", "#c084fc", "#f472b6"];
  const pieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    r: Math.random() * 6 + 4,
    c: colors[Math.floor(Math.random() * colors.length)],
    v: Math.random() * 3.2 + 2.2,
    drift: (Math.random() - 0.5) * 1.4
  }));
  let frames = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.r, p.r * 0.7);
      p.y += p.v;
      p.x += p.drift;
    });
    frames++;
    if (frames < 190) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// Tutup modal Panduan dengan tombol Escape
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.getElementById("guideModal").style.display === "flex") {
    closeGuideModal();
  }
});

// Inisialisasi awal: siapkan state default & tampilkan papan di belakang modal setup
(function init() {
  state.teams = DEFAULT_TEAM_PRESETS.map(p => ({
    name: p.name,
    color: p.color,
    short: p.short,
    members: p.members.split(",").map(s => s.trim()),
    speakerIdx: 0,
    pos: 0,
    score: 0,
    parts: [],
    correctCount: 0,
    wrongCount: 0
  }));
  resetDecks();
  render();
  openSetupModal(false);
})();
