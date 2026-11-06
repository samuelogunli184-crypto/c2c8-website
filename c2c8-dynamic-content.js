
import { supabase } from "./src/supabase.js";

const BUCKET = "c2c8-media";
const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);
}

async function getImage(item) {
    if (item.external_url) return item.external_url;
    if (!item.storage_path) return "";

    if (/^https?:\/\//i.test(item.storage_path)) return item.storage_path;
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(item.storage_path, 3600);
    if (error) {
        console.error("C2C8: Could not load image:", error.message);
        return "";
    }
    return data?.signedUrl || "";
}

async function loadContent() {
    const { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
}

async function loadProjectCategories() {
    const { data, error } = await supabase
        .from("project_categories")
        .select("name")
        .order("name", { ascending: true });

    if (error) throw error;
    return (data || []).map((category) => category.name).filter(Boolean);
}

/* =========================================
   TESTIMONIALS — LOADED FROM SUPABASE
========================================= */

async function loadTestimonials() {
    const { data, error } = await supabase
        .from("testimonials")
        .select(
            "client_name, client_role, quote, rating, sort_order, is_published, created_at"
        )
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

    if (error) {
        console.error("C2C8: Could not load testimonials:", error.message);
        throw error;
    }

    return data || [];
}

const testimonialCarouselControllers = new WeakMap();

function setupTestimonialCarousel(cards) {
    const stage = document.querySelector("#testiStage");
    const view = stage?.querySelector(".testi__view");
    const track = stage?.querySelector("#testiTrack");
    const moreButton = stage?.querySelector("#testiMore");
    const dots = stage?.querySelector("#testiDots");
    if (!stage || !view || !track || !moreButton || !dots) return;

    const existingController = testimonialCarouselControllers.get(stage);
    if (existingController) {
        existingController.update(cards);
        return;
    }

    const mobile = window.matchMedia("(max-width: 700px)");
    let testimonials = cards;
    let currentIndex = 0;
    let autoplayTimer;
    let pointerStart;

    function update() {
        moreButton.hidden = testimonials.length <= 3 || mobile.matches;
        if (testimonials.length <= 3) stage.classList.remove("is-expanded");
        moreButton.setAttribute("aria-expanded", String(stage.classList.contains("is-expanded")));

        track.style.transform = mobile.matches
            ? `translateX(-${currentIndex * 100}%)`
            : "";
        testimonials.forEach((card, index) => {
            if (mobile.matches) {
                card.setAttribute("aria-roledescription", "slide");
                card.setAttribute("aria-label", `Testimonial ${index + 1} of ${testimonials.length}`);
                card.setAttribute("aria-hidden", String(index !== currentIndex));
            } else {
                card.removeAttribute("aria-roledescription");
                card.removeAttribute("aria-label");
                card.removeAttribute("aria-hidden");
            }
        });
        dots.hidden = !mobile.matches || testimonials.length <= 1;
        dots.querySelectorAll(".testi__dot").forEach((dot, index) => {
            if (index === currentIndex) dot.setAttribute("aria-current", "true");
            else dot.removeAttribute("aria-current");
        });
    }

    function stopAutoplay() {
        window.clearInterval(autoplayTimer);
        autoplayTimer = undefined;
    }

    function startAutoplay() {
        stopAutoplay();
        if (!mobile.matches || reduceMotion || testimonials.length <= 1 ||
            document.hidden || stage.matches(":hover") || stage.contains(document.activeElement)) return;
        autoplayTimer = window.setInterval(() => {
            currentIndex = (currentIndex + 1) % testimonials.length;
            update();
        }, 3500);
    }

    function goTo(index) {
        currentIndex = (index + testimonials.length) % testimonials.length;
        update();
        startAutoplay();
    }

    function handleLayoutChange() {
        currentIndex = 0;
        if (!mobile.matches) {
            stage.classList.remove("is-expanded");
            moreButton.textContent = "View More";
        }
        update();
        startAutoplay();
    }

    moreButton.addEventListener("click", () => {
        const expanded = stage.classList.toggle("is-expanded");
        moreButton.textContent = expanded ? "Show Less" : "View More";
        moreButton.setAttribute("aria-expanded", String(expanded));
    });

    dots.addEventListener("click", (event) => {
        const dot = event.target.closest(".testi__dot");
        if (dot && dots.contains(dot)) goTo(Number(dot.dataset.index));
    });

    view.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "touch" || event.pointerType === "pen") {
            pointerStart = { x: event.clientX, y: event.clientY };
            view.setPointerCapture(event.pointerId);
            stopAutoplay();
        }
    });
    view.addEventListener("pointerup", (event) => {
        if (!pointerStart) return;
        const deltaX = event.clientX - pointerStart.x;
        const deltaY = event.clientY - pointerStart.y;
        pointerStart = undefined;
        if (mobile.matches && Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
            goTo(currentIndex + (deltaX < 0 ? 1 : -1));
        } else {
            startAutoplay();
        }
    });
    view.addEventListener("pointercancel", () => {
        pointerStart = undefined;
        startAutoplay();
    });
    stage.addEventListener("mouseenter", stopAutoplay);
    stage.addEventListener("mouseleave", startAutoplay);
    stage.addEventListener("focusin", stopAutoplay);
    stage.addEventListener("focusout", () => {
        window.setTimeout(startAutoplay, 0);
    });
    document.addEventListener("visibilitychange", startAutoplay);
    mobile.addEventListener("change", handleLayoutChange);

    const controller = {
        update(cardsToShow) {
            testimonials = cardsToShow;
            currentIndex = 0;
            dots.replaceChildren(...testimonials.map((_, index) => {
                const dot = document.createElement("button");
                dot.className = "testi__dot";
                dot.type = "button";
                dot.dataset.index = String(index);
                dot.setAttribute("aria-label", `Show testimonial ${index + 1}`);
                return dot;
            }));
            update();
            startAutoplay();
        }
    };
    testimonialCarouselControllers.set(stage, controller);
    controller.update(cards);
}

