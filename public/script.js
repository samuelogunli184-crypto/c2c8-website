/* ===== C2C8 v2 · Stage 1 ===== */
const $ = (s) => document.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- loading screen: logo for at least 1.9s, then fade out ---------- */
(function () {
    const loader = $("#loader");
    const start = performance.now();
    let fired = false;
    function finish() {
        if (fired) return;
        fired = true;
        loader.classList.add("done");
        document.body.classList.remove("loading");
        dispatchEvent(new Event("siteready"));
        setTimeout(() => loader.remove(), 800);
    }
    function go() {
        setTimeout(finish, Math.max(0, 1900 - (performance.now() - start)));
    }
    if (document.readyState === "complete") go();
    else addEventListener("load", go);
    setTimeout(finish, 6000); // never leave a visitor stuck on the loader
})();

/* ---------- nav ---------- */
const nav = $("#nav"),
    burger = $("#burger"),
    menu = $("#menu");
addEventListener(
    "scroll",
    () => nav.classList.toggle("is-scrolled", scrollY > 20),
    { passive: true },
);
burger.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open);
});
document.addEventListener("click", (e) => {
    if (!menu.classList.contains("is-open") || menu.contains(e.target) || burger.contains(e.target)) return;
    menu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
        menu.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        burger.focus();
    }
});
menu.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
        menu.classList.remove("is-open");
        burger.setAttribute("aria-expanded", false);
    }
});

/* logo: show the text "C2C8" if assets/logo.png is missing */
document.querySelectorAll(".nav__logo img").forEach((img) => {
    const fallback = () => img.replaceWith("C2C8");
    img.addEventListener("error", fallback);
    if (img.complete && !img.naturalWidth) fallback();
});

/* ---------- hero typewriter ---------- */
(function () {
    const el = $("#typewriter");
    const lines = [
        "God Gave Skill, We Give Meaning.",
        "Raising Others As We Rise Infinitely.",
        "Building The Seen, Impacting The Unseen.",
    ];
    if (reduceMotion) {
        el.textContent = lines[0];
        return;
    }
    let li = 0,
        ci = 0,
        del = false;
    function tick() {
        const full = lines[li];
        ci += del ? -1 : 1;
        el.textContent = full.slice(0, ci);
        let wait = del ? 28 : 55;
        if (!del && ci === full.length) {
            del = true;
            wait = 2000;
        } else if (del && ci === 0) {
            del = false;
            li = (li + 1) % lines.length;
            wait = 400;
        }
        setTimeout(tick, wait);
    }
    addEventListener("siteready", tick, { once: true }); // start typing once the loader lifts
})();

/* ---------- hero wave: a sheet of fine lines warped into silk-like folds ----------
   Many thin vertical lines are pushed sideways by one smooth field. Where the field
   squeezes lines together they overlap and glow; where it stretches them apart they fade
   to black. That is what creates the folds, the bright edges and the dark gaps. */
