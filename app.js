import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  updateProfile, sendPasswordResetEmail, signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore, collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = (selector) => document.querySelector(selector);
const authView = $("#auth-view");
const appView = $("#app-view");
const practiceView = $("#practice-view");
const pageContent = $("#page-content");
const toast = $("#toast");
const lessons = [
  { id: 1, title: "A fileira inicial", subtitle: "Comece com ASDFG e HJKLÇ, onde os dedos descansam", level: "Iniciante", duration: "1 min", text: "asdfg hjklç asdfg hjklç hjklç asdfg." },
  { id: 2, title: "Dedos em movimento", subtitle: "Alterne as mãos sem sair da fileira inicial", level: "Iniciante", duration: "1 min", text: "fdsa çlkj asdfg hjklç gfdsa jhklç." },
  { id: 3, title: "Mão esquerda na base", subtitle: "Treine os dedos da mão esquerda", level: "Iniciante", duration: "1 min", text: "aaa sss ddd fff ggg as sa df fg." },
  { id: 4, title: "Mão direita na base", subtitle: "Treine os dedos da mão direita", level: "Iniciante", duration: "1 min", text: "hhh jjj kkk lll ççç hj jk kl lç." },
  { id: 5, title: "Encontro das mãos", subtitle: "Alterne entre os dois lados da fileira inicial", level: "Iniciante", duration: "1 min", text: "as df gh hj jk kl çl asdf hjklç." },
  { id: 6, title: "Primeiros passos acima", subtitle: "Conheça Q, W, E, R e T", level: "Iniciante", duration: "2 min", text: "qwe rty qwe rty trew qwer asdf." },
  { id: 7, title: "Fileira de cima à direita", subtitle: "Pratique Y, U, I, O e P", level: "Iniciante", duration: "2 min", text: "yui op yui op poi uio yupo hjklç." },
  { id: 8, title: "Base e fileira de cima", subtitle: "Combine teclas próximas dos dedos", level: "Iniciante", duration: "2 min", text: "qwe asd rty fgh yui hjk op çl." },
  { id: 9, title: "Conhecendo a fileira de baixo", subtitle: "Treine Z, X, C, V, B, N e M", level: "Iniciante", duration: "2 min", text: "zxc vb nm zxc vb nm bvcx mn." },
  { id: 10, title: "Passeio pelas letras", subtitle: "Misture as três fileiras de letras", level: "Iniciante", duration: "2 min", text: "qaz wsx edc rfv tgb yhn ujm ik, ol. pç." },

  { id: 11, title: "Espaço entre as palavras", subtitle: "Use o polegar para separar palavras", level: "Intermediário", duration: "2 min", text: "um bom dia para você e sua família." },
  { id: 12, title: "Palavras do dia a dia", subtitle: "Ganhe ritmo com palavras curtas", level: "Intermediário", duration: "2 min", text: "casa, bola, livro, mesa, janela e escola." },
  { id: 13, title: "Maiúsculas e nomes", subtitle: "Use Shift para começar nomes com letra maiúscula", level: "Intermediário", duration: "2 min", text: "Ana visita Bruno e Clara na escola." },
  { id: 14, title: "Primeiros números", subtitle: "Alcance a fileira numérica", level: "Intermediário", duration: "2 min", text: "Hoje são 24 livros, 5 mesas e 3 salas." },
  { id: 15, title: "Acentos do português", subtitle: "Pratique acentos em palavras frequentes", level: "Intermediário", duration: "2 min", text: "café, manhã, você, ônibus, avó e lápis." },
  { id: 16, title: "Vírgulas e pontos", subtitle: "Faça pausas com a pontuação", level: "Intermediário", duration: "2 min", text: "A prática ajuda, aos poucos, a digitar melhor." },
  { id: 17, title: "Frases curtas", subtitle: "Digite frases completas sem perder o ritmo", level: "Intermediário", duration: "2 min", text: "Meus dedos encontram as teclas com mais confiança." },
  { id: 18, title: "Perguntas e respostas", subtitle: "Combine maiúsculas, acentos e interrogação", level: "Intermediário", duration: "2 min", text: "Você já treinou hoje? Sim, pratiquei bastante!" },
  { id: 19, title: "Pequeno recado", subtitle: "Treine um texto curto com várias fileiras", level: "Intermediário", duration: "3 min", text: "Olá, tudo bem? Deixei o material na mesa. Até amanhã!" },
  { id: 20, title: "Desafio intermediário", subtitle: "Junte letras, números e pontuação", level: "Intermediário", duration: "3 min", text: "Às 10h, Júlia leu 3 páginas e anotou: aprender é praticar." },

  { id: 21, title: "Ritmo em frases longas", subtitle: "Mantenha regularidade em um texto maior", level: "Avançado", duration: "3 min", text: "Quando digito com calma, erro menos e encontro um ritmo que consigo manter por mais tempo." },
  { id: 22, title: "Pontuação em sequência", subtitle: "Alterne vírgulas, dois-pontos e ponto final", level: "Avançado", duration: "3 min", text: "O segredo é simples: pratique, observe seu progresso e continue; cada tentativa conta." },
  { id: 23, title: "Maiúsculas no texto", subtitle: "Use Shift sem interromper o movimento", level: "Avançado", duration: "3 min", text: "Jéssica começou devagar. Hoje, ela digita com atenção, ritmo e confiança." },
  { id: 24, title: "Números e medidas", subtitle: "Combine números, unidades e palavras", level: "Avançado", duration: "3 min", text: "A turma praticou por 15 minutos, fez 4 pausas e registrou 28 novas palavras." },
  { id: 25, title: "Acentuação avançada", subtitle: "Pratique palavras variadas da língua portuguesa", level: "Avançado", duration: "3 min", text: "A memória melhora quando há atenção, repetição e disposição para recomeçar." },
  { id: 26, title: "Diálogo e travessão", subtitle: "Treine falas, aspas e sinais de pontuação", level: "Avançado", duration: "3 min", text: "— Você está pronta? — perguntou Ana. “Sim, vamos começar!”, respondeu Bia." },
  { id: 27, title: "Precisão antes da pressa", subtitle: "Priorize a exatidão em um parágrafo completo", level: "Avançado", duration: "3 min", text: "Digitar bem não é apenas correr. É escolher a tecla certa, manter a postura e seguir com tranquilidade." },
  { id: 28, title: "Texto informativo", subtitle: "Pratique com um parágrafo de leitura fluida", level: "Avançado", duration: "3 min", text: "Uma rotina de estudo pode ser simples: escolha um horário, prepare o espaço e pratique um pouco todos os dias." },
  { id: 29, title: "Desafio de consistência", subtitle: "Mantenha o mesmo cuidado do início ao fim", level: "Avançado", duration: "4 min", text: "A velocidade aparece com o tempo. Primeiro, cuide da postura; depois, deixe os dedos percorrerem o teclado com leveza." },
  { id: 30, title: "Desafio final", subtitle: "Celebre sua jornada pelas trinta lições", level: "Avançado", duration: "4 min", text: "Comecei com asdfg e hjklç. Agora conheço o teclado, uso os dedos corretos e escrevo com mais precisão, ritmo e confiança. Cada prática me ajudou a avançar." },
];
let currentUser = null;
let attempts = [];
let activeLesson = null;
let typed = "";
let startedAt = 0;
let timerId = null;
let submitting = false;
let currentPage = "home";

