(function () {
  const cfg = window.SITE_CONFIG || {};

  // Bind config values across DOM (only when non-empty)
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    const val = cfg[key];
    if (typeof val === "string" && val.trim() !== "") {
      el.textContent = val;
    }
  });

  // Secondary images binding
  const aboutImg = document.getElementById("aboutImg");
  const modalAboutImg = document.getElementById("modalAboutImg");
  const heroBgImg = document.getElementById("heroBgImg");
  const fallbackPhoto =
    cfg.aboutImage ||
    (Array.isArray(cfg.projects) && cfg.projects[0]?.image) ||
    (Array.isArray(cfg.services) && cfg.services[0]?.image) ||
    "";
  if (cfg.heroImage && heroBgImg) heroBgImg.src = cfg.heroImage;
  if (fallbackPhoto) {
    if (aboutImg) aboutImg.src = fallbackPhoto;
    if (modalAboutImg) modalAboutImg.src = cfg.modalImage || fallbackPhoto;
  }

  // Contact rows: hide completely if value missing
  ["address", "workHours"].forEach((key) => {
    const hasVal = typeof cfg[key] === "string" && cfg[key].trim() !== "";
    if (!hasVal) {
      document.querySelectorAll(`[data-row="${key}"]`).forEach((el) => {
        el.style.display = "none";
      });
    }
  });

  if (!cfg.phoneRaw) {
    document.querySelectorAll("[data-row='phone'], [data-bind-tel]").forEach((el) => {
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

  // Hide rating badge if rating is empty
  if (!cfg.rating) {
    document.querySelectorAll("[data-rating-block]").forEach((el) => {
      el.style.display = "none";
    });
  }

  // Dynamic placeholders (never hardcoded foreign districts)
  const districtInput = document.querySelector("[data-district-input]");
  if (districtInput) {
    districtInput.placeholder = cfg.districtPlaceholder || (cfg.city ? `Например, ${cfg.city}` : "Ваш город или район");
  }
  const noteInput = document.querySelector("[data-note-input]");
  if (noteInput && cfg.notePlaceholder) {
    noteInput.placeholder = cfg.notePlaceholder;
  }
  const modalNoteInput = document.querySelector("[data-modal-note-input]");
  if (modalNoteInput) {
    modalNoteInput.placeholder = cfg.modalNotePlaceholder || (cfg.city ? `Удобное время, ${cfg.city}` : "Удобное время для звонка");
  }

  // Populate category <select> options strictly from verified client directions
  const optionSource =
    Array.isArray(cfg.formCategories) && cfg.formCategories.length > 0
      ? cfg.formCategories
      : Array.isArray(cfg.services) && cfg.services.length > 0
        ? cfg.services.map((s) => s.title).filter(Boolean)
        : ["Мебель на заказ"];

  document.querySelectorAll("[data-category-select]").forEach((select) => {
    select.innerHTML = "";
    optionSource.forEach((optText) => {
      const opt = document.createElement("option");
      opt.value = optText;
      opt.textContent = optText;
      select.appendChild(opt);
    });
  });

  // Hero highlights strip
  const heroStrip = document.getElementById("heroStrip");
  if (heroStrip) {
    if (Array.isArray(cfg.heroHighlights) && cfg.heroHighlights.length > 0) {
      cfg.heroHighlights.forEach((txt) => {
        const sp = document.createElement("span");
        sp.textContent = txt;
        heroStrip.appendChild(sp);
      });
    } else {
      heroStrip.style.display = "none";
    }
  }

  // Fact list in About section
  const factList = document.getElementById("factList");
  if (factList) {
    if (Array.isArray(cfg.factList) && cfg.factList.length > 0) {
      cfg.factList.forEach((item) => {
        const li = document.createElement("li");
        const label = document.createElement("span");
        label.textContent = item.label || "";
        const val = document.createElement("strong");
        val.textContent = item.value || "";
        li.append(label, val);
        factList.appendChild(li);
      });
    } else {
      factList.style.display = "none";
    }
  }

  // Benefits grid (4 columns)
  const benefitsGrid = document.getElementById("benefitsGrid");
  const benefitsHeader = document.getElementById("benefitsHeader");
  if (benefitsGrid) {
    if (Array.isArray(cfg.benefits) && cfg.benefits.length > 0) {
      cfg.benefits.forEach((item) => {
        const col = document.createElement("article");
        col.className = "benefit-col reveal-up";
        col.setAttribute("data-reveal", "");
        col.innerHTML = `
          <span class="benefit-num">${item.num || ""}</span>
          <h3 class="benefit-title">${item.title || ""}</h3>
          <p class="benefit-text">${item.text || ""}</p>
        `;
        benefitsGrid.appendChild(col);
      });
    } else {
      benefitsGrid.style.display = "none";
      if (benefitsHeader) benefitsHeader.style.display = "none";
    }
  }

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
  const servicesSection = document.getElementById("services");
  let activeServiceTitle = optionSource[0] || "";

  if (servicesListEl && Array.isArray(cfg.services) && cfg.services.length > 0) {
    activeServiceTitle = cfg.services[0].title || activeServiceTitle;
    if (servicePreviewLabel) servicePreviewLabel.textContent = activeServiceTitle;
    if (servicePreviewImg && cfg.services[0].image) {
      servicePreviewImg.src = cfg.services[0].image;
      servicePreviewImg.alt = activeServiceTitle;
    }

    cfg.services.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `service-item reveal-left${index === 0 ? " is-active" : ""}`;
      btn.setAttribute("data-reveal", "");
      btn.innerHTML = `
        <div class="service-item-top">
          <span class="service-item-name">${item.title}</span>
          <span class="service-item-num">${item.num || ""}</span>
        </div>
        <p class="service-item-brief">${item.brief || ""}</p>
        <span class="service-item-specs">${item.specs || ""}</span>
      `;

      const activate = () => {
        servicesListEl.querySelectorAll(".service-item").forEach((el) => el.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeServiceTitle = item.title;
        if (servicePreviewImg && item.image) {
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
  } else if (servicesSection) {
    servicesSection.style.display = "none";
  }

  if (serviceCalcBtn) {
    serviceCalcBtn.addEventListener("click", () => {
      const select = document.getElementById("modalCategory");
      if (select && activeServiceTitle) {
        const opt = Array.from(select.options).find((o) => o.value === activeServiceTitle);
        if (opt) select.value = opt.value;
      }
      openModal("measureModal");
    });
  }

  // Render Asymmetric Projects Grid
  const projectsGrid = document.getElementById("projectsGrid");
  const projectsSection = document.getElementById("projects");
  if (projectsGrid && Array.isArray(cfg.projects) && cfg.projects.length > 0) {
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
            <span class="project-district">${proj.district || ""}</span>
          </div>
          <span class="project-more">Подробнее</span>
        </div>
      `;
      card.addEventListener("click", () => openProjectModal(proj));
      projectsGrid.appendChild(card);
    });
  } else if (projectsSection) {
    projectsSection.style.display = "none";
  }

  // Render Testimonials — strictly paraphrased without invented names; hide whole block if empty
  const testimonialsGrid = document.getElementById("testimonialsGrid");
  const testimonialsSection = document.getElementById("testimonials");
  if (testimonialsGrid && Array.isArray(cfg.testimonials) && cfg.testimonials.length > 0) {
    cfg.testimonials.forEach((review, idx) => {
      const col = document.createElement("article");
      col.className = "testimonial-col reveal-left";
      col.setAttribute("data-reveal", "");
      col.style.transitionDelay = `${idx * 90}ms`;
      const metaSource = review.author || review.source || "Отзыв клиента";
      const metaProj = review.project || "";
      col.innerHTML = `
        <p class="testimonial-quote">${review.text}</p>
        <div class="testimonial-author">
          <strong>${metaSource}</strong>
          ${metaProj ? `<span>${metaProj}</span>` : ""}
        </div>
      `;
      testimonialsGrid.appendChild(col);
    });
  } else {
    if (testimonialsSection) testimonialsSection.style.display = "none";
    document.querySelectorAll("[data-testimonials-nav]").forEach((el) => {
      el.style.display = "none";
    });
  }

  // Clip-path Reveal Observer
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
    if (dist) dist.textContent = proj.district || "";
    if (title) title.textContent = proj.title || "";
    if (specs) specs.textContent = proj.specs || "";
    if (timeline) {
      timeline.textContent = proj.timeline || "";
      timeline.style.display = proj.timeline ? "" : "none";
    }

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

  // Lead Form Submission Handler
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
        `Заявка с сайта (${cfg.brandName || "Компания"})`,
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
        const hasChannels = Boolean(cfg.whatsappNumber || extUrl);

        if (summaryEl) {
          summaryEl.textContent = hasChannels
            ? `${name} (${phone}) — ${category}${district ? `, ${district}` : ""}. Можете перейти по кнопке ниже или ожидать звонка.`
            : `${name} (${phone}) — ${category}${district ? `, ${district}` : ""}. Ожидайте звонка специалиста в рабочее время.`;
        }
        if (waBtn) {
          if (cfg.whatsappNumber) {
            waBtn.href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(fullMessage)}`;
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
