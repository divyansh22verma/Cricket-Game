const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const stadiumEl = document.querySelector(".stadium");

const ui = {
  team: document.querySelector("#teamSelect"),
  player: document.querySelector("#playerSelect"),
  opponent: document.querySelector("#opponentSelect"),
  overs: document.querySelector("#oversSelect"),
  difficulty: document.querySelector("#difficultySelect"),
  start: document.querySelector("#startButton"),
  teamCode: document.querySelector("#teamCodeValue"),
  opponentCode: document.querySelector("#opponentCodeValue"),
  score: document.querySelector("#scoreValue"),
  match: document.querySelector("#matchValue"),
  balls: document.querySelector("#ballsValue"),
  target: document.querySelector("#targetValue"),
  difficultyValue: document.querySelector("#difficultyValue"),
  playerName: document.querySelector("#playerNameValue"),
  bowlerName: document.querySelector("#bowlerNameValue"),
  shot: document.querySelector("#shotValue"),
  timing: document.querySelector("#timingValue"),
  lastBall: document.querySelector("#lastBallValue"),
  crr: document.querySelector("#crrValue"),
  rrr: document.querySelector("#rrrValue"),
  batterStats: document.querySelector("#batterStatsValue"),
  pressureFill: document.querySelector("#pressureFill"),
  pressure: document.querySelector("#pressureValue"),
  overBreakdown: document.querySelector("#overBreakdownValue"),
  fullscreen: document.querySelector("#fullscreenButton"),
};

const W = canvas.width;
const H = canvas.height;
const pitch = { x: W / 2 - 78, y: 146, w: 156, h: 352 };
const striker = { x: W / 2, y: pitch.y + pitch.h - 22 };
const bowlerMark = { x: W / 2, y: pitch.y + 24 };

const teams = [
  { name: "India", code: "IND", primary: "#1769ff", secondary: "#ff8a00", players: ["Suryakumar Yadav", "Abhishek Sharma", "Sanju Samson", "Ishan Kishan", "Hardik Pandya", "Rinku Singh"] },
  { name: "Australia", code: "AUS", primary: "#f9c80e", secondary: "#166534", players: ["Mitchell Marsh", "Travis Head", "Glenn Maxwell", "Marcus Stoinis", "Josh Inglis", "Steve Smith"] },
  { name: "Pakistan", code: "PAK", primary: "#0b6b3a", secondary: "#d7ff64", players: ["Salman Agha", "Babar Azam", "Fakhar Zaman", "Saim Ayub", "Shadab Khan", "Shaheen Afridi"] },
  { name: "England", code: "ENG", primary: "#d71920", secondary: "#1c3f95", players: ["Harry Brook", "Jos Buttler", "Phil Salt", "Ben Duckett", "Sam Curran", "Will Jacks"] },
  { name: "South Africa", code: "SA", primary: "#137a3a", secondary: "#f4c430", players: ["Aiden Markram", "Quinton de Kock", "David Miller", "Tristan Stubbs", "Kagiso Rabada", "Marco Jansen"] },
  { name: "New Zealand", code: "NZ", primary: "#111827", secondary: "#d1d5db", players: ["Mitchell Santner", "Finn Allen", "Devon Conway", "Rachin Ravindra", "Glenn Phillips", "Daryl Mitchell"] },
  { name: "Sri Lanka", code: "SL", primary: "#243c8f", secondary: "#f5b70a", players: ["Dasun Shanaka", "Pathum Nissanka", "Kusal Mendis", "Charith Asalanka", "Maheesh Theekshana", "Matheesha Pathirana"] },
  { name: "West Indies", code: "WI", primary: "#7f1734", secondary: "#ffd166", players: ["Shai Hope", "Shimron Hetmyer", "Brandon King", "Rovman Powell", "Jason Holder", "Romario Shepherd"] },
];

const difficulties = {
  rookie: { label: "Rookie", rpo: 7.2, wickets: 10, speed: 0.92, timing: 1.2, risk: 0.75, field: 0.75 },
  pro: { label: "Pro", rpo: 9.2, wickets: 7, speed: 1, timing: 1, risk: 1, field: 1 },
  worldClass: { label: "World Class", rpo: 11.2, wickets: 5, speed: 1.12, timing: 0.84, risk: 1.22, field: 1.2 },
  legend: { label: "Legend", rpo: 13.2, wickets: 3, speed: 1.24, timing: 0.68, risk: 1.5, field: 1.42 },
};

const deliveries = [
  { name: "140k thunderbolt", speed: 1.22, length: "good", line: "middle", risk: 0.18 },
  { name: "Toe-crushing yorker", speed: 1.32, length: "yorker", line: "middle", risk: 0.26 },
  { name: "Back-of-hand slower ball", speed: 0.78, length: "full", line: "off", risk: 0.13 },
  { name: "Rib-cage bouncer", speed: 1.18, length: "short", line: "leg", risk: 0.22 },
  { name: "Wide channel cutter", speed: 0.96, length: "good", line: "off", risk: 0.17 },
];

const baseFielders = [
  { role: "deep midwicket", x: 198, y: 230 },
  { role: "cover", x: 882, y: 238 },
  { role: "fine leg", x: 276, y: 520 },
  { role: "third man", x: 808, y: 512 },
  { role: "long on", x: 436, y: 164 },
  { role: "long off", x: 644, y: 164 },
  { role: "keeper", x: 552, y: 558 },
];

const pitchWearMarks = Array.from({ length: 18 }, (_, index) => {
  const seed = Math.sin(index * 31.7) * 10000;
  const frac = seed - Math.floor(seed);
  const seed2 = Math.sin(index * 17.3 + 4.2) * 10000;
  const frac2 = seed2 - Math.floor(seed2);
  return {
    x: 28 + frac * 100,
    y: 92 + frac2 * 204,
    rx: 9 + ((index * 7) % 22),
    ry: 3 + ((index * 5) % 9),
    rot: (index * 0.67) % Math.PI,
    alpha: 0.052 + (index % 4) * 0.018,
  };
});

const crowdDots = Array.from({ length: 420 }, (_, index) => {
  const lane = index % 7;
  const perSide = 210;
  const ratio = (index % perSide) / (perSide - 1);
  const side = index < perSide ? -1 : 1;
  const arcRatio = side < 0 ? 1.02 + ratio * 0.47 : 1.51 + ratio * 0.47;
  return {
    angle: Math.PI * arcRatio,
    rx: 574 - lane * 24,
    ry: 370 - lane * 19,
    phase: index * 0.47,
    size: 2.4 + (index % 4) * 0.75,
    lane,
  };
});

const adBoards = [
  { text: "CRICKET CLASH", x: 248, y: 166, w: 150, team: "batting" },
  { text: "POWERPLAY", x: 420, y: 135, w: 130, team: "neutral" },
  { text: "WORLD T20", x: 574, y: 135, w: 130, team: "neutral" },
  { text: "CHASE LIVE", x: 730, y: 166, w: 150, team: "bowling" },
];

const state = {
  phase: "menu",
  batting: teams[0],
  bowling: teams[1],
  player: teams[0].players[0],
  strikerIndex: 0,
  currentBowler: teams[1].players[0],
  currentBowlerIndex: 0,
  overs: 3,
  difficultyKey: "pro",
  target: 28,
  score: 0,
  wickets: 0,
  wicketsAllowed: 7,
  ballsTotal: 18,
  ballsLeft: 18,
  shot: "balanced",
  shotSide: "straight",
  delivery: null,
  ballProgress: 0,
  swing: null,
  pending: null,
  flight: null,
  message: "Set your match and start",
  subMessage: "Broadcast chase mode",
  lastBall: "--",
  strip: [],
  overHistory: [],
  batterRuns: 0,
  batterBalls: 0,
  confidence: 0.58,
  shake: 0,
  glow: 0,
  celebration: 0,
  flash: 0,
  scorePulse: 0,
  vignette: 0.18,
  crowdEnergy: 0.38,
  adTicker: 0,
  camera: { zoom: 1, targetZoom: 1, x: W / 2, y: H / 2, targetX: W / 2, targetY: H / 2, timer: 0 },
  cinematic: null,
  trophyReveal: 0,
  bowlerStride: 0,
  floatingTexts: [],
  particles: [],
  fielders: baseFielders.map((fielder) => ({ ...fielder, homeX: fielder.x, homeY: fielder.y, vx: 0, vy: 0, intent: "hold" })),
};

