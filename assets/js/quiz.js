/* =========================================================
   "Find your match" quiz
   Scores every tour out of 100 against four answers:
   time (30), moment (30), budget (25), travel (15).
   ========================================================= */
(function () {
  const form = document.getElementById("quiz");
  const steps = [...form.querySelectorAll(".quiz-step")];
  const bar = document.getElementById("quiz-bar");
  const back = document.getElementById("quiz-back");
  const next = document.getElementById("quiz-next");
  const error = document.getElementById("quiz-error");
  const resultsBox = document.getElementById("quiz-results");
  const grid = document.getElementById("results-grid");
  const summary = document.getElementById("results-summary");
  let step = 0;

  const momentRules = {
    cozy:   { dest: "tagaytay", vibes: ["cozy", "food"], label: "cool-air views" },
    sea:    { dest: null, vibes: ["sea"], label: "reefs and boat days", bonusDest: ["batangas", "bohol"] },
    sunset: { dest: "boracay", vibes: ["photo", "relax"], label: "white-sand sunsets" },
    lagoon: { dest: "palawan", vibes: ["adventure"], label: "hidden lagoons" },
    hills:  { dest: "bohol", vibes: ["culture", "nature"], label: "hills and heritage" },
  };
  const timeBucket = (days) => (days === 1 ? "day" : days <= 3 ? "weekend" : "long");
  const timeOrder = ["day", "weekend", "long"];

  function score(t, a) {
    let s = 0;
    const why = [];

    // Time: exact bucket 30, neighbouring bucket 12
    const gap = Math.abs(timeOrder.indexOf(timeBucket(t.days)) - timeOrder.indexOf(a.time));
    if (gap === 0) { s += 30; why.push(`fits your ${a.time === "day" ? "single day" : a.time === "weekend" ? "weekend" : "longer trip"}`); }
    else if (gap === 1) s += 12;

    // Moment: right destination 30, otherwise matching vibes
    const rule = momentRules[a.moment];
    if (rule.dest && t.destination === rule.dest) { s += 30; why.push(`known for ${rule.label}`); }
    else {
      let m = rule.vibes.some((v) => t.vibes.includes(v)) ? 18 : 0;
      if (rule.bonusDest && rule.bonusDest.includes(t.destination)) m += 10;
      s += Math.min(m, 30);
      if (m >= 18) why.push(`good for ${rule.label}`);
    }

    // Budget
    const budget = Number(a.budget);
    if (t.price <= budget) { s += 25; if (budget < 999999) why.push("within budget"); }
    else if (t.price <= budget * 1.5) s += 10;

    // Travel
    if (a.travel === "any" || a.travel === t.travel) { s += 15; if (a.travel === "drive") why.push("no flight needed"); }
    else if (a.travel === "flight" && t.travel === "drive") s += 8;

    return { tour: t, score: s, why };
  }

  function answers() {
    const fd = new FormData(form);
    return { time: fd.get("time"), moment: fd.get("moment"), budget: fd.get("budget"), travel: fd.get("travel") };
  }

  function showStep(i) {
    step = i;
    steps.forEach((el, n) => (el.hidden = n !== i));
    bar.style.width = `${((i + 1) / steps.length) * 100}%`;
    back.disabled = i === 0;
    next.textContent = i === steps.length - 1 ? "See our matches" : "Next question";
    error.hidden = true;
    steps[i].querySelector("legend").focus();
  }

  function currentAnswered() {
    return !!steps[step].querySelector("input:checked");
  }

  function showResults() {
    const a = answers();
    const ranked = TOURS.map((t) => score(t, a)).sort((x, y) => y.score - x.score || x.tour.price - y.tour.price).slice(0, 3);
    grid.innerHTML = ranked
      .map(
        (r) => `
        <div class="col-md-6 col-lg-4">
          <p class="match-score"><span><i class="bi bi-heart-fill me-1" aria-hidden="true"></i>${r.score}% match</span>${r.why.length ? `<small>${esc(r.why.join(", "))}</small>` : ""}</p>
          ${postcardHTML(r.tour)}
        </div>`
      )
      .join("");
    summary.textContent = `Ranked from all ${TOURS.length} packages by trip length, the moment you picked, budget and travel time.`;
    form.hidden = true;
    resultsBox.hidden = false;
    document.getElementById("results-title").focus();
  }

  next.addEventListener("click", () => {
    if (!currentAnswered()) { error.hidden = false; return; }
    if (step < steps.length - 1) showStep(step + 1);
    else showResults();
  });
  back.addEventListener("click", () => step > 0 && showStep(step - 1));

  form.addEventListener("change", () => (error.hidden = true));

  // Clicking or tapping an answer moves on after a short pause.
  // Keyboard users (arrow keys change radios) move on with the Next button instead.
  form.addEventListener("pointerup", (e) => {
    if (!e.target.closest(".quiz-options label")) return;
    const at = step;
    setTimeout(() => {
      if (step === at && at < steps.length - 1 && currentAnswered()) showStep(at + 1);
    }, 300);
  });

  document.getElementById("quiz-restart").addEventListener("click", () => {
    form.reset();
    form.hidden = false;
    resultsBox.hidden = true;
    showStep(0);
  });

  // Initial state without stealing focus on page load
  steps.forEach((el, n) => (el.hidden = n !== 0));
})();
