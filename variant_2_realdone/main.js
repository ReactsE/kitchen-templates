(function () {
  const cfg = window.SITE_CONFIG || {};

  // Bind config data
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (cfg[key]) el.textContent = cfg[key];
  });

  document.querySelectorAll("[data-bind-tel]").forEach((el) => {
    if (cfg.phoneRaw) el.setAttribute("href", `tel:${cfg.phoneRaw}`);
  });

  document.querySelectorAll("[data-bind-wa]").forEach((el) => {
    if (cfg.whatsappNumber) el.setAttribute("href", `https://wa.me/${cfg.whatsappNumber}`);
  });

  document.querySelectorAll("[data-bind-tg]").forEach((el) => {
    if (cfg.telegramUrl) el.setAttribute("href", cfg.telegramUrl);
  });

  document.querySelectorAll("[data-bind-maps]").forEach((el) => {
    if (cfg.yandexMapsUrl) el.setAttribute("href", cfg.yandexMapsUrl);
  });

  // Render 01-04 Wide Alternating Advantage Rows
  const advStack = document.getElementById("advantagesStack");
  if (advStack && Array.isArray(cfg.advantages)) {
    cfg.advantages.forEach((item, idx) => {
      const row = document.createElement("article");
      row.className = `adv-row fade-rise${idx % 2 === 1 ? " is-cream" : ""}`;
      row.setAttribute("data-reveal", "");
      row.innerHTML = `
        <div class="adv-body">
          <span class="adv-num">${item.num}</span>
          <div>
            <h3 class="adv-title">${item.title}</h3>
            <p class="adv-text">${item.text}</p>
          </div>
        </div>
        <div class="adv-media">
          <img src="${item.image}" alt="${item.title}" />
        </div>
      `;
      advStack.appendChild(row);
    });
  }

  // Render 2x2 Category Cards
  const catGrid = document.getElementById("categoriesGrid");
  const selectEl = document.getElementById("qType");
  const quoteCard = document.getElementById("quoteCard");

  if (catGrid && Array.isArray(cfg.categories)) {
    cfg.categories.forEach((cat) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "cat-card fade-rise";
      card.setAttribute("data-reveal", "");
      card.innerHTML = `
        <div class="cat-media">
          <img src="${cat.image}" alt="${cat.title}" />
        </div>
        <div class="cat-body">
          <h3 class="cat-title">${cat.title}</h3>
          <p class="cat-sub">${cat.subtitle}</p>
          <span class="cat-details">${cat.details}</span>
        </div>
      `;

      card.addEventListener("click", () => {
        if (selectEl) {
          const targetVal = cat.optionValue || cat.title;
          const opt = Array.from(selectEl.options).find((o) => o.value === targetVal);
          if (opt) selectEl.value = opt.value;
        }
        if (quoteCard) {
          quoteCard.scrollIntoView({ behavior: "smooth", block: "center" });
          const nameInput = document.getElementById("qName");
          setTimeout(() => nameInput?.focus(), 500);
        }
      });

      catGrid.appendChild(card);
    });
  }

  // Render Cream Testimonials
  const reviewsGrid = document.getElementById("reviewsGrid");
  if (reviewsGrid && Array.isArray(cfg.testimonials)) {
    cfg.testimonials.forEach((rev, idx) => {
      const card = document.createElement("article");
      card.className = "review-card fade-rise";
      card.setAttribute("data-reveal", "");
      card.style.transitionDelay = `${idx * 80}ms`;
      card.innerHTML = `
        <p class="review-quote">«${rev.text}»</p>
        <div class="review-author">
          <strong>${rev.author}</strong>
          <span>${rev.meta}</span>
        </div>
      `;
      reviewsGrid.appendChild(card);
    });
  }

  // IntersectionObserver reveals
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealNodes.forEach((el) => observer.observe(el));
  } else {
    revealNodes.forEach((el) => el.classList.add("is-visible"));
  }

  // Mobile drawer
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const toggleDrawer = (open) => {
    if (!mobileDrawer || !burgerBtn) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    burgerBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (burgerBtn) {
    burgerBtn.addEventListener("click", () => {
      const open = mobileDrawer?.classList.contains("is-open");
      toggleDrawer(!open);
    });
  }

  document.querySelectorAll("[data-close-drawer]").forEach((el) => {
    el.addEventListener("click", () => toggleDrawer(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileDrawer?.classList.contains("is-open")) {
      toggleDrawer(false);
    }
  });

  // Form submission
  document.querySelectorAll("[data-lead-form]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = (fd.get("name") || "").toString().trim();
      const phone = (fd.get("phone") || "").toString().trim();
      const category = (fd.get("category") || "Кухня на заказ").toString().trim();
      const note = (fd.get("note") || "").toString().trim();

      const textLines = [
        `Заявка с сайта (${cfg.brandName || "Мастерская"})`,
        `Имя: ${name}`,
        `Телефон: ${phone}`,
        `Направление: ${category}`
      ];
      if (note) textLines.push(`Детали: ${note}`);

      if (cfg.formWebhookUrl) {
        try {
          await fetch(cfg.formWebhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, phone, category, note, source: window.location.href })
          });
        } catch (err) {
          console.warn("Webhook unavailable, falling back to messenger links", err);
        }
      }

      const resultBox = form.parentElement?.querySelector("[data-form-result]");
      if (resultBox) {
        const summary = resultBox.querySelector("[data-result-summary]");
        const waBtn = resultBox.querySelector("[data-result-wa]");
        const tgBtn = resultBox.querySelector("[data-result-tg]");

        if (summary) {
          summary.textContent = `${name} (${phone}) — ${category}. Можете сразу отправить расчёт в мессенджер или дождаться звонка технолога.`;
        }
        if (waBtn && cfg.whatsappNumber) {
          waBtn.href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(textLines.join("\n"))}`;
        }
        if (tgBtn && cfg.telegramUrl) {
          tgBtn.href = cfg.telegramUrl;
        }
        form.style.display = "none";
        resultBox.classList.add("is-visible");
      }
    });
  });
})();