function fingerForCharacter(char) {
  const key = char.toLocaleLowerCase("pt-BR");
  if (key === " ") return { finger: "thumbs", hand: "", name: "Polegar", shift: false, note: "Use um dos polegares para a barra de espaço." };
  const map = [
    ["left-pinky", "qaz1!"], ["left-ring", "wsx2@"], ["left-middle", "edc3#"],
    ["left-index", "rtfgvb45$%"], ["right-index", "yuhjnm67&"], ["right-middle", "ik,8*"],
    ["right-ring", "ol.9("], ["right-pinky", "pç;:0)-_=/?áàâãéêíóôõú"]
  ];
  const finger = map.find(([, keys]) => [...keys].includes(key))?.[0] || "right-pinky";
  const names = {
    "left-pinky": ["esquerda", "mindinho"], "left-ring": ["esquerda", "anular"],
    "left-middle": ["esquerda", "médio"], "left-index": ["esquerda", "indicador"],
    "right-index": ["direita", "indicador"], "right-middle": ["direita", "médio"],
    "right-ring": ["direita", "anular"], "right-pinky": ["direita", "mindinho"]
  };
  const [hand, name] = names[finger];
  const needsShift = char !== key || "!?@#$%&*()_+:".includes(char);
  const shiftFinger = finger.startsWith("left-") ? "right-pinky" : "left-pinky";
  const shiftNote = `Use Shift com o mindinho da mão ${shiftFinger.startsWith("left-") ? "esquerda" : "direita"}.`;
  const note = /[áàâãéêíóôõú]/i.test(char)
    ? `Em teclados ABNT2, faça o acento e depois digite a vogal.${needsShift ? ` ${shiftNote}` : ""}`
    : needsShift ? `${shiftNote} O dedo destacado em amarelo é o que segura Shift.` : `Mão ${hand} · dedo ${name}.`;
  return { finger, hand, name, shift: needsShift ? shiftFinger : false, note };
}
function updateFingerGuide() {
  if (!activeLesson) return;
  const target = [...activeLesson.text];
  const char = target[typed.length];
  const nextKey = $("#next-key");
  const instruction = $("#finger-instruction");
  const detail = $("#finger-detail");
  document.querySelectorAll(".finger-shape").forEach(shape => shape.classList.remove("is-active", "is-shift"));
  if (char === undefined) {
    nextKey.textContent = "✓";
    instruction.textContent = "Muito bem! Texto concluído.";
    detail.textContent = "Seu próximo desafio está logo ali.";
    return;
  }
  const guide = fingerForCharacter(char);
  nextKey.classList.toggle("space-key", char === " ");
  nextKey.textContent = char === " " ? "ESPAÇO" : char.toLocaleUpperCase("pt-BR");
  instruction.textContent = guide.finger === "thumbs" ? guide.name : `${guide.name} da mão ${guide.hand}`;
  detail.textContent = guide.note;
  if (guide.finger === "thumbs") {
    document.querySelectorAll('[data-finger$="thumb"]').forEach(shape => shape.classList.add("is-active"));
  } else {
    document.querySelector(`[data-finger="${guide.finger}"]`)?.classList.add("is-active");
  }
  if (guide.shift) document.querySelector(`[data-finger="${guide.shift}"]`)?.classList.add("is-shift");
}

