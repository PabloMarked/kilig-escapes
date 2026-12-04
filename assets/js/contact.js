/* =========================================================
   Contact page
   - fills the tour list from data.js
   - pre-fills details passed from a tour's price calculator
   - validates, then opens the visitor's email app with the
     message ready to send (no server needed)
   ========================================================= */
(function () {
  const EMAIL = "hello@kiligescapes.ph";
  const form = document.getElementById("message");
  const tourSel = document.getElementById("c-tour");
  const status = document.getElementById("form-status");

  // Tour options, grouped by destination
  Object.entries(DESTINATIONS).forEach(([key, d]) => {
    const group = document.createElement("optgroup");
    group.label = d.name;
    TOURS.filter((t) => t.destination === key).forEach((t) => {
      const o = document.createElement("option");
      o.value = t.id;
      o.textContent = `${t.title} (${peso(t.price)} per guest)`;
      group.appendChild(o);
    });
    tourSel.appendChild(group);
  });

  // Earliest selectable date is tomorrow
  const tomorrow = new Date(Date.now() + 864e5);
  form.elements.date.min = tomorrow.toISOString().slice(0, 10);

  // Pre-fill from URL, e.g. contact.html?tour=el-nido-lagoons&guests=2&total=10800
  const p = new URLSearchParams(location.search);
  if (p.get("tour") && getTour(p.get("tour"))) tourSel.value = p.get("tour");
  if (p.get("guests")) form.elements.guests.value = p.get("guests");
  if (p.get("topic") && form.elements.topic.querySelector(`option[value="${CSS.escape(p.get("topic"))}"]`)) {
    form.elements.topic.value = p.get("topic");
  }
  if (p.get("total")) {
    const t = getTour(p.get("tour"));
    let msg = `Hi! We'd like to ask about ${t ? t.title : "a tour"} for ${p.get("guests") || 2} guests.`;
    msg += ` The calculator estimated ${peso(Number(p.get("total")))}`;
    if (p.get("season") === "peak") msg += " in peak season";
    msg += ".";
    if (p.get("addons")) msg += ` We'd like to add: ${p.get("addons")}.`;
    form.elements.message.value = msg + " Is our date available?";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      const firstBad = form.querySelector(":invalid");
      if (firstBad) firstBad.focus();
      return;
    }

    const f = form.elements;
    const tour = getTour(f.tour.value);
    const topicText = f.topic.options[f.topic.selectedIndex].text;
    const subject = `${topicText}${tour ? ": " + tour.title : ""} (${f.name.value})`;
    const body = [
      `Name: ${f.name.value}`,
      `Email: ${f.email.value}`,
      f.phone.value && `Mobile: ${f.phone.value}`,
      `Tour: ${tour ? tour.title : "Not sure yet"}`,
      f.date.value && `Preferred date: ${f.date.value}`,
      `Guests: ${f.guests.value}`,
      "",
      f.message.value,
    ]
      .filter((line) => line || line === "") // drop empty optional fields, keep the blank spacer line
      .join("\n");

    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    status.hidden = false;
    status.innerHTML = `<strong>Your message is ready.</strong> Your email app should open with everything filled in, so just press send. If nothing opened, email us at <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
  });
})();
