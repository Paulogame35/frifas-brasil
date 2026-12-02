import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { getFirestore, doc, getDoc, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA-Ti0SOVjh0s8_8rh6SIrP1A9WHYSo6Rs",
  authDomain: "freefas-d0a9e.firebaseapp.com",
  projectId: "freefas-d0a9e",
  storageBucket: "freefas-d0a9e.firebasestorage.app",
  messagingSenderId: "251003895899",
  appId: "1:251003895899:web:083e03360c682217853f7e"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const statsRef = doc(db, "siteRatingStats", "global");
const root = document.createElement("section");
root.className = "siteRating";
root.setAttribute("aria-labelledby", "siteRatingTitle");

const copy = document.createElement("div");
copy.className = "siteRatingCopy";
const eyebrow = document.createElement("span");
eyebrow.className = "siteRatingEyebrow";
eyebrow.textContent = "SUA OPINIÃO IMPORTA";
const heading = document.createElement("h2");
heading.id = "siteRatingTitle";
heading.textContent = "Avalie o FRIFAS BRASIL";
const description = document.createElement("p");
description.textContent = "Conte como está sendo sua experiência no portal. Cada conta pode enviar uma avaliação.";
copy.append(eyebrow, heading, description);

const controls = document.createElement("div");
controls.className = "siteRatingControls";
const average = document.createElement("div");
average.className = "siteRatingAverage";
average.setAttribute("aria-live", "polite");
const averageValue = document.createElement("strong");
averageValue.textContent = "—";
const averageLabel = document.createElement("span");
averageLabel.textContent = "Ainda sem avaliações";
average.append(averageValue, averageLabel);

const stars = document.createElement("div");
stars.className = "siteRatingStars";
stars.setAttribute("role", "group");
stars.setAttribute("aria-label", "Escolha uma nota de uma a cinco estrelas");
const status = document.createElement("p");
status.className = "siteRatingStatus";
status.setAttribute("role", "status");
status.setAttribute("aria-live", "polite");
const submit = document.createElement("button");
submit.className = "siteRatingSubmit";
submit.type = "button";
submit.textContent = "Enviar avaliação";
submit.disabled = true;

let selectedRating = 0;
let currentUser = null;
let alreadyRated = false;
let busy = false;

const starButtons = [];
for (let value = 1; value <= 5; value += 1) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "siteRatingStar";
  button.textContent = "★";
  button.dataset.rating = String(value);
  button.setAttribute("aria-label", value + (value === 1 ? " estrela" : " estrelas"));
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    if (alreadyRated || busy) return;
    selectedRating = value;
    updateStars();
    submit.disabled = !currentUser;
    status.textContent = currentUser
      ? "Você selecionou " + value + (value === 1 ? " estrela." : " estrelas.")
      : "Entre na sua conta para registrar sua avaliação.";
  });
  starButtons.push(button);
  stars.appendChild(button);
}

function updateStars() {
  starButtons.forEach((button, index) => {
    const active = index < selectedRating;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(index + 1 === selectedRating));
    button.disabled = alreadyRated || busy;
  });
}

function updateAverage(data) {
  const count = Number(data?.ratingCount || 0);
  const sum = Number(data?.ratingSum || 0);
  const valid = Number.isInteger(count) && count > 0 && Number.isInteger(sum) && sum >= count && sum <= count * 5;
  if (!valid) {
    averageValue.textContent = "—";
    averageLabel.textContent = "Ainda sem avaliações";
    return;
  }
  averageValue.textContent = (sum / count).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  averageLabel.textContent = count + (count === 1 ? " avaliação" : " avaliações");
}

async function refreshAverage() {
  try {
    const snapshot = await getDoc(statsRef);
    updateAverage(snapshot.exists() ? snapshot.data() : null);
  } catch (error) {
    console.error("Não foi possível carregar a média das avaliações:", error);
    averageLabel.textContent = "Média temporariamente indisponível";
  }
}

async function refreshUserState(user) {
  currentUser = user;
  alreadyRated = false;
  selectedRating = 0;
  updateStars();
  if (!user) {
    submit.hidden = true;
    status.textContent = "Entre na sua conta para avaliar o portal.";
    const login = document.createElement("a");
    login.className = "siteRatingLogin";
    login.href = "/login.html";
    login.textContent = "Entrar para avaliar";
    controls.insertBefore(login, status);
    return;
  }
  const login = controls.querySelector(".siteRatingLogin");
  if (login) login.remove();
  submit.hidden = false;
  try {
    const vote = await getDoc(doc(db, "siteRatings", user.uid));
    if (vote.exists()) {
      alreadyRated = true;
      selectedRating = Number(vote.data().rating) || 0;
      updateStars();
      status.textContent = "Sua avaliação já foi registrada. Obrigado por participar!";
      submit.hidden = true;
    } else {
      status.textContent = "Escolha de uma a cinco estrelas e envie sua avaliação.";
    }
  } catch (error) {
    console.error("Não foi possível consultar sua avaliação:", error);
    status.textContent = "Não foi possível verificar sua avaliação agora. Tente novamente mais tarde.";
    submit.disabled = true;
  }
  updateStars();
  submit.disabled = alreadyRated || !selectedRating;
}

submit.addEventListener("click", async () => {
  if (!currentUser || !selectedRating || alreadyRated || busy) return;
  busy = true;
  submit.disabled = true;
  submit.textContent = "Enviando…";
  status.textContent = "Registrando sua avaliação com segurança.";
  try {
    const voteRef = doc(db, "siteRatings", currentUser.uid);
    await runTransaction(db, async transaction => {
      const [voteSnapshot, statsSnapshot] = await Promise.all([
        transaction.get(voteRef),
        transaction.get(statsRef)
      ]);
      if (voteSnapshot.exists()) throw new Error("Esta conta já enviou uma avaliação.");
      const previous = statsSnapshot.exists() ? statsSnapshot.data() : { ratingCount: 0, ratingSum: 0 };
      const count = Number(previous.ratingCount || 0);
      const sum = Number(previous.ratingSum || 0);
      if (!Number.isInteger(count) || count < 0 || !Number.isInteger(sum) || sum < 0) {
        throw new Error("O resumo das avaliações está inconsistente.");
      }
      transaction.set(voteRef, {
        uid: currentUser.uid,
        rating: selectedRating,
        createdAt: serverTimestamp()
      });
      transaction.set(statsRef, {
        ratingCount: count + 1,
        ratingSum: sum + selectedRating,
        updatedAt: serverTimestamp()
      });
    });
    alreadyRated = true;
    updateStars();
    await refreshAverage();
    status.textContent = "Avaliação registrada. Obrigado por ajudar a melhorar o FRIFAS BRASIL!";
    submit.hidden = true;
  } catch (error) {
    console.error("Falha ao enviar avaliação:", error);
    status.textContent = error?.message?.includes("já enviou")
      ? "Esta conta já possui uma avaliação registrada."
      : "Não foi possível enviar agora. Confira sua conexão e tente novamente.";
  } finally {
    busy = false;
    submit.textContent = "Enviar avaliação";
    submit.disabled = alreadyRated || !selectedRating;
    updateStars();
  }
});

controls.append(average, stars, submit, status);
root.append(copy, controls);

const footer = document.querySelector("footer");
const main = document.querySelector("main");
if (footer?.parentNode) footer.parentNode.insertBefore(root, footer);
else if (main) main.appendChild(root);

refreshAverage();
onAuthStateChanged(auth, user => {
  refreshUserState(user);
}, error => {
  console.error("Falha ao verificar a sessão para avaliações:", error);
  status.textContent = "Não foi possível verificar sua conta neste momento.";
});

