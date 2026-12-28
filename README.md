# Password Generator

A completed implementation of the [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/password-generator-app-Mr8CLycqjh), built with plain HTML, CSS, and JavaScript. No framework or external dependencies.

## Screenshot

![Desktop password generator with a length slider, character options, and a strength indicator](./docs/screenshots/desktop.png)

Also available: [mobile screenshot](./docs/screenshots/mobile.png).

## Links

- Source code: [GitHub](https://github.com/pettik/FrontendMentor--password-generator-app).
- Live site: a public deployment URL has not been confirmed yet.

## Built with

- **HTML5** - semantic markup, native form controls, labels, and screen reader announcements.
- **CSS** - Grid, Flexbox, custom properties, media queries, and a locally hosted JetBrains Mono font.
- **JavaScript** - ES modules, form events, the Web Crypto API, and the Clipboard API.
- **Node.js 20+** - the built-in `node:test` runner, an HTTP server, and a build script using standard modules.
- **Headless Chrome / Edge** - interface checks at precise desktop, tablet, and mobile viewport sizes, plus screenshot generation.

## What I learned

- **Custom styling needs to preserve native control behavior.** The slider and checkboxes remain native HTML inputs. CSS changes their appearance while labels, keyboard interaction, and visible focus remain part of the solution. The slider's filled track updates through the `--range-progress` CSS custom property on each `input` event.
- **Secure randomness is only part of password generation.** `crypto.getRandomValues()` supplies random numbers. When converting them to character indices, values at or above the evenly divisible limit are discarded so that the modulo operation does not favor particular characters. A complete candidate is generated again if it is missing any selected character type. This also avoids assigning a fixed position to any character group.
- **Copying is asynchronous and can fail.** The "Copied" confirmation appears only after `navigator.clipboard.writeText()` succeeds. If access is denied or the API is unavailable, the password is selected and manual copying instructions appear. A request identifier prevents a delayed response from changing the state of a newly generated password.
- **Window dimensions do not always match the tested viewport.** Headless Chrome on this machine enforced a minimum window width of 500 px. The tests therefore load the application inside an iframe with precise dimensions and check its actual width and height. This makes it possible to verify mobile layouts at 280, 320, and 375 px as well.

## Challenges

- **Balancing password length and selected character groups.** A three-character password cannot contain all four groups. The form explains this constraint, moves focus to the slider, and preserves the last valid password so it can still be copied.
- **Fitting the strength indicator on narrow screens.** The checks cover all four ratings because the longer "Too weak!" label can overflow even when "Medium" fits. At the narrowest sizes, the panel's contents can wrap onto another line.
- **Testing clipboard failures independently of the machine's permissions.** The tests simulate success, denial, a missing API, and delayed responses. These cases can be repeated whenever the interface changes.

## Continued development

- Check the custom slider, checkboxes, and focus states in Safari and Firefox, including on physical mobile devices.
- Walk through the complete generation and copying flow with a screen reader, including error announcements and strength updates.
- Add visual regression tests for hover, focus, and error states. The current screenshots show the default desktop and mobile interfaces.

## Getting started

Requires Node.js 20 or later. No package installation is needed.

```sh
npm start
```

Open `http://localhost:5173`. Run the application through a local server because it uses JavaScript modules. Deployment requires a static hosting service with HTTPS.

## Testing

```sh
npm test
```

The tests cover every combination of character options, password lengths, inclusion of selected character types, invalid inputs, strength ratings, and the HTTP server's protection of internal project files.

```sh
npm run test:browser
```

Interface tests require an installed copy of Chrome or Edge. The script locates the browser automatically; a custom path can be supplied through the `BROWSER_PATH` environment variable. It uses a temporary profile and a local server, leaving the regular browser profile untouched.

All 13 checks passed in headless Chrome at 1440 x 1024, 768 x 1024, 375 x 812, 320 x 740, and 280 x 720, for a total of 65 checks. They exercise the actual form, slider, validation, every option combination, all strength ratings, horizontal overflow, labels, and focus. The clipboard is simulated, including denied access, an unavailable API, and delayed responses. The tests also regenerate both application screenshots.

## Features

- A responsive interface based on the supplied preview, using a local JetBrains Mono font and the supplied SVG icons.
- A length slider from 0 to 20 with a live value and a filled track; generation requires at least one character.
- Options for uppercase letters, lowercase letters, numbers, and symbols.
- Uniform password generation using `crypto.getRandomValues()`, with every selected character group guaranteed to appear.
- Validation for an empty selection and a length too short to include all selected groups.
- Four strength ratings based on length and character variety. These are approximate UI ratings based on simple rules.
- Clipboard copying with confirmation; if the clipboard is unavailable, the password is selected for manual copying.
- Visible instructions when clipboard access is denied, plus protection against delayed responses for an earlier password.
- Keyboard controls, visible focus, labels, and screen reader announcements.

Passwords are generated entirely in the browser. The application does not send them to a server or save them in browser storage.

## Build and deployment

```sh
npm run build
```

The resulting `dist/` directory contains the HTML, CSS, JavaScript, and required local assets. It is ready for static hosting with HTTPS, including deployment in a subdirectory. The build copies only an explicit list of public application files. No backend or environment variables are required.

The build command prepares files locally; it does not publish them to a hosting provider.

## Visual reference and validation

The interface is based on the supplied `preview.jpg`. The private design was not accessible in this environment, so an exact match against all its dimensions and states has not been verified. The desktop and mobile implementations have their own screenshots. Automated checks ran in Chrome; separate checks in Firefox, Safari, and with a screen reader have not been performed.

Private design files and links must stay out of the repository. The original `.gitignore` rules remain unchanged.

## Project structure

- `index.html` - semantic interface.
- `styles.css` - styling, responsive layouts, and control states.
- `password-generator.js` - standalone generation logic and the approximate strength rating.
- `script.js` - connects the form, result, and clipboard.
- `scripts/serve.js` - local static server.
- `scripts/server.js` - serves public files.
- `scripts/build.js` - copies public files into `dist/`.
- `scripts/check-browser.js` - interface checks and screenshots in a headless browser.
- `tests/` - tests using Node.js's built-in test runner and in-browser form checks.
