const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const loader = document.querySelector("#loader");
if (loader) {
  const finish = () => { loader.classList.add("done"); document.body.classList.remove("loading"); setTimeout(() => loader.remove(), 800); };
  if (document.readyState === "complete") setTimeout(finish, reduceMotion ? 0 : 1900);
  else window.addEventListener("load", () => setTimeout(finish, reduceMotion ? 0 : 1900), { once: true });
  setTimeout(finish, 6000);
}
const nav = document.querySelector("#nav");
const burger = document.querySelector("#burger");
const menu = document.querySelector("#menu");

window.addEventListener("scroll", () => nav?.classList.toggle("is-scrolled", window.scrollY > 20), { passive: true });
burger?.addEventListener("click", () => {
  const open = menu.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(open));
});
menu?.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menu.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
  }
});

const lock = (on) => document.body.classList.toggle("modal-open", on);
document.addEventListener("click", (event) => {
  const opener = event.target.closest("[data-open]");
  if (opener) {
    event.preventDefault();
    const dialog = document.getElementById(opener.dataset.open);
    dialog?.showModal();
    lock(true);
    menu?.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
    return;
  }
  const dialog = event.target.closest("dialog");
  if (dialog && (event.target === dialog || event.target.closest("[data-close]"))) dialog.close();
});
document.querySelectorAll("dialog").forEach((dialog) => dialog.addEventListener("close", () => lock(false)));
const email = document.querySelector("#cmEmail");
const phone = document.querySelector("#cmPhone");
const whatsapp = document.querySelector("#cmWhatsApp");
if (email) { email.textContent = CONTACT.email; email.href = `mailto:${CONTACT.email}?subject=C2C8%20enquiry`; }
if (phone) { phone.textContent = CONTACT.phone; phone.href = `tel:${CONTACT.phone.replace(/\s/g, "")}`; }
if (whatsapp) { whatsapp.textContent = CONTACT.whatsapp; whatsapp.href = CONTACT.whatsappUrl; }
const form = document.querySelector("#contactForm");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form));
  const subject = encodeURIComponent(`Project: ${data.service}`);
  const body = encodeURIComponent(`${data.message}\n\nFrom: ${data.name} (${data.email})`);
  window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
});

const revealItems = document.querySelectorAll(".founder-hero, .chapter-number, .chapter-panel h2, .chapter-panel > p, .origin-steps article, .seen-unseen article, .manifesto li, .manifesto-end span, .manifesto-end strong, .about-back");
if (reduceMotion) revealItems.forEach((item) => item.classList.add("is-visible"));
else {
  revealItems.forEach((item, index) => { item.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 80}ms`); item.classList.add("reveal-item"); });
  const observer = new IntersectionObserver((entries, instance) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); instance.unobserve(entry.target); } }), { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
}
