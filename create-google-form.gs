function utworzFormularz() {
  const form = FormApp.create("Rozpoznawanie treści AI — odpowiedzi", false);
  form.setDescription("Sprawdź uzupełnione pola i kliknij „Prześlij”, aby zapisać odpowiedzi.");
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setPublishingSummary(false);
  form.setConfirmationMessage("Dziękujemy za udział. Odpowiedzi zostały zapisane.");

  const fields = [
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
