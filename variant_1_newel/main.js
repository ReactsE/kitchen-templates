(function () {
  const cfg = window.SITE_CONFIG || {};

  // Bind config values across DOM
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

  // Sticky header background
  const header = document.getElementById("siteHeader");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  // Render Services interactive rows
  const servicesListEl = document.getElementById("servicesList");
  const servicePreviewImg = document.getElementById("servicePreviewImg");
  const servicePreviewLabel = document.getElementById("servicePreviewLabel");
  const serviceCalcBtn = document.getElementById("serviceCalcBtn");
  let activeServiceTitle = "Кухня на заказ";

  if (servicesListEl && Array.isArray(cfg.services)) {
    cfg.services.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `service-item reveal-left${index === 0 ? " is-active" : ""}`;
      btn.setAttribute("data-reveal", "");
      btn.innerHTML = `
        <div class="service-item-top">
          <span class="service-item-name">${item.title}</span>
          <span class="service-item-num">${item.num}</span>
        </div>
        <p class="service-item-brief">${item.brief}</p>
        <span class="service-item-specs">${item.specs}</span>
      `;

      const activate = () => {
        servicesListEl.querySelectorAll(".service-item").forEach((el) => el.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeServiceTitle = item.title;
        if (servicePreviewImg) {
          servicePreviewImg.style.opacity = "0.4";
          setTimeout(() => {
            servicePreviewImg.src = item.image;
            servicePreviewImg.alt = item.title;
            servicePreviewImg.style.opacity = "1";
          }, 140);
        }
        if (servicePreviewLabel) {
          servicePreviewLabel.textContent = item.title;
        }
      };

      btn.addEventListener("click", activate);
      servicesListEl.appendChild(btn);
    });
  }

  if (serviceCalcBtn) {
    serviceCalcBtn.addEventListener("click", () => {
      const select = document.getElementById("modalCategory");
      if (select) {
        const keyMap = {
          "Кухни на заказ до потолка": "Кухня на заказ",
          "Встроенные шкафы в нишу": "Встроенный шкаф",
          "Гардеробные комнаты": "Гардеробная система",
          "Прихожие и скрытые шкафы": "Прихожая",
          "Тумбы и постирочные зоны": "Мебель в санузел"
        };
        const target = keyMap[activeServiceTitle];
        if (target) select.value = target;
      }
      openModal("measureModal");
    });
  }

  // Render Asymmetric Projects Grid (2 + 1 wide + 2)
  const projectsGrid = document.getElementById("projectsGrid");
  if (projectsGrid && Array.isArray(cfg.projects)) {
    cfg.projects.forEach((proj) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `project-card${proj.layout === "wide" ? " is-wide" : ""}`;
      card.innerHTML = `
        <div class="project-media">
          <img src="${proj.image}" alt="${proj.title}" class="reveal-photo" data-reveal />
        </div>
        <div class="project-meta">
          <div>
            <h3 class="project-title">${proj.title}</h3>
            <span class="project-district">${proj.district}</span>
          </div>
          <span class="project-more">Подробнее</span>
        </div>
      `;
      card.addEventListener("click", () => openProjectModal(proj));
      projectsGrid.appendChild(card);
    });
  }

  // Render 3-Column Testimonials
  const testimonialsGrid = document.getElementById("testimonialsGrid");
  if (testimonialsGrid && Array.isArray(cfg.testimonials)) {
    cfg.testimonials.forEach((review, idx) => {
      const col = document.createElement("article");
      col.className = "testimonial-col reveal-left";
      col.setAttribute("data-reveal", "");
      col.style.transitionDelay = `${idx * 90}ms`;
      col.innerHTML = `
        <p class="testimonial-quote">${review.text}</p>
        <div class="testimonial-author">
          <strong>${review.author}</strong>
          <span>${review.project}</span>
        </div>
      `;
      testimonialsGrid.appendChild(col);
    });
  }

  // Clip-path Reveal Observer: observe unclipped parent containers so clipped children always trigger
  const revealAllVisible = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    document.querySelectorAll("[data-reveal]:not(.is-visible)").forEach((node) => {
      const target = node.closest(".band-header, .split-50, .benefits-grid, .services-split, .projects-grid, .testimonials-grid, .contact-split") || node.parentElement || node;
      const rect = target.getBoundingClientRect();
      if (rect.top < vh * 0.94 && rect.bottom > 0) {
        node.classList.add("is-visible");
      }
    });
  };

  const revealContainers = document.querySelectorAll(
    ".band-header, .split-50, .benefits-grid, .services-split, .projects-grid, .testimonials-grid, .contact-split"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll("[data-reveal]").forEach((child) => {
              child.classList.add("is-visible");
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -20px 0px" }
    );
    revealContainers.forEach((container) => observer.observe(container));
  } else {
    document.querySelectorAll("[data-reveal]").forEach((node) => node.classList.add("is-visible"));
  }

  window.addEventListener("scroll", revealAllVisible, { passive: true });
  revealAllVisible();

  // Modals management
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => m.classList.remove("is-open"));
    document.body.style.overflow = "";
  }

  function openProjectModal(proj) {
    const img = document.getElementById("projectModalImg");
    const dist = document.getElementById("projectModalDistrict");
    const title = document.getElementById("projectModalTitle");
    const specs = document.getElementById("projectModalSpecs");
    const timeline = document.getElementById("projectModalTimeline");

    if (img) {
      img.src = proj.image;
      img.alt = proj.title;
    }
    if (dist) dist.textContent = proj.district;
    if (title) title.textContent = proj.title;
    if (specs) specs.textContent = proj.specs;
    if (timeline) timeline.textContent = proj.timeline;

    openModal("projectModal");
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.getAttribute("data-open-modal")));
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeAllModals);
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllModals();
      toggleDrawer(false);
    }
  });

  const projectCalcBtn = document.getElementById("projectModalCalcBtn");
  if (projectCalcBtn) {
    projectCalcBtn.addEventListener("click", () => {
      const currentTitle = document.getElementById("projectModalTitle")?.textContent || "";
      const noteInput = document.getElementById("modalNote");
      if (noteInput && currentTitle) {
        noteInput.value = `Интересует расчёт похожего проекта: ${currentTitle}`;
      }
      closeAllModals();
      openModal("measureModal");
    });
  }

  // Mobile Drawer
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
      const isOpen = mobileDrawer?.classList.contains("is-open");
      toggleDrawer(!isOpen);
    });
  }

  document.querySelectorAll("[data-close-drawer]").forEach((el) => {
    el.addEventListener("click", () => toggleDrawer(false));
  });

  // Lead Form Submission Handler (static + optional webhook + messenger handoff)
  document.querySelectorAll("[data-lead-form]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get("name") || "").toString().trim();
      const phone = (data.get("phone") || "").toString().trim();
      const category = (data.get("category") || "Мебель на заказ").toString().trim();
      const district = (data.get("district") || "").toString().trim();
      const note = (data.get("note") || "").toString().trim();

      const messageLines = [
        `Заявка с сайта (${cfg.brandName || "Мастерская"})`,
        `Имя: ${name}`,
        `Телефон: ${phone}`,
        `Изделие: ${category}`
      ];
      if (district) messageLines.push(`Район: ${district}`);
      if (note) messageLines.push(`Комментарий: ${note}`);

      const fullMessage = messageLines.join("\n");

      if (cfg.formWebhookUrl) {
        try {
          await fetch(cfg.formWebhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, phone, category, district, note, source: window.location.href })
          });
        } catch (err) {
          console.warn("Webhook send failed, falling back to messenger handoff", err);
        }
      }

      const container = form.parentElement;
      const resultBox = container ? container.querySelector("[data-form-result]") : null;
      if (resultBox) {
        const summaryEl = resultBox.querySelector("[data-result-summary]");
        const waBtn = resultBox.querySelector("[data-result-wa]");
        const tgBtn = resultBox.querySelector("[data-result-tg]");

        if (summaryEl) {
          summaryEl.textContent = `${name} (${phone}) — ${category}${district ? `, ${district}` : ""}. Выберите мессенджер для мгновенной отправки или ожидайте звонка.`;
        }
        if (waBtn && cfg.whatsappNumber) {
          waBtn.href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(fullMessage)}`;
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