async function renderTestimonials() {
    const track = document.querySelector("#testiTrack");

    if (!track) {
        console.warn(
            "C2C8: #testiTrack was not found. Check the testimonial section in the HTML."
        );
        return;
    }

    try {
        const testimonials = await loadTestimonials();

        if (!testimonials.length) {
            track.innerHTML = "";
            setupTestimonialCarousel([]);
            return;
        }

        track.innerHTML = testimonials.map((item) => {
            const clientName = item.client_name || "Client";
            const clientRole = item.client_role || "";
            const quoteText = item.quote || "";

            const rawRating = Number(item.rating);
            const rating = Number.isFinite(rawRating)
                ? Math.max(0, Math.min(5, Math.round(rawRating)))
                : 5;

            const initials = clientName
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((word) => word.charAt(0).toUpperCase())
                .join("");

            const stars = Array.from({ length: 5 }, (_, index) => {
                const filled = index < rating;

                return `
          <span
            class="tcard__star ${filled ? "is-filled" : "is-empty"}"
            aria-hidden="true"
            style="color: ${filled ? "#fffc00" : "rgba(255,252,0,0.3)"
                    }"
          >★</span>
        `;
            }).join("");

            return `
        <article class="tcard">
          <div
            class="tcard__stars"
            role="img"
            aria-label="Rated ${rating} out of 5 stars"
            style="color:#fffc00;"
          >
            ${stars}
          </div>

          <p class="tcard__quote">“${escapeHTML(quoteText)}”</p>

          <div class="tcard__who">
            <span class="tcard__avatar" aria-hidden="true">
              ${escapeHTML(initials)}
            </span>

            <div>
              <b>${escapeHTML(clientName)}</b>
              <small>${escapeHTML(clientRole)}</small>
            </div>
          </div>
        </article>
      `;
        }).join("");
        setupTestimonialCarousel(Array.from(track.children));
    } catch (error) {
        console.error("C2C8: Failed to render testimonials:", error);
    }
}

/* =========================================
   PROJECTS
========================================= */

