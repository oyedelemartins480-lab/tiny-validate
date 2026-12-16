/*! tiny-validate | MIT | Martins Oyedele */
(function (root) {
  "use strict";

  const isBlank = (v) => v == null || v === false || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length);

  /* A rule takes (value, allValues) and returns an error message, or nothing when happy. */
  const rules = {
    required: (message = "This is required") => Object.assign((v) => (isBlank(v) ? message : null), { seesBlank: true }),

    email: (message = "Enter an email like ada@example.com") => (v) =>
      /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(v.trim()) ? null : message,

    phoneNG: (message = "Enter an 11-digit number like 0803 123 4567") => (v) =>
      /^(?:\+?234|0)[789][01]\d{8}$/.test(v.replace(/[\s()-]/g, "")) ? null : message,

    min: (n, message) => (v) => (v.length >= n ? null : message || `Use at least ${n} characters. You have ${v.length}`),
    max: (n, message) => (v) => (v.length <= n ? null : message || `Keep it under ${n + 1} characters. You have ${v.length}`),

    number: ({ min = -Infinity, max = Infinity } = {}, message) => (v) => {
      const n = Number(String(v).replace(/,/g, ""));
      if (!Number.isFinite(n)) return message || "Enter a number";
      if (n < min) return message || `Enter ${min.toLocaleString("en")} or more`;
      if (n > max) return message || `Enter ${max.toLocaleString("en")} or less`;
      return null;
    },

    pattern: (regex, message = "Check this and try again") => (v) => {
      regex.lastIndex = 0; // a /g regex remembers where it stopped last time
      return regex.test(v) ? null : message;
    },

    same: (other, message = "These don't match") =>
      Object.assign((v, all) => (v === all[other] ? null : message), { seesBlank: true }),
  };

  /** First failing message for each field: { email: "Enter an email…" }. Empty means valid. */
  function check(values, schema) {
    const errors = {};
    for (const [field, list] of Object.entries(schema)) {
      for (const rule of [].concat(list)) {
        const value = values[field];
        // An optional field left empty is fine, so most rules skip blanks.
        if (isBlank(value) && !rule.seesBlank) continue;
        const message = rule(value ?? "", values);
        if (message) { errors[field] = message; break; }
      }
    }
    return errors;
  }

  function read(form) {
    const values = {};
    for (const [key, value] of new FormData(form)) {
      values[key] = key in values ? [].concat(values[key], value) : value;
    }
    return values;
  }

  let counter = 0;

  /** Wire a schema to a <form>. Returns a function that removes it again. */
  function attach(form, schema, onValid) {
    const touched = new Set();
    form.noValidate = true;

    const inputs = (name) => {
      const found = form.elements[name];
      return !found ? [] : found instanceof RadioNodeList ? [...found] : [found];
    };

    function show(name, message) {
      const all = inputs(name);
      if (!all.length) return;
      const anchor = all[all.length - 1];
      let note = form.querySelector(`[data-error-for="${CSS.escape(name)}"]`);
      if (!note && message) {
        note = document.createElement("p");
        note.className = "tv-error";
        note.dataset.errorFor = name;
        (anchor.closest("label") || anchor).after(note);
      }
      if (note) {
        note.id ||= `tv-error-${++counter}`;
        note.textContent = message || "";
        note.hidden = !message;
      }
      for (const el of all) {
        message ? el.setAttribute("aria-invalid", "true") : el.removeAttribute("aria-invalid");
        const ids = new Set((el.getAttribute("aria-describedby") || "").split(" ").filter(Boolean));
        if (note) message ? ids.add(note.id) : ids.delete(note.id);
        ids.size ? el.setAttribute("aria-describedby", [...ids].join(" ")) : el.removeAttribute("aria-describedby");
      }
    }

    function refresh() {
      const errors = check(read(form), schema);
      for (const name of touched) show(name, errors[name]);
      return errors;
    }

    const onBlur = (e) => {
      if (e.target.name in schema && !isBlank(e.target.value)) { touched.add(e.target.name); refresh(); }
    };
    const onInput = (e) => { if (touched.has(e.target.name) || touched.size) refresh(); };
    const onSubmit = (e) => {
      Object.keys(schema).forEach((name) => touched.add(name));
      const errors = refresh();
      const bad = Object.keys(errors);
      if (bad.length) {
        e.preventDefault();
        // Focus the first problem in page order, not schema order.
        [...form.elements].find((el) => bad.includes(el.name))?.focus();
      } else if (onValid) {
        e.preventDefault();
        onValid(read(form));
      }
    };

    form.addEventListener("focusout", onBlur);
    form.addEventListener("input", onInput);
    form.addEventListener("submit", onSubmit);
    return () => {
      form.removeEventListener("focusout", onBlur);
      form.removeEventListener("input", onInput);
      form.removeEventListener("submit", onSubmit);
    };
  }

  const api = { rules, check, attach };
  if (typeof module !== "undefined") module.exports = api;
  else root.TinyValidate = api;
})(globalThis);