let lastTime = performance.now();
let betweenTimer = 0;
let audioContext = null;
let masterGain = null;

function initSelectors() {
  teams.forEach((team, index) => {
    ui.team.add(new Option(team.name, String(index)));
    ui.opponent.add(new Option(team.name, String(index)));
  });
  ui.opponent.value = "1";
  syncPlayerSelect();
  ui.team.addEventListener("change", () => {
    if (ui.team.value === ui.opponent.value) ui.opponent.value = String((Number(ui.team.value) + 1) % teams.length);
    syncPlayerSelect();
    syncPreview();
  });
  ui.opponent.addEventListener("change", () => {
    if (ui.team.value === ui.opponent.value) ui.opponent.value = String((Number(ui.opponent.value) + 1) % teams.length);
    syncPreview();
  });
  ui.player.addEventListener("change", syncPreview);
  ui.overs.addEventListener("change", syncPreview);
  ui.difficulty.addEventListener("change", syncPreview);
  syncPreview();
}

function syncPlayerSelect() {
  const team = teams[Number(ui.team.value || 0)];
  ui.player.innerHTML = "";
  team.players.forEach((player) => ui.player.add(new Option(player, player)));
}

function syncPreview() {
  state.batting = teams[Number(ui.team.value || 0)];
  state.bowling = teams[Number(ui.opponent.value || 1)];
  state.player = ui.player.value || state.batting.players[0];
  state.strikerIndex = Math.max(0, state.batting.players.indexOf(state.player));
  state.currentBowler = state.bowling.players[state.currentBowlerIndex % state.bowling.players.length] || state.bowling.players[0];
  state.overs = Number(ui.overs.value || 3);
  state.difficultyKey = ui.difficulty.value;
  const difficulty = getDifficulty();
  state.ballsTotal = state.overs * 6;
  state.wicketsAllowed = difficulty.wickets;
  state.target = estimateTarget(state.overs, difficulty);
  document.documentElement.style.setProperty("--team-a", state.batting.primary);
  document.documentElement.style.setProperty("--team-b", state.bowling.primary);
  updateHud();
}

function resetFielders() {
  state.fielders = baseFielders.map((fielder) => ({
    ...fielder,
    homeX: fielder.x,
    homeY: fielder.y,
    vx: 0,
    vy: 0,
    intent: "hold",
  }));
}

function estimateTarget(overs, difficulty) {
  return Math.max(6, Math.round(overs * difficulty.rpo + overs * 1.5));
}

function getDifficulty() {
  return difficulties[state.difficultyKey] || difficulties.pro;
}

function ensureAudio() {
  if (audioContext) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  audioContext = new AudioCtx();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.16;
  masterGain.connect(audioContext.destination);
}

function tone(freq, dur, type = "sine", vol = 0.6, delay = 0) {
  if (!audioContext || !masterGain) return;
  const start = audioContext.currentTime + delay;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + dur + 0.04);
}

function sound(kind) {
  if (!audioContext) return;
  if (kind === "bowl") tone(170, 0.08, "triangle", 0.32);
  if (kind === "click") tone(640, 0.04, "sine", 0.22);
  if (kind === "hit") { tone(98, 0.08, "square", 0.65); tone(250, 0.12, "triangle", 0.35, 0.04); }
  if (kind === "four") { tone(360, 0.11, "triangle", 0.48); tone(540, 0.18, "sine", 0.42, 0.08); }
  if (kind === "six") { tone(392, 0.12, "triangle", 0.56); tone(660, 0.24, "sine", 0.56, 0.08); tone(990, 0.2, "sine", 0.34, 0.24); }
  if (kind === "wicket") { tone(116, 0.18, "sawtooth", 0.5); tone(72, 0.34, "sawtooth", 0.42, 0.1); }
  if (kind === "celebrate") { [330, 392, 494, 659, 784].forEach((f, i) => tone(f, 0.18, "triangle", 0.42, i * 0.12)); }
}

function newMatch() {
  ensureAudio();
  if (audioContext?.state === "suspended") audioContext.resume();
  syncPreview();
  const difficulty = getDifficulty();
  const swing = Math.floor(Math.random() * (state.overs * 2 + 1));
  state.target = estimateTarget(state.overs, difficulty) + swing;
  state.score = 0;
  state.wickets = 0;
  state.ballsLeft = state.ballsTotal;
  state.strikerIndex = Math.max(0, state.batting.players.indexOf(state.player));
  state.currentBowlerIndex = 0;
  state.currentBowler = state.bowling.players[0];
  state.confidence = 0.58;
  state.shot = "balanced";
  state.shotSide = "straight";
  state.delivery = null;
  state.ballProgress = 0;
  state.swing = null;
  state.pending = null;
  state.flight = null;
  state.lastBall = "--";
  state.strip = [];
  state.overHistory = [];
  state.batterRuns = 0;
  state.batterBalls = 0;
  resetFielders();
  state.message = `${state.player} walks in for ${state.batting.code}`;
  state.subMessage = `Need ${state.target} from ${state.ballsTotal} balls`;
  state.phase = "between";
  state.glow = 0.5;
  state.flash = 0.3;
  state.scorePulse = 0;
  state.crowdEnergy = 0.45;
  state.adTicker = 0;
  state.camera = { zoom: 1, targetZoom: 1, x: W / 2, y: H / 2, targetX: W / 2, targetY: H / 2, timer: 0 };
  state.cinematic = null;
  state.trophyReveal = 0;
  state.celebration = 0;
  betweenTimer = 1.1;
  ui.start.textContent = "Restart Match";
  updateHud();
}

function startDelivery() {
  if (isFinished()) return finishGame();
  const bowlerOverIndex = Math.floor(ballsBowled() / 6) % state.bowling.players.length;
  state.currentBowlerIndex = bowlerOverIndex;
  state.currentBowler = state.bowling.players[bowlerOverIndex];
  const base = rand(deliveries);
  const line = Math.random() > 0.42 ? base.line : rand(["off", "middle", "leg"]);
  state.delivery = { ...base, line };
  state.ballProgress = 0;
  state.swing = null;
  state.pending = null;
  state.flight = null;
  state.fielders.forEach((fielder) => { fielder.intent = "ready"; });
  state.phase = "bowling";
  state.message = `${state.currentBowler} steaming in`;
  state.subMessage = `${state.bowling.code} set the field`;
  sound("bowl");
  updateHud();
}

function isFinished() {
  return state.score >= state.target || state.ballsLeft <= 0 || state.wickets >= state.wicketsAllowed;
}

function setShot(action) {
  if (action === "leg") { state.shotSide = "leg"; state.shot = state.shot.includes("loft") ? "loft leg" : "whip leg"; }
  if (action === "off") { state.shotSide = "off"; state.shot = state.shot.includes("loft") ? "loft off" : "cover drive"; }
  if (action === "loft") state.shot = state.shotSide === "leg" ? "loft leg" : state.shotSide === "off" ? "loft off" : "loft straight";
  if (action === "defend") { state.shot = "soft hands"; state.shotSide = "straight"; }
  sound("click");
  updateHud();
}

function swingBat() {
  if (state.phase !== "bowling" || state.swing) return;
  state.swing = state.ballProgress;
  state.pending = calculateResult();
  state.flight = createFlight(state.pending);
  triggerCinematic(state.pending);
  state.phase = "shotFlight";
  state.message = state.pending.wicket ? "Chance in the field..." : state.pending.runs >= 4 ? "That is racing away..." : "They push hard...";
  state.subMessage = "Waiting for the ball to finish";
  sound("hit");
  updateHud(state.pending.timing, true);
}

