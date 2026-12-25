# Password Generator

Rozpracované řešení [výzvy Frontend Mentor](https://www.frontendmentor.io/challenges/password-generator-app-Mr8CLycqjh) v čistém HTML, CSS a JavaScriptu. Bez frameworku a bez externích závislostí.

## Spuštění

Vyžaduje Node.js 20 nebo novější. Instalace balíčků není potřeba.

```sh
npm start
```

Otevři `http://localhost:5173`. Aplikaci spouštěj přes lokální server, protože používá JavaScriptové moduly. Pro nasazení stačí statický hosting s HTTPS.

```sh
npm test
```

Testy ověřují všechny kombinace voleb, délky, zastoupení vybraných typů znaků, chybové vstupy a stupně ukazatele síly.

## Hotové části

- Responzivní rozhraní podle dodaného náhledu, lokální font JetBrains Mono a dodané SVG ikony.
- Posuvník délky 0–20 s aktuální hodnotou a barevnou stopou; pro generování je potřeba alespoň jeden znak.
- Výběr velkých a malých písmen, číslic a symbolů.
- Generování pomocí `crypto.getRandomValues()`, s rovnoměrným výběrem a zaručeným zastoupením každé vybrané skupiny.
- Kontrola prázdného výběru a délky, která nestačí pro vybrané skupiny.
- Čtyři stupně ukazatele síly podle délky a různorodosti znaků. Jde o orientační pravidla rozhraní, nikoli odborné posouzení hesla.
- Kopírování do schránky s potvrzením; při nedostupné schránce se heslo označí pro ruční kopírování.
- Ovládání klávesnicí, viditelný focus, popisky a oznámení pro čtečky obrazovky.

Hesla vznikají pouze v prohlížeči. Aplikace je nikam neodesílá a neukládá je do úložiště.

## Další kroky

- Porovnat přesné rozměry a všechny stavy se soukromým návrhem. Dosavadní vizuální předlohou je `preview.jpg`.
- Dokončit vizuální kontrolu v desktopových a mobilních prohlížečích a kontrolu se čtečkou obrazovky.
- Připravit finální screenshoty a nasazení.

Soukromé designové soubory ani odkazy do repozitáře nepatří. Původní pravidla v `.gitignore` zůstávají zachovaná.

## Struktura

- `index.html` – sémantické rozhraní.
- `styles.css` – vzhled, responzivita a stavy ovládacích prvků.
- `password-generator.js` – samostatná logika generování a orientační ukazatel síly.
- `script.js` – propojení formuláře, výsledku a schránky.
- `scripts/serve.js` – lokální statický server.
- `tests/` – testy s vestavěným Node.js test runnerem.