async function renderProjects(items, categories) {
    const grid = document.querySelector("#projectGrid");
    if (!grid) return;

    const filters = document.querySelector("#filters");
    const allButton = filters?.querySelector('[data-f="all"]');
    if (filters && allButton) {
        filters.replaceChildren(allButton);
        categories.forEach((category) => {
            const button = document.createElement("button");
            button.className = "chip";
            button.type = "button";
            button.dataset.f = category.toLowerCase();
            button.setAttribute("aria-pressed", "false");
            button.textContent = category;
            filters.append(button);
        });
    }

    if (grid.nextElementSibling?.classList.contains("projects__more")) {
        grid.nextElementSibling.remove();
    }
    const projects = items.filter((item) => item.show_in_portfolio && !item.show_in_library);
    if (!projects.length) {
        grid.innerHTML = '<p class="projects__state">Published projects will appear here soon.</p>';
        return;
    }

    let visibleCount = 6;

    async function renderProject(item) {
        const image = await getImage(item);
        const isVideo = String(item.media_type || "image").toLowerCase() === "video";
        if (isVideo) {
            console.log("Visual stream rendering check:", item.title, image);
        }
        const title = escapeHTML(item.title || "Untitled project");
        const category = escapeHTML(item.category || "Creative Work");
        const description = escapeHTML(item.description || "Project details will be added soon.");
        const media = image && isVideo
            ? `<video
                   src="${escapeHTML(image)}"
                   type="video/mp4"
                   autoplay
                   loop
                   muted
                   playsinline
                   preload="metadata"
                   aria-label="${escapeHTML(item.alt_text || item.title || "Project video")}"
                 ></video>`
            : image
                ? `<img
                   src="${escapeHTML(image)}"
                   alt="${escapeHTML(
                        item.alt_text || item.title || "Project image"
                    )}"
                   loading="lazy"
                 >`
                : `<div class="project__ph">${category}</div>`;

        return `
        <article
          class="project"
          tabindex="0"
          role="button"
          aria-haspopup="dialog"
          aria-label="View project: ${title}"
          data-project-title="${title}"
          data-project-category="${category}"
          data-project-description="${description}"
        >
          ${media}

          <div class="project__info">
            <h3 class="project__name">${title}</h3>
            <p class="project__cat">${category}</p>
          </div>
        </article>
      `;
    }

    async function appendProjects(start, end) {
        const cards = await Promise.all(projects.slice(start, end).map(renderProject));
        grid.insertAdjacentHTML("beforeend", cards.join(""));
        grid.querySelectorAll(".project video").forEach((video) => {
            video.muted = true;
            video.defaultMuted = true;
            video.controls = false;
        });
        const selectedFilter = filters?.querySelector('.chip[aria-pressed="true"]')?.dataset.f || "all";
        grid.querySelectorAll(".project").forEach((card) => {
            const category = card.querySelector(".project__cat")?.textContent.trim().toLowerCase() || "";
            card.hidden = selectedFilter !== "all" && category !== selectedFilter;
        });
    }

    grid.replaceChildren();
    await appendProjects(0, visibleCount);
    setupProjectDetailsModal(grid);

    if (projects.length > visibleCount) {
        const moreButton = document.createElement("button");
        moreButton.className = "btn btn--red projects__more";
        moreButton.type = "button";
        moreButton.textContent = "View More";
        moreButton.addEventListener("click", async () => {
            moreButton.disabled = true;
            try {
                const nextVisibleCount = Math.min(visibleCount + 6, projects.length);
                await appendProjects(visibleCount, nextVisibleCount);
                visibleCount = nextVisibleCount;
                if (visibleCount >= projects.length) {
                    moreButton.remove();
                }
            } finally {
                if (moreButton.isConnected) moreButton.disabled = false;
            }
        });
        grid.insertAdjacentElement("afterend", moreButton);
    }

    if (filters && !filters.dataset.bound) {
        filters.dataset.bound = "true";
        filters.addEventListener("click", (event) => {
            const button = event.target.closest(".chip");
            if (!button) return;
            filters.querySelectorAll(".chip").forEach((chip) => chip.setAttribute("aria-pressed", String(chip === button)));
            const filter = button.dataset.f;
            grid.querySelectorAll(".project").forEach((card) => {
                const category = card.querySelector(".project__cat")?.textContent.trim().toLowerCase() || "";
                card.hidden = filter !== "all" && category !== filter;
            });
        });
    }
}

