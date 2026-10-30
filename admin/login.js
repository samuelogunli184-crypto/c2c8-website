import { supabase, isOwner } from "./auth.js";
const $ = (s) => document.querySelector(s);
const form = $("#form"), em = $("#em"), pw = $("#pw"), msg = $("#msg"), go = $("#go"), eye = $("#eye");
const forgotLink = $("#forgotLink"), forgotPanel = $("#forgotPanel"), forgotEmail = $("#forgotEmail"), forgotSubmit = $("#forgotSubmit"), forgotMsg = $("#forgotMsg");
const say = (t, k = "info") => { msg.textContent = t; msg.className = "msg " + k; };

/* already signed in as the owner? go straight to the dashboard */
(async () => {
    const { data: { session } = {} } = await supabase.auth.getSession();
    if (session && (await isOwner(session.user))) location.replace("index.html");
})();
const q = new URLSearchParams(location.search);
if (q.has("expired")) say("Your session ended. Please sign in again.");
if (q.has("denied")) say("This account is not allowed to use the dashboard.", "err");

eye.addEventListener("click", () => {
    const show = pw.type === "password";
    pw.type = show ? "text" : "password";
    eye.setAttribute("aria-pressed", show);
    eye.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

forgotLink.addEventListener("click", (event) => {
    event.preventDefault();
    forgotPanel.hidden = !forgotPanel.hidden;
    if (!forgotPanel.hidden) {
        forgotEmail.value = em.value.trim();
        forgotEmail.focus();
    }
});

forgotSubmit.addEventListener("click", async () => {
    forgotEmail.removeAttribute("aria-invalid");
    if (!/^\S+@\S+\.\S+$/.test(forgotEmail.value.trim())) {
        forgotEmail.setAttribute("aria-invalid", "true");
        forgotEmail.focus();
        forgotMsg.textContent = "Enter a valid email address.";
        forgotMsg.className = "msg err";
        return;
    }
    forgotSubmit.disabled = true;
    forgotSubmit.textContent = "Sending...";
    forgotMsg.textContent = "";
    try {
        const redirectTo = new URL("/admin/reset-password.html", window.location.origin).href;
        const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.value.trim(), { redirectTo });
        if (error) throw error;
        forgotMsg.textContent = "If an account matches that email, recovery instructions are on the way.";
        forgotMsg.className = "msg ok";
    } catch (error) {
        forgotMsg.textContent = /fetch|network/i.test(String(error.message)) ? "Can't reach the server. Check your connection and try again." : "We couldn't process that request. Please try again.";
        forgotMsg.className = "msg err";
        forgotSubmit.disabled = false;
        forgotSubmit.textContent = "Send recovery email";
    }
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    [em, pw].forEach((f) => f.removeAttribute("aria-invalid"));
    const bad = !em.value.trim() ? em : !/^\S+@\S+\.\S+$/.test(em.value) ? em : !pw.value ? pw : null;
    if (bad) {
        bad.setAttribute("aria-invalid", "true");
        bad.focus();
        return say(bad === pw ? "Enter your password." : "Enter a valid email address.", "err");
    }
    go.disabled = true;
    go.querySelector("span").textContent = "Signing in…";
    say("");
    try {
        const { data, error } = await supabase.auth.signInWithPassword({ email: em.value.trim(), password: pw.value });
        if (error) throw error;
        if (!(await isOwner(data.user))) {
            await supabase.auth.signOut();
            throw new Error("not-owner");
        }
        say("Signed in. Opening your dashboard…", "ok");
        location.replace("index.html");
    } catch (err) {
        const m = String(err.message || err);
        say(m === "not-owner" ? "This account is not allowed to use the dashboard." : /invalid login/i.test(m) ? "Email or password is incorrect." : /fetch|network/i.test(m) ? "Can't reach the server. Check your connection and try again." : "Couldn't sign in. Please try again.", "err");
        go.disabled = false;
        go.querySelector("span").textContent = "Sign in";
    }
});
