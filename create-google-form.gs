const fields = [
    ["SUBMISSION_ID", "Identyfikator zgłoszenia", true, "[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}"],
    ["CONSENT", "Dobrowolnie zgadzam się na udział w ankiecie", true, "Tak"],
    ["INSTRUMENT", "Wersja zestawu", true, "pilot-text-v2"],
    ["ORDER", "Kolejność próbek", true, "t[1-4],t[1-4],t[1-4],t[1-4]"],
    ...["t1","t2","t3","t4"].flatMap(id => [
      [id.toUpperCase(), "Ocena próbki " + id, true, "Człowiek|AI"],
      ["CONFIDENCE_" + id.toUpperCase(), "Pewność odpowiedzi dla próbki " + id + " (od 1 do 5)", true, "[1-5]"]
    ]),
    ["AGE", "Przedział wiekowy", false, "14 lat lub mniej|15–17|18–24|25–34|35–44|45–54|55–64|65\\+"],
    ["GENDER", "Płeć", false, "Kobieta|Mężczyzna|Inna odpowiedź"],
    ["EDUCATION", "Najwyższe ukończone wykształcenie", false, "Podstawowe lub gimnazjalne|Zawodowe lub branżowe|Średnie lub policealne|Wyższe"],
    ["FREQUENCY", "Częstotliwość korzystania z generatywnej AI", false, "Nigdy|Rzadziej niż raz w tygodniu|Kilka razy w tygodniu|Codziennie"]
];

function utworzFormularz() {
  const properties = PropertiesService.getScriptProperties();
  const existing = properties.getProperty("FORM_SETUP");
  if (existing) {
    console.log("Formularz: " + FormApp.openById(JSON.parse(existing).formId).getEditUrl());
    return;
  }
  const form = FormApp.create("Rozpoznawanie treści AI — odpowiedzi", false);
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setPublishingSummary(false);
  const itemIds = {};
  for (const [key, title, required, pattern] of fields) {
    const item = form.addTextItem().setTitle(title).setRequired(required);
    item.setValidation(FormApp.createTextValidation().requireTextMatchesPattern("^(" + pattern + ")$").build());
    itemIds[key] = item.getId();
  }
  properties.setProperty("FORM_SETUP", JSON.stringify({formId: form.getId(), itemIds}));
  console.log("Formularz: " + form.getEditUrl());
}

function doPost(event) {
  const raw = event?.parameter?.payload;
  if (typeof raw !== "string" || raw.length > 4096) {
    return receipt("Nieprawidłowe zgłoszenie", "Wróć do ankiety i sprawdź odpowiedzi.");
  }
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return receipt("Nieprawidłowe zgłoszenie", "Wróć do ankiety i sprawdź odpowiedzi.");
  }
  if (!payload || !fields.every(([key, , required, pattern]) => {
    const value = payload[key];
    return typeof value === "string" &&
      ((!required && value === "") || new RegExp("^(" + pattern + ")$").test(value));
  }) || new Set(payload.ORDER.split(",")).size !== 4) {
    return receipt("Nieprawidłowe zgłoszenie", "Wróć do ankiety i sprawdź odpowiedzi.");
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const setup = JSON.parse(PropertiesService.getScriptProperties().getProperty("FORM_SETUP"));
    const form = FormApp.openById(setup.formId);
    const idItem = form.getItemById(setup.itemIds.SUBMISSION_ID);
    const saved = form.getResponses().some(response =>
      response.getResponseForItem(idItem)?.getResponse() === payload.SUBMISSION_ID
    );
    if (!saved) {
      if (!form.isAcceptingResponses()) {
        return receipt("Ankieta nie przyjmuje odpowiedzi", "Twoje zgłoszenie nie zostało zapisane.");
      }
      const response = form.createResponse();
      for (const [key] of fields) {
        if (payload[key] === "") continue;
        const item = form.getItemById(setup.itemIds[key]).asTextItem();
        response.withItemResponse(item.createResponse(payload[key]));
      }
      response.submit();
    }
    return receipt("Dziękujemy za udział", "Twoje odpowiedzi zostały zapisane. Możesz zamknąć tę kartę.");
  } catch {
    return receipt("Nie udało się potwierdzić zapisu", "Wróć do ankiety przyciskiem Wstecz w przeglądarce i spróbuj ponownie.");
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function receipt(title, message) {
  return HtmlService.createHtmlOutput(
    '<!doctype html><html lang="pl"><head><meta charset="utf-8"></head>' +
    '<body style="font:1rem/1.6 system-ui,sans-serif;max-width:42rem;margin:3rem auto;padding:0 1rem">' +
    "<main><h1>" + title + "</h1><p>" + message + "</p></main></body></html>"
  ).setTitle(title).addMetaTag("viewport", "width=device-width, initial-scale=1");
}