(function () {
    const cv = $("#wave"),
        hero = $("#hero");
    const ctx = cv.getContext("2d");
    let W,
        H,
        gap,
        seg,
        t = 0,
        px = 0,
        targetPx = 0,
        visible = true,
        last = 0;

    function resize() {
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        W = cv.clientWidth;
        H = cv.clientHeight;
        cv.width = W * dpr;
        cv.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        gap = W < 700 ? 7 : 5; // distance between lines
        seg = W < 700 ? 22 : 16; // length of each straight piece along a line
        draw();
    }

    const bump = (u, v, cx, cy, s) =>
        Math.exp(-((u - cx) * (u - cx) + (v - cy) * (v - cy)) / s);

    /* sideways push, as a fraction of the width, at position u (across) and v (down) */
    function push(u, v) {
        return (
            0.14 * Math.sin(2.6 * u + 3.1 * v + t * 0.3 + px) + // big slow folds
            0.12 * Math.sin(5.2 * u - 2.2 * v - t * 0.22 + 1.7) + // medium folds crossing them
            0.045 * Math.sin(9.5 * u + 5 * v + t * 0.38) + // fine ripples
            0.38 *
            bump(
                u,
                v,
                0.06 + 0.05 * Math.sin(t * 0.2),
                0.64 + 0.05 * Math.cos(t * 0.17),
                0.05,
            ) - // left pinch (the big glow)
            0.22 * bump(u, v, 0.93 + 0.03 * Math.cos(t * 0.15), 0.3, 0.05)
        ); // right pinch
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter"; // overlapping lines add up, so squeezed areas glow
        ctx.lineWidth = 1;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(255,18,0,.26)";
        for (let x0 = -W * 0.25; x0 <= W * 1.25; x0 += gap) {
            const u = x0 / W;
            ctx.beginPath();
            for (let y = -seg; y <= H + seg; y += seg) {
                const x = x0 + push(u, y / H) * W;
                if (y === -seg) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    }

    function loop(now) {
        const dt = Math.min((now - last) / 1000 || 0, 0.05); // time-based, same speed on any screen
        last = now;
        if (visible) {
            t += dt;
            px += (targetPx - px) * (1 - Math.exp(-dt * 2.5)); // eased mouse follow
            draw();
        }
        requestAnimationFrame(loop);
    }

    addEventListener("resize", resize);
    resize();
    if (reduceMotion) return; // one still frame only

    new IntersectionObserver(
        (es) => {
            visible = es[0].isIntersecting;
        },
        { threshold: 0 },
    ).observe(hero);
    if (matchMedia("(hover:hover)").matches) {
        hero.addEventListener("pointermove", (e) => {
            targetPx = (e.clientX / innerWidth - 0.5) * 1.2;
        });
    }
    requestAnimationFrame(loop);
})();

/* ---------- story timeline: plays once when the panel scrolls into view ---------- */
(function () {
    const tl = $("#timeline");
    if (!tl) return;
    if (reduceMotion) {
        tl.classList.add("is-playing");
        return;
    }
    new IntersectionObserver(
        (es, obs) => {
            if (es[0].isIntersecting) {
                tl.classList.add("is-playing");
                obs.disconnect();
            }
        },
        { threshold: 0.4 },
    ).observe(tl);
})();

/* ---------- featured work: cards rise in once ---------- */
(function () {
    const grid = $("#works");
    if (!grid) return;
    if (reduceMotion) grid.classList.add("is-in");
    else
        new IntersectionObserver(
            (es, obs) => {
                if (es[0].isIntersecting) {
                    grid.classList.add("is-in");
                    obs.disconnect();
                }
            },
            { threshold: 0.25 },
        ).observe(grid);
})();

/* ---------- about: text rises in, photo fades in, photo drifts with the cursor ---------- */
(function () {
    const about = $("#about");
    if (!about || reduceMotion) return; // without the armed class everything simply shows
    about.classList.add("is-armed");
    new IntersectionObserver(
        (es, obs) => {
            if (es[0].isIntersecting) {
                about.classList.add("is-in");
                obs.disconnect();
            }
        },
        { threshold: 0.2 },
    ).observe(about);
    if (matchMedia("(hover:hover)").matches) {
        about.addEventListener("pointermove", (e) => {
            const r = about.getBoundingClientRect();
            about.style.setProperty("--ax", ((e.clientX - r.left) / r.width - 0.5) * 2);
            about.style.setProperty("--ay", ((e.clientY - r.top) / r.height - 0.5) * 2);
        });
    }
})();

/* ---------- featured work: click a card to open it ---------- */
(function () {
    const grid = $("#works");
    if (!grid) return;
    const cards = [...grid.querySelectorAll(".works__card")];
    grid.addEventListener("click", (e) => {
        const hit = e.target.closest(".works__hit");
        if (!hit) return;
        const card = hit.parentElement;
        const open = !card.classList.contains("is-open");
        cards.forEach((c) => {
            c.classList.remove("is-open");
            c.querySelector(".works__hit").setAttribute("aria-expanded", "false");
        });
        if (open) {
            card.classList.add("is-open");
            hit.setAttribute("aria-expanded", "true");
            if (matchMedia("(max-width:900px)").matches)
                card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
    });
})();

/* ---------- projects: filterable list of finished work ----------
   Replace this list with the real projects: title, category, and the image path ("" shows a placeholder). */
const CATS = { photography: "Photography", videography: "Videography", motion: "Motion Graphics", branding: "Branding" };
const PROJECTS = [
    { t: "Project title", c: "photography", src: "assets/work/Photography.png" },
    { t: "Project title", c: "videography", src: "assets/work/Videography.png" },
    { t: "Project title", c: "motion", src: "assets/work/MotionGraphics.png" },
    { t: "Project title", c: "branding", src: "assets/work/Branding.png" },
    { t: "Project title", c: "photography", src: "" },
    { t: "Project title", c: "videography", src: "" },
    { t: "Project title", c: "motion", src: "" },
    { t: "Project title", c: "branding", src: "" },
];
(function () {
    const grid = $("#projectGrid"),
        filters = $("#filters");
    if (!grid) return;
    const render = (f) => {
        grid.innerHTML = PROJECTS.filter((p) => f === "all" || p.c === f)
            .map(
                (p, i) => `<article class="project" style="--i:${i}">
            ${p.src ? `<img src="${p.src}" alt="" loading="lazy" onerror="this.remove()">` : `<div class="project__ph">${CATS[p.c]}</div>`}
            <div class="project__info"><h3 class="project__name">${p.t}</h3><p class="project__cat">${CATS[p.c]}</p></div></article>`,
            )
            .join("");
    };
    filters.addEventListener("click", (e) => {
        const b = e.target.closest(".chip");
        if (!b) return;
        filters.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === b));
        render(b.dataset.f);
    });
    render("all");
})();

/* ---------- modals: start a project (contact) and the brand story ----------
   The email, phone and social links live in config.js. The form opens the visitor's email app with the message filled in. */
(function () {
    const lock = (on) => document.body.classList.toggle("modal-open", on);
    document.addEventListener("click", (e) => {
        const opener = e.target.closest("[data-open]");
        if (opener) {
            e.preventDefault();
            const dlg = document.getElementById(opener.dataset.open);
            const sel = dlg.querySelector("select");
            if (sel && opener.dataset.service) sel.value = opener.dataset.service;
            menu.classList.remove("is-open");
            burger.setAttribute("aria-expanded", false);
            dlg.showModal();
            lock(true);
            return;
        }
        const dlg = e.target.closest("dialog");
        if (dlg && (e.target === dlg || e.target.closest("[data-close]"))) dlg.close();
    });
    document.querySelectorAll("dialog").forEach((d) => d.addEventListener("close", () => lock(false)));

    const form = $("#contactForm"),
        status = $("#cmStatus");
    $("#cmEmail").textContent = CONTACT.email;
    $("#cmEmail").href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("C2C8 enquiry")}`;
    $("#cmPhone").textContent = CONTACT.phone;
    $("#cmPhone").href = "tel:" + CONTACT.phone.replace(/\s/g, "");
    const whatsapp = $("#cmWhatsApp");
    if (whatsapp) {
        whatsapp.textContent = CONTACT.whatsapp;
        whatsapp.href = CONTACT.whatsappUrl;
    }
    form.addEventListener("submit", (e) => {
        // The Supabase-backed handler is loaded as a module after this script.
        // Keep the original mailto fallback for deployments that do not load it.
        if (form.dataset.managed === "supabase") return;
        e.preventDefault();
        if (!form.reportValidity()) return;
        const d = Object.fromEntries(new FormData(form));
        const body = `${d.message}\n\nFrom: ${d.name} (${d.email})`;
        location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Project: " + d.service)}&body=${encodeURIComponent(body)}`;
        status.textContent = "Your email app should open with the message ready to send.";
    });
})();

