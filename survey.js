
import { prefilledFormUrl } from "./forms-config.js";

const byId = id => document.getElementById(id);
for (const key of ["theme","size","contrast"]) {
  const control = byId(key);
  const apply = () => {
    const value = control.type === "checkbox" ? String(control.checked) : control.value;
    document.documentElement.dataset[key] = value;
    try { localStorage.setItem("survey-"+key, value); } catch {}
  };
  try {
    const saved = localStorage.getItem("survey-"+key);
    if (saved !== null) {
      if (control.type === "checkbox") control.checked = saved === "true";
      else if (Array.from(control.options).some(option => option.value === saved)) control.value = saved;
    }
  } catch {}
  apply();
  control.addEventListener("change", apply);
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
  byId("bar").style.width = (step / 3 * 100) + "%";
  byId(id).querySelector("h1").setAttribute("tabindex","-1");
  byId(id).querySelector("h1").focus();
}
function question() {
  const material = materials[position];
  byId("count").textContent = "PRÓBKA " + (position + 1) + " Z " + materials.length;
  byId("sample").textContent = material.text;
  for (const input of byId("answer").querySelectorAll("input")) input.checked = answers.get(material.id) === input.value;
  show("quiz",2);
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
  question();
});
byId("answer").addEventListener("change", event => {
  if (event.target.name === "choice") answers.set(materials[position].id,event.target.value);
});
byId("answer").addEventListener("submit", event => {
  event.preventDefault();
  if (position === materials.length - 1) show("demographics",3);
  else { position++; question(); }
});
byId("back").addEventListener("click", () => {
  if (position === 0) show("intro",1);
  else { position--; question(); }
});
byId("return").addEventListener("click", question);
const choiceLabels = {human:"Człowiek", ai:"Sztuczna inteligencja", unknown:"Nie wiem"};

byId("submit-survey").addEventListener("submit", event => {
  event.preventDefault();
  const error = byId("error");
  error.hidden = true;
  try {
    const url = new URL(prefilledFormUrl);
    if (url.origin !== "https://docs.google.com" || !/^\/forms\/d\/(?:e\/)?[\w-]+\/viewform$/.test(url.pathname)) {
      throw new Error("Nieprawidłowy adres formularza");
    }
    const fields = new Map([
      ["PILOT_CONSENT", "Tak"],
      ["PILOT_INSTRUMENT", "pilot-text-v1"],
      ["PILOT_ORDER", materials.map(({id})=>id).join(",")]
    ]);
    for (const {id} of materials) fields.set("PILOT_" + id.toUpperCase(), choiceLabels[answers.get(id)]);
    for (const [name,value] of new FormData(event.target)) fields.set("PILOT_" + name.toUpperCase(),value);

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
});
