<p align="center"><img src="assets/banner.svg" alt="tiny-validate" width="100%"></p>

[![CI](https://github.com/oyedelemartins480-lab/tiny-validate/actions/workflows/ci.yml/badge.svg)](https://github.com/oyedelemartins480-lab/tiny-validate/actions/workflows/ci.yml) ![JavaScript](https://img.shields.io/badge/JavaScript-fbbf24?style=flat&labelColor=0e131b) ![zero dependencies](https://img.shields.io/badge/zero%20dependencies-fbbf24?style=flat&labelColor=0e131b) ![accessible](https://img.shields.io/badge/accessible-fbbf24?style=flat&labelColor=0e131b) [![MIT](https://img.shields.io/badge/licence-MIT-8b98a9?style=flat)](LICENSE)

Validation usually ends up as a pile of `if` statements and a red "Invalid input". This is one file that checks a form, puts a helpful message beside the right field, and tells screen readers about it.

<p align="center"><img src="assets/demo.png" alt="A sign-up form showing specific errors under the phone and password fields" width="640"></p>

## Use it

```html
<form id="signup">
  <label>Phone number <input name="phone" type="tel"></label>
  <label>Password <input name="password" type="password"></label>
  <button>Create account</button>
</form>

<script src="tiny-validate.js"></script>
<script>
  const { rules: r, attach } = TinyValidate;

  attach(document.querySelector("#signup"), {
    phone:    [r.required("We need a number to reach you"), r.phoneNG()],
    password: [r.required(), r.min(8)],
  }, (values) => {
    // only runs when everything is valid
  });
</script>
```

Leave the last argument out and a valid form submits the normal way.

## Rules

| Rule | Example message |
| --- | --- |
| `required()` | This is required |
| `email()` | Enter an email like ada@example.com |
| `phoneNG()` | Enter an 11-digit number like 0803 123 4567 |
| `min(8)`, `max(50)` | Use at least 8 characters. You have 3 |
| `number({ min, max })` | Enter 100 or more |
| `pattern(/regex/)` | Check this and try again |
| `same("password")` | These don't match |

Every rule takes your own message as its last argument. Your own rule is a function that returns a message, or nothing:

```js
const notAdmin = (value) => value === "admin" ? "That name is taken" : null;
```

## Check on the server too

Browser checks are for kindness, not security, because anyone can skip them. The same schema works in Node:

```js
const { check, rules: r } = require("tiny-validate");

check({ phone: "0803" }, { phone: r.phoneNG() });
// { phone: "Enter an 11-digit number like 0803 123 4567" }
```

An empty object means everything passed.

## How it behaves

- **It waits.** Nothing turns red while you are still typing a field for the first time. It checks when you leave it.
- **It forgives quickly.** Once a field is marked wrong, it clears the moment you fix it.
- **On submit it takes you there.** Focus moves to the first problem on the page.
- **It speaks.** Bad fields get `aria-invalid`, and the message is linked with `aria-describedby`.
- **Optional means optional.** Without `required`, an empty field passes every other rule except `same`.

Style the messages with `.tv-error` and the fields with `[aria-invalid]`. To choose where a message goes, add your own `<p data-error-for="phone" hidden></p>`.

Try the demo by opening [`demo/index.html`](demo/index.html).

## Licence

MIT. See [LICENSE](LICENSE).

---

Built by [Martins Oyedele](https://wmars.live) in Lagos, Nigeria.
