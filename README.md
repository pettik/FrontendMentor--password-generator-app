# Password Generator

Dokončená implementace [výzvy Frontend Mentor](https://www.frontendmentor.io/challenges/password-generator-app-Mr8CLycqjh) v čistém HTML, CSS a JavaScriptu. Bez frameworku a bez externích závislostí.

Náhledy implementace: [desktop](./docs/screenshots/desktop.png) a [mobil](./docs/screenshots/mobile.png).

## Spuštění

Vyžaduje Node.js 20 nebo novější. Instalace balíčků není potřeba.

```sh
npm start
```

Otevři `http://localhost:5173`. Aplikaci spouštěj přes lokální server, protože používá JavaScriptové moduly. Pro nasazení stačí statický hosting s HTTPS.

```sh
npm test
```

Testy ověřují všechny kombinace voleb, délky, zastoupení vybraných typů znaků, chybové vstupy, stupně ukazatele síly a HTTP server včetně ochrany interních souborů projektu.

```sh
npm run test:browser
```

Pro testy rozhraní je potřeba nainstalovaný Chrome nebo Edge. Skript prohlížeč vyhledá; vlastní cestu lze zadat proměnnou `BROWSER_PATH`. Používá dočasný profil a lokální server, nezasahuje do běžného profilu prohlížeče.

V headless Chromu prošlo všech 13 kontrol v rozměrech 1440 × 1024, 768 × 1024, 375 × 812, 320 × 740 a 280 × 720, tedy celkem 65 kontrol. Testy pokrývají skutečný formulář, posuvník, chybové stavy, všechny kombinace voleb, všechny stupně síly, horizontální přetékání, popisky a focus. Schránka je v testech simulovaná včetně zamítnutého přístupu, chybějícího API a opožděných odpovědí. Testy také obnoví oba screenshoty implementace.

## Hotové části

- Responzivní rozhraní podle dodaného náhledu, lokální font JetBrains Mono a dodané SVG ikony.
- Posuvník délky 0–20 s aktuální hodnotou a barevnou stopou; pro generování je potřeba alespoň jeden znak.
- Výběr velkých a malých písmen, číslic a symbolů.
- Generování pomocí `crypto.getRandomValues()`, s rovnoměrným výběrem a zaručeným zastoupením každé vybrané skupiny.
- Kontrola prázdného výběru a délky, která nestačí pro vybrané skupiny.
- Čtyři stupně ukazatele síly podle délky a různorodosti znaků. Jde o orientační pravidla rozhraní, nikoli odborné posouzení hesla.
- Kopírování do schránky s potvrzením; při nedostupné schránce se heslo označí pro ruční kopírování.
- Viditelné instrukce při zamítnuté schránce a ochrana před opožděnou odpovědí pro dřívější heslo.
- Ovládání klávesnicí, viditelný focus, popisky a oznámení pro čtečky obrazovky.

Hesla vznikají pouze v prohlížeči. Aplikace je nikam neodesílá a neukládá je do úložiště.

## Build a nasazení

```sh
npm run build
```

Výsledný adresář `dist/` obsahuje HTML, CSS, JavaScript a potřebné lokální assety. Je připravený pro libovolný statický hosting s HTTPS, včetně hostingu v podadresáři. Build kopíruje pouze výslovně vyjmenované veřejné soubory aplikace. Není potřeba serverová část ani proměnné prostředí.

Samotné zveřejnění na hostingu není součástí tohoto lokálního dokončení.

## Vizuální podklad a ověření

Vzhled vychází z dodaného `preview.jpg`. Soukromý návrh nebyl v tomto prostředí přístupný, takže přesná shoda se všemi jeho rozměry a stavy není ověřená. Desktopová i mobilní implementace má vlastní screenshoty. Automatická kontrola proběhla v Chromu; samostatná kontrola ve Firefoxu, Safari a se čtečkou obrazovky neproběhla.

Soukromé designové soubory ani odkazy do repozitáře nepatří. Původní pravidla v `.gitignore` zůstávají zachovaná.

## Struktura

- `index.html` – sémantické rozhraní.
- `styles.css` – vzhled, responzivita a stavy ovládacích prvků.
- `password-generator.js` – samostatná logika generování a orientační ukazatel síly.
- `script.js` – propojení formuláře, výsledku a schránky.
- `scripts/serve.js` – lokální statický server.
- `scripts/server.js` – obsluha veřejných souborů.
- `scripts/build.js` – sestavení veřejných souborů do `dist/`.
- `scripts/check-browser.js` – kontroly rozhraní a screenshoty v headless prohlížeči.
- `tests/` – testy s vestavěným Node.js test runnerem a testy formuláře v prohlížeči.