function setupProjectDetailsModal(grid) {
    if (grid.dataset.detailsModalBound) return;
    grid.dataset.detailsModalBound = "true";

    let overlay;
    let modal;
    let modalImage;
    let modalVideo;
    let titleHeading;
    let categoryBadge;
    let descriptionText;
    let closeButton;
    let previousFocus;
    let previousOverflow = "";

    function syncCardControls() {
        grid.querySelectorAll(".project").forEach((card) => {
            card.tabIndex = 0;
            card.setAttribute("role", "button");
            card.setAttribute("aria-haspopup", "dialog");
            card.setAttribute("aria-label", `View project: ${card.dataset.projectTitle}`);
        });
    }

    function createModal() {
        overlay = document.createElement("div");
        overlay.className = "project-details-overlay";
        overlay.hidden = true;

        modal = document.createElement("section");
        modal.className = "project-details-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-labelledby", "projectDetailsTitle");

        closeButton = document.createElement("button");
        closeButton.className = "project-details-modal__close";
        closeButton.type = "button";
        closeButton.setAttribute("aria-label", "Close project details");
        closeButton.textContent = "×";

        modalImage = document.createElement("img");
        modalImage.className = "project-details-modal__image";
        modalImage.hidden = true;

        modalVideo = document.createElement("video");
        modalVideo.className = "project-details-modal__video";
        modalVideo.controls = true;
        modalVideo.loop = true;
        modalVideo.autoplay = true;
        modalVideo.playsInline = true;
        modalVideo.preload = "metadata";
        modalVideo.hidden = true;

        const details = document.createElement("div");
        details.className = "project-details-modal__content";

        titleHeading = document.createElement("h2");
        titleHeading.className = "project-details-modal__title";
        titleHeading.id = "projectDetailsTitle";

        categoryBadge = document.createElement("p");
        categoryBadge.className = "project-details-modal__category";

        descriptionText = document.createElement("p");
        descriptionText.className = "project-details-modal__description";

        details.append(titleHeading, categoryBadge, descriptionText);
        modal.append(closeButton, modalImage, modalVideo, details);
        overlay.append(modal);

        closeButton.addEventListener("click", closeModal);
        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) closeModal();
        });

        document.body.append(overlay);
    }

    function closeModal() {
        if (!overlay || overlay.hidden) return;

        overlay.hidden = true;
        modalVideo.pause();
        document.body.style.overflow = previousOverflow;
        document.removeEventListener("keydown", onModalKeydown);

        if (previousFocus instanceof HTMLElement) previousFocus.focus();
    }

    function onModalKeydown(event) {
        if (event.key === "Escape") closeModal();
    }

    function openModal(card) {
        const image = card.querySelector(".project img");
        const video = card.querySelector(".project video");
        if (!overlay) createModal();

        previousFocus = document.activeElement;
        previousOverflow = document.body.style.overflow;
        modalVideo.pause();
        if (image) {
            modalImage.src = image.currentSrc || image.src;
            modalImage.alt = image.alt;
            modalImage.hidden = false;
            modalVideo.controls = false;
            modalVideo.muted = true;
            modalVideo.defaultMuted = true;
            modalVideo.setAttribute("muted", "");
            modalVideo.removeAttribute("src");
            modalVideo.load();
            modalVideo.hidden = true;
        } else if (video) {
            modalImage.removeAttribute("src");
            modalImage.hidden = true;
            modalVideo.src = video.currentSrc || video.src;
            modalVideo.setAttribute("aria-label", video.getAttribute("aria-label") || card.dataset.projectTitle);
            modalVideo.controls = true;
            modalVideo.muted = false;
            modalVideo.defaultMuted = false;
            modalVideo.removeAttribute("muted");
            modalVideo.hidden = false;
        } else {
            modalImage.removeAttribute("src");
            modalImage.hidden = true;
            modalVideo.controls = false;
            modalVideo.removeAttribute("src");
            modalVideo.load();
            modalVideo.hidden = true;
        }
        titleHeading.textContent = card.dataset.projectTitle;
        categoryBadge.textContent = card.dataset.projectCategory;
        descriptionText.textContent = card.dataset.projectDescription;
        modal.setAttribute("aria-label", `Project details: ${card.dataset.projectTitle}`);
        overlay.hidden = false;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onModalKeydown);
        closeButton.focus();
    }

    grid.addEventListener("click", (event) => {
        const card = event.target.closest(".project");
        if (card) openModal(card);
    });

    grid.addEventListener("keydown", (event) => {
        const card = event.target.closest(".project");
        if (!card || (event.key !== "Enter" && event.key !== " ")) return;

        event.preventDefault();
        openModal(card);
    });
    syncCardControls();
}

