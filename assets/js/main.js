/* =========================================================
   Kilig Escapes: shared helpers used on every page
   - postcard / stamp / postmark builders
   - home page sections
   - footer year
   ========================================================= */

const HEART_SVG =
  '<svg class="stamp-heart" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 14.2S1.6 10.2 1.6 5.7A3.6 3.6 0 0 1 8 3.4a3.6 3.6 0 0 1 6.4 2.3c0 4.5-6.4 8.5-6.4 8.5z"/></svg>';

/** Escape text before putting it into HTML strings */
function esc(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Perforated price stamp */
function stampHTML(price, unit = "per guest") {
  return `<div class="stamp" aria-hidden="true"><div class="stamp-inner">${HEART_SVG}<span class="stamp-price">${peso(price)}</span><span class="stamp-unit">${unit}</span></div></div>`;
}

let postmarkCount = 0;
/** Round postmark: destination on the rim, trip length in the middle */
function postmarkHTML(place, center) {
  const n = ++postmarkCount;
  return `
  <svg class="postmark" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle class="pm-ring" cx="50" cy="50" r="46"/>
    <circle class="pm-ring-thin" cx="50" cy="50" r="27"/>
    <path id="pm-top-${n}" d="M 16.5 50 A 33.5 33.5 0 0 1 83.5 50" fill="none"/>
    <path id="pm-bot-${n}" d="M 10 50 A 40 40 0 0 0 90 50" fill="none"/>
    <text font-size="11" letter-spacing="1"><textPath href="#pm-top-${n}" startOffset="50%" text-anchor="middle">${esc(place)}</textPath></text>
    <text font-size="8" letter-spacing="1.2"><textPath href="#pm-bot-${n}" startOffset="50%" text-anchor="middle">Kilig Escapes</textPath></text>
    <text x="50" y="54.5" font-size="12.5" text-anchor="middle">${esc(center)}</text>
  </svg>`;
}

/** A tour rendered as a postcard */
function postcardHTML(t, { headingLevel = 3 } = {}) {
  const d = DESTINATIONS[t.destination];
  const h = `h${headingLevel}`;
  return `
  <article class="postcard">
    <div class="postcard-photo">
      <img src="${img(t.photos[0][0], 720, 540)}" alt="${esc(t.photos[0][1])}" loading="lazy" width="720" height="540">
    </div>
    <div class="postcard-body">
      ${stampHTML(t.price)}
      ${postmarkHTML(d.name, t.postmark)}
      <p class="postcard-top"><i class="bi bi-star-fill" aria-hidden="true"></i> ${t.rating.toFixed(1)}<span class="visually-hidden"> out of 5 stars from</span> (${t.reviews}<span class="visually-hidden"> reviews</span>)</p>
      <p class="postcard-from">from ${esc(d.name)}</p>
      <${h} class="postcard-title"><a href="tour.html?id=${t.id}">${esc(t.title)}</a></${h}>
      <p class="postcard-blurb">${esc(t.blurb)}</p>
      <ul class="postcard-lines">
        <li><span>Length</span><span>${esc(t.durationLabel)}</span></li>
        <li><span>Type</span><span>${esc(t.type)}</span></li>
        <li><span>Departs</span><span>${esc(t.departs)}</span></li>
        <li><span>Price</span><span>${peso(t.price)} per guest</span></li>
      </ul>
    </div>
  </article>`;
}

/* ---------------- Photo lightbox (Bootstrap modal) ----------------
   openLightbox([{src, alt, caption}], startIndex)
   Arrow keys and the on-screen buttons move between photos. */
let lightbox = null;
function openLightbox(items, start = 0) {
  if (!lightbox) {
    const el = document.createElement("div");
    el.className = "modal fade lightbox";
    el.id = "lightbox";
    el.tabIndex = -1;
    el.setAttribute("aria-label", "Photo viewer");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `
      <div class="modal-dialog modal-dialog-centered modal-xl">
        <div class="modal-content">
          <div class="modal-body">
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close photo viewer"></button>
            <img id="lb-img" src="" alt="">
            <button type="button" class="lightbox-nav lightbox-prev" id="lb-prev" aria-label="Previous photo"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
            <button type="button" class="lightbox-nav lightbox-next" id="lb-next" aria-label="Next photo"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
          </div>
          <div class="lightbox-caption">
            <span id="lb-cap"></span>
            <span id="lb-count" class="text-nowrap" aria-live="polite"></span>
          </div>
        </div>
      </div>`;
    document.body.appendChild(el);
    lightbox = { el, modal: new bootstrap.Modal(el), items: [], i: 0 };
    const show = (step) => {
      const n = lightbox.items.length;
      lightbox.i = (lightbox.i + step + n) % n;
      const it = lightbox.items[lightbox.i];
      const imgEl = el.querySelector("#lb-img");
      imgEl.src = it.src;
      imgEl.alt = it.alt;
      el.querySelector("#lb-cap").textContent = it.caption || "";
      el.querySelector("#lb-count").textContent = `${lightbox.i + 1} of ${n}`;
    };
    lightbox.show = show;
    el.querySelector("#lb-prev").addEventListener("click", () => show(-1));
    el.querySelector("#lb-next").addEventListener("click", () => show(1));
    el.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(-1);
      if (e.key === "ArrowRight") show(1);
    });
  }
  lightbox.items = items;
  lightbox.i = start;
  lightbox.show(0);
  lightbox.modal.show();
}

/* ---------------- Home page ---------------- */
function initHome() {
  // Destination tiles with "from" prices pulled from the tour data
  const destRow = document.getElementById("dest-row");
  if (destRow) {
    destRow.innerHTML = Object.entries(DESTINATIONS)
      .map(([key, d]) => {
        const tours = TOURS.filter((t) => t.destination === key);
        const from = Math.min(...tours.map((t) => t.price));
        return `
        <a class="dest-tile" href="tours.html?dest=${key}">
          <img src="${img(d.photo, 600, 880)}" alt="${esc(d.alt)}" loading="lazy">
          <div class="dest-tile-text">
            <h3>${esc(d.name)}</h3>
            <p>${esc(d.mood)}</p>
            <span class="dest-from">${tours.length} tours, from ${peso(from)}</span>
          </div>
        </a>`;
      })
      .join("");
  }

  // Featured postcards
  const featured = document.getElementById("featured-tours");
  if (featured) {
    const picks = ["boracay-paraw-sunset", "el-nido-lagoons", "tagaytay-overnight"].map(getTour);
    featured.innerHTML = picks.map((t) => `<div class="col-md-6 col-lg-4">${postcardHTML(t)}</div>`).join("");
  }

  // Hero finder: send the choices to the tours page as URL parameters
  const finder = document.getElementById("finder-form");
  if (finder) {
    finder.addEventListener("submit", (e) => {
      e.preventDefault();
      const params = new URLSearchParams();
      const dest = finder.elements.dest.value;
      const dur = finder.elements.dur.value;
      if (dest) params.set("dest", dest);
      if (dur) params.set("dur", dur);
      window.location.href = "tours.html" + (params.toString() ? "?" + params : "");
    });
  }
}

/* ---------------- Every page ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  if (document.body.dataset.page === "home") initHome();
});