function calculateResult() {
  const diff = getDifficulty();
  const sweetSpot = 0.82;
  const timingWindow = 0.34 * diff.timing;
  const timing = clamp(1 - Math.abs(state.ballProgress - sweetSpot) / timingWindow, 0, 1);
  const isLoft = state.shot.includes("loft");
  const isSoft = state.shot === "soft hands";
  const sideMatch = state.delivery.line === "middle" || state.delivery.line === state.shotSide;
  const lengthMatch =
    (state.delivery.length === "short" && state.shotSide !== "straight") ||
    (state.delivery.length === "full" && !isSoft) ||
    (state.delivery.length === "yorker" && isSoft) ||
    state.delivery.length === "good";
  const read = (sideMatch ? 0.16 : -0.08) + (lengthMatch ? 0.12 : -0.08);
  const power = clamp(timing + read + state.confidence * 0.22 + (isLoft ? 0.18 : 0) - (isSoft ? 0.22 : 0), 0, 1.4);
  const pressure = 1 + Math.max(requiredRuns() / Math.max(state.ballsLeft, 1) - 1.35, 0) * 0.16;
  const wicketChance = clamp((state.delivery.risk * diff.risk + (isLoft ? 0.17 : 0) + (timing < 0.42 ? 0.32 : 0)) * pressure - state.confidence * 0.13, 0.03, 0.86);

  let runs = 0;
  let wicket = false;
  let result = "Dot ball";
  let outcome = "fielded";

  if (timing < 0.12 || Math.random() < wicketChance * (1 - timing * 0.72)) {
    wicket = true;
    outcome = timing < 0.2 ? "bowled" : isLoft ? "catch" : "edge";
    result = outcome === "bowled" ? "Bowled!" : outcome === "catch" ? "Taken!" : "Edged!";
  } else if (power > 1.1 && isLoft) {
    runs = 6; outcome = "six"; result = "SIX!";
  } else if (power > 0.9) {
    runs = 4; outcome = "four"; result = "FOUR!";
  } else if (power > 0.68) {
    runs = Math.random() > 0.28 * diff.field ? 2 : 1; outcome = "run"; result = `${runs} runs`;
  } else if (power > 0.43) {
    runs = 1; outcome = "run"; result = "1 run";
  }
  return { timing, power, runs, wicket, result, outcome, side: state.shotSide, shot: state.shot };
}

function createFlight(result) {
  const start = ballPosition(state.ballProgress);
  const dir = shotDirection(result);
  const distance = result.outcome === "six" ? 610 : result.outcome === "four" ? 520 : result.wicket ? 260 : result.runs ? 310 : 165;
  let end = { x: clamp(start.x + dir.x * distance, 50, W - 50), y: clamp(start.y + dir.y * distance, 100, H - 56) };
  if (result.outcome === "bowled") end = { x: striker.x - 5, y: striker.y - 14 };
  if (result.outcome === "edge") end = { x: striker.x + 128, y: striker.y - 84 };
  let chaserIndex = nearestFielderIndex(end.x, end.y);
  if (result.outcome === "catch") {
    const f = state.fielders[chaserIndex];
    end = { x: f.x, y: f.y - 18 };
  }
  state.fielders.forEach((fielder, index) => {
    fielder.intent = index === chaserIndex ? (result.outcome === "catch" ? "catch" : "chase") : "backup";
  });
  return {
    start,
    end,
    chaserIndex,
    progress: 0,
    duration: result.outcome === "six" ? 1.9 : result.outcome === "four" ? 1.55 : result.wicket ? 0.86 : 0.72,
    arc: result.outcome === "six" ? 240 : result.shot.includes("loft") || result.wicket ? 128 : result.runs >= 4 ? 62 : 22,
    trail: [],
  };
}

function triggerCinematic(result) {
  const isBoundary = result.runs === 4 || result.runs === 6;
  const isWicket = result.wicket;
  if (!isBoundary && !isWicket) {
    state.cinematic = null;
    state.camera.targetZoom = 1;
    state.camera.timer = 0;
    return;
  }
  const zoom = result.runs === 6 ? 1.22 : result.runs === 4 ? 1.15 : 1.28;
  const focus = state.flight?.end || striker;
  state.cinematic = {
    type: isWicket ? "wicket" : result.runs === 6 ? "six" : "four",
    age: 0,
    life: isWicket ? 0.68 : 1.15,
  };
  state.camera.targetZoom = zoom;
  state.camera.targetX = clamp((striker.x + focus.x) / 2, 300, W - 300);
  state.camera.targetY = clamp((striker.y + focus.y) / 2, 180, H - 190);
  state.camera.timer = state.cinematic.life;
  if (isWicket) sound("wicket");
}

function shotDirection(result) {
  if (result.outcome === "edge") return { x: 0.74, y: -0.45 };
  if (result.side === "leg") return { x: -0.84, y: result.shot.includes("loft") ? -0.5 : -0.14 };
  if (result.side === "off") return { x: 0.84, y: result.shot.includes("loft") ? -0.48 : -0.12 };
  if (result.shot === "soft hands") return { x: 0.02, y: -1 };
  return { x: 0.04, y: -1 };
}

function applyResult() {
  const p = state.pending;
  if (!p) return;
  state.ballsLeft -= 1;
  state.score += p.runs;
  state.wickets += p.wicket ? 1 : 0;
  state.batterRuns += p.runs;
  state.batterBalls += 1;
  state.confidence = clamp(state.confidence + p.runs * 0.05 - (p.wicket ? 0.25 : p.runs === 0 ? 0.07 : 0), 0.12, 1);
  state.lastBall = p.wicket ? "W" : String(p.runs);
  state.strip.push(state.lastBall);
  state.overHistory.push(state.lastBall);
  state.message = p.result;
  state.subMessage = state.score >= state.target ? `${state.batting.name} complete the chase` : chaseText();
  state.shake = p.runs >= 4 || p.wicket ? 18 : 6;
  if (p.runs === 6) state.shake = 28;
  if (p.runs === 4) state.shake = 20;
  state.glow = p.runs >= 4 ? 1 : p.wicket ? 0.72 : 0.25;
  state.flash = p.runs >= 4 || p.wicket ? 0.42 : 0.1;
  state.scorePulse = p.runs > 0 ? 1 : p.wicket ? 0.72 : 0.25;
  state.crowdEnergy = clamp(state.crowdEnergy + (p.runs >= 4 ? 0.58 : p.wicket ? 0.42 : p.runs > 0 ? 0.18 : 0.05), 0.25, 1.4);
  state.floatingTexts.push({ text: p.result, x: W / 2, y: 194, vy: -34, age: 0, life: 1.2, big: p.runs >= 4 || p.wicket });
  spawnParticles(state.flight?.end || striker, p);
  if (p.wicket) sound("wicket");
  else if (p.runs === 6) sound("six");
  else if (p.runs === 4) sound("four");
  if (p.wicket && state.wickets < state.wicketsAllowed && state.wickets < state.batting.players.length) {
    changeStrikerAfterWicket();
  }
  state.pending = null;
  state.flight = null;
  state.fielders.forEach((fielder) => {
    fielder.intent = p.wicket ? "celebrate" : p.runs >= 4 ? "watch" : "return";
  });
  state.phase = "between";
  betweenTimer = isFinished() ? 1.35 : 1.08;
  updateHud(p.timing);
  pulseScoreHud();
}

