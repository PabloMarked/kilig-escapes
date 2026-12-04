/* =========================================================
   Tours page: search, filter and sort
   Filters are kept in the URL so results can be shared,
   e.g. tours.html?dest=palawan&dur=day
   ========================================================= */
(function () {
  const form = document.getElementById("filters");
  const results = document.getElementById("tour-results");
  const countEl = document.getElementById("results-count");
  const empty = document.getElementById("empty-state");
  const sortEl = document.getElementById("sort");
  const range = document.getElementById("max-price");
  const readout = document.getElementById("price-readout");
  const MAX = Number(range.max);

  // Recommended order = order in data.js
  const order = new Map(TOURS.map((t, i) => [t.id, i]));

  const durationMatches = {
    "": () => true,
    day: (t) => t.days === 1,
    short: (t) => t.days >= 2 && t.days <= 3,
    long: (t) => t.days >= 4,
  };

  const sorters = {
    recommended: (a, b) => order.get(a.id) - order.get(b.id),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "length-asc": (a, b) => a.days - b.days || a.price - b.price,
    "length-desc": (a, b) => b.days - a.days || b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  };

  /** All text a search can match against, built once per tour */
  const haystack = new Map(
    TOURS.map((t) => [
      t.id,
      [t.title, t.blurb, t.area, t.type, DESTINATIONS[t.destination].name, ...t.highlights, ...t.itinerary.map((i) => i.title + " " + i.text), ...t.inclusions]
        .join(" ")
        .toLowerCase(),
    ])
  );

  function readState() {
    const fd = new FormData(form);
    return {
      q: (fd.get("q") || "").trim().toLowerCase(),
      dest: fd.getAll("dest"),
      type: fd.getAll("type"),
      dur: fd.get("dur") || "",
      max: Number(fd.get("max")),
      sort: sortEl.value,
    };
  }

  function updateReadout(max) {
    readout.textContent = max >= MAX ? "Any price" : "Up to " + peso(max);
  }

  function render() {
    const s = readState();
    updateReadout(s.max);

    const words = s.q.split(/\s+/).filter(Boolean);
    const list = TOURS.filter(
      (t) =>
        (s.dest.length === 0 || s.dest.includes(t.destination)) &&
        (s.type.length === 0 || s.type.includes(t.type)) &&
        durationMatches[s.dur](t) &&
        t.price <= s.max &&
        words.every((w) => haystack.get(t.id).includes(w))
    ).sort(sorters[s.sort]);

    results.innerHTML = list.map((t) => `<div class="col-md-6 col-xl-4">${postcardHTML(t, { headingLevel: 2 })}</div>`).join("");
    empty.hidden = list.length > 0;

    countEl.textContent =
      list.length === TOURS.length
        ? `Showing all ${TOURS.length} tours`
        : list.length === 0
        ? "No tours found"
        : `Showing ${list.length} of ${TOURS.length} tours`;

    syncUrl(s);
  }

  function syncUrl(s) {
    const p = new URLSearchParams();
    if (s.q) p.set("q", s.q);
    s.dest.forEach((d) => p.append("dest", d));
    s.type.forEach((d) => p.append("type", d));
    if (s.dur) p.set("dur", s.dur);
    if (s.max < MAX) p.set("max", s.max);
    if (s.sort !== "recommended") p.set("sort", s.sort);
    const qs = p.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
  }

  function loadFromUrl() {
    const p = new URLSearchParams(location.search);
    form.elements.q.value = p.get("q") || "";
    p.getAll("dest").forEach((d) => {
      const box = form.querySelector(`input[name="dest"][value="${CSS.escape(d)}"]`);
      if (box) box.checked = true;
    });
    p.getAll("type").forEach((d) => {
      const box = form.querySelector(`input[name="type"][value="${CSS.escape(d)}"]`);
      if (box) box.checked = true;
    });
    const dur = form.querySelector(`input[name="dur"][value="${CSS.escape(p.get("dur") || "")}"]`);
    if (dur) dur.checked = true;
    if (p.get("max")) range.value = p.get("max");
    if (p.get("sort") && sorters[p.get("sort")]) sortEl.value = p.get("sort");
  }

  function resetAll() {
    form.reset();
    sortEl.value = "recommended";
    // form.reset() fires before values change, so render on the next tick
    setTimeout(render, 0);
  }

  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("reset", () => setTimeout(render, 0));
  sortEl.addEventListener("change", render);
  document.getElementById("empty-reset").addEventListener("click", resetAll);

  loadFromUrl();
  render();
})();