function watchProjectCategoryDeletes() {
    if (!document.querySelector("#filters") || window.projectCategoryDeleteChannel) return;

    window.projectCategoryDeleteChannel = supabase
        .channel("public-project-category-deletes")
        .on("postgres_changes", {
            event: "DELETE",
            schema: "public",
            table: "project_categories",
        }, (payload) => {
            const categoryName = payload.old?.name;
            if (!categoryName) return;

            const filters = document.querySelector("#filters");
            const grid = document.querySelector("#projectGrid");
            const categoryButton = [...(filters?.querySelectorAll(".chip") || [])]
                .find((button) => button.textContent.trim() === categoryName);
            const wasSelected = categoryButton?.getAttribute("aria-pressed") === "true";
            categoryButton?.remove();

            grid?.querySelectorAll(".project").forEach((card) => {
                const label = card.querySelector(".project__cat");
                if (label?.textContent.trim() !== categoryName) return;
                label.textContent = "Creative Work";
                const placeholder = card.querySelector(".project__ph");
                if (placeholder) placeholder.textContent = "Creative Work";
            });

            if (wasSelected) {
                const allButton = filters?.querySelector('[data-f="all"]');
                if (allButton) allButton.click();
            }
        })
        .subscribe((status, error) => {
            if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
                console.error("C2C8: Project category updates could not be subscribed to:", error || status);
            }
        });
}

/* =========================================
   FEATURED WORKS
   Existing carousel behaviour preserved
========================================= */

function featuredService(item) {
    return item.service || item.category || "Graphic Design";
}