function safe(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function showToast(message, type = "") {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => { toast.className = "toast"; }, 4200);
}
function setAuthMessage(message, success = false) {
  const el = $("#auth-message"); el.textContent = message; el.className = `message${success ? " success" : ""}`;
}
function authError(error) {
  const codes = {
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/invalid-email": "Confira o formato do e-mail.",
    "auth/email-already-in-use": "Já existe uma conta com este e-mail. Tente entrar.",
    "auth/weak-password": "Escolha uma senha com pelo menos 6 caracteres.",
    "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente novamente.",
    "auth/network-request-failed": "Sem conexão. Confira a internet e tente outra vez.",
    "auth/user-not-found": "Não encontramos uma conta com este e-mail.",
    "auth/wrong-password": "Senha incorreta. Tente novamente.",
    "permission-denied": "O Firestore recusou o acesso. Confira as regras de segurança no Firebase Console."
  };
  return codes[error?.code] || (error?.message?.includes("auth/") ? "Não foi possível entrar. Confira o provedor e os dados do Firebase." : "Ocorreu um erro. Tente novamente.");
}
function useAuthTab(tab) {
  document.querySelectorAll("[data-auth-tab]").forEach(button => button.classList.toggle("active", button.dataset.authTab === tab));
  $("#login-form").classList.toggle("hidden", tab !== "login");
  $("#register-form").classList.toggle("hidden", tab !== "register");
  setAuthMessage("");
}

