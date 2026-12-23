(() => {
  const WA = window.WA;
  const $ = (s, el = document) => el.querySelector(s);
  const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

  /* Packages: one source of truth for the cards and the website finder */
  const PKGS = {
    starter: { name: "Starter website", price: 2000, time: "about 5 working days", items: ["A 1-page website that works well on phones", "WhatsApp and call buttons", "Map and directions", "Opening hours and contact details"] },
    business: { name: "Business website", price: 4500, time: "about 10 working days", pick: "Most popular", items: ["Up to 5 pages with a photo gallery", "Contact form and WhatsApp button", "Basic Google search setup", "Linked to your Google Business Profile"] },
    booking: { name: "Booking or Shop website", price: 9000, time: "about 3 weeks", items: ["Everything in Business", "Online bookings or a small product catalogue", "Card payments with Yoco or PayFast"] },
    shopStarter: { name: "Shopify Starter Store", price: 7500, time: "about 2 weeks", shopify: true, items: ["Shopify store in your logo and colours", "Up to 20 products loaded for you", "Card and EFT payments with PayFast, Yoco or Ozow", "Delivery set up, plus a walk-through on how to run it"] },
    shopBusiness: { name: "Shopify Business Store", price: 12500, time: "about 3 weeks", shopify: true, pick: "Best for growing shops", items: ["Everything in Shopify Starter", "Up to 60 products in collections", "Discount codes and abandoned-cart emails", "Sell on Facebook, Instagram and Google"] }
  };
  const rand = n => "R" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  const card = (key, p) => `<article class="card${p.pick ? " pick" : ""}">
    ${p.pick ? `<span class="flag">${p.pick}</span>` : ""}
    <h3>${p.name}</h3>
    <p class="price">${rand(p.price)} <small>once-off</small></p>
    <p class="time">Ready in ${p.time}</p>
    <ul>${p.items.map(i => `<li>${i}</li>`).join("")}</ul>
    <a class="btn" href="${waLink(`Hi Karabo, I'm interested in the ${p.name} (${rand(p.price)}). Could you make me a free preview?`)}" target="_blank" rel="noopener">Choose ${p.name.replace(" website", "")}</a>
  </article>`;
  const fill = (id, keys) => { const el = document.getElementById(id); if (el) el.innerHTML = keys.map(k => card(k, PKGS[k])).join(""); };
  fill("pkgs", ["starter", "business", "booking"]);
  fill("shopify-pkgs", ["shopStarter", "shopBusiness"]);

  /* Price tabs */
  const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
  const showTab = t => tabs.forEach(b => { const on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; const panel = document.getElementById(b.getAttribute("aria-controls")); if (panel) panel.hidden = !on; });
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => showTab(b));
    b.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; showTab(n); n.focus(); } });
  });
  if (tabs.length) showTab(tabs[0]);

  /* Work */
  const projects = [
    { live: "/sample/", alt: "Sample restaurant website", meta: "Sample client website", name: "Restaurant website", text: "Menu, gallery, opening hours, map and WhatsApp bookings.", tags: ["Mobile-first", "WhatsApp booking"], link: ["/sample/", "Open the sample"] },
    { meta: "Team project", name: "Gift of the Givers relief app", text: "A web app for a disaster-relief organisation, built across the full development cycle.", tags: ["C#", "ASP.NET Core", "Azure SQL"] },
    { meta: "Team project", name: "Budget Tracker for Android", text: "An Android app for tracking spending against goals.", tags: ["Kotlin", "Room"], link: ["https://youtube.com/shorts/L3aNsG3lU-A", "Watch the demo"] },
    { meta: "Open source", name: "More on GitHub", text: "Web apps, APIs, dashboards and mobile apps, each with code and a guide.", tags: ["Python", "Node.js", "React Native"], link: [document.body.dataset.github || "https://github.com/karaboselby70-beep", "See them on GitHub"] }
  ];
  const pEl = document.getElementById("projects");
  const fit = () => document.querySelectorAll(".shot.live").forEach(el => el.style.setProperty("--k", el.clientWidth / 1280));
  addEventListener("resize", fit);
  if (pEl) pEl.innerHTML = projects.map(p => `<article class="card">
    ${p.img ? `<div class="shot"><img src="${p.img}" alt="${p.alt}" width="640" height="400" loading="lazy" decoding="async"></div>` : p.live ? `<div class="shot live"><iframe src="${p.live}" title="${p.alt}" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></div>` : ""}
    <p class="meta">${p.meta}</p><h3>${p.name}</h3><p class="muted">${p.text}</p>
    ${p.link ? `<p><a href="${p.link[0]}"${p.link[0].startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${p.link[1]} →</a></p>` : ""}
    <div class="chips">${p.tags.map(t => `<span>${t}</span>`).join("")}</div>
  </article>`).join("");
  fit();

  /* Website finder */
  const quiz = document.getElementById("quiz");
  if (quiz) {
    const val = n => (quiz.querySelector(`input[name="${n}"]:checked`) || {}).value;
    const pickPkg = () => {
      const goal = val("goal");
      if (goal === "sell") {
        const pr = val("products");
        return pr === "60" ? "shopBusiness" : pr === "20" ? "shopStarter" : "booking";
      }
      if (goal === "book") return "booking";
      return val("size") === "few" ? "business" : "starter";
    };
    const update = () => {
      const selling = val("goal") === "sell";
      $("#q-size").hidden = selling || val("goal") === "book";
      $("#q-products").hidden = !selling;
      const p = PKGS[pickPkg()];
      const plan = val("care") === "plan";
      const careName = p.shopify ? "Shopify Store Care" : "Care plan";
      const careCost = p.shopify ? 450 : 250;
      $("#r-name").textContent = p.name;
      $("#r-price").textContent = rand(p.price);
      $("#r-extra").textContent = `once-off, ready in ${p.time}` + (plan ? `, plus ${careName} at ${rand(careCost)} a month` : "");
      const lines = [`Hi Karabo, your website finder suggested the ${p.name} (${rand(p.price)}).`];
      if (plan) lines.push(`I'd also like the ${careName} (${rand(careCost)} a month).`);
      lines.push("Could you make me a free preview?");
      $("#r-wa").href = waLink(lines.join("\n"));
    };
    quiz.addEventListener("change", update);
    quiz.addEventListener("submit", e => e.preventDefault());
    update();
  }

  /* Menu */
  const mb = $(".menu"), nl = document.getElementById("navlinks");
  if (mb && nl) {
    const close = () => { nl.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.setAttribute("aria-label", "Open menu"); };
    mb.addEventListener("click", () => { const o = nl.classList.toggle("open"); mb.setAttribute("aria-expanded", o); mb.setAttribute("aria-label", o ? "Close menu" : "Open menu"); });
    nl.addEventListener("click", e => { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }

  /* Contact form: builds a WhatsApp message, stores nothing */
  const f = document.getElementById("f");
  if (f) f.addEventListener("submit", e => {
    e.preventDefault();
    const g = id => document.getElementById(id).value.trim();
    const err = document.getElementById("err");
    if (!g("name")) { err.textContent = "Please add your name so I know who I'm talking to."; document.getElementById("name").focus(); return; }
    err.textContent = "";
    const lines = [`Hi Karabo, I'm ${g("name")}${g("biz") ? ` from ${g("biz")}` : ""}.`, `I'm interested in: ${need.value}.`];
    if (g("area")) lines.push(`I'm in ${g("area")}.`);
    if (g("msg")) lines.push(g("msg"));
    const url = waLink(lines.join("\n"));
    const w = window.open(url, "_blank");
    if (w) w.opener = null; else location.href = url;
  });

  /* Motion (GSAP): gentle entrances and scroll reveals. Skipped if GSAP fails to load or the visitor prefers less motion */
  const g = window.gsap;
  if (g && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    g.defaults({ ease: "power3.out", duration: 0.45 });
    g.from(".hero-grid > div:first-child > *", { y: 20, opacity: 0, stagger: 0.06 });
    g.from(".device", { y: 50, opacity: 0, duration: 0.6, delay: 0.1 });
    g.from(".bubble", { scale: 0.6, opacity: 0, stagger: 0.12, delay: 0.55, ease: "back.out(2)", clearProps: "transform" });
    if (window.ScrollTrigger) {
      g.registerPlugin(ScrollTrigger);
      const reveal = sel => { g.set(sel, { y: 24, opacity: 0 }); ScrollTrigger.batch(sel, { start: "top 90%", once: true, onEnter: els => g.to(els, { y: 0, opacity: 1, stagger: 0.06, overwrite: true }) }); };
      reveal(".head");
      reveal(".trust-bar li, .tile, #pkgs .card, .extra, .steps li, .work .card, .faq details, .cta-banner");
      g.utils.toArray(".num").forEach(n => g.from(n, { scale: 0.4, rotate: -20, opacity: 0, ease: "back.out(2.4)", scrollTrigger: { trigger: n, start: "top 90%", once: true } }));
    }
    tabs.forEach(b => b.addEventListener("click", () => { const panel = document.getElementById(b.getAttribute("aria-controls")); if (panel) g.from(panel.children, { y: 20, opacity: 0, stagger: 0.07, duration: 0.5 }); }));
  }

  /* Offline banner and service worker (lets the site install as an app) */
  const net = () => document.body.classList.toggle("is-offline", !navigator.onLine);
  addEventListener("online", net); addEventListener("offline", net); net();
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
})();
