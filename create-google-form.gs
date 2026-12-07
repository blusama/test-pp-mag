function utworzFormularz() {
  const form = FormApp.create("Rozpoznawanie treści AI — odpowiedzi pilotażu", false);
  form.setDescription("Sprawdź uzupełnione pola i kliknij „Prześlij”, aby zapisać odpowiedzi.");
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setPublishingSummary(false);
  form.setConfirmationMessage("Dziękujemy za udział. Odpowiedzi zostały zapisane.");

  const fields = [
    ["CONSENT", "Mam ukończone 18 lat i dobrowolnie zgadzam się na udział w pilotażu", true, "Tak"],
    ["INSTRUMENT", "Wersja zestawu", true, "pilot-text-v1"],
    ["ORDER", "Kolejność próbek", true, "t[1-4],t[1-4],t[1-4],t[1-4]"],
    ["T1", "Ocena próbki t1", true, "Człowiek|Sztuczna inteligencja|Nie wiem"],
    ["T2", "Ocena próbki t2", true, "Człowiek|Sztuczna inteligencja|Nie wiem"],
    ["T3", "Ocena próbki t3", true, "Człowiek|Sztuczna inteligencja|Nie wiem"],
    ["T4", "Ocena próbki t4", true, "Człowiek|Sztuczna inteligencja|Nie wiem"],
    ["AGE", "Przedział wiekowy", false, "18–24|25–34|35–44|45–54|55–64|65\\+"],
    ["GENDER", "Płeć", false, "Kobieta|Mężczyzna|Inna odpowiedź"],
    ["EDUCATION", "Najwyższe ukończone wykształcenie", false, "Podstawowe lub gimnazjalne|Zawodowe lub branżowe|Średnie lub policealne|Wyższe"],
    ["FREQUENCY", "Częstotliwość korzystania z generatywnej AI", false, "Nigdy|Rzadziej niż raz w tygodniu|Kilka razy w tygodniu|Codziennie"]
  ];
  const items = [];
  for (const [key, title, required, pattern] of fields) {
    const item = form.addTextItem().setTitle(title).setRequired(required);
    items.push({key, item, pattern});
  }
  const template = form.createResponse();
  for (const {key, item} of items) {
    template.withItemResponse(item.createResponse("PILOT_" + key));
  }
  const address = template.toPrefilledUrl();
  for (const {item, pattern} of items) {
    item.setValidation(FormApp.createTextValidation().requireTextMatchesPattern("^(" + pattern + ")$").build());
  }
  console.log("Edytuj formularz i opublikuj go: " + form.getEditUrl());
  console.log("Wklej ten adres do forms-config.js: " + address);
}
