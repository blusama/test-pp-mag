
import { prefilledFormUrl } from "./forms-config.js";

const byId = id => document.getElementById(id);
for (const group of document.querySelectorAll("[data-setting]")) {
  const key = group.dataset.setting;
  const buttons = [...group.querySelectorAll("button")];
  const apply = (value) => {
    document.documentElement.dataset[key] = value;
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.value === value));
    try { localStorage.setItem("survey-"+key, value); } catch {}
  };
  let initial = buttons.find(button => button.getAttribute("aria-pressed") === "true").value;
  try {
    let saved = localStorage.getItem("survey-"+key);
    if (key === "theme" && localStorage.getItem("survey-contrast") === "true") saved = "contrast";
    if (key === "size" && saved === "extra") saved = "large";
    if (buttons.some(button => button.value === saved)) initial = saved;
    if (key === "theme") localStorage.removeItem("survey-contrast");
  } catch {}
  apply(initial);
  for (const button of buttons) button.addEventListener("click", () => apply(button.value));
}
const materials = [{"id":"t1","text":"Wieś leżała w niewielkiej dolinie. Od północy otaczały ją wzgórza spadziste, porosłe sosnowym lasem, a od południa wzgórza garbate, zasypane leszczyną, tarniną i głogiem."},{"id":"t2","text":"Za ostatnimi domami ścieżka skręcała w stronę rzeki. Pod wierzbą ktoś zostawił rower z mokrym siodełkiem. Mijając go, usłyszałem, jak w przydrożnej trawie trzaska sucha gałązka."},{"id":"t3","text":"Koralowe usteczka drżały i krzywiły się do płaczu, wielkie, szafirowe źrenice paliły się od zdumienia i ciekawości, a ślicznie wykrojone czoło otaczały gęste, gęste włosy"},{"id":"t4","text":"Kiedy w kuchni zgasło światło, Zosia jeszcze przez chwilę słyszała kapanie wody. Dotknęła kubka stojącego na parapecie. Był ciepły, chociaż herbatę wypiła dawno temu."}];
const answers = new Map();
let position = 0;
function show(id, step) {
  for (const section of document.querySelectorAll("main section")) section.hidden = section.id !== id;
  for (const [index, item] of [...document.querySelectorAll(".steps li")].entries()) {
    if (index + 1 === step) item.setAttribute("aria-current","step");
    else item.removeAttribute("aria-current");
  }
  byId(id).querySelector("h1").setAttribute("tabindex","-1");
  byId(id).querySelector("h1").focus();
}
function question() {
  const material = materials[position];
  const isLast = position === materials.length - 1;
  byId("count").textContent = "Próbka " + (position + 1) + " z " + materials.length;
  byId("sample").textContent = material.text;
  byId("next").textContent = isLast ? "Przejdź do Google Forms" : "Dalej";
  byId("handoff").hidden = !isLast;
  byId("error").hidden = true;
  const answer = answers.get(material.id);
  for (const input of byId("answer").querySelectorAll("input")) input.checked = answer?.[input.name] === input.value;
  show("quiz",3);
}
let started = false;
byId("consent").addEventListener("submit", event => {
  event.preventDefault();
  if (!started) {
    for (let i = materials.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i+1));
      [materials[i],materials[j]] = [materials[j],materials[i]];
    }
    started = true;
  }
  show("demographics",2);
});
byId("answer").addEventListener("change", event => {
  const {name, value} = event.target;
  if (name !== "choice" && name !== "confidence") return;
  const {id} = materials[position];
  answers.set(id, {...answers.get(id), [name]:value});
});
byId("answer").addEventListener("submit", event => {
  event.preventDefault();
  if (position === materials.length - 1) sendToGoogleForms();
  else { position++; question(); }
});
byId("back").addEventListener("click", () => {
  if (position === 0) show("demographics",2);
  else { position--; question(); }
});
byId("return").addEventListener("click", () => show("intro",1));
byId("demographics-form").addEventListener("submit", event => {
  event.preventDefault();
  question();
});
const choiceLabels = {human:"Człowiek", ai:"AI"};

function sendToGoogleForms() {
  const error = byId("error");
  error.hidden = true;
  try {
    const url = new URL(prefilledFormUrl);
    if (url.origin !== "https://docs.google.com" || !/^\/forms\/d\/(?:e\/)?[\w-]+\/viewform$/.test(url.pathname)) {
      throw new Error("Nieprawidłowy adres formularza");
    }
    const fields = new Map([
      ["PILOT_CONSENT", "Tak"],
      ["PILOT_INSTRUMENT", "pilot-text-v2"],
      ["PILOT_ORDER", materials.map(({id})=>id).join(",")]
    ]);
    for (const {id} of materials) {
      const {choice, confidence} = answers.get(id);
      fields.set("PILOT_" + id.toUpperCase(), choiceLabels[choice]);
      fields.set("PILOT_CONFIDENCE_" + id.toUpperCase(), confidence);
    }
    for (const [name,value] of new FormData(byId("demographics-form"))) fields.set("PILOT_" + name.toUpperCase(),value);

    for (const [entry, marker] of [...url.searchParams]) {
      if (!/^entry\.\d+$/.test(entry) || !fields.has(marker)) continue;
      const value = fields.get(marker);
      if (value) url.searchParams.set(entry,value);
      else url.searchParams.delete(entry);
      fields.delete(marker);
    }
    if (fields.size) throw new Error("Brakuje pól formularza");
    window.location.assign(url.href);
  } catch {
    error.textContent = "Formularz zapisu jest niedostępny. Odpowiedzi nie zostały wysłane.";
    error.hidden = false;
  }
}
