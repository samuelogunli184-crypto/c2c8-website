
import { supabase, requireOwner, signOut } from "./auth.js";

const $ = (s) => document.querySelector(s);

const ICON = {
    grid: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    image: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`,
    film: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M7 2v20M17 2v20M2 12h20"/></svg>`,
    brief: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    quote: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    inbox: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>`,
    sliders: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>`,
    out: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>`,
    x: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
    ext: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>`
};

const NAV = [
    ["overview", "Overview", "grid"],
    ["featured", "Featured Works", "image"],
    ["projects", "Projects", "brief"],
    ["media", "Library", "film"],
    ["testimonials", "Testimonials", "quote"],
    ["inquiries", "Inquiries", "inbox"],
    ["settings", "Settings", "sliders"]
];

const BUCKET = "c2c8-media";

const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);

const slugify = (value) =>
    String(value || "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

const isUniqueViolation = (error) =>
    error?.code === "23505" || /duplicate key|unique constraint/i.test(error?.message || "");

async function uniqueSlug(title, excludeId = null) {
    const base = slugify(title) || "content";

    for (let suffix = 0; suffix < 1000; suffix += 1) {
        const candidate = suffix === 0 ? base : `${base}-${suffix + 1}`;
        let query = supabase.from("content_items").select("id").eq("slug", candidate).limit(1);
        if (excludeId) query = query.neq("id", excludeId);

        const { data, error } = await query;
        if (error) throw error;
        if (!data?.length) return candidate;
    }

    throw new Error("Could not generate a unique URL slug for this content.");
}

const user = await requireOwner();

if (user) {
    const app = $("#app");
    const initial = (user.email || "O")[0].toUpperCase();

    $("#avTop").textContent = initial;

    $("#sb").innerHTML =
        `<button type="button" class="ib sbx" id="closeMenu" aria-label="Close menu">${ICON.x}</button>
        <span class="mk">C2</span>` +
        NAV.map(([id, label, icon]) =>
            `<button type="button" class="ni" data-id="${id}">${ICON[icon]}<span class="lb">${label}</span></button>`
        ).join("") +
        `<div class="admin-bottom">
            <div class="ni admin-user"><span class="av">${initial}</span><span class="lb">${esc(user.email)}</span></div>
            <button type="button" class="ni" id="out">${ICON.out}<span class="lb">Sign out</span></button>
        </div>`;

    app.hidden = false;

    const setMenu = (open) => {
        app.classList.toggle("menu-open", open);
        $("#burger").setAttribute("aria-expanded", String(open));
    };

    $("#burger").addEventListener("click", () =>
        setMenu(!app.classList.contains("menu-open"))
    );
    $("#closeMenu").addEventListener("click", () => setMenu(false));
    $("#ov").addEventListener("click", () => setMenu(false));

    addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            setMenu(false);
            closeModal();
        }
    });

    $("#out").addEventListener("click", () => confirmAction({
        title: "Are you sure you want to sign out?",
        message: "You will need to sign in again to access the admin dashboard.",
        confirmLabel: "Sign Out",
        onConfirm: signOut
    }));

    $("#sb").addEventListener("click", (e) => {
        const button = e.target.closest("[data-id]");
        if (!button) return;
        location.hash = button.dataset.id;
        setMenu(false);
    });

    const head = (eyebrow, title, action = "") => `
        <header class="hd">
            <div><p class="eb">${esc(eyebrow)}</p><h1 class="h1">${esc(title)}</h1></div>
            <div class="admin-head-actions">
                <a class="bt l" href="../index.html" target="_blank" rel="noopener">${ICON.ext}View live site</a>
                ${action}
            </div>
        </header>`;

    const count = async (table, filters = []) => {
        let query = supabase.from(table).select("*", { count: "exact", head: true });
        filters.forEach(([column, value]) => {
            query = Array.isArray(value) ? query.in(column, value) : query.eq(column, value);
        });
        const { count, error } = await query;

        if (error) {
            console.error(`Count failed for ${table}:`, error);
            return null;
        }

        return count;
    };

    const TILES = [
        ["Featured works", "content_items", "image", "featured", [["show_in_featured", true]]],
        ["Projects", "content_items", "brief", "projects", [["show_in_portfolio", true]]],
        ["Testimonials", "testimonials", "quote", "testimonials", []],
        ["Pending inquiries", "inquiries", "inbox", "inquiries", [["status", ["new", "read"]]]],
        ["Total inquiries", "inquiries", "inbox", "inquiries", []],
        ["Library items", "content_items", "film", "media", [["show_in_library", true]]]
    ];

    let items = [];
    let mediaItems = [];
    let projectCategories = [];
    let modalObjectUrl = null;
    let contentContext = "projects";

    function notify(message, kind = "info") {
        let notice = $("#adminNotice");

        if (!notice) {
            notice = document.createElement("p");
            notice.id = "adminNotice";
            notice.className = "msg info";
            notice.setAttribute("role", "status");
            $("#main").prepend(notice);
        }

        notice.textContent = message;
        notice.className = `msg ${kind}`;
    }

    function closeModal() {
        const modal = $("#contentModal");
        if (modal) modal.remove();

        if (modalObjectUrl) {
            URL.revokeObjectURL(modalObjectUrl);
            modalObjectUrl = null;
        }
    }

    function confirmAction({ title, message, itemName = "", confirmLabel = "Delete", onConfirm }) {
        closeModal();
        const modal = document.createElement("div");
        modal.id = "contentModal";
        modal.className = "admin-modal";
        modal.innerHTML = `<div class="admin-modal-panel admin-confirm" role="dialog" aria-modal="true" aria-labelledby="confirmTitle" aria-describedby="confirmDescription">
            <header class="admin-modal-head"><div><p class="eb">CONFIRM ACTION</p><h2 id="confirmTitle">${esc(title)}</h2></div><button class="ib" type="button" id="modalClose" aria-label="Close">${ICON.x}</button></header>
            <p id="confirmDescription" class="content-description">${esc(message)}${itemName ? ` <strong>${esc(itemName)}</strong>` : ""}</p>
            <p id="confirmMessage" class="msg info" role="status"></p><div class="admin-form-actions"><button class="bt l" type="button" id="cancelConfirm">Cancel</button><button class="bt d" type="button" id="confirmAction">${esc(confirmLabel)}</button></div>
        </div>`;
        document.body.append(modal);
        const close = () => { closeModal(); };
        $("#modalClose").addEventListener("click", close);
        $("#cancelConfirm").addEventListener("click", close);
        modal.addEventListener("click", (event) => { if (event.target === modal) close(); });
        $("#confirmAction").addEventListener("click", async () => {
            const button = $("#confirmAction");
            button.disabled = true;
            button.textContent = "Working...";
            $("#confirmMessage").textContent = "Please wait...";
            try { await onConfirm(); close(); } catch (error) { $("#confirmMessage").textContent = error.message || "The action failed."; $("#confirmMessage").className = "msg err"; button.disabled = false; button.textContent = confirmLabel; }
        });
        $("#confirmAction").focus();
    }

    async function signedUrl(path) {
        if (!path) return "";

        const { data, error } = await supabase.storage
            .from(BUCKET)
            .createSignedUrl(path, 1800);

        if (error) {
            console.warn("Could not create media preview URL:", error.message);
            return "";
        }

        return data?.signedUrl || "";
    }

    async function loadContent() {
        const { data, error } = await supabase
            .from("content_items")
            .select("*")
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: false });

        if (error) throw error;

        items = data || [];
        mediaItems = items.filter((item) => item.show_in_library && (item.storage_path || item.external_url));
    }

    async function loadProjectCategories() {
        const { data, error } = await supabase
            .from("project_categories")
            .select("id, name")
            .order("name", { ascending: true });

        if (error) throw error;
        projectCategories = data || [];
        return projectCategories;
    }

    function renderOverview() {
        const main = $("#main");

        main.innerHTML = head("Overview", "Good to see you.") +
            `<div class="g4 overview-grid">${TILES.map(([label, , icon]) =>
                `<div class="tile"><span class="tile-label">${esc(label)}${ICON[icon]}</span><b class="stn" data-n>…</b></div>`
            ).join("")}</div>
            <section class="overview-section">
                <div class="overview-section-head"><div><p class="eb">QUICK ACTIONS</p><h2>Manage content</h2></div><a class="bt l s" href="#inquiries">View all inquiries</a></div>
                <div class="g4 quick-links">
                    <a class="lk" href="#featured">${ICON.image}Add featured work</a>
                    <a class="lk" href="#projects">${ICON.brief}Add project</a>
                    <a class="lk" href="#media">${ICON.film}Upload to library</a>
                    <a class="lk" href="#inquiries">${ICON.inbox}View inquiries</a>
                </div>
            </section>
            <section class="overview-section">
                <div class="overview-section-head"><div><p class="eb">INBOX</p><h2>Recent inquiries</h2></div><button class="bt l s" type="button" id="refreshOverview">Refresh</button></div>
                <div id="recentInquiries" class="recent-inquiries" aria-live="polite"><p class="msg info">Loading recent inquiries...</p></div>
            </section>`;

        Promise.all(TILES.map((tile) => count(tile[1], tile[4]))).then((numbers) => {
            if (!main.isConnected) return;
            main.querySelectorAll("[data-n]").forEach((el, i) => {
                el.textContent = numbers[i] ?? "—";
            });
        });

        $("#refreshOverview").addEventListener("click", () => loadRecentInquiries(main));
        loadRecentInquiries(main);
    }

    async function loadRecentInquiries(main) {
        const container = main.querySelector("#recentInquiries");
        if (!container) return;
        container.innerHTML = `<p class="msg info">Loading recent inquiries...</p>`;

        const { data, error } = await supabase.from("inquiries")
            .select("id, name, email, service, message, status, created_at")
            .order("created_at", { ascending: false })
            .limit(5);

        if (!main.isConnected || !container.isConnected) return;
        if (error) {
            container.innerHTML = `<p class="msg err">Couldn't load recent inquiries: ${esc(error.message)}</p>`;
            return;
        }

        const rows = data || [];
        if (!rows.length) {
            container.innerHTML = `<div class="empty"><b>No inquiries yet</b><p>Messages sent from the website will appear here.</p></div>`;
            return;
        }

        container.innerHTML = `<div class="recent-table">${rows.map((row) => {
            const status = ["new", "read", "replied", "closed"].includes(row.status) ? row.status : "new";
            const statusLabel = status === "new" ? "Pending" : status === "replied" ? "Responded" : status[0].toUpperCase() + status.slice(1);
            return `<article class="recent-row">
                <div class="recent-person"><strong>${esc(row.name || "Unknown sender")}</strong><a href="mailto:${esc(row.email || "")}">${esc(row.email || "No email")}</a></div>
                <span class="recent-service">${esc(row.service || "General inquiry")}</span>
                <time datetime="${esc(row.created_at || "")}">${esc(row.created_at ? new Date(row.created_at).toLocaleDateString() : "")}</time>
                <span class="ch status-${status === "replied" ? "published" : status === "new" ? "draft" : "featured"}">${statusLabel}</span>
                <button class="bt l s" type="button" data-view-inquiry="${esc(row.id)}">View</button>
            </article>`;
        }).join("")}</div>`;

        container.querySelectorAll("[data-view-inquiry]").forEach((button) => {
            button.addEventListener("click", () => {
                const row = rows.find((item) => item.id === button.dataset.viewInquiry);
                if (row) openInquiryDetails(row);
            });
        });
    }

    function itemPreview(item, url = "") {
        const source = url || item.external_url || "";

        if (!source) {
            return `<div class="content-placeholder">${ICON.image}<span>No preview</span></div>`;
        }

        if (item.media_type === "video") {
            return `<video class="content-thumb" src="${esc(source)}" controls preload="metadata"></video>`;
        }

        return `<img class="content-thumb" src="${esc(source)}" alt="${esc(item.alt_text || item.title)}" loading="lazy">`;
    }

    function renderPortfolio(kind = "projects") {
        const main = $("#main");
        contentContext = kind;
        const featured = kind === "featured";
        const label = featured ? "featured work" : "project";

        main.innerHTML = head(
            featured ? "Manage homepage highlights" : "Manage completed work",
            featured ? "Featured Works" : "Projects",
            `<button class="bt r" id="addContent" type="button">+ Add ${label}</button>`
        ) + `
            <div class="admin-toolbar">
                <input class="fi" id="portfolioSearch" type="search" placeholder="Search ${label}s..." aria-label="Search ${label}s">
                <select class="fi" id="portfolioFilter" aria-label="Filter ${label}s">
                    <option value="all">All ${label}s</option>
                    <option value="published">Published</option>
                    <option value="draft">Drafts</option>
                    <option value="featured">Featured</option>
                </select>
            </div>
            <p class="msg info" id="portfolioStatus">Loading ${label}s...</p>
            <div class="pfg" id="portfolioGrid"></div>`;

        $("#addContent").addEventListener("click", () => openContentModal(null, kind));
        $("#portfolioSearch").addEventListener("input", paintPortfolio);
        $("#portfolioFilter").addEventListener("change", paintPortfolio);

        loadContent()
            .then(paintPortfolio)
            .catch((error) => notify(`Couldn't load ${label}s: ${error.message}`, "err"));
    }

    function paintPortfolio() {
        const grid = $("#portfolioGrid");
        if (!grid) return;

        const search = ($("#portfolioSearch")?.value || "").toLowerCase().trim();
        const filter = $("#portfolioFilter")?.value || "all";

        const visibilityFlag = contentContext === "featured" ? "show_in_featured" : "show_in_portfolio";
        const label = contentContext === "featured" ? "featured work item" : "project";
        const filtered = items.filter((item) => {
            if (!item[visibilityFlag]) return false;
            const matchesSearch = [item.title, item.description, item.category, ...(item.tags || [])]
                .join(" ").toLowerCase().includes(search);

            const matchesFilter =
                filter === "all" ||
                (filter === "published" && item.is_published) ||
                (filter === "draft" && !item.is_published) ||
                (filter === "featured" && item.show_in_featured);

            return matchesSearch && matchesFilter;
        });

        $("#portfolioStatus").textContent =
            `${filtered.length} ${label}${filtered.length === 1 ? "" : "s"}`;

        if (!filtered.length) {
            grid.innerHTML = `<div class="empty admin-empty"><b>No ${label}s found</b><p>Add your first ${label}, or adjust your search.</p><button type="button" class="bt r" id="emptyAdd">+ Add ${contentContext === "featured" ? "featured work" : "project"}</button></div>`;
            $("#emptyAdd").addEventListener("click", () => openContentModal(null, contentContext));
            return;
        }

        grid.innerHTML = filtered.map((item) => `
            <article class="pn content-card">
                <div class="content-preview" data-preview="${esc(item.id)}">
                    ${item.storage_path
                ? `<div class="content-placeholder">Loading preview...</div>`
                : itemPreview(item)}
                </div>
                <div class="content-card-info">
                    <div class="content-card-top">
                        <span class="ch ${item.is_published ? "status-published" : "status-draft"}">${item.is_published ? "Published" : "Draft"}</span>
                        ${item.show_in_featured ? `<span class="ch status-featured">Featured</span>` : ""}
                    </div>
                    <h3>${esc(item.title)}</h3>
                    <p class="content-category">${esc(item.category)}</p>
                    <p class="content-description">${esc(item.description || "No description yet.")}</p>
                    <div class="content-card-actions">
                        <button class="bt l s" type="button" data-edit="${esc(item.id)}">Edit</button>
                        <button class="bt l s" type="button" data-publish="${esc(item.id)}">${item.is_published ? "Unpublish" : "Publish"}</button>
                        <button class="bt d s" type="button" data-delete="${esc(item.id)}">Delete</button>
                    </div>
                </div>
            </article>`).join("");

        filtered.forEach(async (item) => {
            if (!item.storage_path) return;

            const url = await signedUrl(item.storage_path);
            const container = grid.querySelector(`[data-preview="${CSS.escape(item.id)}"]`);

            if (container && url) container.innerHTML = itemPreview(item, url);
            else if (container) container.innerHTML = `<div class="content-placeholder">Preview unavailable</div>`;
        });

        grid.querySelectorAll("[data-edit]").forEach((button) => {
            button.addEventListener("click", () => {
                const item = items.find((x) => x.id === button.dataset.edit);
                if (item) openContentModal(item, contentContext);
            });
        });

        grid.querySelectorAll("[data-publish]").forEach((button) => {
            button.addEventListener("click", () => togglePublish(button.dataset.publish));
        });

        grid.querySelectorAll("[data-delete]").forEach((button) => {
            button.addEventListener("click", () => deleteContent(button.dataset.delete));
        });
    }

    async function openContentModal(item = null, kind = contentContext) {
        closeModal();

        let categoryLoadError = "";
        try {
            await loadProjectCategories();
        } catch (error) {
            categoryLoadError = error.message || "Unknown error";
            console.error("Could not load project categories:", error);
        }

        const editing = Boolean(item);
        const featured = kind === "featured";
        const library = kind === "library";
        const contentName = library ? "library item" : (featured ? "featured work" : "project");
        const modal = document.createElement("div");
        modal.id = "contentModal";
        modal.className = "admin-modal";

        modal.innerHTML = `
            <div class="admin-modal-panel" role="dialog" aria-modal="true" aria-labelledby="contentModalTitle">
                <header class="admin-modal-head">
                    <div><p class="eb">${editing ? `UPDATE ${contentName.toUpperCase()}` : `NEW ${contentName.toUpperCase()}`}</p><h2 id="contentModalTitle">${editing ? `Edit ${contentName}` : `Add ${contentName}`}</h2></div>
                    <button type="button" class="ib" id="modalClose" aria-label="Close">${ICON.x}</button>
                </header>
                <form id="contentForm" class="admin-form">
                    <label>${library ? "Item" : (featured ? "Featured work" : "Project")} title<input class="fi" name="title" required maxlength="180" value="${esc(item?.title || "")}" placeholder="e.g. Brand identity design"></label>
                    <label>Category<select class="fi" name="category" id="projectCategory" required>
                        <option value="">Choose a category</option>
                        ${[...new Set([
                ...projectCategories.map((category) => category.name),
                ...items.map((content) => content.category).filter(Boolean),
                item?.category,
            ].filter(Boolean))].map((category) =>
                `<option value="${esc(category)}" ${item?.category === category ? "selected" : ""}>${esc(category)}</option>`
            ).join("")}
                    </select></label>
                    <button class="bt l s" id="showAddCategory" type="button">+ Add category</button>
                    <button class="bt d s" id="showDeleteCategory" type="button" hidden>Delete selected</button>
                    <div id="deleteCategoryConfirm" class="category-add-fields" hidden>
                        <p class="msg err" id="deleteCategoryWarning"></p>
                        <div class="admin-form-actions">
                            <button class="bt l s" id="cancelDeleteCategory" type="button">Cancel</button>
                            <button class="bt d s" id="confirmDeleteCategory" type="button">Confirm Delete</button>
                        </div>
                        <p class="msg info" id="deleteCategoryMessage" role="status"></p>
                    </div>
                    <div id="addCategoryFields" class="admin-form category-add-fields" hidden>
                        <label>New category<input class="fi" id="newCategoryName" maxlength="80" aria-label="New category" placeholder="e.g. Graphic Design"></label>
                        <div class="admin-form-actions">
                            <button class="bt l s" id="cancelAddCategory" type="button">Cancel</button>
                            <button class="bt r s" id="saveCategory" type="button">Save category</button>
                        </div>
                        <p class="msg info" id="categoryMessage" role="status"></p>
                    </div>
                    ${categoryLoadError ? `<p class="msg err">Couldn’t load saved categories: ${esc(categoryLoadError)}</p>` : ""}
                    <label>Description<textarea class="fi" name="description" rows="4" maxlength="5000">${esc(item?.description || "")}</textarea></label>
                    <label>Media type<select class="fi" name="media_type" id="mediaType">
                        <option value="image" ${item?.media_type !== "video" ? "selected" : ""}>Image</option>
                        <option value="video" ${item?.media_type === "video" ? "selected" : ""}>Video</option>
                    </select></label>
                    <label>Upload image or video<input class="fi" type="file" name="media_file" id="mediaFile" accept="image/*,video/*"></label>
                    <p class="msg info" id="uploadHelp">${item?.storage_path ? "A media file is already attached. Choose a file only to replace it." : "Choose a file to upload, or provide an external media URL."}</p>
                    <label>External media URL<input class="fi" type="url" name="external_url" value="${esc(item?.external_url || "")}" placeholder="https://..."></label>
                    <label>Alternative text<input class="fi" name="alt_text" maxlength="300" value="${esc(item?.alt_text || "")}"></label>
                    <label>Tags (comma-separated)<input class="fi" name="tags" value="${esc((item?.tags || []).join(", "))}"></label>
                    <label>Display order<input class="fi" type="number" name="sort_order" min="0" step="1" value="${Number(item?.sort_order || 0)}"></label>
                    <div class="admin-checks">
                        <label><input type="checkbox" name="show_in_portfolio" ${item ? (item.show_in_portfolio ? "checked" : "") : (!featured ? "checked" : "")}> Show in Completed Projects</label>
                        <label><input type="checkbox" name="show_in_library" ${item ? (item.show_in_library ? "checked" : "") : (library ? "checked" : "")}> Show in Library</label>
                        <label><input type="checkbox" name="show_in_featured" ${item ? (item.show_in_featured ? "checked" : "") : (featured ? "checked" : "")}> Show in Featured Works</label>
                        <label><input type="checkbox" name="is_published" ${item?.is_published ? "checked" : ""}> Publish now</label>
                    </div>
                    <p class="msg info" id="formMessage" role="status"></p>
                    <div class="admin-form-actions">
                        <button class="bt l" id="cancelContent" type="button">Cancel</button>
                        <button class="bt r" id="saveContent" type="submit">${editing ? "Save changes" : "Create project"}</button>
                    </div>
                </form>
            </div>`;

        document.body.append(modal);
        $("#modalClose").addEventListener("click", closeModal);
        $("#cancelContent").addEventListener("click", closeModal);

        const categorySelect = modal.querySelector("#projectCategory");
        const addCategoryFields = modal.querySelector("#addCategoryFields");
        const categoryNameInput = modal.querySelector("#newCategoryName");
        const categoryMessage = modal.querySelector("#categoryMessage");
        const saveCategoryButton = modal.querySelector("#saveCategory");
        const showDeleteCategoryButton = modal.querySelector("#showDeleteCategory");
        const deleteCategoryConfirm = modal.querySelector("#deleteCategoryConfirm");
        const deleteCategoryButton = modal.querySelector("#confirmDeleteCategory");
        const deleteCategoryWarning = modal.querySelector("#deleteCategoryWarning");
        const deleteCategoryMessage = modal.querySelector("#deleteCategoryMessage");

        const syncDeleteCategoryButton = () => {
            const selectedName = categorySelect.value;
            const selectedIsCustom = projectCategories.some((category) => category.name === selectedName);
            showDeleteCategoryButton.hidden = !selectedIsCustom;
            if (!selectedIsCustom) deleteCategoryConfirm.hidden = true;
        };
        categorySelect.addEventListener("change", () => {
            deleteCategoryConfirm.hidden = true;
            deleteCategoryMessage.textContent = "";
            syncDeleteCategoryButton();
        });
        syncDeleteCategoryButton();

        modal.querySelector("#showAddCategory").addEventListener("click", () => {
            addCategoryFields.hidden = false;
            categoryNameInput.focus();
        });
        showDeleteCategoryButton.addEventListener("click", () => {
            deleteCategoryWarning.textContent =
                `Delete “${categorySelect.value}”? Projects in this category will lose their category tag.`;
            deleteCategoryMessage.textContent = "";
            deleteCategoryMessage.className = "msg info";
            deleteCategoryConfirm.hidden = false;
        });
        modal.querySelector("#cancelDeleteCategory").addEventListener("click", () => {
            deleteCategoryConfirm.hidden = true;
            deleteCategoryMessage.textContent = "";
        });
        deleteCategoryButton.addEventListener("click", async () => {
            const selectedCategoryName = categorySelect.value;
            if (!projectCategories.some((category) => category.name === selectedCategoryName)) {
                syncDeleteCategoryButton();
                return;
            }

            deleteCategoryButton.disabled = true;
            deleteCategoryMessage.textContent = "Deleting category...";
            deleteCategoryMessage.className = "msg info";
            let updatedProjectIds = [];
            try {
                const { data: updatedProjects, error: updateError } = await supabase
                    .from("content_items")
                    .update({ category: "" })
                    .eq("category", selectedCategoryName)
                    .eq("show_in_portfolio", true)
                    .eq("show_in_library", false)
                    .select("id");
                if (updateError) throw updateError;
                updatedProjectIds = (updatedProjects || []).map((project) => project.id);

                const { data, error } = await supabase
                    .from("project_categories")
                    .delete()
                    .eq("name", selectedCategoryName)
                    .select("id")
                    .maybeSingle();
                if (error) throw error;
                if (!data) throw new Error("The category was not found or could not be deleted.");

                projectCategories = projectCategories.filter((category) => category.name !== selectedCategoryName);
                items = items.map((project) =>
                    project.category === selectedCategoryName && project.show_in_portfolio && !project.show_in_library
                        ? { ...project, category: "" }
                        : project
                );
                [...categorySelect.options]
                    .find((option) => option.value === selectedCategoryName)
                    ?.remove();
                categorySelect.value = "";
                deleteCategoryConfirm.hidden = true;
                deleteCategoryMessage.textContent = "";
                syncDeleteCategoryButton();
                paintPortfolio();
            } catch (error) {
                if (updatedProjectIds.length) {
                    const { error: restoreError } = await supabase
                        .from("content_items")
                        .update({ category: selectedCategoryName })
                        .in("id", updatedProjectIds);
                    if (restoreError) {
                        console.error("Could not restore project categories after deletion failed:", restoreError);
                        error.message = `${error.message || "Category deletion failed."} Projects may need their category restored manually: ${restoreError.message}`;
                    }
                }
                deleteCategoryMessage.textContent = `Couldn't delete category: ${error.message || "Unknown error"}`;
                deleteCategoryMessage.className = "msg err";
            } finally {
                deleteCategoryButton.disabled = false;
            }
        });
        modal.querySelector("#cancelAddCategory").addEventListener("click", () => {
            addCategoryFields.hidden = true;
            categoryNameInput.value = "";
            categoryMessage.textContent = "";
        });
        const saveCategory = async () => {
            const name = categoryNameInput.value.trim();
            if (!name) {
                categoryMessage.textContent = "Enter a category name.";
                categoryMessage.className = "msg err";
                categoryNameInput.focus();
                return;
            }

            if ([...categorySelect.options].some((option) => option.value.trim().toLowerCase() === name.toLowerCase())) {
                categoryMessage.textContent = "That category already exists.";
                categoryMessage.className = "msg err";
                categoryNameInput.focus();
                return;
            }

            saveCategoryButton.disabled = true;
            categoryMessage.textContent = "Saving category...";
            categoryMessage.className = "msg info";
            try {
                const { data, error } = await supabase
                    .from("project_categories")
                    .insert({ name, created_by: user.id })
                    .select("id, name")
                    .single();
                if (error) throw error;

                projectCategories = [...projectCategories, data].sort((a, b) => a.name.localeCompare(b.name));
                const option = new Option(data.name, data.name, false, true);
                categorySelect.add(option);
                categorySelect.value = data.name;
                addCategoryFields.hidden = true;
                categoryNameInput.value = "";
            } catch (error) {
                categoryMessage.textContent = error?.code === "23505"
                    ? "That category already exists."
                    : `Couldn't save category: ${error.message || "Unknown error"}`;
                categoryMessage.className = "msg err";
            } finally {
                saveCategoryButton.disabled = false;
            }
        };
        saveCategoryButton.addEventListener("click", saveCategory);
        categoryNameInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                saveCategory();
            }
        });

        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });

        const form = $("#contentForm");
        const fileInput = $("#mediaFile");

        fileInput.addEventListener("change", () => {
            const file = fileInput.files?.[0];
            if (!file) return;

            $("#mediaType").value = file.type.startsWith("video/") ? "video" : "image";
            $("#uploadHelp").textContent =
                `${file.name} selected (${(file.size / 1024 / 1024).toFixed(1)} MB).`;
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            const saveButton = $("#saveContent");
            const message = $("#formMessage");
            const fd = new FormData(form);
            const title = String(fd.get("title") || "").trim();
            const file = fileInput.files?.[0];

            if (!title) {
                message.textContent = `Enter a ${contentName} title.`;
                message.className = "msg err";
                return;
            }

            if (file && !file.type.startsWith("image/") && !file.type.startsWith("video/")) {
                message.textContent = "Choose an image or video.";
                message.className = "msg err";
                return;
            }

            if (file && file.size > 100 * 1024 * 1024) {
                message.textContent = "This file exceeds 100 MB.";
                message.className = "msg err";
                return;
            }

            saveButton.disabled = true;
            saveButton.textContent = "Saving...";
            message.textContent = `Saving ${contentName}...`;
            message.className = "msg info";

            let uploadedPath = null;

            try {
                const keepExistingSlug = editing && item.slug && slugify(item.title) === slugify(title);
                const record = {
                    title,
                    slug: keepExistingSlug ? item.slug : await uniqueSlug(title, item?.id),
                    description: String(fd.get("description") || "").trim(),
                    category: String(fd.get("category") || "Other"),
                    media_type: String(fd.get("media_type") || "image"),
                    external_url: String(fd.get("external_url") || "").trim() || null,
                    alt_text: String(fd.get("alt_text") || "").trim(),
                    tags: String(fd.get("tags") || "").split(",").map((t) => t.trim()).filter(Boolean),
                    show_in_portfolio: editing ? fd.has("show_in_portfolio") : kind === "projects",
                    show_in_library: editing ? fd.has("show_in_library") : kind === "library",
                    show_in_featured: editing ? fd.has("show_in_featured") : kind === "featured",
                    is_published: fd.has("is_published"),
                    sort_order: Math.max(0, Number(fd.get("sort_order") || 0)),
                    updated_at: new Date().toISOString(),
                    published_at: fd.has("is_published")
                        ? (item?.published_at || new Date().toISOString())
                        : null
                };

                if (file) {
                    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
                    uploadedPath = `portfolio/${crypto.randomUUID()}-${safeName}`;

                    const { error } = await supabase.storage.from(BUCKET).upload(
                        uploadedPath,
                        file,
                        { upsert: false, contentType: file.type }
                    );

                    if (error) throw error;

                    record.storage_path = uploadedPath;
                    record.external_url = null;
                }

                let result;
                if (editing) {
                    result = await supabase.from("content_items").update(record).eq("id", item.id).select().single();
                } else {
                    result = await supabase.from("content_items").insert({ ...record, created_by: user.id }).select().single();

                    // A concurrent creator may have claimed the candidate after the
                    // preflight check. Reallocate and retry a bounded number of times.
                    for (let attempt = 0; result.error && isUniqueViolation(result.error) && attempt < 3; attempt += 1) {
                        record.slug = await uniqueSlug(title);
                        result = await supabase.from("content_items").insert({ ...record, created_by: user.id }).select().single();
                    }
                }

                if (result.error) throw result.error;

                if (file && item?.storage_path && item.storage_path !== uploadedPath) {
                    const { error } = await supabase.storage.from(BUCKET).remove([item.storage_path]);
                    if (error) console.warn("Old media could not be removed:", error.message);
                }

                closeModal();
                await loadContent();
                render();
                notify(editing ? `${contentName[0].toUpperCase() + contentName.slice(1)} updated successfully.` : `${contentName[0].toUpperCase() + contentName.slice(1)} created successfully.`, "ok");
            } catch (error) {
                if (uploadedPath) {
                    await supabase.storage.from(BUCKET).remove([uploadedPath]);
                }

                console.error("Save project failed:", error);
                message.textContent = `Couldn't save ${contentName}: ${error.message || "Unknown error"}`;
                message.className = "msg err";
                saveButton.disabled = false;
                saveButton.textContent = editing ? "Save changes" : `Create ${contentName}`;
            }
        });
    }

    async function togglePublish(id) {
        const item = items.find((x) => x.id === id);
        if (!item) return;

        const publish = !item.is_published;

        const { error } = await supabase.from("content_items").update({
            is_published: publish,
            published_at: publish ? new Date().toISOString() : null,
            updated_at: new Date().toISOString()
        }).eq("id", id);

        if (error) {
            notify(`Couldn't update publishing status: ${error.message}`, "err");
            return;
        }

        await loadContent();
        render();
        notify(publish ? "Content published." : "Content unpublished.", "ok");
    }

    async function deleteContent(id) {
        const item = items.find((x) => x.id === id);
        if (!item) return;
        openDeleteConfirmation(item);
    }

    function openDeleteConfirmation(item) {
        closeModal();
        const modal = document.createElement("div");
        modal.id = "contentModal";
        modal.className = "admin-modal";
        modal.innerHTML = `<div class="admin-modal-panel admin-confirm" role="dialog" aria-modal="true" aria-labelledby="deleteTitle" aria-describedby="deleteDescription">
            <header class="admin-modal-head"><div><p class="eb">CONFIRM DELETION</p><h2 id="deleteTitle">Delete work?</h2></div><button class="ib" type="button" id="modalClose" aria-label="Close">${ICON.x}</button></header>
            <p id="deleteDescription" class="content-description">You are about to permanently delete <strong>${esc(item.title)}</strong>. Its attached media will also be removed when possible.</p>
            <p class="msg info" id="deleteMessage" role="status"></p>
            <div class="admin-form-actions"><button class="bt l" type="button" id="cancelDelete">Cancel</button><button class="bt d" type="button" id="confirmDelete">Delete work</button></div>
        </div>`;
        document.body.append(modal);
        $("#modalClose").addEventListener("click", closeModal);
        $("#cancelDelete").addEventListener("click", closeModal);
        modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
        $("#confirmDelete").addEventListener("click", () => performDeleteContent(item));
        $("#confirmDelete").focus();
    }

    async function performDeleteContent(item) {
        const button = $("#confirmDelete");
        const message = $("#deleteMessage");
        button.disabled = true;
        button.textContent = "Deleting...";
        message.textContent = "Deleting work...";

        const { error } = await supabase.from("content_items").delete().eq("id", item.id);

        if (error) {
            message.textContent = `Couldn't delete work: ${error.message}`;
            message.className = "msg err";
            button.disabled = false;
            button.textContent = "Delete work";
            return;
        }

        if (item.storage_path) {
            const { error: storageError } = await supabase.storage.from(BUCKET).remove([item.storage_path]);
            if (storageError) console.warn("Deleted record; file cleanup failed:", storageError.message);
        }

        closeModal();
        await loadContent();
        render();
        notify("Content deleted.", "ok");
    }

    function renderMedia() {
        const main = $("#main");

        main.innerHTML = head("Your assets", "Library", `<button class="bt r" id="addLibraryItem" type="button">+ Upload media</button>`) + `
            <p class="msg info">Media attached to published content appears here. Add an item here to upload it and optionally make it visible elsewhere.</p>
            <div class="admin-toolbar">
                <input class="fi" id="mediaSearch" type="search" placeholder="Search media..." aria-label="Search media">
                <select class="fi" id="mediaFilter" aria-label="Filter media">
                    <option value="all">All media</option>
                    <option value="image">Images</option>
                    <option value="video">Videos</option>
                    <option value="external">External links</option>
                </select>
            </div>
            <p class="msg info" id="mediaStatus">Loading media...</p>
            <div class="pfg" id="mediaGrid"></div>`;

        $("#addLibraryItem").addEventListener("click", () => openContentModal(null, "library"));
        $("#mediaSearch").addEventListener("input", paintMedia);
        $("#mediaFilter").addEventListener("change", paintMedia);

        loadContent().then(paintMedia)
            .catch((error) => notify(`Couldn't load media: ${error.message}`, "err"));
    }

    function paintMedia() {
        const grid = $("#mediaGrid");
        if (!grid) return;

        const search = ($("#mediaSearch")?.value || "").toLowerCase().trim();
        const filter = $("#mediaFilter")?.value || "all";

        const filtered = mediaItems.filter((item) => {
            const matchesSearch = `${item.title} ${item.category} ${item.media_type}`.toLowerCase().includes(search);
            const matchesFilter =
                filter === "all" ||
                (filter === "image" && item.media_type === "image") ||
                (filter === "video" && item.media_type === "video") ||
                (filter === "external" && Boolean(item.external_url));

            return matchesSearch && matchesFilter;
        });

        $("#mediaStatus").textContent =
            `${filtered.length} media item${filtered.length === 1 ? "" : "s"}`;

        if (!filtered.length) {
            grid.innerHTML = `<div class="empty admin-empty"><b>Your Media Library is empty</b><p>Upload your first image or video to add it to the library.</p><button class="bt r" id="emptyAddMedia" type="button">+ Upload media</button></div>`;
            $("#emptyAddMedia").addEventListener("click", () => openContentModal(null, "library"));
            return;
        }

        grid.innerHTML = filtered.map((item) => `
            <article class="pn content-card">
                <div class="content-preview" data-media-preview="${esc(item.id)}">
                    ${item.storage_path ? `<div class="content-placeholder">Loading preview...</div>` : itemPreview(item)}
                </div>
                <div class="content-card-info">
                    <span class="ch">${esc(item.media_type || "media")}</span>
                    <h3>${esc(item.title)}</h3>
                    <p class="content-category">${esc(item.category)}</p>
                    <div class="content-card-actions">
                        <button class="bt l s" type="button" data-edit-media="${esc(item.id)}">Edit item</button>
                        <button class="bt d s" type="button" data-delete-media="${esc(item.id)}">Delete</button>
                        ${item.external_url ? `<a class="bt l s" href="${esc(item.external_url)}" target="_blank" rel="noopener noreferrer">Open URL</a>` : ""}
                    </div>
                </div>
            </article>`).join("");

        filtered.forEach(async (item) => {
            if (!item.storage_path) return;

            const url = await signedUrl(item.storage_path);
            const container = grid.querySelector(`[data-media-preview="${CSS.escape(item.id)}"]`);

            if (container && url) container.innerHTML = itemPreview(item, url);
            else if (container) container.innerHTML = `<div class="content-placeholder">Preview unavailable</div>`;
        });

        grid.querySelectorAll("[data-edit-media]").forEach((button) => {
            button.addEventListener("click", () => {
                const item = items.find((x) => x.id === button.dataset.editMedia);
                if (item) openContentModal(item);
            });
        });

        grid.querySelectorAll("[data-delete-media]").forEach((button) => {
            button.addEventListener("click", () => deleteContent(button.dataset.deleteMedia));
        });
    }

    // SERVICES

    let services = [];

    async function loadServices() {
        const { data, error } = await supabase.from("services")
            .select("*")
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: false });

        if (error) throw error;
        services = data || [];
    }

    async function serviceImage(path) {
        return signedUrl(path);
    }

    function renderServices() {
        $("#main").innerHTML = head(
            "What you offer",
            "Services",
            `<button class="bt r" id="addService" type="button">+ Add service</button>`
        ) + `<p class="msg info" id="servicesStatus">Loading services...</p><div class="pfg" id="servicesGrid"></div>`;

        $("#addService").addEventListener("click", () => openServiceModal());

        loadServices().then(paintServices)
            .catch((error) => notify(`Couldn't load services: ${error.message}`, "err"));
    }

    function paintServices() {
        const grid = $("#servicesGrid");
        if (!grid) return;

        $("#servicesStatus").textContent = `${services.length} service${services.length === 1 ? "" : "s"}`;

        if (!services.length) {
            grid.innerHTML = `<div class="empty admin-empty"><b>No services yet</b><p>Add the services you want to showcase on your website.</p><button class="bt r" id="emptyAddService" type="button">+ Add service</button></div>`;
            $("#emptyAddService").addEventListener("click", () => openServiceModal());
            return;
        }

        grid.innerHTML = services.map((s) => `
            <article class="pn content-card">
                <div class="content-preview" data-service-preview="${esc(s.id)}">
                    ${s.image_path ? `<div class="content-placeholder">Loading image...</div>` : `<div class="content-placeholder">${ICON.brief}<span>No image</span></div>`}
                </div>
                <div class="content-card-info">
                    <div class="content-card-top">
                        <span class="ch ${s.is_published ? "status-published" : "status-draft"}">${s.is_published ? "Published" : "Draft"}</span>
                    </div>
                    <h3>${esc(s.title)}</h3>
                    <p class="content-description">${esc(s.description || "No description yet.")}</p>
                    <div class="content-card-actions">
                        <button class="bt l s" type="button" data-edit-service="${esc(s.id)}">Edit</button>
                        <button class="bt l s" type="button" data-toggle-service="${esc(s.id)}">${s.is_published ? "Unpublish" : "Publish"}</button>
                        <button class="bt d s" type="button" data-delete-service="${esc(s.id)}">Delete</button>
                    </div>
                </div>
            </article>`).join("");

        services.forEach(async (s) => {
            if (!s.image_path) return;

            const url = await serviceImage(s.image_path);
            const container = grid.querySelector(`[data-service-preview="${CSS.escape(s.id)}"]`);

            if (container && url) {
                container.innerHTML = `<img class="content-thumb" src="${esc(url)}" alt="${esc(s.title)}" loading="lazy">`;
            } else if (container) {
                container.innerHTML = `<div class="content-placeholder">Preview unavailable</div>`;
            }
        });

        grid.querySelectorAll("[data-edit-service]").forEach((b) =>
            b.addEventListener("click", () =>
                openServiceModal(services.find((s) => s.id === b.dataset.editService))
            )
        );

        grid.querySelectorAll("[data-toggle-service]").forEach((b) =>
            b.addEventListener("click", () => toggleService(b.dataset.toggleService))
        );

        grid.querySelectorAll("[data-delete-service]").forEach((b) =>
            b.addEventListener("click", () => deleteService(b.dataset.deleteService))
        );
    }

    async function openServiceModal(service = null) {
        closeModal();

        const editing = Boolean(service);
        const modal = document.createElement("div");
        modal.id = "contentModal";
        modal.className = "admin-modal";

        modal.innerHTML = `
            <div class="admin-modal-panel" role="dialog" aria-modal="true">
                <header class="admin-modal-head">
                    <div><p class="eb">${editing ? "UPDATE SERVICE" : "NEW SERVICE"}</p><h2>${editing ? "Edit service" : "Add service"}</h2></div>
                    <button type="button" class="ib" id="modalClose" aria-label="Close">${ICON.x}</button>
                </header>
                <form id="serviceForm" class="admin-form">
                    <label>Service title<input class="fi" name="title" required maxlength="180" value="${esc(service?.title || "")}"></label>
                    <label>Description<textarea class="fi" name="description" rows="4" maxlength="5000">${esc(service?.description || "")}</textarea></label>
                    <label>Service image<input class="fi" name="image" type="file" accept="image/*"></label>
                    <p class="msg info">Upload an image if needed. Existing image stays attached if no new file is selected.</p>
                    <label>Display order<input class="fi" type="number" name="sort_order" min="0" step="1" value="${Number(service?.sort_order || 0)}"></label>
                    <div class="admin-checks"><label><input type="checkbox" name="is_published" ${service?.is_published ? "checked" : ""}> Publish now</label></div>
                    <p id="serviceMessage" class="msg info" role="status"></p>
                    <div class="admin-form-actions">
                        <button class="bt l" type="button" id="cancelService">Cancel</button>
                        <button class="bt r" type="submit" id="saveService">${editing ? "Save changes" : "Create service"}</button>
                    </div>
                </form>
            </div>`;

        document.body.append(modal);
        $("#modalClose").addEventListener("click", closeModal);
        $("#cancelService").addEventListener("click", closeModal);
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });

        $("#serviceForm").addEventListener("submit", async (e) => {
            e.preventDefault();

            const form = e.currentTarget;
            const button = $("#saveService");
            const message = $("#serviceMessage");
            const fd = new FormData(form);
            const title = String(fd.get("title") || "").trim();
            const file = fd.get("image");

            if (!title) return;

            button.disabled = true;
            button.textContent = "Saving...";
            message.textContent = "Saving service...";
            message.className = "msg info";

            let uploadedPath = null;

            try {
                const record = {
                    title,
                    slug: slugify(title),
                    description: String(fd.get("description") || "").trim(),
                    sort_order: Math.max(0, Number(fd.get("sort_order") || 0)),
                    is_published: fd.has("is_published"),
                    updated_at: new Date().toISOString()
                };

                if (file instanceof File && file.size > 0) {
                    if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
                    if (file.size > 20 * 1024 * 1024) throw new Error("Service images must be under 20 MB.");

                    uploadedPath = `services/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;

                    const { error } = await supabase.storage.from(BUCKET).upload(
                        uploadedPath,
                        file,
                        { upsert: false, contentType: file.type }
                    );

                    if (error) throw error;
                    record.image_path = uploadedPath;
                }

                const result = editing
                    ? await supabase.from("services").update(record).eq("id", service.id).select().single()
                    : await supabase.from("services").insert(record).select().single();

                if (result.error) throw result.error;

                if (uploadedPath && service?.image_path) {
                    const { error } = await supabase.storage.from(BUCKET).remove([service.image_path]);
                    if (error) console.warn("Old service image cleanup failed:", error.message);
                }

                closeModal();
                await loadServices();
                renderServices();
                notify(editing ? "Service updated." : "Service created.", "ok");
            } catch (error) {
                if (uploadedPath) await supabase.storage.from(BUCKET).remove([uploadedPath]);

                message.textContent = `Couldn't save service: ${error.message}`;
                message.className = "msg err";
                button.disabled = false;
                button.textContent = editing ? "Save changes" : "Create service";
            }
        });
    }

    async function toggleService(id) {
        const service = services.find((s) => s.id === id);
        if (!service) return;

        const { error } = await supabase.from("services").update({
            is_published: !service.is_published,
            updated_at: new Date().toISOString()
        }).eq("id", id);

        if (error) return notify(`Couldn't update service: ${error.message}`, "err");

        await loadServices();
        renderServices();
        notify("Service publication updated.", "ok");
    }

    async function deleteService(id) {
        const service = services.find((s) => s.id === id);
        if (!service) return;
        confirmAction({ title: "Are you sure you want to delete?", message: "This action cannot be undone. Please confirm that you want to delete this item.", itemName: service.title, onConfirm: async () => {
            const { error } = await supabase.from("services").delete().eq("id", id);
            if (error) throw error;
            if (service.image_path) await supabase.storage.from(BUCKET).remove([service.image_path]);
            await loadServices(); renderServices(); notify("Service deleted.", "ok");
        }});
    }

    // TESTIMONIALS

    let testimonials = [];

    async function loadTestimonials() {
        const { data, error } = await supabase.from("testimonials")
            .select("*")
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: false });

        if (error) throw error;
        testimonials = data || [];
    }

    function renderTestimonials() {
        $("#main").innerHTML = head(
            "Client feedback",
            "Testimonials",
            `<button class="bt r" id="addTestimonial" type="button">+ Add testimonial</button>`
        ) + `<p class="msg info" id="testimonialsStatus">Loading testimonials...</p><div class="pfg" id="testimonialsGrid"></div>`;

        $("#addTestimonial").addEventListener("click", () => openTestimonialModal());

        loadTestimonials().then(paintTestimonials)
            .catch((error) => notify(`Couldn't load testimonials: ${error.message}`, "err"));
    }

    function paintTestimonials() {
        const grid = $("#testimonialsGrid");
        if (!grid) return;

        $("#testimonialsStatus").textContent =
            `${testimonials.length} testimonial${testimonials.length === 1 ? "" : "s"}`;

        if (!testimonials.length) {
            grid.innerHTML = `<div class="empty admin-empty"><b>No testimonials yet</b><p>Add your first client testimonial.</p><button class="bt r" id="emptyAddTestimonial" type="button">+ Add testimonial</button></div>`;
            $("#emptyAddTestimonial").addEventListener("click", () => openTestimonialModal());
            return;
        }

        grid.innerHTML = testimonials.map((t) => `
            <article class="pn content-card">
                <div class="content-card-info">
                    <div class="content-card-top">
                        <span class="ch ${t.is_published ? "status-published" : "status-draft"}">${t.is_published ? "Published" : "Draft"}</span>
                        ${t.rating != null ? `<span class="ch">${"★".repeat(Math.max(0, Math.min(5, Number(t.rating))))} ${esc(t.rating)}/5</span>` : ""}
                    </div>
                    <blockquote>${esc(t.quote)}</blockquote>
                    <h3>${esc(t.client_name)}</h3>
                    <p class="content-category">${esc(t.client_role || "Client")}</p>
                    <div class="content-card-actions">
                        <button class="bt l s" type="button" data-edit-testimonial="${esc(t.id)}">Edit</button>
                        <button class="bt l s" type="button" data-toggle-testimonial="${esc(t.id)}">${t.is_published ? "Unpublish" : "Publish"}</button>
                        <button class="bt d s" type="button" data-delete-testimonial="${esc(t.id)}">Delete</button>
                    </div>
                </div>
            </article>`).join("");

        grid.querySelectorAll("[data-edit-testimonial]").forEach((b) =>
            b.addEventListener("click", () =>
                openTestimonialModal(testimonials.find((t) => t.id === b.dataset.editTestimonial))
            )
        );

        grid.querySelectorAll("[data-toggle-testimonial]").forEach((b) =>
            b.addEventListener("click", () => toggleTestimonial(b.dataset.toggleTestimonial))
        );

        grid.querySelectorAll("[data-delete-testimonial]").forEach((b) =>
            b.addEventListener("click", () => deleteTestimonial(b.dataset.deleteTestimonial))
        );
    }

    async function openTestimonialModal(testimonial = null) {
        closeModal();

        const editing = Boolean(testimonial);
        const modal = document.createElement("div");
        modal.id = "contentModal";
        modal.className = "admin-modal";

        modal.innerHTML = `
            <div class="admin-modal-panel" role="dialog" aria-modal="true">
                <header class="admin-modal-head">
                    <div><p class="eb">${editing ? "UPDATE TESTIMONIAL" : "NEW TESTIMONIAL"}</p><h2>${editing ? "Edit testimonial" : "Add testimonial"}</h2></div>
                    <button type="button" class="ib" id="modalClose" aria-label="Close">${ICON.x}</button>
                </header>
                <form id="testimonialForm" class="admin-form">
                    <label>Client name<input class="fi" name="client_name" required maxlength="180" value="${esc(testimonial?.client_name || "")}"></label>
                    <label>Client role<input class="fi" name="client_role" maxlength="180" value="${esc(testimonial?.client_role || "")}" placeholder="e.g. Business owner"></label>
                    <label>Testimonial<textarea class="fi" name="quote" rows="5" required maxlength="5000">${esc(testimonial?.quote || "")}</textarea></label>
                    <label>Rating<select class="fi" name="rating">
                        <option value="">No rating</option>
                        ${[5, 4, 3, 2, 1].map((n) => `<option value="${n}" ${Number(testimonial?.rating) === n ? "selected" : ""}>${n} / 5</option>`).join("")}
                    </select></label>
                    <label>Display order<input class="fi" type="number" name="sort_order" min="0" step="1" value="${Number(testimonial?.sort_order || 0)}"></label>
                    <div class="admin-checks"><label><input type="checkbox" name="is_published" ${testimonial?.is_published ? "checked" : ""}> Publish now</label></div>
                    <p id="testimonialMessage" class="msg info" role="status"></p>
                    <div class="admin-form-actions">
                        <button class="bt l" type="button" id="cancelTestimonial">Cancel</button>
                        <button class="bt r" type="submit" id="saveTestimonial">${editing ? "Save changes" : "Create testimonial"}</button>
                    </div>
                </form>
            </div>`;

        document.body.append(modal);
        $("#modalClose").addEventListener("click", closeModal);
        $("#cancelTestimonial").addEventListener("click", closeModal);

        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });

        $("#testimonialForm").addEventListener("submit", async (e) => {
            e.preventDefault();

            const fd = new FormData(e.currentTarget);
            const button = $("#saveTestimonial");
            const message = $("#testimonialMessage");

            const client_name = String(fd.get("client_name") || "").trim();
            const quote = String(fd.get("quote") || "").trim();

            if (!client_name || !quote) return;

            const ratingValue = String(fd.get("rating") || "");
            const record = {
                client_name,
                client_role: String(fd.get("client_role") || "").trim(),
                quote,
                rating: ratingValue ? Number(ratingValue) : null,
                sort_order: Math.max(0, Number(fd.get("sort_order") || 0)),
                is_published: fd.has("is_published")
            };

            button.disabled = true;
            button.textContent = "Saving...";
            message.textContent = "Saving testimonial...";
            message.className = "msg info";

            try {
                const result = editing
                    ? await supabase.from("testimonials").update(record).eq("id", testimonial.id).select().single()
                    : await supabase.from("testimonials").insert(record).select().single();

                if (result.error) throw result.error;

                closeModal();
                await loadTestimonials();
                renderTestimonials();
                notify(editing ? "Testimonial updated." : "Testimonial created.", "ok");
            } catch (error) {
                message.textContent = `Couldn't save testimonial: ${error.message}`;
                message.className = "msg err";
                button.disabled = false;
                button.textContent = editing ? "Save changes" : "Create testimonial";
            }
        });
    }

    async function toggleTestimonial(id) {
        const testimonial = testimonials.find((x) => x.id === id);
        if (!testimonial) return;

        const { error } = await supabase.from("testimonials")
            .update({ is_published: !testimonial.is_published })
            .eq("id", id);

        if (error) return notify(`Couldn't update testimonial: ${error.message}`, "err");

        await loadTestimonials();
        renderTestimonials();
        notify("Testimonial publication updated.", "ok");
    }

    async function deleteTestimonial(id) {
        const testimonial = testimonials.find((x) => x.id === id);
        if (!testimonial) return;
        confirmAction({ title: "Are you sure you want to delete?", message: "This action cannot be undone. Please confirm that you want to delete this item.", itemName: testimonial.client_name, onConfirm: async () => {
            const { error } = await supabase.from("testimonials").delete().eq("id", id);
            if (error) throw error;
            await loadTestimonials(); renderTestimonials(); notify("Testimonial deleted.", "ok");
        }});
    }

    // INQUIRIES

    async function openInquiryDetails(row) {
        closeModal();
        const modal = document.createElement("div");
        modal.id = "contentModal";
        modal.className = "admin-modal";
        const current = ["new", "read", "replied", "closed"].includes(row.status) ? row.status : "new";

        modal.innerHTML = `<div class="admin-modal-panel" role="dialog" aria-modal="true" aria-labelledby="inquiryModalTitle">
            <header class="admin-modal-head"><div><p class="eb">INQUIRY</p><h2 id="inquiryModalTitle">${esc(row.name || "Unknown sender")}</h2></div><button type="button" class="ib" id="modalClose" aria-label="Close">${ICON.x}</button></header>
            <div class="inquiry-field"><span>Email</span><p><a href="mailto:${esc(row.email || "")}">${esc(row.email || "No email")}</a></p></div>
            <div class="inquiry-field"><span>Service</span><p>${esc(row.service || "General inquiry")}</p></div>
            <div class="inquiry-field"><span>Received</span><p>${esc(row.created_at ? new Date(row.created_at).toLocaleString() : "")}</p></div>
            <div class="inquiry-field"><span>Message</span><p>${esc(row.message || "No message")}</p></div>
            <div class="admin-form-actions"><a class="bt l" href="mailto:${esc(row.email || "")}">Reply by email</a><button class="bt r" type="button" id="markReplied">${current === "replied" ? "Marked responded" : "Mark as responded"}</button></div>
        </div>`;

        document.body.append(modal);
        $("#modalClose").addEventListener("click", closeModal);
        modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });

        if (current === "new") {
            const { error } = await supabase.from("inquiries").update({ status: "read" }).eq("id", row.id);
            if (!error) {
                row.status = "read";
                loadRecentInquiries($("#main"));
            }
        }

        $("#markReplied").addEventListener("click", async (event) => {
            const button = event.currentTarget;
            if (row.status === "replied") return;
            button.disabled = true;
            const { error } = await supabase.from("inquiries").update({ status: "replied" }).eq("id", row.id);
            if (error) {
                button.disabled = false;
                notify(`Couldn't update inquiry: ${error.message}`, "err");
                return;
            }
            row.status = "replied";
            button.textContent = "Marked responded";
            closeModal();
            render();
        });
    }

    async function renderInquiries() {
        $("#main").innerHTML = head("Messages from your visitors", "Inquiries") +
            `<div class="admin-toolbar"><input class="fi" id="inquirySearch" type="search" placeholder="Search inquiries..." aria-label="Search inquiries"><select class="fi" id="inquiryFilter" aria-label="Filter inquiries"><option value="all">All statuses</option><option value="new">Pending</option><option value="read">Read</option><option value="replied">Replied</option><option value="closed">Closed</option></select></div><p class="msg info" id="inquiryStatus">Loading inquiries...</p><div id="inquiryList" class="pfg"></div>`;

        const { data, error } = await supabase.from("inquiries")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            $("#inquiryStatus").textContent = `Couldn't load inquiries: ${error.message}`;
            $("#inquiryStatus").className = "msg err";
            return;
        }

        const rows = data || [];
        const list = $("#inquiryList");

        const paint = () => {
            const search = $("#inquirySearch").value.trim().toLowerCase();
            const filter = $("#inquiryFilter").value;
            const visible = rows.filter((row) => {
                const matchesSearch = [row.name, row.email, row.service, row.message].join(" ").toLowerCase().includes(search);
                return matchesSearch && (filter === "all" || (row.status || "new") === filter);
            });
            $("#inquiryStatus").textContent = `${visible.length} ${visible.length === 1 ? "inquiry" : "inquiries"}`;

            if (!visible.length) {
                list.innerHTML = `<div class="empty"><b>No inquiries found</b><p>Try a different search or filter.</p></div>`;
                return;
            }

            list.innerHTML = visible.map((row) => {
            const fields = [
                ["name", "Name"],
                ["email", "Email"],
                ["service", "Service"],
                ["message", "Message"]
            ].map(([key, label]) => `
                <div class="inquiry-field"><span>${label}</span>
                <p>${key === "email"
                    ? `<a href="mailto:${esc(row[key])}">${esc(row[key])}</a>`
                    : esc(row[key] || "—")}</p></div>`
            ).join("");

            const statuses = ["new", "read", "replied", "closed"];
            const current = statuses.includes(row.status) ? row.status : "new";

            return `<article class="pn inquiry-card">
                <p class="eb">${esc(row.created_at ? new Date(row.created_at).toLocaleString() : "")}</p>
                ${fields}
                <label>Status<select class="fi inquiry-status" data-inquiry="${esc(row.id)}">
                    ${statuses.map((s) => `<option value="${s}" ${current === s ? "selected" : ""}>${s}</option>`).join("")}
                </select></label><div class="content-card-actions"><a class="bt l s" href="mailto:${esc(row.email || "")}">Reply by email</a><button class="bt d s" type="button" data-delete-inquiry="${esc(row.id)}">Delete</button></div>
            </article>`;
            }).join("");

            list.querySelectorAll("[data-inquiry]").forEach((select) => {
            select.addEventListener("change", async () => {
                select.disabled = true;

                const { error: updateError } = await supabase.from("inquiries")
                    .update({ status: select.value })
                    .eq("id", select.dataset.inquiry);

                select.disabled = false;

                if (updateError) {
                    notify(`Couldn't update inquiry: ${updateError.message}`, "err");
                } else {
                    notify("Inquiry status updated.", "ok");
                }
            });
            });
            list.querySelectorAll("[data-delete-inquiry]").forEach((button) => {
                button.addEventListener("click", () => {
                    const inquiry = rows.find((row) => row.id === button.dataset.deleteInquiry);
                    confirmAction({ title: "Are you sure you want to delete?", message: "This action cannot be undone. Please confirm that you want to delete this item.", itemName: inquiry?.name || "this inquiry", onConfirm: async () => {
                        const { error: deleteError } = await supabase.from("inquiries").delete().eq("id", button.dataset.deleteInquiry);
                        if (deleteError) throw deleteError;
                        await renderInquiries(); notify("Inquiry deleted.", "ok");
                    }});
                });
            });
        };

        $("#inquirySearch").addEventListener("input", paint);
        $("#inquiryFilter").addEventListener("change", paint);
        paint();
    }

    // SETTINGS: Supabase Auth account management.
    // Passwords and login email are not stored in site_settings.

    function renderSettings() {
        $("#main").innerHTML = head("Account security", "Settings") + `
            <div class="g2">
                <section class="pn inquiry-card">
                    <p class="eb">ACCOUNT EMAIL</p>
                    <h2>Change login email</h2>
                    <p class="content-description">Update the email address you use to sign in. Supabase may require email confirmation before the change takes effect.</p>

                    <form id="changeEmailForm" class="admin-form">
                        <label>Current email
                            <input class="fi" type="email" value="${esc(user.email || "")}" readonly>
                        </label>
                        <label>New email
                            <input class="fi" type="email" name="new_email" required maxlength="254" autocomplete="email" placeholder="you@example.com">
                        </label>
                        <p class="msg info" id="emailMessage" role="status" aria-live="polite"></p>
                        <div class="admin-form-actions">
                            <button class="bt r" type="submit" id="saveEmail">Update email</button>
                        </div>
                    </form>
                </section>

                <section class="pn inquiry-card">
                    <p class="eb">PASSWORD &amp; SECURITY</p>
                    <h2>Change password</h2>
                    <p class="content-description">Choose a password you do not use on other websites.</p>

                    <form id="changePasswordForm" class="admin-form">
                        <label>New password
                            <input class="fi" type="password" name="new_password" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters">
                        </label>
                        <label>Confirm new password
                            <input class="fi" type="password" name="confirm_password" required minlength="8" autocomplete="new-password" placeholder="Re-enter new password">
                        </label>
                        <p class="msg info">Use at least 8 characters and include one special character, such as !, @, #, or $.</p>
                        <p class="msg info" id="passwordMessage" role="status" aria-live="polite"></p>
                        <div class="admin-form-actions">
                            <button class="bt r" type="submit" id="savePassword">Update password</button>
                        </div>
                    </form>
                </section>
            </div>

            <p class="msg info">Account changes are processed by Supabase Authentication. Your password is never saved in the website settings table.</p>`;

        const emailForm = $("#changeEmailForm");
        const emailButton = $("#saveEmail");
        const emailMessage = $("#emailMessage");

        emailForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const fd = new FormData(emailForm);
            const newEmail = String(fd.get("new_email") || "").trim().toLowerCase();

            if (!newEmail) return;

            if (newEmail === String(user.email || "").trim().toLowerCase()) {
                emailMessage.textContent = "That is already your current email address.";
                emailMessage.className = "msg err";
                return;
            }

            emailButton.disabled = true;
            emailButton.textContent = "Updating...";
            emailMessage.textContent = "Requesting email update...";
            emailMessage.className = "msg info";

            try {
                const { error } = await supabase.auth.updateUser({ email: newEmail });
                if (error) throw error;

                emailMessage.textContent =
                    "Email update requested. Check your inbox for Supabase's confirmation email. Depending on your authentication settings, you may need to confirm the new address and/or both addresses before the change takes effect.";
                emailMessage.className = "msg ok";

                emailForm.querySelector('[name="new_email"]').value = "";
            } catch (error) {
                emailMessage.textContent = `Couldn't update email: ${error.message || "Unknown error"}`;
                emailMessage.className = "msg err";
            } finally {
                emailButton.disabled = false;
                emailButton.textContent = "Update email";
            }
        });

        const passwordForm = $("#changePasswordForm");
        const passwordButton = $("#savePassword");
        const passwordMessage = $("#passwordMessage");

        passwordForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const fd = new FormData(passwordForm);
            const newPassword = String(fd.get("new_password") || "");
            const confirmPassword = String(fd.get("confirm_password") || "");

            if (newPassword.length < 8) {
                passwordMessage.textContent = "Password must be at least 8 characters long.";
                passwordMessage.className = "msg err";
                return;
            }

            if (!/[^A-Za-z0-9]/.test(newPassword)) {
                passwordMessage.textContent = "Include at least one special character, such as !, @, #, or $.";
                passwordMessage.className = "msg err";
                return;
            }

            if (newPassword !== confirmPassword) {
                passwordMessage.textContent = "The passwords do not match.";
                passwordMessage.className = "msg err";
                return;
            }

            passwordButton.disabled = true;
            passwordButton.textContent = "Updating...";
            passwordMessage.textContent = "Updating password securely...";
            passwordMessage.className = "msg info";

            try {
                const { error } = await supabase.auth.updateUser({ password: newPassword });
                if (error) throw error;

                passwordMessage.textContent = "Password updated successfully.";
                passwordMessage.className = "msg ok";
                passwordForm.reset();
            } catch (error) {
                passwordMessage.textContent = `Couldn't update password: ${error.message || "Unknown error"}`;
                passwordMessage.className = "msg err";
            } finally {
                passwordButton.disabled = false;
                passwordButton.textContent = "Update password";
            }
        });
    }

    async function render() {
        const requested = location.hash.slice(1) === "portfolio" ? "projects" : location.hash.slice(1);
        const id = NAV.some((entry) => entry[0] === requested)
            ? requested
            : "overview";

        document.querySelectorAll(".sb [data-id]").forEach((button) => {
            button.classList.toggle("on", button.dataset.id === id);
        });

        document.title = `${NAV.find((entry) => entry[0] === id)[1]} | C2C8 Dashboard`;

        if (id === "overview") return renderOverview();
        if (id === "featured") return renderPortfolio("featured");
        if (id === "projects") return renderPortfolio("projects");
        if (id === "media") return renderMedia();
        if (id === "services") return renderServices();
        if (id === "testimonials") return renderTestimonials();
        if (id === "inquiries") return renderInquiries();
        if (id === "settings") return renderSettings();
    }

    addEventListener("hashchange", render);
    render();
}