/* ---------- testimonials: three glass cards at a time; the whole row changes every 5 seconds ----------
   Replace these placeholders with real client words. r = rating from 1 to 5; w = what they worked with us on. */
const TESTIMONIALS = [
    { n: "Client A", w: "Photography", r: 5, q: "Replace this with what your client said about working with Chosen 2 Create." },
    { n: "Client B", w: "Videography", r: 5, q: "Replace this with what your client said about working with Chosen 2 Create." },
    { n: "Client C", w: "Motion Graphics", r: 5, q: "Replace this with what your client said about working with Chosen 2 Create." },
    { n: "Client D", w: "Branding", r: 5, q: "Replace this with what your client said about working with Chosen 2 Create." },
    { n: "Client E", w: "Photography", r: 5, q: "Replace this with what your client said about working with Chosen 2 Create." },
    { n: "Client F", w: "Videography", r: 5, q: "Replace this with what your client said about working with Chosen 2 Create." },
];
(function () {
    const stage = $("#testiStage"),
        track = $("#testiTrack");
    if (!track) return;
    const STAR = '<svg viewBox="0 0 24 24" class="STATE"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21l1.2-6.9-5-4.9 6.9-1z"/></svg>';
    const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    const card = (t, clone) => `<article class="tcard"${clone ? ' aria-hidden="true" inert' : ""}>
        <div class="tcard__stars" role="img" aria-label="Rated ${t.r} out of 5">${[1, 2, 3, 4, 5].map((k) => STAR.replace("STATE", k <= t.r ? "is-on" : "")).join("")}</div>
        <p class="tcard__quote">“${t.q}”</p>
        <div class="tcard__who"><span class="tcard__avatar" aria-hidden="true">${initials(t.n)}</span><div><b>${t.n}</b><small>${t.w}</small></div></div></article>`;
    const n = TESTIMONIALS.length;
    if (reduceMotion) {
        track.style.flexWrap = "wrap";
        track.innerHTML = TESTIMONIALS.map((t) => card(t)).join(""); // no sliding: every card is shown
        return;
    }
    // the first three are repeated at the end so the row can keep sliding left without a jump
    track.innerHTML = TESTIMONIALS.map((t) => card(t)).join("") + TESTIMONIALS.slice(0, 3).map((t) => card(t, true)).join("");
    const slides = [...track.children];
    let i = 0, t = 0, last = performance.now(), hover = false, visible = false;
    const go = (to, animate = true) => {
        track.style.transition = animate ? "" : "none";
        i = to;
        track.style.transform = `translateX(${-slides[i].offsetLeft}px)`;
        if (!animate) void track.offsetWidth;
    };
    const next = () => {
        go(i + 1);
        if (i === n) setTimeout(() => go(0, false), 1000); // slid onto the repeats, so jump back to the real start
    };
    new IntersectionObserver((es) => (visible = es[0].isIntersecting), { threshold: 0.3 }).observe(stage);
    if (matchMedia("(hover:hover)").matches) {
        stage.addEventListener("pointerenter", () => (hover = true));
        stage.addEventListener("pointerleave", () => (hover = false));
    }
    addEventListener("resize", () => go(i, false));
    (function loop(now) {
        const dt = Math.min(now - last, 100);
        last = now;
        if (visible && !hover && !document.hidden) {
            t += dt;
            if (t >= 5000) {
                t = 0;
                next();
            }
        }
        requestAnimationFrame(loop);
    })(last);
})();