function autoMiss() {
  state.pending = { runs: 0, wicket: false, result: "Dot ball", outcome: "keeper", timing: 0, power: 0, side: state.shotSide, shot: state.shot };
  const start = ballPosition(1);
  const keeperIndex = state.fielders.findIndex((fielder) => fielder.role === "keeper");
  state.fielders.forEach((fielder, index) => { fielder.intent = index === keeperIndex ? "chase" : "backup"; });
  state.flight = { start, end: { x: striker.x + 18, y: striker.y + 42 }, chaserIndex: keeperIndex, progress: 0, duration: 0.52, arc: 10, trail: [] };
  state.phase = "shotFlight";
  state.message = "Through to the keeper";
  state.subMessage = "No contact";
  updateHud(0, true);
}

function changeStrikerAfterWicket() {
  const nextIndex = Math.min(state.strikerIndex + 1, state.batting.players.length - 1);
  state.strikerIndex = nextIndex;
  state.player = state.batting.players[nextIndex] || state.player;
  state.batterRuns = 0;
  state.batterBalls = 0;
  state.confidence = 0.52;
  state.shot = "balanced";
  state.shotSide = "straight";
  state.subMessage = `${state.player} is the new batter. ${chaseText()}`;
}

function finishGame() {
  const won = state.score >= state.target;
  state.phase = "gameover";
  state.celebration = won ? 4.6 : 0;
  state.trophyReveal = won ? 1 : 0;
  state.crowdEnergy = won ? 1.5 : 0.9;
  state.fielders.forEach((fielder) => { fielder.intent = won ? "dejected" : "celebrate"; });
  state.message = won ? `${state.batting.code} win the chase!` : `${state.bowling.code} defend the target`;
  state.subMessage = won ? `${state.player} finishes ${state.score}/${state.wickets}` : `${state.batting.code} finish ${state.score}/${state.wickets}, target ${state.target}`;
  if (won) sound("celebrate");
  updateHud();
}

function requiredRuns() { return Math.max(state.target - state.score, 0); }
function chaseText() { return `Need ${requiredRuns()} from ${state.ballsLeft} balls`; }
function ballsBowled() { return Math.max(state.ballsTotal - state.ballsLeft, 0); }
function formatRate(value) { return Number.isFinite(value) ? value.toFixed(2) : "--"; }
function currentRunRate() {
  const bowled = ballsBowled();
  return bowled > 0 ? state.score / (bowled / 6) : 0;
}
function requiredRunRate() {
  return state.ballsLeft > 0 ? requiredRuns() / (state.ballsLeft / 6) : 0;
}
function pressureInfo() {
  const rrr = requiredRunRate();
  const crr = currentRunRate();
  const wicketsLeftRatio = 1 - state.wickets / Math.max(state.wicketsAllowed, 1);
  const ratePressure = clamp((rrr - crr + 2) / 10, 0, 1);
  const wicketPressure = clamp(1 - wicketsLeftRatio, 0, 1) * 0.35;
  const endPressure = state.ballsLeft <= 6 ? 0.18 : state.ballsLeft <= 12 ? 0.08 : 0;
  const level = clamp(ratePressure * 0.68 + wicketPressure + endPressure, 0, 1);
  const label = level > 0.76 ? "Extreme" : level > 0.54 ? "High" : level > 0.3 ? "Medium" : "Low";
  return { level, label };
}
function overBreakdownText() {
  if (!state.overHistory.length) return "--";
  const overs = [];
  for (let i = 0; i < state.overHistory.length; i += 6) {
    const balls = state.overHistory.slice(i, i + 6);
    overs.push(`${Math.floor(i / 6) + 1}: ${balls.join(" ")}`);
  }
  return overs.slice(-3).join("  |  ");
}
function rand(items) { return items[Math.floor(Math.random() * items.length)]; }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function ballPosition(progress) {
  const lineOffset = state.delivery?.line === "off" ? 34 : state.delivery?.line === "leg" ? -34 : 0;
  return { x: W / 2 + lineOffset * progress, y: pitch.y + 34 + progress * (pitch.h - 58) };
}

function flightPosition() {
  const f = state.flight;
  const t = clamp(f.progress, 0, 1);
  const ease = 1 - Math.pow(1 - t, 2);
  return {
    x: f.start.x + (f.end.x - f.start.x) * ease,
    y: f.start.y + (f.end.y - f.start.y) * ease - Math.sin(Math.PI * t) * f.arc,
    depth: Math.sin(Math.PI * t),
  };
}

function nearestFielderIndex(x, y) {
  return state.fielders.reduce((bestIndex, fielder, index) => {
    const best = state.fielders[bestIndex];
    return Math.hypot(fielder.x - x, fielder.y - y) < Math.hypot(best.x - x, best.y - y) ? index : bestIndex;
  }, 0);
}

function updateHud(timing = null, pending = false) {
  ui.teamCode.textContent = state.batting.code;
  ui.opponentCode.textContent = state.bowling.code;
  ui.score.textContent = `${state.score}/${state.wickets}`;
  ui.match.textContent = requiredRuns() > 0 ? `Need ${requiredRuns()}` : "Chase done";
  ui.balls.textContent = `${state.ballsLeft} balls`;
  ui.target.textContent = `T ${state.target}`;
  ui.difficultyValue.textContent = getDifficulty().label;
  ui.playerName.textContent = state.player;
  ui.bowlerName.textContent = state.currentBowler || "--";
  ui.shot.textContent = title(state.shot);
  ui.lastBall.textContent = pending ? "..." : state.lastBall;
  ui.timing.textContent = timing === null ? (state.phase === "bowling" ? "Watch" : "Wait") : timing > 0.78 ? "Perfect" : timing > 0.45 ? "Good" : "Mistimed";
  const sr = state.batterBalls > 0 ? (state.batterRuns / state.batterBalls) * 100 : 0;
  const pressure = pressureInfo();
  ui.crr.textContent = formatRate(currentRunRate());
  ui.rrr.textContent = state.ballsLeft > 0 ? formatRate(requiredRunRate()) : "--";
  ui.batterStats.textContent = `${state.batterRuns} (${state.batterBalls}) SR ${Math.round(sr)}`;
  ui.pressureFill.style.width = `${Math.round(pressure.level * 100)}%`;
  ui.pressure.textContent = pressure.label;
  ui.overBreakdown.textContent = overBreakdownText();
}

function pulseScoreHud() {
  [ui.score, ui.match.parentElement].forEach((element) => {
    element.classList.remove("score-pop");
    void element.offsetWidth;
    element.classList.add("score-pop");
  });
}

function title(text) { return text.replace(/\b\w/g, (m) => m.toUpperCase()); }

function draw() {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  const sx = state.shake ? (Math.random() - 0.5) * state.shake : 0;
  const sy = state.shake ? (Math.random() - 0.5) * state.shake : 0;
  ctx.translate(sx, sy);
  applyCameraTransform();
  drawArena();
  drawPitch();
  drawFielders();
  drawTimingBand();
  drawPlayers();
  drawBall();
  drawEffects();
  drawScoreStrip();
  drawMessage();
  drawCelebration();
  drawVignette();
  ctx.restore();
  drawDeliveryWidget();
  drawCinematicOverlay();
}

function applyCameraTransform() {
  const zoom = state.camera.zoom;
  if (Math.abs(zoom - 1) < 0.002) return;
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-state.camera.x, -state.camera.y);
}