document.querySelectorAll("[data-auth-tab]").forEach(button => button.addEventListener("click", () => useAuthTab(button.dataset.authTab)));
$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!isFirebaseConfigured) return setAuthMessage("Antes de entrar, adicione os dados do seu app Firebase em firebase-config.js.");
  const form = new FormData(event.currentTarget);
  try { await signInWithEmailAndPassword(auth, form.get("email"), form.get("password")); setAuthMessage(""); }
  catch (error) { setAuthMessage(authError(error)); }
});
$("#register-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!isFirebaseConfigured) return setAuthMessage("Antes de criar a conta, adicione os dados do seu app Firebase em firebase-config.js.");
  const form = new FormData(event.currentTarget);
  try {
    const credential = await createUserWithEmailAndPassword(auth, form.get("email"), form.get("password"));
    await updateProfile(credential.user, { displayName: String(form.get("name")).trim() });
  } catch (error) { setAuthMessage(authError(error)); }
});
$("#forgot-password").addEventListener("click", async () => {
  if (!isFirebaseConfigured) return setAuthMessage("Configure firebase-config.js antes de usar a recuperação de senha.");
  const email = $("#login-email").value.trim();
  if (!email) return setAuthMessage("Digite seu e-mail acima para receber o link de recuperação.");
  try { await sendPasswordResetEmail(auth, email); setAuthMessage("Enviamos um link de recuperação para seu e-mail.", true); }
  catch (error) { setAuthMessage(authError(error)); }
});
$("#logout-button").addEventListener("click", () => signOut(auth).catch(error => showToast(authError(error), "error")));

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  if (!user) {
    appView.classList.add("hidden"); practiceView.classList.add("hidden"); authView.classList.remove("hidden");
    if (!isFirebaseConfigured) setAuthMessage("Para ativar o login, preencha firebase-config.js e habilite E-mail/senha no Firebase Console.");
    return;
  }
  authView.classList.add("hidden"); practiceView.classList.add("hidden"); appView.classList.remove("hidden");
  const name = user.displayName || user.email?.split("@")[0] || "Aluno";
  $("#profile-name").textContent = name;
  $("#profile-avatar").textContent = name.slice(0, 1).toLocaleUpperCase("pt-BR");
  $("#today-date").textContent = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  await loadAttempts();
  renderPage(currentPage);
});

