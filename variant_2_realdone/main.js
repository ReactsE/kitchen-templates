(function () {
  const cfg = window.SITE_CONFIG || {};

  // Bind config data (only non-empty strings)
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    const val = cfg[key];
    if (typeof val === "string" && val.trim() !== "") {
      el.textContent = val;
    }
  });

  // Images binding
  const heroBgImg = document.getElementById("heroBgImg");
  const ctaBgImg = document.getElementById("ctaBgImg");
  if (cfg.heroImage && heroBgImg) heroBgImg.src = cfg.heroImage;
  if (ctaBgImg) {
    const ctaSrc = cfg.ctaImage || cfg.heroImage || "";
    if (ctaSrc) ctaBgImg.src = ctaSrc;
  }

  // Hide empty contact rows
  ["address", "workHours"].forEach((key) => {
    const hasVal = typeof cfg[key] === "string" && cfg[key].trim() !== "";
    if (!hasVal) {
      document.querySelectorAll(`[data-row="${key}"]`).forEach((el) => {
        el.style.display = "none";
      });
    }
  });

  if (!cfg.phoneRaw) {
    document.querySelectorAll("[data-bind-tel]").forEach((el) => {
      el.style.display = "none";
    });
  } else {
    document.querySelectorAll("[data-bind-tel]").forEach((el) => {
      el.setAttribute("href", `tel:${cfg.phoneRaw}`);
    });
  }

  document.querySelectorAll("[data-bind-wa]").forEach((el) => {
    if (cfg.whatsappNumber) {
      el.setAttribute("href", `https://wa.me/${cfg.whatsappNumber}`);
    } else {
      el.style.display = "none";
    }
  });

  const extUrl = cfg.profileUrl || cfg.telegramUrl || "";
  const extLabel =
    cfg.profileLabel ||
    (extUrl.includes("vk.com") || extUrl.includes("vk.link")
      ? "Страница ВКонтакте"
      : extUrl.includes("clients.site")
        ? "Карточка на Яндекс Бизнесе"
        : extUrl.includes("t.me")
          ? "Написать в Telegram"
          : "Профиль компании");

  document.querySelectorAll("[data-bind-tg]").forEach((el) => {
    if (extUrl) {
      el.setAttribute("href", extUrl);
      el.setAttribute("aria-label", extLabel);
    } else {
      el.style.display = "none";
    }
  });
  document.querySelectorAll("[data-profile-label]").forEach((el) => {
    el.textContent = extLabel;
  });

  document.querySelectorAll("[data-bind-maps]").forEach((el) => {
    if (cfg.yandexMapsUrl) {
      el.setAttribute("href", cfg.yandexMapsUrl);
    } else {
      el.style.display = "none";
    }
  });

  if (!cfg.rating) {
    document.querySelectorAll("[data-rating-block]").forEach((el) => {
      el.style.display = "none";
    });
  }

  const noteInput = document.querySelector("[data-note-input]");
  if (noteInput && cfg.notePlaceholder) {
    noteInput.placeholder = cfg.notePlaceholder;
  }

  // Populate category <select> strictly from verified categories
  const optionSource =
    Array.isArray(cfg.formCategories) && cfg.formCategories.length > 0
      ? cfg.formCategories
      : Array.isArray(cfg.categories) && cfg.categories.length > 0
        ? cfg.categories.map((c) => c.optionValue || c.title).filter(Boolean)
        : ["Мебель на заказ"];

  const selectEl = document.getElementById("qType");
  if (selectEl) {
    selectEl.innerHTML = "";
    optionSource.forEach((optText) => {
      const opt = document.createElement("option");
      opt.value = optText;
      opt.textContent = optText;
      selectEl.appendChild(opt);
    });
  }

  // Render Advantage Rows
  const advStack = document.getElementById("advantagesStack");
  const whySection = document.getElementById("why");
  if (advStack && Array.isArray(cfg.advantages) && cfg.advantages.length > 0) {
    cfg.advantages.forEach((item, idx) => {
      const row = document.createElement("article");
      row.className = `adv-row fade-rise${idx % 2 === 1 ? " is-cream" : ""}`;
      row.setAttribute("data-reveal", "");
      row.innerHTML = `
        <div class="adv-body">
          <span class="adv-num">${item.num || ""}</span>
          <div>
            <h3 class="adv-title">${item.title || ""}</h3>
            <p class="adv-text">${item.text || ""}</p>
          </div>
        </div>
        <div class="adv-media">
          <img src="${item.image}" alt="${item.title || ""}" />
        </div>
      `;
      advStack.appendChild(row);
    });
  } else if (whySection) {
    whySection.style.display = "none";
  }

  // Render Category Cards
  const catGrid = document.getElementById("categoriesGrid");
  const catSection = document.getElementById("categories");
  const quoteCard = document.getElementById("quoteCard");

  if (catGrid && Array.isArray(cfg.categories) && cfg.categories.length > 0) {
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
          <p class="cat-sub">${cat.subtitle || ""}</p>
          <span class="cat-details">${cat.details || ""}</span>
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
  } else if (catSection) {
    catSection.style.display = "none";
  }

  // Render Reviews — paraphrased without invented names; hide whole section if empty
  const reviewsGrid = document.getElementById("reviewsGrid");
  const reviewsSection = document.getElementById("reviews");
  if (reviewsGrid && Array.isArray(cfg.testimonials) && cfg.testimonials.length > 0) {
    cfg.testimonials.forEach((rev, idx) => {
      const card = document.createElement("article");
      card.className = "review-card fade-rise";
      card.setAttribute("data-reveal", "");
      card.style.transitionDelay = `${idx * 80}ms`;
      const sourceText = rev.author || rev.source || "Отзыв клиента";
      const metaText = rev.meta || "";
      card.innerHTML = `
        <p class="review-quote">«${rev.text}»</p>
        <div class="review-author">
          <strong>${sourceText}</strong>
          ${metaText ? `<span>${metaText}</span>` : ""}
        </div>
      `;
      reviewsGrid.appendChild(card);
    });
  } else {
    if (reviewsSection) reviewsSection.style.display = "none";
    document.querySelectorAll("[data-reviews-nav]").forEach((el) => {
      el.style.display = "none";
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
      const category = (fd.get("category") || "Мебель на заказ").toString().trim();
      const note = (fd.get("note") || "").toString().trim();

      const textLines = [
        `Заявка с сайта (${cfg.brandName || "Компания"})`,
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
        const hasChannels = Boolean(cfg.whatsappNumber || extUrl);

        if (summary) {
          summary.textContent = hasChannels
            ? `${name} (${phone}) — ${category}. Можете перейти по кнопке ниже или ожидать звонка.`
            : `${name} (${phone}) — ${category}. Ожидайте звонка специалиста в рабочее время.`;
        }
        if (waBtn) {
          if (cfg.whatsappNumber) {
            waBtn.href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(textLines.join("\n"))}`;
          } else {
            waBtn.style.display = "none";
          }
        }
        if (tgBtn) {
          if (extUrl) {
            tgBtn.href = extUrl;
          } else {
            tgBtn.style.display = "none";
          }
        }
        form.style.display = "none";
        resultBox.classList.add("is-visible");
      }
    });
  });
})();
