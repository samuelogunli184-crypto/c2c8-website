
/* ===== C2C8 Library — Supabase-connected ===== */
import { supabase } from "./src/supabase.js";

const $ = (s) => document.querySelector(s);

const TYPES = {
    image: "Stock image",
    concept: "Design concept",
    audio: "Audio",
    video: "Video"
};

const RATIOS = [1.25, 0.8, 1.5, 0.62, 1, 1.4, 0.9, 1.15];

const state = { f: "all", q: "" };
const saved = new Set();
const itemsById = new Map();

const grid = $("#libGrid");
const empty = $("#libEmpty");
const pv = $("#pvModal");

let current = null;
let items = [];

/* ---------- helpers ---------- */

const escapeHTML = (value = "") =>
    String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

const normaliseType = (type) =>
    Object.hasOwn(TYPES, type) ? type : "image";

const slugify = (value) =>
    String(value)
        .normalize("NFKD")
        .toLowerCase()
        .trim()
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

/* ---------- navigation ---------- */

const nav = $("#nav");
const burger = $("#burger");
const menu = $("#menu");

if (nav) {
    const updateNav = () =>
        nav.classList.toggle("is-scrolled", window.scrollY > 20);

    window.addEventListener("scroll", updateNav, { passive: true });
    updateNav();
}