async function loadAttempts() {
  if (!currentUser) return;
  try {
    const ref = collection(db, "students", currentUser.uid, "attempts");
    const snapshot = await getDocs(query(ref, orderBy("date", "desc"), limit(100)));
    attempts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), date: doc.data().date?.toDate?.().toISOString() || new Date().toISOString() }));
  } catch (error) { showToast(authError(error), "error"); attempts = []; }
}
const completedCount = () => new Set(attempts.map(item => item.lessonId)).size;
const totalPoints = () => attempts.reduce((sum, item) => sum + (Number(item.score) || 0), 0);
const bestWpm = () => attempts.length ? Math.max(...attempts.map(item => Number(item.wpm) || 0)) : 0;
const averageAccuracy = () => attempts.length ? Math.round(attempts.reduce((sum, item) => sum + (Number(item.accuracy) || 0), 0) / attempts.length) : 0;
const nextLesson = () => lessons.find(lesson => !attempts.some(item => item.lessonId === lesson.id)) || lessons[0];
function renderPage(page) {
  currentPage = page;
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  $("#page-title").textContent = page === "home" ? "Visão geral" : page === "lessons" ? "Lições" : "Meu progresso";
  pageContent.innerHTML = page === "lessons" ? renderLessons() : page === "progress" ? renderProgress() : renderHome();
  pageContent.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => handleAction(button.dataset.action, button.dataset.id)));
}
function renderHome() {
  const next = nextLesson();
  const recent = attempts.slice(0, 3);
  const stats = `<div class="stats-grid">${stat("⌁", "rose", bestWpm(), "PPM", "melhor velocidade", Math.min(bestWpm() * 2, 100))}${stat("◎", "yellow", averageAccuracy(), "%", "precisão média", averageAccuracy())}${stat("✦", "green", totalPoints(), "pts", "pontos conquistados", Math.min(totalPoints(), 100))}${stat("⌨", "blue", completedCount(), `/ ${lessons.length}`, "lições concluídas", completedCount() / lessons.length * 100)}</div>`;
  const activity = recent.length ? `<div class="recent-list">${recent.map(item => `<article class="recent-item"><span class="recent-check">✓</span><div class="recent-info"><b>${safe(item.lessonTitle)}</b><small>${formatDate(item.date)} · ${item.accuracy}% precisão</small></div><span class="recent-ppm">${item.wpm}<small> PPM</small></span></article>`).join("")}</div>` : `<div class="empty-state"><span>⌨</span><b>Sua história começa com uma tecla.</b><p>Complete sua primeira lição para acompanhar seus resultados.</p><button data-action="start" data-id="1">Começar agora →</button></div>`;
  return `<div class="greeting-row"><div><span class="eyebrow">SEU ESPAÇO, SEU RITMO</span><h1>Oi, ${safe(currentUser?.displayName || currentUser?.email?.split("@")[0] || "estudante")}.</h1><p>Que tal praticar um pouquinho hoje?</p></div><div class="streak-pill"><b>✦</b> ${attempts.length ? "Você está em movimento" : "Toda jornada começa"}</div></div><section class="hero-card"><div class="hero-copy"><span class="hero-kicker">✳ &nbsp;SUA PRÓXIMA LIÇÃO</span><h2>${completedCount() >= lessons.length ? "Quer mais um desafio?" : safe(next.title)}</h2><p>${completedCount() >= lessons.length ? "Revise uma lição e tente bater seu recorde." : safe(next.subtitle)}</p><button class="hero-button" data-action="start" data-id="${next.id}">▶ &nbsp;Começar a praticar &nbsp;→</button></div><div class="hero-art" aria-hidden="true"><div class="hero-orbit"></div><div class="hero-orbit two"></div><div class="hero-key">⌨</div><span class="hero-star">✳</span></div><div class="hero-foot"><span>LIÇÃO ${String(next.id).padStart(2, "0")} · ${safe(next.level.toUpperCase())}</span><span>${next.duration} · ${completedCount()}/${lessons.length} lições</span></div></section><div class="section-heading"><div><h2>Seu progresso</h2><p>Olha só o que você já conquistou.</p></div><button class="link-button" data-action="page" data-id="progress">Ver detalhes →</button></div>${stats}<div class="bottom-grid"><section class="panel"><div class="panel-head"><div><h3>Seu ritmo nesta semana</h3><p>Práticas concluídas por dia</p></div></div>${renderWeekChart()}<div class="chart-foot"><span>● &nbsp;Práticas realizadas</span><span>${attempts.length} no total</span></div></section><section class="panel"><div class="panel-head"><div><h3>Atividade recente</h3><p>Suas últimas práticas</p></div><button class="link-button" data-action="page" data-id="progress">→</button></div>${activity}</section></div>`;
}
function stat(icon, color, number, unit, caption, percent) { return `<article class="stat-card"><span class="stat-icon ${color}">${icon}</span><div class="stat-number">${number}<small>${unit}</small></div><div class="stat-caption">${caption}</div><div class="stat-bar ${color}"><span style="width:${Math.max(0, Math.min(Number(percent) || 0, 100))}%"></span></div></article>`; }
function renderLessonCard(lesson) {
  const done = attempts.some(item => item.lessonId === lesson.id);
  return `<article class="lesson-card ${done ? "complete" : ""}"><span class="lesson-number">${done ? "✓" : String(lesson.id).padStart(2, "0")}</span><div class="lesson-copy"><h3>${safe(lesson.title)}</h3><p>${safe(lesson.subtitle)}</p><span class="lesson-meta">◷ ${safe(lesson.duration)} · exercício de digitação</span></div><button class="lesson-action" data-action="start" data-id="${lesson.id}">${done ? "↻ Repetir" : "Praticar →"}</button></article>`;
}
function renderLessons() {
  const groups = ["Iniciante", "Intermediário", "Avançado"];
  const groupedLessons = groups.map(level => {
    const groupLessons = lessons.filter(lesson => lesson.level === level);
    return `<section class="lesson-group"><div class="lesson-group-heading"><div><h2>${level}</h2><p>${groupLessons.length} lições · ${level === "Iniciante" ? "fundamentos do teclado" : level === "Intermediário" ? "palavras e frases" : "fluidez e precisão"}</p></div><span>${String(groupLessons.length).padStart(2, "0")} LIÇÕES</span></div><div class="lesson-list">${groupLessons.map(renderLessonCard).join("")}</div></section>`;
  }).join("");
  return `<div class="subpage-intro"><span class="eyebrow">PASSO A PASSO</span><h1>De tecla em tecla.</h1><p>30 lições em três etapas: dos fundamentos até textos completos.</p></div><div class="course-banner"><span class="course-symbol">⌨</span><div class="course-copy"><b>${completedCount()} de ${lessons.length} lições concluídas</b><small>Continue praticando para completar sua jornada.</small></div><div class="course-track"><i style="width:${completedCount() / lessons.length * 100}%"></i></div></div>${groupedLessons}`;
}
function renderProgress() {
  const history = attempts.length ? `<div class="history-list"><div class="history-row history-head"><span>LIÇÃO</span><span>DATA</span><span>VELOCIDADE</span><span>PONTOS</span></div>${attempts.map(item => `<div class="history-row"><span class="history-title">${safe(item.lessonTitle)}</span><span>${formatDate(item.date)}</span><span>${item.wpm} PPM</span><span class="history-points">+${item.score}</span></div>`).join("")}</div>` : `<div class="empty-state"><span>✦</span><b>Sua evolução começa aqui.</b><p>Complete uma lição para guardar seu primeiro resultado.</p><button data-action="start" data-id="1">Fazer minha primeira lição →</button></div>`;
  return `<div class="subpage-intro"><span class="eyebrow">CADA TECLA CONTA</span><h1>Olha só sua evolução.</h1><p>Pequenas conquistas, prática após prática.</p></div><div class="stats-grid progress-stats">${stat("⌁", "rose", bestWpm(), "PPM", "melhor velocidade", Math.min(bestWpm() * 2, 100))}${stat("◎", "yellow", averageAccuracy(), "%", "precisão média", averageAccuracy())}${stat("✦", "green", totalPoints(), "pts", "pontos conquistados", Math.min(totalPoints(), 100))}${stat("⌨", "blue", attempts.length, "x", "práticas concluídas", Math.min(attempts.length * 10, 100))}</div><section class="panel"><div class="panel-head"><div><h3>Seu ritmo nesta semana</h3><p>Uma prática de cada vez, dia após dia.</p></div></div>${renderWeekChart()}</section><section class="panel" style="margin-top:12px"><div class="panel-head"><div><h3>Seu histórico</h3><p>Cada prática deixa você um pouquinho mais perto.</p></div></div>${history}</section>`;
}
function renderWeekChart() {
  const labels = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
  const counts = labels.map((_, index) => {
    const date = new Date(); date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + index);
    return attempts.filter(item => new Date(item.date).toDateString() === date.toDateString()).length;
  });
  const max = Math.max(3, ...counts);
  const todayIndex = (new Date().getDay() + 6) % 7;
  return `<div class="week-chart">${labels.map((label, i) => `<div class="chart-day ${i === todayIndex ? "today" : ""}"><span class="chart-value">${counts[i] || ""}</span><div class="chart-column"><i style="height:${counts[i] ? Math.max(counts[i] / max * 100, 5) : 5}%"></i></div><span class="chart-label">${label}</span></div>`).join("")}</div>`;
}
function formatDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "Hoje" : new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" }).format(date);
}
function handleAction(action, id) {
  if (action === "start") startLesson(Number(id));
  if (action === "page") renderPage(id);
}
document.querySelectorAll(".nav-item[data-page]").forEach(button => button.addEventListener("click", () => renderPage(button.dataset.page)));
$("#menu-button").addEventListener("click", () => { $("#sidebar").classList.add("open"); $("#mobile-backdrop").classList.remove("hidden"); });
$("#mobile-backdrop").addEventListener("click", () => { $("#sidebar").classList.remove("open"); $("#mobile-backdrop").classList.add("hidden"); });