async function renderFeatured(items) {
    const originalWrap = document.querySelector("#cc");
    if (!originalWrap) return;

    const wrap = originalWrap.cloneNode(true);
    originalWrap.replaceWith(wrap);

    const stage = wrap.querySelector("#ccStage");
    const panel = wrap.querySelector("#ccPanel");
    const dots = wrap.querySelector("#ccDots");

    if (!stage || !panel || !dots) return;

    const featuredItems = items.filter(
        (item) => item.show_in_featured && !item.show_in_portfolio && !item.show_in_library && item.is_published
    );

    const featured = await Promise.all(
        featuredItems.map(async (item) => ({
            n: item.title || "Untitled project",
            svc: featuredService(item),
            img: await getImage(item),
            pos: item.image_position || "center center",
            d: item.description || item.alt_text ||
                "Explore this creative project.",
            tags: Array.isArray(item.tags)
                ? item.tags
                : typeof item.tags === "string"
                    ? item.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
                    : [],
        }))
    );

    if (!featured.length) {
        stage.innerHTML = "";
        dots.innerHTML = "";
        panel.innerHTML =
            `<p class="cc__pdetail">Featured projects will appear here soon.</p>`;
        return;
    }

    const n = featured.length;
    const initialIndex = Math.max(0, featured.findIndex((item) =>
        ["branding identity", "brand identity"].includes(item.n.trim().toLowerCase())
    ));
    const mod = (a) => ((a % n) + n) % n;

    const off = (i, p) => {
        let d = (i - p) % n;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        return d;
    };

    stage.innerHTML = `
    <div class="cc__ring" id="ccRing">
      ${featured.map((f, i) => `
        <button
          class="cc__card"
          type="button"
          data-i="${i}"
          aria-label="Show ${escapeHTML(f.n)}"
        >
          ${f.img
            ? `<img
                   src="${escapeHTML(f.img)}"
                   alt="${escapeHTML(f.n)}"
                   draggable="false"
                   style="object-position:${escapeHTML(f.pos)}"
                 >`
            : ""
        }
          <span class="cc__name">${escapeHTML(f.n)}</span>
        </button>
      `).join("")}
    </div>
  `;

    dots.innerHTML = featured.map((f, i) => `
    <button
      class="cc__dot"
      type="button"
      data-i="${i}"
      aria-label="${escapeHTML(f.n)}"
    ></button>
  `).join("");

    const ring = stage.querySelector("#ccRing");
    const cards = [...ring.children];
    const dotEls = [...dots.children];

    let idx = initialIndex;
    let pos = initialIndex;
    let R = 760;
    let step = 24;
    let gap = 300;
    let raf = 0;
    let last = 0;
    let drag = null;
    let moved = false;
    let swap = 0;

    const paint = () => {
        cards.forEach((card, i) => {
            const d = off(i, pos);
            const a = Math.abs(d);
            const opacity = Math.max(0, 1 - Math.max(0, a - 0.5) * 0.28);

            card.style.transform =
                `rotateY(${-d * step}deg) translateZ(${-R}px)`;

            card.style.setProperty("--o", opacity.toFixed(3));
            card.style.setProperty("--b", Math.max(0.4, 1 - a * 0.2).toFixed(3));
            card.style.visibility = opacity < 0.03 ? "hidden" : "visible";
        });
    };

    const layout = () => {
        const cw = Math.max(190, Math.min(300, stage.clientWidth * 0.24));

        R = cw * 2.7;
        gap = cw * 1.1;
        step = ((gap / R) * 180) / Math.PI;

        stage.style.setProperty("--cw", `${cw}px`);
        stage.style.setProperty("--ch", `${Math.round(cw * 1.45)}px`);
        stage.style.perspective = `${R * 1.9}px`;

        ring.style.transform = `translateZ(${R}px)`;
        paint();
    };

    const tick = (now) => {
        const dt = Math.min((now - last) / 1000, 0.05);

        last = now;
        pos += (idx - pos) * (1 - Math.exp(-dt * 6));

        if (Math.abs(idx - pos) < 0.002) pos = idx;

        paint();
        raf = pos === idx ? 0 : requestAnimationFrame(tick);
    };

    const show = () => {
        const k = mod(idx);
        const f = featured[k];

        cards.forEach((card, i) =>
            card.classList.toggle("is-active", i === k)
        );

        dotEls.forEach((dot, i) =>
            dot.setAttribute("aria-current", String(i === k))
        );

        const fill = () => {
            panel.innerHTML = `
        <h3 class="cc__pname">${escapeHTML(f.n)}</h3>
        <p class="cc__pdetail">${escapeHTML(f.d)}</p>
        <ul class="works__tags">
          ${f.tags.map((tag) =>
                `<li>${escapeHTML(tag)}</li>`
            ).join("")}
        </ul>
        <button
          class="btn btn--red btn--sm"
          type="button"
          data-book-featured="${escapeHTML(f.n)}"
        >Book this featured work</button>
      `;

            panel.classList.remove("is-swap");
        };

        clearTimeout(swap);

        if (!panel.innerHTML) return fill();

        panel.classList.add("is-swap");
        swap = window.setTimeout(fill, 280);
    };

    const go = (i) => {
        idx = Math.round(i);
        show();

        if (reduceMotion) {
            pos = idx;
            paint();
        } else if (!raf) {
            last = performance.now();
            raf = requestAnimationFrame(tick);
        }
    };

    stage.addEventListener("pointerdown", (event) => {
        drag = { x: event.clientX, p: pos };
        moved = false;
    });

    stage.addEventListener("pointermove", (event) => {
        if (!drag) return;

        const dx = event.clientX - drag.x;

        if (!moved && Math.abs(dx) > 6) {
            moved = true;
            try {
                stage.setPointerCapture(event.pointerId);
            } catch { }
        }

        if (moved) {
            pos = drag.p - dx / gap;
            paint();
        }
    });

    const release = () => {
        if (drag && moved) go(pos);
        drag = null;
    };

    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);

    stage.addEventListener("click", (event) => {
        if (moved) {
            moved = false;
            return;
        }

        const card = event.target.closest(".cc__card");

        if (card) {
            go(idx + off(Number(card.dataset.i), idx));
        }
    });

    stage.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") go(idx - 1);
        if (event.key === "ArrowRight") go(idx + 1);
    });

    wrap.addEventListener("click", (event) => {
        const arrow = event.target.closest(".cc__arrow");
        const dot = event.target.closest(".cc__dot");

        if (arrow) go(idx + Number(arrow.dataset.dir));
        if (dot) go(idx + off(Number(dot.dataset.i), idx));
    });

    window.addEventListener("resize", layout);

    layout();
    go(initialIndex);

    if (!reduceMotion) {
        wrap.classList.add("is-armed");

        if ("IntersectionObserver" in window) {
            new IntersectionObserver((entries, observer) => {
                if (entries[0]?.isIntersecting) {
                    wrap.classList.add("is-in");
                    observer.disconnect();
                }
            }, { threshold: 0.2 }).observe(wrap);
        }
    }
}

/* =========================================
   INITIAL LOAD
========================================= */

async function refreshPublicContent() {
    try {
        const [items, categories] = await Promise.all([
            loadContent(),
            loadProjectCategories().catch((error) => {
                console.error("C2C8: Could not load project categories:", error);
                return [];
            }),
        ]);

        await Promise.all([
            renderProjects(items, categories),
            renderFeatured(items),
            renderTestimonials(),
        ]);
        watchProjectCategoryDeletes();
    } catch (error) {
        console.error("C2C8 public content loading failed:", error);
    }
}

refreshPublicContent();
