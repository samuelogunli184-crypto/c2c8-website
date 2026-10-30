const modal = document.querySelector("#bookingModal");
const form = document.querySelector("#bookingForm");
const work = document.querySelector("#bookingWork");
const status = document.querySelector("#bookingStatus");

if (modal && form && work && status) {
    let selectedWork = "";

    const close = () => {
        if (modal.open) modal.close();
    };

    document.addEventListener("click", (event) => {
        const button = event.target.closest("[data-book-featured]");
        if (!button) return;
        selectedWork = button.dataset.bookFeatured || "Featured work";
        work.textContent = selectedWork;
        status.textContent = "";
        form.reset();
        modal.showModal();
        form.elements.name.focus();
    });

    modal.addEventListener("click", (event) => {
        if (event.target === modal || event.target.closest("[data-close-booking]")) close();
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const values = new FormData(form);
        const name = String(values.get("name") || "").trim();
        const phone = String(values.get("phone") || "").trim();
        const email = String(values.get("email") || "").trim();
        const message = String(values.get("message") || "").trim();
        if (!name || !phone) return;

        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        submit.textContent = "Opening WhatsApp...";
        status.textContent = "WhatsApp will open so you can review and send the inquiry.";

        const lines = [
            "Hello C2C8, I would like to book a featured work.",
            "",
            `Featured Work: ${selectedWork}`,
            `Name: ${name}`,
            `Phone: ${phone}`,
            ...(email ? [`Email: ${email}`] : []),
            ...(message ? [`Message: ${message}`] : []),
            "",
            "Please let me know the next steps. Thank you."
        ];

        window.open(`https://wa.me/2348107051188?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
        submit.disabled = false;
        submit.textContent = "Continue to WhatsApp";
        close();
    });
}
