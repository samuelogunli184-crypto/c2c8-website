import { supabase } from "./src/supabase.js";

const form = document.querySelector("#contactForm");
const status = document.querySelector("#cmStatus");

if (form && status) {
    form.dataset.managed = "supabase";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const button = form.querySelector('[type="submit"]');
        const values = new FormData(form);
        const record = {
            name: String(values.get("name") || "").trim(),
            email: String(values.get("email") || "").trim(),
            service: String(values.get("service") || "").trim(),
            message: String(values.get("message") || "").trim(),
            status: "new"
        };

        button.disabled = true;
        status.textContent = "Sending your message…";

        try {
            const { error } = await supabase.from("inquiries").insert(record);
            if (error) throw error;

            form.reset();
            status.textContent = "Thanks — your message has been received.";
        } catch (error) {
            console.error("C2C8 inquiry submission failed:", error);
            status.textContent = "We couldn't send your message. Please try again or contact us directly.";
        } finally {
            button.disabled = false;
        }
    });
}
