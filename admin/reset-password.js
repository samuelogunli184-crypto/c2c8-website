import { supabase } from "./auth.js";
const $ = (selector) => document.querySelector(selector);
const form = $("#resetForm"), state = $("#resetState"), message = $("#resetMsg"), submit = $("#resetSubmit");
let recoveryReady = false, authSubscription;
const showState = (text, kind = "info") => { state.textContent = text; state.className = "password-recovery__state " + kind; };
const passwordIsValid = (value) => value.length >= 8 && /[^A-Za-z0-9]/.test(value);
const enableForm = () => { recoveryReady = true; form.hidden = false; state.hidden = true; };
const invalidLink = () => { recoveryReady = false; form.hidden = true; state.hidden = false; showState("This password recovery link is invalid, expired, or has already been used.", "err"); };
authSubscription = supabase.auth.onAuthStateChange((event, session) => { if (event === "PASSWORD_RECOVERY" && session?.user) enableForm(); });
try {
    const { data: { session } = {}, error } = await supabase.auth.getSession();
    if (error) throw error;
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (session?.user && (hash.get("type") === "recovery" || hash.has("access_token"))) enableForm(); else if (!recoveryReady) invalidLink();
} catch { invalidLink(); }
document.querySelectorAll(".password-toggle").forEach((button) => button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target), show = input.type === "password";
    input.type = show ? "text" : "password"; button.textContent = show ? "Hide" : "Show"; button.setAttribute("aria-pressed", String(show));
}));
form.addEventListener("submit", async (event) => {
    event.preventDefault(); if (!recoveryReady) return invalidLink();
    const password = $("#newPassword"), confirmation = $("#confirmPassword");
    [password, confirmation].forEach((field) => field.removeAttribute("aria-invalid"));
    if (!passwordIsValid(password.value)) { password.setAttribute("aria-invalid", "true"); password.focus(); message.textContent = "Use at least 8 characters and one special character."; message.className = "msg err"; return; }
    if (password.value !== confirmation.value) { confirmation.setAttribute("aria-invalid", "true"); confirmation.focus(); message.textContent = "The passwords do not match."; message.className = "msg err"; return; }
    submit.disabled = true; submit.textContent = "Updating..."; message.textContent = "";
    try {
        const { error } = await supabase.auth.updateUser({ password: password.value }); if (error) throw error;
        showState("Your password was updated. Returning to admin login...", "ok"); form.hidden = true; recoveryReady = false;
        authSubscription?.data?.subscription?.unsubscribe(); await supabase.auth.signOut(); setTimeout(() => location.replace("login.html?reset=1"), 1200);
    } catch (error) {
        message.textContent = /expired|invalid|session/i.test(String(error.message)) ? "This recovery link is no longer valid. Request another recovery email." : "Couldn't update your password. Please try again.";
        message.className = "msg err"; submit.disabled = false; submit.textContent = "Reset password";
    }
});
