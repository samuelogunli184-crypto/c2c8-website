/* Your contact details and social links. Every page reads them from here. */
const CONTACT = {
    email: "aloayekelobo02@gmail.com",
    whatsapp: "+234 810 705 1188",
    phone: "+234 815 221 4846"
};
const whatsappMessage = [
    "Hello,",
    "",
    "I visited your website and I am interested in booking a project with Chosen2Cre8te.",
    "",
    "Name:",
    "Project Type:",
    "Project Details:",
    "Preferred Timeline:"
].join("\n");
CONTACT.whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappMessage)}`;
const SOCIALS = {
    whatsapp: CONTACT.whatsappUrl,
    youtube: "https://youtube.com/@aloayekelobo?si=ldl4GkSGyPZMQmZn",
    pinterest: "https://pin.it/73jl5b1GA",
    x: "https://x.com/akelobo1234?s=11",
    instagram: "https://www.instagram.com/aloayekel?dlrf=MTFwYjI1eHpnNmxzZQ%3D%3D&utm_source=qr",
    tiktok: "https://www.tiktok.com/@aloayekel?_r=1&_t=ZS-9AzgJBqiKQv"
};
const BOOTSTRAP_SOCIAL_ICONS = { whatsapp: "bi-whatsapp", instagram: "bi-instagram", tiktok: "bi-tiktok", x: "bi-twitter-x", linkedin: "bi-linkedin", youtube: "bi-youtube", pinterest: "bi-pinterest" };
document.querySelectorAll("[data-social]").forEach((a) => {
    a.href = SOCIALS[a.dataset.social] || "#";
    const icon = BOOTSTRAP_SOCIAL_ICONS[a.dataset.social];
    if (icon) a.innerHTML = `<i class="bi ${icon}" aria-hidden="true"></i>`;
});
