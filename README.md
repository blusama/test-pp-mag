# Ankieta badawcza — pilotaż

Statyczna ankieta na GitHub Pages z zapisem w Google Forms. Po wyrażeniu zgody uczestnik może uzupełnić metryczkę, a następnie ocenia cztery próbki. Przycisk **Wyślij odpowiedzi** przekazuje zgłoszenie do Apps Script. Skrypt zapisuje zgłoszenie w Forms i pokazuje stronę z potwierdzeniem.

## Podłączenie Google Forms przez Apps Script

1. Utwórz nowy projekt na [script.google.com](https://script.google.com/). Wklej kod z pliku `create-google-form.gs`.
2. Uruchom funkcję `utworzFormularz` i zatwierdź dostęp do Forms. Otwórz adres edycji z dziennika wykonania. Opublikuj ten formularz i upewnij się, że przyjmuje odpowiedzi. Zachowaj wyłączone zbieranie e-maili, limit jednej odpowiedzi na konto oraz publiczne podsumowanie.
3. W Apps Script wybierz **Wdróż → Nowe wdrożenie → Aplikacja internetowa**. Ustaw **Uruchamiaj jako: ja** oraz **Kto ma dostęp: każdy**, z dostępem również bez konta Google. Uprawnienia konta uczelnianego mogą uniemożliwiać tę opcję.
4. Skopiuj adres aplikacji zakończony `/exec` do zmiennej `submissionUrl` w `forms-config.js` i opublikuj pliki strony. Adres aplikacji jest publiczny. Link do edycji formularza zachowaj u siebie.
5. Zrób próbę w oknie prywatnym. Po kliknięciu **Wyślij odpowiedzi** powinno pojawić się potwierdzenie. W formularzu sprawdź zakładkę **Odpowiedzi** i zweryfikuj cztery oceny oraz cztery wartości pewności. Opcjonalnie połącz formularz z prywatnym Arkuszem Google i sprawdź, czy zgłoszenie pojawiło się w arkuszu.

Skrypt tworzy formularz przypisany do projektu Apps Script. Kolejne uruchomienie funkcji `utworzFormularz` w tym projekcie wypisuje adres już utworzonego formularza. Wyniki ze starszego formularza znajdziesz na swoim koncie Google w dotychczasowym formularzu.

## GitHub Pages

Umieść zawartość katalogu `ankieta` w głównym katalogu swojego repozytorium. W GitHub wybierz **Settings → Pages → Deploy from a branch**, gałąź `main` i katalog `/ (root)`. Do działania strony wystarczą `index.html`, `style.css`, `survey.js` i `forms-config.js`. Plik `create-google-form.gs` służy wyłącznie do jednorazowego utworzenia formularza.

Podgląd lokalny możesz uruchomić z katalogu `ankieta` poleceniem `py -m http.server 8000`, a następnie otworzyć http://localhost:8000. Bez skonfigurowanego linku można wypróbować ankietę do ostatniej próbki.

## Dane i materiały

Formularz zapisuje losowy identyfikator zgłoszenia, wersję zestawu, kolejność wyświetlania, odpowiedź i ocenę pewności od 1 do 5 dla każdej próbki, opcjonalne kategorie z metryczki oraz datę zgłoszenia nadawaną przez Google. Identyfikator zabezpiecza przed podwójnym zapisem tego samego zgłoszenia. Odpowiedzi trafiają do skryptu w treści żądania POST.

W pilotażu użyto fragmentów [Antka](https://pl.wikisource.org/wiki/Antek_(1935)) Bolesława Prusa i [Dobrej pani](https://pl.wikisource.org/wiki/Dobra_pani) Elizy Orzeszkowej oraz dwóch tekstów wygenerowanych przez ChatGPT. Przed badaniem właściwym dobierz porównywalne tematycznie i stylistycznie próbki.
