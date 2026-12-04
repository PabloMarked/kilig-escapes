/* =========================================================
   Gallery page: destination filter, lightbox, testimonials
   ========================================================= */
(function () {
  const grid = document.getElementById("gallery");
  const filterBar = document.getElementById("gallery-filters");
  const countEl = document.getElementById("gallery-count");
  const heights = [760, 460, 620]; // varied crops give the masonry its rhythm
  let current = [];

  function renderGallery(dest) {
    current = GALLERY.filter((g) => !dest || g.dest === dest);
    grid.innerHTML = current
      .map((g, i) => {
        const place = DESTINATIONS[g.dest].name;
        return `
        <figure>
          <button type="button" data-index="${i}" aria-label="View larger: ${esc(g.alt)}">
            <img src="${img(g.key, 600, heights[i % 3])}" alt="${esc(g.alt)}" loading="lazy" width="600" height="${heights[i % 3]}">
          </button>
          <figcaption>${esc(place)}</figcaption>
        </figure>`;
      })
      .join("");
    countEl.textContent = dest
      ? `${current.length} photos from ${DESTINATIONS[dest].name}`
      : `${current.length} photos from all five destinations`;
  }

  filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    filterBar.querySelectorAll("[data-filter]").forEach((b) => {
      const on = b === btn;
      b.setAttribute("aria-pressed", on);
      b.classList.toggle("btn-kilig", on);
      b.classList.toggle("btn-ink", !on);
    });
    renderGallery(btn.dataset.filter);
  });

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-index]");
    if (!btn) return;
    const items = current.map((g) => ({
      src: img(g.key, 1800),
      alt: g.alt,
      caption: `${g.alt}. ${DESTINATIONS[g.dest].name}`,
    }));
    openLightbox(items, Number(btn.dataset.index));
  });

  // Start with "All places" styled as active
  const first = filterBar.querySelector('[data-filter=""]');
  first.classList.replace("btn-ink", "btn-kilig");
  renderGallery("");

  /* ---------- Love notes carousel ---------- */
  const inner = document.getElementById("notes-inner");
  const dots = document.getElementById("notes-dots");
  inner.innerHTML = TESTIMONIALS.map((n, i) => {
    const tour = getTour(n.tour);
    return `
      <div class="carousel-item${i === 0 ? " active" : ""}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${TESTIMONIALS.length}">
        <figure class="note-card">
          <img src="${img(n.photo, 400, 400)}" alt="Photo shared by ${esc(n.names)}" loading="lazy">
          <div>
            <blockquote>&ldquo;${esc(n.quote)}&rdquo;</blockquote>
            <figcaption><strong>${esc(n.names)}</strong>, ${esc(n.from)}<br>
              Traveled on <a href="tour.html?id=${tour.id}">${esc(tour.title)}</a></figcaption>
          </div>
        </figure>
      </div>`;
  }).join("");
  dots.innerHTML = TESTIMONIALS.map(
    (n, i) =>
      `<button type="button" data-bs-target="#notes" data-bs-slide-to="${i}"${i === 0 ? ' class="active" aria-current="true"' : ""} aria-label="Note from ${esc(n.names)}"></button>`
  ).join("");
})();