burger?.addEventListener("click", () => {
    const open = menu?.classList.toggle("is-open") ?? false;
    burger.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".nav__logo img").forEach((img) => {
    img.addEventListener("error", () => img.replaceWith("C2C8"));
});

/* ---------- contact modal and form ---------- */

(() => {
    const lock = (on) =>
        document.body.classList.toggle("modal-open", on);

    document.addEventListener("click", (e) => {
        const opener = e.target.closest("[data-open]");

        if (opener) {
            e.preventDefault();

            const dialog = document.getElementById(opener.dataset.open);
            if (!dialog || typeof dialog.showModal !== "function") return;

            menu?.classList.remove("is-open");
            burger?.setAttribute("aria-expanded", "false");

            if (!dialog.open) dialog.showModal();
            lock(true);
            return;
        }

        const dialog = e.target.closest("dialog");

        if (
            dialog &&
            (e.target === dialog || e.target.closest("[data-close]"))
        ) {
            dialog.close();
        }
    });

    document.querySelectorAll("dialog").forEach((dialog) => {
        dialog.addEventListener("close", () => lock(false));
    });

    const form = $("#contactForm");
    const status = $("#cmStatus");

    if (typeof CONTACT !== "undefined") {
        const email = $("#cmEmail");
        const phone = $("#cmPhone");

        if (email) {
            email.textContent = CONTACT.email;
            email.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("C2C8 enquiry")}`;
        }

        if (phone) {
            phone.textContent = CONTACT.phone;
            phone.href = `tel:${CONTACT.phone.replace(/\s/g, "")}`;
        }

        const whatsapp = $("#cmWhatsApp");
        if (whatsapp) {
            whatsapp.textContent = CONTACT.whatsapp;
            whatsapp.href = CONTACT.whatsappUrl;
        }

        form?.addEventListener("submit", (e) => {
            e.preventDefault();
            if (!form.reportValidity()) return;

            const data = Object.fromEntries(new FormData(form));
            const body =
                `${data.message}\n\nFrom: ${data.name} (${data.email})`;

            window.location.href =
                `mailto:${CONTACT.email}` +
                `?subject=${encodeURIComponent("Project: " + data.service)}` +
                `&body=${encodeURIComponent(body)}`;

            if (status) {
                status.textContent =
                    "Your email app should open with the message ready to send.";
            }
        });
    }
})();

const year = $("#year");
if (year) year.textContent = new Date().getFullYear();

/* ---------- media URLs ---------- */

/*
 * External URLs work for public visitors.
 * The c2c8-media bucket is private, so signed URLs only work when
 * the current visitor is authorised by your existing storage policies.
 * We do not weaken those policies here.
 */
async function getMediaUrl(item) {
    if (item.external_url) return item.external_url;

    const path = item.thumbnail_path || item.storage_path;
    if (!path) return "";

    const { data, error } = await supabase.storage
        .from("c2c8-media")
        .createSignedUrl(path, 3600);

    if (error) {
        console.warn("Media URL unavailable:", item.title, error.message);
        return "";
    }

    return data?.signedUrl || "";
}

/* ---------- load real published content ---------- */

async function loadLibrary() {
    if (!grid || !empty) return;

    grid.setAttribute("aria-busy", "true");
    empty.hidden = false;
    empty.textContent = "Loading the C2C8 library…";

    try {
        const { data, error } = await supabase
            .from("content_items")
            .select(`
                id,
                title,
                slug,
                description,
                category,
                media_type,
                storage_path,
                thumbnail_path,
                external_url,
                alt_text,
                tags,
                show_in_library,
                is_published,
                sort_order,
                created_at
            `)
            .eq("is_published", true)
            .eq("show_in_library", true)
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: false });

        if (error) throw error;

        const rows = data || [];

        items = await Promise.all(rows.map(async (row, index) => ({
            ...row,
            type: normaliseType(row.media_type),
            g: `g${index % 6}`,
            ratio: RATIOS[index % RATIOS.length],
            src: await getMediaUrl(row),
            file: row.external_url || "",
            tags: Array.isArray(row.tags) ? row.tags : []
        })));

        itemsById.clear();
        items.forEach((item) => itemsById.set(item.id, item));

        render();
    } catch (error) {
        console.error("C2C8 library load failed:", error);

        grid.innerHTML = "";
        empty.hidden = false;
        empty.textContent =
            "We couldn't load the library. Please refresh and try again.";
    } finally {
        grid.setAttribute("aria-busy", "false");
    }
}

/* ---------- media rendering ---------- */

const HEART =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9z"/>' +
    "</svg>";

function visual(item) {
    if (item.src) {
        const src = escapeHTML(item.src);
        const alt = escapeHTML(item.alt_text || item.title);

        if (item.type === "video") {
            return `
                <video src="${src}" controls preload="metadata"
                    aria-label="${alt}"></video>`;
        }

        if (item.type === "audio") {
            return `
                <audio src="${src}" controls preload="metadata">
                    Your browser does not support audio playback.
                </audio>`;
        }

        return `
            <img src="${src}" alt="${alt}"
                loading="lazy" draggable="false">`;
    }

    if (item.type === "audio") {
        return `
            <div class="wave" aria-label="Audio preview unavailable">
                ${Array.from({ length: 22 }, (_, k) =>
            `<i style="--h:${25 + ((k * 37) % 60)}%"></i>`
        ).join("")}
            </div>`;
    }

    if (item.type === "video") {
        return `
            <div class="play" aria-label="Video preview unavailable">
                <svg width="26" height="26" viewBox="0 0 24 24"
                    aria-hidden="true" style="fill:#fff;stroke:none">
                    <path d="M8 5v14l11-7z"/>
                </svg>
            </div>`;
    }

    return `<span class="pin__label">${escapeHTML(TYPES[item.type])}</span>`;
}

function pin(item, index) {
    return `
        <article class="pin ${item.g}"
            style="aspect-ratio:1/${item.ratio.toFixed(2)};--i:${Math.min(index, 14)}">
            <div class="pin__media">${visual(item)}</div>

            <button class="pin__open" type="button"
                data-id="${escapeHTML(item.id)}"
                aria-label="Open ${escapeHTML(item.title)}"></button>

            <div class="pin__bar">
                <b>${escapeHTML(item.title)}</b>
                <small>${escapeHTML(TYPES[item.type])}</small>
            </div>

            <button class="pin__save" type="button"
                data-id="${escapeHTML(item.id)}"
                aria-pressed="${saved.has(item.id)}"
                aria-label="Save ${escapeHTML(item.title)}">
                ${HEART}
            </button>
        </article>`;
}

/* ---------- search, filters and empty states ---------- */

function render() {
    if (!grid || !empty) return;

    const query = state.q.trim().toLowerCase();

    const list = items.filter((item) => {
        const matchesFilter =
            state.f === "all" ||
            (state.f === "saved"
                ? saved.has(item.id)
                : item.type === state.f);

        const searchable = [
            item.title,
            item.description,
            item.category,
            TYPES[item.type],
            ...item.tags
        ].join(" ").toLowerCase();

        return matchesFilter && (!query || searchable.includes(query));
    });

    grid.innerHTML = list.map(pin).join("");
    empty.hidden = list.length > 0;

    if (!list.length) {
        empty.textContent = items.length
            ? "No projects match your search. Try another filter."
            : "The library is empty for now. Check back soon.";
    }
}

$("#libFilters")?.addEventListener("click", (e) => {
    const button = e.target.closest(".chip");
    if (!button) return;

    state.f = button.dataset.f;

    document.querySelectorAll("#libFilters .chip").forEach((chip) => {
        chip.setAttribute("aria-pressed", String(chip === button));
    });

    render();
});

$("#libSearch")?.addEventListener("input", (e) => {
    state.q = e.target.value;
    render();
});

$("#libSearchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
});

/* ---------- save and preview ---------- */

function toggleSave(id) {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
}

grid?.addEventListener("click", (e) => {
    const saveButton = e.target.closest(".pin__save");

    if (saveButton) {
        const id = saveButton.dataset.id;
        toggleSave(id);

        saveButton.setAttribute(
            "aria-pressed",
            String(saved.has(id))
        );

        if (state.f === "saved") render();
        return;
    }

    const openButton = e.target.closest(".pin__open");
    if (!openButton) return;

    current = itemsById.get(openButton.dataset.id);
    if (!current || !pv) return;

    const media = $("#pvMedia");
    if (media) {
        media.className = `pv__media ${current.g}`;
        media.innerHTML = visual(current);
    }

    const type = $("#pvType");
    const title = $("#pvTitle");
    const download = $("#pvDl");
    const save = $("#pvSave");

    if (type) type.textContent = TYPES[current.type];
    if (title) title.textContent = current.title;

    if (download) {
        download.href = current.file || "#";
        download.setAttribute("aria-disabled", String(!current.file));
        download.textContent = current.file ? "Open / Download" : "Download unavailable";
        download.onclick = (event) => {
            if (!current?.file) event.preventDefault();
        };
    }

    if (save) {
        save.setAttribute("aria-pressed", String(saved.has(current.id)));
        save.textContent = saved.has(current.id) ? "Saved" : "Save";
    }

    pv.showModal();
    document.body.classList.add("modal-open");
});

$("#pvSave")?.addEventListener("click", () => {
    if (!current) return;

    toggleSave(current.id);

    const on = saved.has(current.id);
    $("#pvSave")?.setAttribute("aria-pressed", String(on));

    const save = $("#pvSave");
    if (save) save.textContent = on ? "Saved" : "Save";

    render();
});

/* ---------- start ---------- */

loadLibrary();