function startLesson(id) {
  activeLesson = lessons.find(item => item.id === id) || lessons[0];
  typed = ""; startedAt = 0; submitting = false;
  $("#practice-title").textContent = activeLesson.title;
  $("#practice-crumb-title").textContent = activeLesson.title;
  $("#practice-subtitle").textContent = activeLesson.subtitle;
  $("#practice-level").innerHTML = `<i></i> LIÇÃO ${String(activeLesson.id).padStart(2, "0")} · ${safe(activeLesson.level.toUpperCase())}`;
  $("#prompt-text").innerHTML = "";
  [...activeLesson.text].forEach((char, index) => {
    const span = document.createElement("span"); span.textContent = char;
    span.className = index === 0 ? "char-current" : "char-pending"; span.dataset.index = String(index);
    $("#prompt-text").appendChild(span);
  });
  updateFingerGuide();
  $("#typing-input").value = "";
  $("#typing-input").disabled = false;
  $("#result-panel").classList.add("hidden");
  $("#finish-lesson").classList.remove("hidden");
  $("#finish-lesson").disabled = true;
  $("#practice-percent").textContent = "0%";
  $("#practice-progress").style.width = "0%";
  $("#char-count").textContent = `0 / ${[...activeLesson.text].length} caracteres`;
  $("#live-wpm").innerHTML = '0 <i>PPM</i>';
  $("#live-accuracy").innerHTML = '100 <i>%</i>';
  $("#live-time").textContent = "0:00";
  practiceView.classList.remove("hidden");
  window.clearInterval(timerId);
  $("#typing-input").focus();
}
$("#typing-input").addEventListener("input", (event) => {
  if (!activeLesson || submitting) return;
  typed = [...event.currentTarget.value].slice(0, [...activeLesson.text].length).join("");
  event.currentTarget.value = typed;
  if (!startedAt && typed.length) { startedAt = Date.now(); timerId = window.setInterval(updateMetrics, 500); }
  updateMetrics();
  updateFingerGuide();
  [...$("#prompt-text").children].forEach((span, index) => {
    span.className = index < typed.length ? (typed[index] === [...activeLesson.text][index] ? "char-correct" : "char-wrong") : index === typed.length ? "char-current" : "char-pending";
  });
  if (typed.length >= [...activeLesson.text].length) saveAttempt();
});
function getMetrics() {
  const target = [...(activeLesson?.text || "")];
  const entered = [...typed];
  const correct = entered.filter((char, index) => char === target[index]).length;
  const elapsed = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;
  const accuracy = entered.length ? Math.round(correct / entered.length * 100) : 100;
  const wpm = elapsed ? Math.round((correct / 5) / (elapsed / 60)) : 0;
  const score = Math.round((correct / 5) * accuracy / 100 * 10);
  return { correct, elapsed, accuracy, wpm, score, percent: target.length ? Math.round(entered.length / target.length * 100) : 0 };
}
function updateMetrics() {
  const metrics = getMetrics();
  $("#practice-percent").textContent = `${metrics.percent}%`;
  $("#practice-progress").style.width = `${metrics.percent}%`;
  $("#char-count").textContent = `${typed.length} / ${[...(activeLesson?.text || "")].length} caracteres`;
  $("#live-wpm").innerHTML = `${metrics.wpm} <i>PPM</i>`;
  $("#live-accuracy").innerHTML = `${metrics.accuracy} <i>%</i>`;
  $("#live-time").textContent = `${Math.floor(metrics.elapsed / 60)}:${String(metrics.elapsed % 60).padStart(2, "0")}`;
  $("#finish-lesson").disabled = typed.length !== [...(activeLesson?.text || "")].length;
}
async function saveAttempt() {
  if (!currentUser || !activeLesson || submitting || typed.length !== [...activeLesson.text].length) return;
  submitting = true;
  window.clearInterval(timerId);
  $("#typing-input").disabled = true;
  $("#finish-lesson").disabled = true;
  const metrics = getMetrics();
  const attempt = { lessonId: activeLesson.id, lessonTitle: activeLesson.title, wpm: metrics.wpm, accuracy: metrics.accuracy, score: metrics.score, elapsedSeconds: metrics.elapsed, date: serverTimestamp() };
  try {
    await addDoc(collection(db, "students", currentUser.uid, "attempts"), attempt);
    attempts.unshift({ ...attempt, date: new Date().toISOString() });
    showResult(metrics, true);
    renderPage(currentPage);
  } catch (error) {
    $("#typing-input").disabled = false; $("#finish-lesson").disabled = typed.length !== [...activeLesson.text].length; submitting = false;
    showToast(authError(error), "error");
  }
}
function showResult(metrics, saved) {
  const panel = $("#result-panel");
  panel.innerHTML = `<h2>✳ &nbsp;Lição concluída!</h2><div class="result-metrics"><span><b>${metrics.score}</b>pontos</span><span><b>${metrics.wpm}</b>PPM</span><span><b>${metrics.accuracy}</b>% precisão</span></div><p>${saved ? "Resultado salvo na sua conta." : "Seu resultado será salvo assim que conectar."}</p><button type="button" class="primary-button" id="next-lesson">Próxima lição →</button>`;
  panel.classList.remove("hidden"); $("#finish-lesson").classList.add("hidden");
  $("#next-lesson").addEventListener("click", () => { const next = lessons.find(item => item.id === activeLesson.id + 1); practiceView.classList.add("hidden"); renderPage("lessons"); if (next) startLesson(next.id); });
  showToast("Lição concluída! Seu resultado foi salvo.", "success");
}
$("#finish-lesson").addEventListener("click", saveAttempt);
$("#restart-lesson").addEventListener("click", () => { if (activeLesson) startLesson(activeLesson.id); });
function closePractice() { window.clearInterval(timerId); practiceView.classList.add("hidden"); renderPage(currentPage); }
document.querySelectorAll("[data-close-practice]").forEach(button => button.addEventListener("click", closePractice));
