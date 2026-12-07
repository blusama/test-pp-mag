# Ankieta badawcza — pilotaż

Statyczna ankieta na GitHub Pages z zapisem w Google Forms. Po ocenie czterech próbek i opcjonalnym wypełnieniu metryczki uczestnik przechodzi do formularza z uzupełnionymi odpowiedziami. Zapis następuje po kliknięciu **Prześlij** w Google Forms.

## Podłączenie Google Forms

Wersja ze skalą pewności wymaga nowego formularza z czterema dodatkowymi polami. Jeżeli podłączasz ją do już opublikowanej strony, najpierw wykonaj kroki poniżej i podmień adres w `forms-config.js`, a potem opublikuj pliki strony.

1. Utwórz nowy projekt na [script.google.com](https://script.google.com/). Wklej kod z pliku `create-google-form.gs`.
2. Uruchom funkcję `utworzFormularz` i udziel zgody na utworzenie formularza na Twoim koncie. Uruchom ją raz, ponieważ każde uruchomienie tworzy osobny formularz.
3. Otwórz adres edycji z dziennika wykonania. Kliknij **Opublikuj** i ustaw dostęp dla każdego, kto ma link. W ustawieniach pozostaw wyłączone zbieranie e-maili i ograniczenie do jednej odpowiedzi. Sprawdź dostęp bez logowania w oknie prywatnym. Konta uczelniane mogą ograniczać dostęp spoza domeny.
4. Skopiuj drugi adres wypisany w dzienniku i wklej go między cudzysłowy w `forms-config.js`. Adres ma zawierać parametry `entry.…` ze znacznikami `PILOT_…`. To adres do wypełniania, który może znaleźć się w publicznym repozytorium.
5. Po opublikowaniu strony wypełnij próbę w oknie prywatnym, potwierdź wysyłkę w Google Forms i sprawdź zakładkę **Odpowiedzi**. Google Forms umożliwia pobranie CSV lub połączenie z Arkuszami Google. Usuń zgłoszenie próbne przed rozpoczęciem zbierania danych.

## GitHub Pages

Umieść zawartość katalogu `ankieta` w głównym katalogu swojego repozytorium. W GitHub wybierz **Settings → Pages → Deploy from a branch**, gałąź `main` i katalog `/ (root)`. Do działania strony wystarczą `index.html`, `style.css`, `survey.js` i `forms-config.js`. Plik `create-google-form.gs` służy wyłącznie do jednorazowego utworzenia formularza.

Podgląd lokalny możesz uruchomić z katalogu `ankieta` poleceniem `py -m http.server 8000`, a następnie otworzyć http://localhost:8000. Bez skonfigurowanego linku można przejść ankietę do końca metryczki.

## Dane i materiały

Formularz zapisuje wersję zestawu, kolejność wyświetlania, odpowiedź i ocenę pewności od 1 do 5 dla każdej próbki, opcjonalne kategorie z metryczki oraz datę zgłoszenia nadawaną przez Google. W metryczce dostępne są kategorie „14 lat lub mniej” i „15–17”. Przed potwierdzeniem wartości są już przekazane Google w adresie formularza i mogą być widoczne w historii przeglądarki. Uczestnik może zmienić odpowiedzi przed wysłaniem.

W pilotażu użyto fragmentów [Antka](https://pl.wikisource.org/wiki/Antek_(1935)) Bolesława Prusa i [Dobrej pani](https://pl.wikisource.org/wiki/Dobra_pani) Elizy Orzeszkowej oraz dwóch tekstów wygenerowanych przez ChatGPT. Przed badaniem właściwym dobierz porównywalne tematycznie i stylistycznie próbki.
