/* =========================================================
   Tour detail page: renders one tour from data.js using ?id=
   Includes the itinerary timeline, inclusions, photos and the
   price calculator by number of guests.
   ========================================================= */
(function () {
  const root = document.getElementById("tour-root");
  const id = new URLSearchParams(location.search).get("id");
  const t = getTour(id) || null;

  if (!t) {
    root.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="empty-state">
            <i class="bi bi-map" aria-hidden="true"></i>
            <h1 class="h2 mt-2">We couldn't find that tour</h1>
            <p class="text-muted">The link may be old or mistyped. Browse every package on the tours page.</p>
            <a class="btn btn-kilig" href="tours.html">See all tours</a>
          </div>
        </div>
      </section>`;
    document.title = "Tour not found | Kilig Escapes";
    return;
  }

  const d = DESTINATIONS[t.destination];
  document.title = `${t.title} | Kilig Escapes`;
  document.querySelector('meta[name="description"]').setAttribute("content", t.blurb);

  const related = TOURS.filter((x) => x.id !== t.id && x.destination === t.destination)
    .concat(TOURS.filter((x) => x.destination !== t.destination && x.days === t.days))
    .slice(0, 3);

  const nights = Math.max(0, t.days - 1);
  const addons = ADDONS.filter((a) => !a.multiDayOnly || nights > 0);
  const addonPriceLabel = (a) =>
    a.per === "couple" ? `${peso(a.price)} per couple` : a.per === "night" ? `${peso(a.price)} per couple, per night` : `${peso(a.price)} once`;

  root.innerHTML = `
    <section class="tour-hero" aria-labelledby="tour-title">
      <img class="tour-hero-bg" src="${img(t.photos[0][0], 2000)}" alt="${esc(t.photos[0][1])}" fetchpriority="high">
      <div class="container">
        <nav aria-label="Breadcrumb">
          <ol class="breadcrumb">
            <li class="breadcrumb-item"><a href="index.html">Home</a></li>
            <li class="breadcrumb-item"><a href="tours.html">Tours</a></li>
            <li class="breadcrumb-item"><a href="tours.html?dest=${t.destination}">${esc(d.name)}</a></li>
            <li class="breadcrumb-item active" aria-current="page">${esc(t.title)}</li>
          </ol>
        </nav>
        <h1 id="tour-title">${esc(t.title)}</h1>
        <div class="tour-facts">
          <span><i class="bi bi-geo-alt-fill" aria-hidden="true"></i>${esc(t.area)}</span>
          <span><i class="bi bi-clock-fill" aria-hidden="true"></i>${esc(t.durationLabel)}</span>
          <span><i class="bi bi-star-fill" aria-hidden="true"></i>${t.rating.toFixed(1)} from ${t.reviews} reviews</span>
          <span><i class="bi bi-people-fill" aria-hidden="true"></i>Up to ${t.groupMax} guests</span>
        </div>
        <a class="btn btn-kilig mt-4" href="#price">Calculate your price</a>
      </div>
    </section>

    <section class="section-tight">
      <div class="container">
        <div class="row g-5">
          <div class="col-lg-8">
            <h2 class="h2">About this getaway</h2>
            <p class="lead mt-3">${esc(t.overview)}</p>
            <ul class="highlights mt-4">${t.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>

            <h2 class="mt-5 mb-3">Photos</h2>
            <div class="photo-strip">
              ${t.photos
                .map((p, i) => `<button type="button" data-photo="${i}" aria-label="Open photo ${i + 1} of ${t.photos.length}: ${esc(p[1])}"><img src="${img(p[0], i === 0 ? 900 : 600)}" alt="${esc(p[1])}" loading="lazy"></button>`)
                .join("")}
            </div>

            <h2 class="mt-5 mb-2">Itinerary</h2>
            <p class="text-muted mb-4">Times are approximate and can shift with weather and tides. Your guide will keep you updated on the day.</p>
            <ol class="timeline">
              ${t.itinerary.map((s) => `<li><span class="timeline-when">${esc(s.when)}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></li>`).join("")}
            </ol>

            <h2 class="mt-5 mb-4">What's included</h2>
            <div class="row g-4">
              <div class="col-md-6">
                <h3 class="h5">Included</h3>
                <ul class="incl-list incl-yes">${t.inclusions.map((x) => `<li><i class="bi bi-check-circle-fill" aria-hidden="true"></i>${esc(x)}</li>`).join("")}</ul>
              </div>
              <div class="col-md-6">
                <h3 class="h5">Not included</h3>
                <ul class="incl-list incl-no">${t.exclusions.map((x) => `<li><i class="bi bi-dash-circle" aria-hidden="true"></i>${esc(x)}</li>`).join("")}</ul>
              </div>
            </div>

            <div class="schedule-box mt-5">
              <h2 class="h5 mb-3">Schedule and meeting point</h2>
              <dl>
                <dt>Departs</dt><dd>${esc(t.departs)}</dd>
                <dt>Pickup</dt><dd>${esc(t.pickup)}</dd>
                <dt>Length</dt><dd>${esc(t.durationLabel)}</dd>
                <dt>Group size</dt><dd>1 to ${t.groupMax} guests, private to your group</dd>
                <dt>Trip type</dt><dd>${esc(t.type)}</dd>
              </dl>
            </div>
          </div>

          <div class="col-lg-4">
            <section class="calc" id="price" aria-labelledby="calc-title">
              ${stampHTML(t.price)}
              <h2 id="calc-title">Your price</h2>
              <p class="text-muted small mb-4">${peso(t.price)} per guest before add-ons.</p>

              <p class="form-label mb-2" id="guests-label">Number of guests</p>
              <div class="stepper" role="group" aria-labelledby="guests-label">
                <button type="button" id="g-minus" aria-label="Remove one guest">&minus;</button>
                <output id="guests" aria-live="polite">2</output>
                <button type="button" id="g-plus" aria-label="Add one guest">+</button>
              </div>
              <p class="small text-muted mt-2">Double dates save: 5% off for 4 or 5 guests, 8% off for 6 or more.</p>

              <label class="form-label mt-2" for="season">When are you going?</label>
              <select class="form-select" id="season">
                <option value="0">June to November</option>
                <option value="0.12">December to May (peak, +12%)</option>
              </select>

              <fieldset class="mt-4">
                <legend class="form-label">Add a romantic touch</legend>
                ${addons
                  .map(
                    (a) => `
                  <div class="form-check mb-2">
                    <input class="form-check-input" type="checkbox" id="add-${a.id}" value="${a.id}">
                    <label class="form-check-label" for="add-${a.id}">${esc(a.label)}<br><span class="small text-muted">${addonPriceLabel(a)}</span></label>
                  </div>`
                  )
                  .join("")}
              </fieldset>

              <ul class="calc-lines" id="calc-lines" aria-live="polite"></ul>
              <div class="calc-total">
                <span>Estimated total</span>
                <strong id="calc-total">${peso(t.price * 2)}</strong>
              </div>
              <p class="calc-note" id="calc-per">${peso(t.price)} per guest</p>

              <a class="btn btn-kilig w-100 mt-3" id="inquire" href="contact.html?tour=${t.id}">Ask about these dates</a>
              <p class="calc-note text-center">No payment needed to ask. We confirm the final price by email within 24 hours.</p>
            </section>
          </div>
        </div>
      </div>
    </section>

    <section class="section bg-blush" aria-labelledby="related-title">
      <div class="container">
        <h2 id="related-title" class="mb-5">You might also like</h2>
        <div class="row g-4 tour-grid pt-3">
          ${related.map((r) => `<div class="col-md-6 col-lg-4">${postcardHTML(r)}</div>`).join("")}
        </div>
      </div>
    </section>`;

  /* ---------- Photo lightbox ---------- */
  const lbItems = t.photos.map((p) => ({ src: img(p[0], 1800), alt: p[1], caption: p[1] }));
  root.querySelectorAll("[data-photo]").forEach((btn) =>
    btn.addEventListener("click", () => openLightbox(lbItems, Number(btn.dataset.photo)))
  );

  /* ---------- Price calculator ---------- */
  let guests = 2;
  const minus = document.getElementById("g-minus");
  const plus = document.getElementById("g-plus");
  const out = document.getElementById("guests");
  const season = document.getElementById("season");
  const lines = document.getElementById("calc-lines");
  const totalEl = document.getElementById("calc-total");
  const perEl = document.getElementById("calc-per");
  const inquire = document.getElementById("inquire");

  function calculate() {
    const couples = Math.ceil(guests / 2);
    const base = t.price * guests;
    const seasonRate = Number(season.value);
    const seasonAmt = base * seasonRate;
    const discRate = guests >= 6 ? 0.08 : guests >= 4 ? 0.05 : 0;
    const discAmt = (base + seasonAmt) * discRate;

    const chosen = addons
      .filter((a) => document.getElementById("add-" + a.id).checked)
      .map((a) => {
        const amt = a.per === "couple" ? a.price * couples : a.per === "night" ? a.price * couples * nights : a.price;
        return { label: a.label, amt };
      });
    const addonTotal = chosen.reduce((s, a) => s + a.amt, 0);
    const total = base + seasonAmt - discAmt + addonTotal;

    out.textContent = guests;
    minus.disabled = guests <= 1;
    plus.disabled = guests >= t.groupMax;

    let html = `<li><span>${peso(t.price)} &times; ${guests} ${guests === 1 ? "guest" : "guests"}</span><span>${peso(base)}</span></li>`;
    if (seasonAmt) html += `<li><span>Peak season (+12%)</span><span>${peso(seasonAmt)}</span></li>`;
    if (discAmt) html += `<li class="discount"><span>Group discount (${discRate * 100}%)</span><span>&minus;${peso(discAmt)}</span></li>`;
    chosen.forEach((a) => (html += `<li><span>${esc(a.label)}</span><span>${peso(a.amt)}</span></li>`));
    lines.innerHTML = html;

    totalEl.textContent = peso(total);
    perEl.textContent = `${peso(total / guests)} per guest`;

    const p = new URLSearchParams({ tour: t.id, guests, total: Math.round(total) });
    if (chosen.length) p.set("addons", chosen.map((a) => a.label).join(", "));
    if (seasonRate) p.set("season", "peak");
    inquire.href = "contact.html?" + p.toString();
  }

  minus.addEventListener("click", () => { if (guests > 1) { guests--; calculate(); } });
  plus.addEventListener("click", () => { if (guests < t.groupMax) { guests++; calculate(); } });
  season.addEventListener("change", calculate);
  addons.forEach((a) => document.getElementById("add-" + a.id).addEventListener("change", calculate));
  calculate();
})();
