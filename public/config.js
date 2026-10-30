/* Your contact details and social links. Every page reads them from here. */
const CONTACT = {
    email: "aloayekelobo02@gmail.com",
    whatsapp: "+234 810 705 1188",
    whatsappUrl: "https://wa.me/2348107051188",
    phone: "+234 815 221 4846"
};
const SOCIALS = {
    whatsapp: CONTACT.whatsappUrl,
    instagram: "#",
    tiktok: "#"
};
document.querySelectorAll("[data-social]").forEach((a) => (a.href = SOCIALS[a.dataset.social] || "#"));