/* ---------- horizon bloom: a planet's edge lit by a rising sun ----------
   Click or tap the horizon to raise an aurora. The settings below mirror the usual options. */
(function () {
    const root = $("#horizon"),
        cv = $("#horizonCanvas");
    if (!root || !cv) return;
    const O = { warm: "#fffc00", cool: "#ff0000", horizon: 0.72, curvature: 1, sunPosition: 0.15, sunrise: 1, spread: 0.4, atmosphere: 1, thickness: 1, rim: 1, flare: 1, airglow: 0.5, stars: 0.5, aurora: 1, autoAurora: true, speed: 0.5, drift: 0.5, parallax: 0.5 };
    const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const rgba = (c, a) => `rgba(${c.map(Math.round).join(",")},${Math.max(0, a)})`;
    const warm = rgb(O.warm), cool = rgb(O.cool), white = [255, 255, 255];
    const ctx = cv.getContext("2d"),
        ac = document.createElement("canvas"),
        actx = ac.getContext("2d"),
        av = $("#horizonAurora"),
        axc = av.getContext("2d");
    const stars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random() * 0.7, r: 0.5 + Math.random() * 1.2, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5 }));
    let W, H, dpr = 1, t = 0, px = 0, py = 0, tpx = 0, tpy = 0, intro = reduceMotion ? 1 : 0, visible = false, last = performance.now(), nextAuto = 3, auroras = [];

    function resize() {
        dpr = Math.min(devicePixelRatio || 1, 1.5);
        W = root.clientWidth;
        H = root.clientHeight;
        [cv, ac, av].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        actx.setTransform(dpr, 0, 0, dpr, 0, 0);
        axc.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
    }

    function draw() {
        const e = 1 - Math.pow(1 - intro, 3); // eased sunrise
        const R = (W * 0.8) / O.curvature,
            cx = W / 2 + px * 14,
            hy = H * O.horizon + py * 8,
            cy = hy + R;
        const edgeY = (x) => cy - Math.sqrt(R * R - Math.pow(Math.max(-R * 0.98, Math.min(R * 0.98, x - cx)), 2));
        const sx = cx + W * 0.5 * (O.sunPosition + Math.sin(t * 0.15 * O.speed * 2) * 0.12 * O.drift * 2);
        const sy = edgeY(sx) + (1 - e) * 24; // the sun lifts over the edge
        const T = H * 0.22 * O.thickness + 20;
        ctx.globalCompositeOperation = "source-over";
        ctx.clearRect(0, 0, W, H);

        // stars
        stars.forEach((s) => {
            const a = (0.25 + 0.75 * Math.abs(Math.sin(t * s.s * O.speed * 2 + s.p))) * O.stars * e;
            ctx.fillStyle = `rgba(255,255,255,${a * 0.8})`;
            ctx.fillRect(s.x * W, s.y * H, s.r, s.r);
        });

        ctx.globalCompositeOperation = "lighter";
        // atmosphere: drawn on its own layer, then lit mostly near the sun
        actx.globalCompositeOperation = "source-over";
        actx.clearRect(0, 0, W, H);
        const g = actx.createRadialGradient(cx, cy, R - 2, cx, cy, R + T);
        g.addColorStop(0, rgba(warm, 0.85 * O.atmosphere));
        g.addColorStop(0.3, rgba(mix(warm, cool, 0.5), 0.38 * O.atmosphere));
        g.addColorStop(1, rgba(cool, 0));
        actx.fillStyle = g;
        actx.fillRect(0, 0, W, H);
        actx.globalCompositeOperation = "destination-in";
        const sr = W * (0.18 + O.spread * 1.1) * (0.15 + 0.85 * e);
        const m = actx.createRadialGradient(sx, sy, 0, sx, sy, sr);
        m.addColorStop(0, "rgba(0,0,0,1)");
        m.addColorStop(1, `rgba(0,0,0,${0.12 + O.spread * O.spread * 0.6})`);
        actx.fillStyle = m;
        actx.fillRect(0, 0, W, H);
        ctx.drawImage(ac, 0, 0, W, H);

        // airglow: a faint second band above the atmosphere
        const ag = ctx.createRadialGradient(cx, cy, R + T * 1.4, cx, cy, R + T * 1.9);
        ag.addColorStop(0, rgba(cool, 0));
        ag.addColorStop(0.5, rgba(cool, 0.14 * O.airglow * e));
        ag.addColorStop(1, rgba(cool, 0));
        ctx.fillStyle = ag;
        ctx.fillRect(0, 0, W, H);

        // sun glow, point of light and glare streak
        const k = O.sunrise * e;
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, W * 0.35);
        sg.addColorStop(0, rgba(white, 0.9 * k));
        sg.addColorStop(0.06, rgba(warm, 0.7 * k));
        sg.addColorStop(0.3, rgba(mix(warm, cool, 0.5), 0.22 * k));
        sg.addColorStop(1, rgba(cool, 0));
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(1, 0.05);
        const fg = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.32);
        fg.addColorStop(0, rgba(white, 0.55 * O.flare * k));
        fg.addColorStop(1, rgba(warm, 0));
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, 0, W * 0.32, 0, 6.283);
        ctx.fill();
        ctx.restore();

        // aurora: soft curtains on their own layer (blurred by CSS), so they read as light and not as lines
        axc.globalCompositeOperation = "source-over";
        axc.clearRect(0, 0, W, H);
        axc.globalCompositeOperation = "lighter";
        auroras = auroras.filter((a) => t - a.t0 < 6);
        auroras.forEach((a) => {
            const env = Math.sin(Math.min(1, (t - a.t0) / 6) * Math.PI),
                mid = a.x * W,
                wide = W * 0.16;
            for (let x = mid - wide * 2; x <= mid + wide * 2; x += 4) {
                const u = (x - mid) / wide,
                    fall = Math.exp(-u * u),
                    wave = 0.55 + 0.25 * Math.sin(x * 0.011 + t * O.speed * 1.6) + 0.2 * Math.sin(x * 0.027 - t * O.speed * 1.1),
                    h = H * 0.5 * fall * wave * env * O.aurora;
                if (h < 2) continue;
                const y0 = edgeY(x),
                    ag2 = axc.createLinearGradient(0, y0, 0, y0 - h);
                ag2.addColorStop(0, rgba(mix(warm, cool, 0.25), 0.5 * fall * env));
                ag2.addColorStop(0.5, rgba(mix(warm, cool, 0.6), 0.22 * fall * env));
                ag2.addColorStop(1, rgba(cool, 0));
                axc.fillStyle = ag2;
                axc.fillRect(x - 3, y0 - h, 7, h + 2);
            }
        });

        // the planet itself hides everything below the edge, with a thin line of light along it
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, 6.283);
        ctx.fill();
        ctx.globalCompositeOperation = "lighter";
        const rg = ctx.createLinearGradient(sx - sr, 0, sx + sr, 0);
        rg.addColorStop(0, rgba(warm, 0));
        rg.addColorStop(0.5, rgba(mix(warm, white, 0.55), O.rim * e));
        rg.addColorStop(1, rgba(warm, 0));
        ctx.strokeStyle = rg;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, 6.283);
        ctx.stroke();
        ctx.strokeStyle = rgba(cool, 0.22 * O.rim * e);
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    const raise = (x) => {
        if (O.aurora > 0 && !reduceMotion) auroras.push({ x, t0: t });
        auroras = auroras.slice(-4);
    };
    root.addEventListener("pointerdown", (e) => {
        if (e.target.closest("a,button")) return;
        raise((e.clientX - root.getBoundingClientRect().left) / W);
    });
    if (matchMedia("(hover:hover)").matches && !reduceMotion) {
        root.addEventListener("pointermove", (e) => {
            const r = root.getBoundingClientRect();
            tpx = ((e.clientX - r.left) / r.width - 0.5) * 2 * O.parallax;
            tpy = ((e.clientY - r.top) / r.height - 0.5) * 2 * O.parallax;
        });
    }
    addEventListener("resize", resize);
    resize();
    if (reduceMotion) return; // one still frame with the sun already risen
    new IntersectionObserver((es) => (visible = es[0].isIntersecting), { threshold: 0 }).observe(root);
    (function loop(now) {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (visible && !document.hidden) {
            t += dt;
            intro = Math.min(1, intro + dt / 2.6);
            px += (tpx - px) * (1 - Math.exp(-dt * 3));
            py += (tpy - py) * (1 - Math.exp(-dt * 3));
            if (O.autoAurora && t > nextAuto) {
                raise(0.2 + Math.random() * 0.6);
                nextAuto = t + 8 + Math.random() * 4;
            }
            draw();
        }
        requestAnimationFrame(loop);
    })(last);
})();