function drawArena() {
  const pressure = Math.max(requiredRuns() / Math.max(state.ballsLeft || 1, 1) - 1.45, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, pressure > 0.4 ? "#03131f" : "#062235");
  sky.addColorStop(0.34, pressure > 0.4 ? "#073238" : "#0a4745");
  sky.addColorStop(1, "#041911");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  drawStadiumBowl();
  drawStadiumScreens();
  drawBoundaryBoards();

  ctx.fillStyle = "rgba(255,255,255,0.14)";
  for (let i = 0; i < 58; i += 1) {
    const x = 28 + i * 19;
    const y = 92 + Math.sin(i * 0.9) * 10;
    ctx.fillRect(x, y, 8, 4);
  }

  drawFloodlight(74, 68, 1);
  drawFloodlight(W - 74, 68, -1);

  const grass = ctx.createRadialGradient(W / 2, H / 2 + 80, 80, W / 2, H / 2 + 60, 560);
  grass.addColorStop(0, "#2fe083");
  grass.addColorStop(0.48, "#138554");
  grass.addColorStop(1, "#053421");
  ctx.fillStyle = grass;
  ctx.beginPath();
  ctx.ellipse(W / 2, H / 2 + 62, 512, 318, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = "#d9ffe8";
  ctx.lineWidth = 18;
  for (let i = -8; i <= 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(W / 2 + i * 72, 120);
    ctx.lineTo(W / 2 + i * 38, H - 62);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = `rgba(255,208,90,${0.18 + state.glow * 0.24})`;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(W / 2, H / 2 + 62, 505, 310, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2 + 62, 120 + i * 45, 76 + i * 27, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawStadiumBowl() {
  const now = performance.now() / 1000;
  ctx.save();
  ctx.fillStyle = "rgba(3,13,28,0.72)";
  ctx.beginPath();
  ctx.ellipse(W / 2, H / 2 + 64, 560, 358, 0, 0, Math.PI * 2);
  ctx.fill();

  const tiers = [
    { rx: 548, ry: 346, color: "rgba(255,246,218,0.18)", seats: 96 },
    { rx: 522, ry: 326, color: "rgba(30,123,255,0.16)", seats: 88 },
    { rx: 496, ry: 306, color: "rgba(255,208,90,0.16)", seats: 80 },
  ];
  tiers.forEach((tier, tierIndex) => {
    ctx.strokeStyle = tier.color;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2 + 64, tier.rx, tier.ry, 0, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();
    for (let i = 0; i < tier.seats; i += 1) {
      const a = Math.PI * 1.04 + (i / (tier.seats - 1)) * Math.PI * 0.92;
      const wave = Math.sin(now * 5 + i * 0.7 + tierIndex) > 0.58 ? 1 : 0;
      const x = W / 2 + Math.cos(a) * tier.rx;
      const y = H / 2 + 64 + Math.sin(a) * tier.ry;
      ctx.fillStyle = wave ? "#ffd05a" : i % 3 === 0 ? state.bowling.secondary : "rgba(255,246,218,0.74)";
      ctx.fillRect(x - 3, y - 3 - wave * 5, 6, 6 + wave * 4);
    }
  });

  crowdDots.forEach((fan, index) => {
    const wave = Math.sin(now * (3.8 + state.crowdEnergy) + fan.phase) > 0.42 - state.crowdEnergy * 0.12 ? 1 : 0;
    const cheer = Math.sin(now * 7 + fan.phase * 0.7) > 0.76 ? 1 : 0;
    const x = W / 2 + Math.cos(fan.angle) * fan.rx;
    const y = H / 2 + 64 + Math.sin(fan.angle) * fan.ry;
    const teamColor = index % 4 === 0 ? state.batting.primary : index % 4 === 1 ? state.bowling.primary : index % 4 === 2 ? state.batting.secondary : state.bowling.secondary;
    ctx.fillStyle = cheer ? "#fff7dd" : wave ? "#ffd66b" : teamColor;
    ctx.globalAlpha = 0.52 + wave * 0.38;
    ctx.fillRect(x - fan.size / 2, y - fan.size / 2 - wave * 7, fan.size, fan.size + wave * 6);
  });
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawBoundaryBoards() {
  const now = performance.now() / 1000;
  ctx.save();
  adBoards.forEach((board, index) => {
    const pulse = (Math.sin(now * 2.2 + index) + 1) / 2;
    const teamColor = board.team === "batting" ? state.batting.primary : board.team === "bowling" ? state.bowling.primary : "#10253b";
    const gradient = ctx.createLinearGradient(board.x, board.y, board.x + board.w, board.y + 22);
    gradient.addColorStop(0, darken(teamColor, 0.35));
    gradient.addColorStop(0.5, lighten(teamColor, 0.16 + pulse * 0.08));
    gradient.addColorStop(1, darken(teamColor, 0.42));
    ctx.fillStyle = gradient;
    roundedRect(board.x, board.y, board.w, 24, 7);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,214,107,${0.24 + pulse * 0.28})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    roundedRect(board.x, board.y, board.w, 24, 7);
    ctx.clip();
    ctx.fillStyle = `rgba(255,255,255,${0.08 + pulse * 0.08})`;
    ctx.fillRect(board.x + ((state.adTicker * 55 + index * 31) % (board.w + 42)) - 42, board.y, 36, 24);
    ctx.restore();
    ctx.fillStyle = "#fff7dd";
    ctx.font = "900 10px Manrope";
    ctx.textAlign = "center";
    ctx.fillText(board.text, board.x + board.w / 2, board.y + 16);
  });
  ctx.restore();
}

function drawStadiumScreens() {
  const screens = [
    { x: 110, y: 118, w: 148, h: 52 },
    { x: W - 258, y: 118, w: 148, h: 52 },
  ];
  screens.forEach((screen, index) => {
    ctx.save();
    const gradient = ctx.createLinearGradient(screen.x, screen.y, screen.x, screen.y + screen.h);
    gradient.addColorStop(0, "rgba(7,20,35,0.96)");
    gradient.addColorStop(1, "rgba(1,8,14,0.96)");
    ctx.fillStyle = gradient;
    roundedRect(screen.x, screen.y, screen.w, screen.h, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,214,107,0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = index === 0 ? state.batting.primary : state.bowling.primary;
    ctx.fillRect(screen.x, screen.y, 7, screen.h);
    ctx.fillStyle = "#fff7dd";
    ctx.font = "900 16px Bebas Neue";
    ctx.textAlign = "left";
    ctx.fillText(`${state.batting.code} ${state.score}/${state.wickets}`, screen.x + 18, screen.y + 22);
    ctx.font = "800 10px Manrope";
    ctx.fillStyle = "rgba(255,247,221,0.78)";
    ctx.fillText(`Need ${requiredRuns()} from ${state.ballsLeft}`, screen.x + 18, screen.y + 40);
    ctx.restore();
  });
}

function drawFloodlight(x, y, dir) {
  const beam = ctx.createRadialGradient(x, y, 10, x + dir * 190, y + 210, 390);
  beam.addColorStop(0, "rgba(255,255,255,0.38)");
  beam.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,246,218,0.9)";
  for (let i = 0; i < 4; i += 1) ctx.fillRect(x + dir * i * 16, y + i * 2, 12, 8);
}

function drawPitch() {
  const grd = ctx.createLinearGradient(pitch.x, pitch.y, pitch.x + pitch.w, pitch.y + pitch.h);
  grd.addColorStop(0, "#9f6a35");
  grd.addColorStop(0.22, "#d4a260");
  grd.addColorStop(0.5, "#e3bc78");
  grd.addColorStop(0.78, "#c28a45");
  grd.addColorStop(1, "#82552f");
  ctx.fillStyle = grd;
  roundedRect(pitch.x, pitch.y, pitch.w, pitch.h, 26);
  ctx.fill();

  ctx.save();
  ctx.clip();
  for (let i = 0; i < 48; i += 1) {
    const y = pitch.y + 8 + i * 8;
    ctx.strokeStyle = i % 2 ? "rgba(82,48,24,0.1)" : "rgba(255,246,218,0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pitch.x + 10 + Math.sin(i) * 5, y);
    ctx.lineTo(pitch.x + pitch.w - 10 + Math.cos(i) * 5, y + Math.sin(i * 1.7) * 2);
    ctx.stroke();
  }
  pitchWearMarks.forEach((mark) => {
    ctx.fillStyle = `rgba(82,48,24,${mark.alpha})`;
    ctx.beginPath();
    ctx.ellipse(pitch.x + mark.x, pitch.y + mark.y, mark.rx, mark.ry, mark.rot, 0, Math.PI * 2);
    ctx.fill();
  });
  const shine = ctx.createLinearGradient(pitch.x, pitch.y, pitch.x + pitch.w, pitch.y);
  shine.addColorStop(0, "rgba(255,255,255,0)");
  shine.addColorStop(0.42, "rgba(255,255,255,0.18)");
  shine.addColorStop(0.62, "rgba(255,255,255,0.04)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(pitch.x, pitch.y, pitch.w, pitch.h);
  ctx.restore();

  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(pitch.x + 32, pitch.y, 17, pitch.h);
  ctx.fillRect(pitch.x + pitch.w - 50, pitch.y, 17, pitch.h);
  ctx.strokeStyle = "rgba(255,246,218,0.96)";
  ctx.lineWidth = 4;
  [pitch.y + 72, pitch.y + pitch.h - 78].forEach((y) => {
    ctx.beginPath(); ctx.moveTo(pitch.x + 12, y); ctx.lineTo(pitch.x + pitch.w - 12, y); ctx.stroke();
  });

  ctx.strokeStyle = "rgba(255,246,218,0.8)";
  ctx.lineWidth = 2;
  [pitch.y + 61, pitch.y + 83, pitch.y + pitch.h - 89, pitch.y + pitch.h - 67].forEach((y) => {
    ctx.beginPath(); ctx.moveTo(pitch.x + 28, y); ctx.lineTo(pitch.x + pitch.w - 28, y); ctx.stroke();
  });
}

function drawTimingBand() {
  ctx.save();
  ctx.strokeStyle = "rgba(255,208,90,0.95)";
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(pitch.x - 26, pitch.y + pitch.h - 90);
  ctx.lineTo(pitch.x + pitch.w + 26, pitch.y + pitch.h - 90);
  ctx.stroke();
  ctx.restore();
}

function drawFielders() {
  state.fielders.forEach((f, i) => {
    const bob = Math.sin(performance.now() / 260 + i) * 2;
    const pose = f.intent === "chase" ? "run" : f.intent === "catch" ? "catch" : f.intent === "celebrate" ? "appeal" : "field";
    drawCricketer(f.x, f.y + bob, 0.56, state.bowling, f.x < W / 2 ? 1 : -1, pose);
  });
}

function drawPlayers() {
  drawCricketer(bowlerMark.x, bowlerMark.y + Math.sin(state.bowlerStride) * 5, 0.88, state.bowling, 1, state.phase === "bowling" ? "bowl" : "stand");
  const batterPose = state.swing ? `bat-${state.shotSide}-${state.shot.includes("loft") ? "loft" : state.shot === "soft hands" ? "defend" : "drive"}` : state.shot.includes("loft") ? "readyLoft" : state.shot === "soft hands" ? "readyDefend" : "ready";
  drawCricketer(striker.x, striker.y, 1.08, state.batting, -1, batterPose, true);
}

function drawCricketer(x, y, s, team, facing, pose, bat = false) {
  const skin = "#8a593d";
  const t = performance.now() / 220;
  const stride = pose === "bowl" ? Math.sin(state.bowlerStride) : Math.sin(t) * 0.25;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  ctx.beginPath(); ctx.ellipse(2 * s, 32 * s, 28 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();

  // Legs with pads and shoes.
  ctx.strokeStyle = darken(team.primary, 0.2);
  ctx.lineWidth = 11 * s;
  ctx.beginPath();
  ctx.moveTo(-9 * s, -1 * s); ctx.lineTo((-18 - stride * 6) * s, 28 * s);
  ctx.moveTo(9 * s, -1 * s); ctx.lineTo((17 + stride * 4) * s, 28 * s);
  ctx.stroke();
  ctx.strokeStyle = "#f9f3df";
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.moveTo(-18 * s, 12 * s); ctx.lineTo(-20 * s, 28 * s);
  ctx.moveTo(17 * s, 12 * s); ctx.lineTo(19 * s, 28 * s);
  ctx.stroke();
  ctx.strokeStyle = "#f1f6f2";
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(-24 * s, 31 * s); ctx.lineTo(-12 * s, 31 * s);
  ctx.moveTo(13 * s, 31 * s); ctx.lineTo(25 * s, 31 * s);
  ctx.stroke();

  // Torso shaped like a real kit instead of a marker.
  const kit = ctx.createLinearGradient(-20 * s, -38 * s, 20 * s, -3 * s);
  kit.addColorStop(0, lighten(team.primary, 0.18));
  kit.addColorStop(0.5, team.primary);
  kit.addColorStop(1, darken(team.primary, 0.28));
  ctx.fillStyle = kit;
  ctx.beginPath();
  ctx.moveTo(-20 * s, -38 * s); ctx.lineTo(20 * s, -38 * s); ctx.lineTo(16 * s, -3 * s); ctx.lineTo(-16 * s, -3 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = team.secondary;
  ctx.fillRect(-3 * s, -37 * s, 6 * s, 34 * s);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(-15 * s, -34 * s, 5 * s, 25 * s);

  // Arms and pose.
  ctx.strokeStyle = skin;
  ctx.lineWidth = 7 * s;
  ctx.beginPath();
  if (pose === "bowl") {
    ctx.moveTo(-15 * s, -30 * s); ctx.lineTo((-30 - stride * 12) * s, -58 * s);
    ctx.moveTo(15 * s, -30 * s); ctx.lineTo((25 + stride * 9) * s, -2 * s);
  } else if (pose === "catch") {
    ctx.moveTo(-15 * s, -30 * s); ctx.lineTo(-25 * s, -58 * s);
    ctx.moveTo(15 * s, -30 * s); ctx.lineTo(25 * s, -58 * s);
  } else if (pose === "appeal") {
    ctx.moveTo(-15 * s, -30 * s); ctx.lineTo(-24 * s, -64 * s);
    ctx.moveTo(15 * s, -30 * s); ctx.lineTo(24 * s, -64 * s);
  } else if (pose === "run") {
    ctx.moveTo(-15 * s, -30 * s); ctx.lineTo((-28 - stride * 8) * s, -18 * s);
    ctx.moveTo(15 * s, -30 * s); ctx.lineTo((30 + stride * 8) * s, -42 * s);
  } else if (pose.startsWith("bat-")) {
    if (pose.includes("leg")) {
      ctx.moveTo(-15 * s, -30 * s); ctx.lineTo(-6 * s, -16 * s);
      ctx.moveTo(15 * s, -30 * s); ctx.lineTo(34 * s, -14 * s);
    } else if (pose.includes("off")) {
      ctx.moveTo(-15 * s, -30 * s); ctx.lineTo(-32 * s, -23 * s);
      ctx.moveTo(15 * s, -30 * s); ctx.lineTo(10 * s, -10 * s);
    } else if (pose.includes("defend")) {
      ctx.moveTo(-15 * s, -30 * s); ctx.lineTo(-9 * s, -9 * s);
      ctx.moveTo(15 * s, -30 * s); ctx.lineTo(20 * s, -6 * s);
    } else {
      ctx.moveTo(-15 * s, -30 * s); ctx.lineTo(-22 * s, -16 * s);
      ctx.moveTo(15 * s, -30 * s); ctx.lineTo(24 * s, -18 * s);
    }
  } else {
    ctx.moveTo(-15 * s, -30 * s); ctx.lineTo(-27 * s, -9 * s);
    ctx.moveTo(15 * s, -30 * s); ctx.lineTo(28 * s, -12 * s);
  }
  ctx.stroke();

  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(0, -58 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = darken(team.primary, 0.18);
  ctx.beginPath(); ctx.arc(0, -62 * s, 12 * s, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath(); ctx.arc(-4 * s, -61 * s, 5 * s, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillRect(3 * s, -60 * s, 3 * s, 2 * s);

  if (bat) drawBat(s, pose);
  ctx.restore();
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const value = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("")}`;
}

function lighten(hex, amount) {
  const rgb = hexToRgb(hex);
  return rgbToHex({ r: rgb.r + (255 - rgb.r) * amount, g: rgb.g + (255 - rgb.g) * amount, b: rgb.b + (255 - rgb.b) * amount });
}

function darken(hex, amount) {
  const rgb = hexToRgb(hex);
  return rgbToHex({ r: rgb.r * (1 - amount), g: rgb.g * (1 - amount), b: rgb.b * (1 - amount) });
}

function drawBat(s, pose) {
  const swing = state.swing ? clamp((state.flight?.progress || 0.18) * 1.85, 0, 1) : 0;
  let angle = -0.48 - swing * 1.62;
  let length = 70;
  if (pose === "readyLoft") angle = -1.18;
  if (pose === "readyDefend") { angle = -0.1; length = 58; }
  if (pose.includes("leg")) angle = -0.18 - swing * 2.05;
  if (pose.includes("off")) angle = -0.86 - swing * 1.38;
  if (pose.includes("straight")) angle = -1.08 - swing * 1.15;
  if (pose.includes("loft")) { angle -= 0.32; length = 78; }
  if (pose.includes("defend")) { angle = -0.04 - swing * 0.52; length = 54; }
  const hx = 21 * s;
  const hy = -22 * s;
  ctx.strokeStyle = "#5c3217";
  ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(angle) * length * s, hy + Math.sin(angle) * length * s); ctx.stroke();
  ctx.strokeStyle = "#e7c582";
  ctx.lineWidth = 12 * s;
  ctx.beginPath(); ctx.moveTo(hx + Math.cos(angle) * (length - 24) * s, hy + Math.sin(angle) * (length - 24) * s); ctx.lineTo(hx + Math.cos(angle) * (length + 6) * s, hy + Math.sin(angle) * (length + 6) * s); ctx.stroke();
}

function drawBall() {
  let p = null;
  if (state.phase === "bowling") p = ballPosition(state.ballProgress);
  if (state.phase === "shotFlight" && state.flight) p = flightPosition();
  if (!p) return;
  if (state.flight?.trail?.length) {
    ctx.strokeStyle = "rgba(255,208,90,0.45)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    state.flight.trail.forEach((pt, i) => i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y));
    ctx.stroke();
  }
  const r = state.phase === "shotFlight" ? 8 + (1 - p.depth) * 6 : 7 + state.ballProgress * 4;
  ctx.save();
  ctx.shadowColor = "rgba(255,214,107,0.75)";
  ctx.shadowBlur = state.phase === "shotFlight" ? 18 : 8;
  ctx.fillStyle = "#a30d1d";
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#fff6da";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(p.x - 1, p.y, r * 0.62, -0.9, 0.9); ctx.stroke();
}

function drawEffects() {
  state.particles.forEach((p) => {
    ctx.save(); ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  });
  state.floatingTexts.forEach((text) => {
    ctx.save();
    ctx.globalAlpha = clamp(1 - text.age / text.life, 0, 1);
    ctx.textAlign = "center";
    ctx.font = `${text.big ? 86 : 50}px Bebas Neue`;
    ctx.lineWidth = 10;
    ctx.shadowColor = text.big ? "rgba(255,214,107,0.55)" : "rgba(255,255,255,0.28)";
    ctx.shadowBlur = text.big ? 28 : 14;
    ctx.strokeStyle = "rgba(0,0,0,0.66)";
    ctx.fillStyle = text.big ? "#ffd66b" : "#fff7dd";
    ctx.strokeText(text.text, text.x, text.y);
    ctx.fillText(text.text, text.x, text.y);
    ctx.restore();
  });
  if (state.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${state.flash * 0.18})`; ctx.fillRect(0, 0, W, H); }
}

function drawScoreStrip() {
  ctx.fillStyle = "rgba(3,13,28,0.62)";
  roundedRect(W / 2 - 220, H - 148, 440, 38, 18); ctx.fill();
  ctx.fillStyle = "#fff6da";
  ctx.font = "900 18px Manrope";
  ctx.textAlign = "center";
  ctx.fillText(state.strip.join("  ") || `${state.overs} over chase ready`, W / 2, H - 123);
}

function drawMessage() {
  ctx.fillStyle = "rgba(3,13,28,0.68)";
  roundedRect(W / 2 - 300, 92, 600, 70, 20); ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff6da";
  ctx.font = "900 28px Manrope";
  ctx.fillText(state.message, W / 2, 122);
  ctx.fillStyle = "rgba(255,246,218,0.74)";
  ctx.font = "800 15px Manrope";
  ctx.fillText(state.subMessage, W / 2, 146);

  if (state.phase === "menu" || state.phase === "gameover") {
    ctx.fillStyle = "rgba(255,246,218,0.9)";
    roundedRect(W / 2 - 250, H / 2 - 88, 500, 176, 30); ctx.fill();
    ctx.fillStyle = "#071311";
    ctx.font = "900 52px Bebas Neue";
    ctx.fillText(state.phase === "gameover" ? "Match Complete" : "World T20 Chase", W / 2, H / 2 - 18);
    ctx.font = "900 18px Manrope";
    ctx.fillText(state.phase === "gameover" ? state.subMessage : "Pick your team and start the match.", W / 2, H / 2 + 26);
  }
}

function drawCelebration() {
  if (state.celebration <= 0) return;
  const alpha = clamp(state.celebration / 4.6, 0, 1);
  const now = performance.now();
  ctx.save();
  ctx.fillStyle = `rgba(255,255,255,${alpha * 0.12})`;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 64; i += 1) {
    const x = (i * 97 + now * 0.09) % W;
    const y = 60 + ((i * 43 + now * 0.22) % 430);
    const colors = [state.batting.primary, state.batting.secondary, "#ffd66b", "#fff7dd"];
    ctx.fillStyle = `${colors[i % colors.length]}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(now / 280 + i) * 1.8);
    ctx.fillRect(-3, -8, 6, 16);
    ctx.restore();
  }
  ctx.restore();
}

function drawCinematicOverlay() {
  if (state.cinematic) {
    const t = clamp(state.cinematic.age / state.cinematic.life, 0, 1);
    ctx.save();
    if (state.cinematic.type === "wicket") {
      ctx.fillStyle = `rgba(80,0,10,${0.22 * (1 - t)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = `rgba(255,247,221,${0.9 * (1 - t)})`;
      ctx.font = "900 58px Bebas Neue";
      ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(0,0,0,0.55)";
      ctx.lineWidth = 8;
      ctx.strokeText("WICKET!", W / 2, 112);
      ctx.fillText("WICKET!", W / 2, 112);
    } else {
      const label = state.cinematic.type === "six" ? "MAXIMUM!" : "BOUNDARY!";
      ctx.fillStyle = `rgba(255,214,107,${0.1 * (1 - t)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = `rgba(255,214,107,${0.88 * (1 - t * 0.65)})`;
      ctx.font = "900 54px Bebas Neue";
      ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(0,0,0,0.58)";
      ctx.lineWidth = 8;
      ctx.strokeText(label, W / 2, 112);
      ctx.fillText(label, W / 2, 112);
    }
    ctx.restore();
  }

  if (state.trophyReveal > 0) {
    const a = clamp(state.trophyReveal, 0, 1);
    const y = 116 + (1 - a) * 52;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = "rgba(2,10,22,0.72)";
    roundedRect(W / 2 - 250, y - 64, 500, 126, 28);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,214,107,0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
    drawTrophy(W / 2 - 168, y - 2, 0.86);
    ctx.fillStyle = "#ffd66b";
    ctx.font = "900 48px Bebas Neue";
    ctx.textAlign = "left";
    ctx.fillText("CHASE WON", W / 2 - 110, y - 10);
    ctx.fillStyle = "#fff7dd";
    ctx.font = "900 15px Manrope";
    ctx.fillText(`${state.batting.name} lift the night`, W / 2 - 108, y + 24);
    ctx.restore();
  }
}

function drawTrophy(x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const cup = ctx.createLinearGradient(-28, -48, 30, 24);
  cup.addColorStop(0, "#fff2a8");
  cup.addColorStop(0.45, "#ffd66b");
  cup.addColorStop(1, "#a86d13");
  ctx.fillStyle = cup;
  ctx.beginPath();
  ctx.moveTo(-28, -42);
  ctx.quadraticCurveTo(0, -56, 28, -42);
  ctx.lineTo(18, 8);
  ctx.quadraticCurveTo(0, 22, -18, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,247,221,0.72)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-30, -26, 16, Math.PI * 0.55, Math.PI * 1.5);
  ctx.arc(30, -26, 16, Math.PI * 1.5, Math.PI * 0.45);
  ctx.stroke();
  ctx.fillStyle = "#ffd66b";
  ctx.fillRect(-6, 16, 12, 20);
  ctx.fillStyle = "#8c5811";
  roundedRect(-32, 34, 64, 12, 5);
  ctx.fill();
  ctx.restore();
}

function drawVignette() {
  const pressure = Math.max(requiredRuns() / Math.max(state.ballsLeft || 1, 1) - 1.35, 0);
  const strength = clamp(0.22 + pressure * 0.16 + state.scorePulse * 0.06, 0.22, 0.48);
  const vignette = ctx.createRadialGradient(W / 2, H / 2, 190, W / 2, H / 2, 650);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(0.72, `rgba(0,0,0,${strength * 0.35})`);
  vignette.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, pitch.y + pitch.h - 92, 10, W / 2, pitch.y + pitch.h - 92, 220);
  glow.addColorStop(0, `rgba(255,214,107,${0.12 + state.glow * 0.16})`);
  glow.addColorStop(1, "rgba(255,214,107,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

function spawnParticles(point, result) {
  const colors = result.wicket ? ["#ef3d2f", "#fff6da", "#071311"] : result.runs >= 4 ? ["#ffd05a", "#fff6da", "#ff9f1c"] : ["#fff6da", "#20b86f"];
  const count = result.runs >= 4 || result.wicket ? 42 : 16;
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const speed = 45 + Math.random() * (result.runs >= 4 ? 220 : 110);
    state.particles.push({ x: point.x, y: point.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 50, age: 0, life: 0.55 + Math.random() * 0.58, size: 2 + Math.random() * 4, color: rand(colors) });
  }
}

function updateFielders(delta) {
  const diff = getDifficulty();
  let liveBall = null;
  if (state.phase === "shotFlight" && state.flight) liveBall = flightPosition();

  state.fielders.forEach((fielder, index) => {
    let target = { x: fielder.homeX, y: fielder.homeY };
    let maxSpeed = 92 * diff.field;

    if (liveBall) {
      const isChaser = state.flight.chaserIndex === index;
      const anticipates = fielder.intent === "backup" && Math.hypot(fielder.x - liveBall.x, fielder.y - liveBall.y) < 310;
      if (isChaser) {
        target = { x: liveBall.x, y: liveBall.y + 18 };
        maxSpeed = 230 * diff.field;
      } else if (anticipates) {
        target = {
          x: fielder.x + (liveBall.x - fielder.x) * 0.34,
          y: fielder.y + (liveBall.y - fielder.y) * 0.34,
        };
        maxSpeed = 128 * diff.field;
      }
    }

    if (state.phase === "between" || state.phase === "bowling" || state.phase === "menu") {
      maxSpeed = fielder.intent === "return" ? 145 : 76;
    }

    const dx = target.x - fielder.x;
    const dy = target.y - fielder.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 1) {
      const step = Math.min(distance, maxSpeed * delta);
      fielder.vx = (dx / distance) * step / Math.max(delta, 0.001);
      fielder.vy = (dy / distance) * step / Math.max(delta, 0.001);
      fielder.x += (dx / distance) * step;
      fielder.y += (dy / distance) * step;
    } else {
      fielder.vx *= 0.8;
      fielder.vy *= 0.8;
    }
  });
}

function roundedRect(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
}

function update(delta) {
  state.shake = Math.max(0, state.shake - delta * 36);
  state.glow = Math.max(0, state.glow - delta * 0.38);
  state.flash = Math.max(0, state.flash - delta * 1.6);
  state.scorePulse = Math.max(0, state.scorePulse - delta * 1.8);
  state.celebration = Math.max(0, state.celebration - delta);
  state.crowdEnergy = Math.max(0.34, state.crowdEnergy - delta * 0.18);
  state.adTicker += delta;
  state.bowlerStride += delta * (state.phase === "bowling" ? 12 : 2);

  if (state.cinematic) {
    state.cinematic.age += delta;
    if (state.cinematic.age >= state.cinematic.life) state.cinematic = null;
  }
  if (state.camera.timer > 0) {
    state.camera.timer = Math.max(0, state.camera.timer - delta);
    if (state.camera.timer === 0) {
      state.camera.targetZoom = 1;
      state.camera.targetX = W / 2;
      state.camera.targetY = H / 2;
    }
  }
  state.camera.zoom += (state.camera.targetZoom - state.camera.zoom) * Math.min(1, delta * 7.5);
  state.camera.x += (state.camera.targetX - state.camera.x) * Math.min(1, delta * 6.5);
  state.camera.y += (state.camera.targetY - state.camera.y) * Math.min(1, delta * 6.5);
  if (!state.cinematic && state.camera.timer === 0 && Math.abs(state.camera.zoom - 1) < 0.004) {
    state.camera.zoom = 1;
    state.camera.x = W / 2;
    state.camera.y = H / 2;
  }
  state.trophyReveal = state.phase === "gameover" && state.score >= state.target ? Math.min(1, state.trophyReveal + delta * 1.8) : Math.max(0, state.trophyReveal - delta * 2);

  state.particles = state.particles.filter((p) => { p.age += delta; p.x += p.vx * delta; p.y += p.vy * delta; p.vy += 190 * delta; return p.age < p.life; });
  state.floatingTexts = state.floatingTexts.filter((t) => { t.age += delta; t.y += t.vy * delta; return t.age < t.life; });
  updateFielders(delta);

  if (state.phase === "between") {
    betweenTimer -= delta;
    if (betweenTimer <= 0) isFinished() ? finishGame() : startDelivery();
  }
  if (state.phase === "bowling") {
    const diff = getDifficulty();
    state.ballProgress += delta * 0.72 * state.delivery.speed * diff.speed;
    const timingDistance = Math.abs(state.ballProgress - 0.82);
    ui.timing.textContent = timingDistance < 0.08 * diff.timing ? "Hit!" : timingDistance < 0.18 * diff.timing ? "Ready" : "Wait";
    if (state.ballProgress >= 1.06 && !state.swing) autoMiss();
  }
  if (state.phase === "shotFlight" && state.flight) {
    state.flight.progress += delta / state.flight.duration;
    const pt = flightPosition();
    state.flight.trail.push(pt);
    if (state.flight.trail.length > 20) state.flight.trail.shift();
    if (state.flight.progress >= 1) applyResult();
  }
}

function loop(now) {
  const delta = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(delta);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  if (event.code === "ArrowLeft") setShot("leg");
  if (event.code === "ArrowRight") setShot("off");
  if (event.code === "ArrowUp") setShot("loft");
  if (event.code === "ArrowDown") setShot("defend");
  if (event.code === "Space") { event.preventDefault(); swingBat(); }
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => button.dataset.action === "swing" ? swingBat() : setShot(button.dataset.action));
});

ui.start.addEventListener("click", newMatch);
ui.fullscreen.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      ui.fullscreen.textContent = "Fullscreen";
    } else {
      await stadiumEl.requestFullscreen();
      ui.fullscreen.textContent = "Exit Fullscreen";
    }
  } catch {
    ui.fullscreen.textContent = "Fullscreen unavailable";
    setTimeout(() => { ui.fullscreen.textContent = "Fullscreen"; }, 1400);
  }
});
document.addEventListener("fullscreenchange", () => {
  ui.fullscreen.textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
});
initSelectors();
requestAnimationFrame(loop);
