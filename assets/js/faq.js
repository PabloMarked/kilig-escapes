/* =========================================================
   FAQ search: filters questions and highlights matches
   ========================================================= */
(function () {
  const input = document.getElementById("faq-q");
  const items = [...document.querySelectorAll("#faq-list .accordion-item")];
  const countEl = document.getElementById("faq-count");
  const empty = document.getElementById("faq-empty");

  // Keep the original text so highlights can be removed again
  const originals = items.map((item) => ({
    btn: item.querySelector(".accordion-button"),
    body: item.querySelector(".accordion-body"),
    q: item.querySelector(".accordion-button").textContent,
    a: item.querySelector(".accordion-body").innerHTML,
  }));

  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function highlight(text, words) {
    if (!words.length) return esc(text);
    const re = new RegExp(`(${words.map(escRe).join("|")})`, "gi");
    return esc(text).replace(re, "<mark>$1</mark>");
  }

  function run() {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    items.forEach((item, i) => {
      const o = originals[i];
      const answerText = o.body.textContent;
      const hay = (o.q + " " + answerText).toLowerCase();
      const match = words.every((w) => hay.includes(w));
      item.hidden = !match;
      if (match) shown++;
      o.btn.innerHTML = `<span>${highlight(o.q, words)}</span>`; // span keeps spaces (button is flex)
      // Only answers without links are re-highlighted, so markup is never broken
      if (!/<a /.test(o.a)) o.body.innerHTML = highlight(answerText, words);
    });
    empty.hidden = shown > 0;
    countEl.textContent = words.length ? `${shown} of ${items.length} questions match` : `${items.length} questions`;
  }

  input.addEventListener("input", run);
  run();
})();