/* ---------- featured work: a concave gallery wall that turns without an end ----------
   Cards sit on the inside of a cylinder, so the sides curve toward you. Drag, tap a card, use the arrows or the keys.
   svc must match one of the services in the contact form. */
const FEATURED = [
    { n: "Portrait Photography", svc: "Photography", img: "Photography.png", pos: "center 20%", d: "Portraits with deliberate light and mood, finished with careful edits.", tags: ["Portraits", "Editing", "Retouching"] },
    { n: "Promo Videos", svc: "Videography", img: "Videography.png", pos: "center 20%", d: "Short promos planned, shot and cut to tell your story.", tags: ["Promos", "Edits", "Cinematic shots"] },
    { n: "Logo Animation", svc: "Motion Graphics", img: "MotionGraphics.png", pos: "center 20%", d: "Logos that move, with timing and polish that make a brand feel alive.", tags: ["Logo reveals", "Animation", "Sound sync"] },
    { n: "Logo Design", svc: "Branding", img: "Branding.png", pos: "center 20%", d: "Simple, memorable logos built to work everywhere your brand appears.", tags: ["Logos", "Marks", "Colour and type"] },
    { n: "Brand Shoots", svc: "Photography", img: "Photography.png", pos: "75% 55%", d: "A full set of images for your brand, shot to match its look and feel.", tags: ["Brand shoots", "Lifestyle", "Product"] },
    { n: "Cinematic Edits", svc: "Videography", img: "Videography.png", pos: "15% 60%", d: "Raw footage cut into polished, cinematic pieces with colour and sound.", tags: ["Editing", "Colour", "Sound"] },
    { n: "Titles & Social Visuals", svc: "Motion Graphics", img: "MotionGraphics.png", pos: "65% 70%", d: "Animated titles and visuals made for social feeds and screens.", tags: ["Titles", "Social visuals", "Lower thirds"] },
    { n: "Brand Identity", svc: "Branding", img: "Branding.png", pos: "30% 65%", d: "A full identity with the colours, type and rules that keep a brand consistent.", tags: ["Identity systems", "Guidelines", "Stationery"] },
];
(function () {
    const wrap = $("#cc"), stage = $("#ccStage"), panel = $("#ccPanel"), dots = $("#ccDots");
    if (!stage) return;
    const n = FEATURED.length;
    const mod = (a) => ((a % n) + n) % n;
    const off = (i, p) => { let d = (i - p) % n; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; }; // shortest way round the ring
    stage.innerHTML = '<div class="cc__ring" id="ccRing">' + FEATURED.map((f, i) => `<button class="cc__card" type="button" data-i="${i}" aria-label="Show ${f.n}"><img src="assets/work/${f.img}" alt="" draggable="false" style="object-position:${f.pos}" onerror="this.remove()"><span class="cc__name">${f.n}</span></button>`).join("") + "</div>";
    dots.innerHTML = FEATURED.map((f, i) => `<button class="cc__dot" type="button" data-i="${i}" aria-label="${f.n}"></button>`).join("");
    const ring = $("#ccRing"), cards = [...ring.children], dotEls = [...dots.children];
    let idx = 0, pos = 0, R = 760, step = 24, gap = 300, raf = 0, last = 0, drag = null, moved = false, swap = 0;

    const paint = () => {
        cards.forEach((c, i) => {
            const d = off(i, pos), a = Math.abs(d), o = Math.max(0, 1 - Math.max(0, a - 0.5) * 0.28);
            c.style.transform = `rotateY(${-d * step}deg) translateZ(${-R}px)`;
            c.style.setProperty("--o", o.toFixed(3));
            c.style.setProperty("--b", Math.max(0.4, 1 - a * 0.2).toFixed(3));
            c.style.visibility = o < 0.03 ? "hidden" : "visible";
        });
    };
    const layout = () => {
        const cw = Math.max(190, Math.min(300, stage.clientWidth * 0.24));
        R = cw * 2.7;
        gap = cw * 1.1;
        step = ((gap / R) * 180) / Math.PI;
        stage.style.setProperty("--cw", cw + "px");
        stage.style.setProperty("--ch", Math.round(cw * 1.45) + "px");
        stage.style.perspective = R * 1.9 + "px";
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
        const k = mod(idx), f = FEATURED[k];
        cards.forEach((c, i) => c.classList.toggle("is-active", i === k));
        dotEls.forEach((d, i) => d.setAttribute("aria-current", i === k));
        const fill = () => {
            panel.innerHTML = `<h3 class="cc__pname">${f.n}</h3><p class="cc__pdetail">${f.d}</p><ul class="works__tags">${f.tags.map((t) => `<li>${t}</li>`).join("")}</ul><button class="btn btn--red btn--sm" type="button" data-book-featured="${f.n}">Book this featured work</button>`;
            panel.classList.remove("is-swap");
        };
        clearTimeout(swap);
        if (!panel.innerHTML) return fill();
        panel.classList.add("is-swap");
        swap = setTimeout(fill, 280);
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

    stage.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, p: pos }; moved = false; });
    stage.addEventListener("pointermove", (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!moved && Math.abs(dx) > 6) { moved = true; stage.setPointerCapture(e.pointerId); }
        if (moved) { pos = drag.p - dx / gap; paint(); }
    });
    const release = () => { if (drag && moved) go(pos); drag = null; };
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
    stage.addEventListener("click", (e) => {
        if (moved) { moved = false; return; }
        const c = e.target.closest(".cc__card");
        if (c) go(idx + off(+c.dataset.i, idx));
    });
    stage.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") go(idx - 1);
        if (e.key === "ArrowRight") go(idx + 1);
    });
    wrap.addEventListener("click", (e) => {
        const a = e.target.closest(".cc__arrow"), d = e.target.closest(".cc__dot");
        if (a) go(idx + +a.dataset.dir);
        if (d) go(idx + off(+d.dataset.i, idx));
    });
    addEventListener("resize", layout);
    layout();
    go(0);
    if (!reduceMotion) {
        wrap.classList.add("is-armed");
        new IntersectionObserver((es, obs) => { if (es[0].isIntersecting) { wrap.classList.add("is-in"); obs.disconnect(); } }, { threshold: 0.2 }).observe(wrap);
    }
})();

/* ---------- nav: highlight the link for the section you are in ---------- */
(function () {
    const map = { hero: "#top", about: "#about", work: "#work", projects: "#projects", testimonials: "#testimonials" };
    const links = [...document.querySelectorAll(".nav__menu a")];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === map[e.target.id]));
    }), { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
})();

$("#year").textContent = new Date().getFullYear();
