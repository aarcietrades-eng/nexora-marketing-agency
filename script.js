// Nexora website interactions. Set this only after the agency email is verified.
const NEXORA_CONTACT_EMAIL = ""; // e.g. "hello@your-verified-domain.com"
const menuButton = document.querySelector(".menu");
const mobileNav = document.querySelector("#mobile-nav");

menuButton?.addEventListener("click", () => {
  const open = mobileNav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  mobileNav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Open navigation");
}));
document.querySelector("#year").textContent = new Date().getFullYear();

const form = document.querySelector("#contact-form");
const statusText = document.querySelector("#form-status");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const message = String(data.get("message") || "").trim();
  if (!name || !email || !message) {
    statusText.textContent = "Please complete your name, email and project message.";
    return;
  }
  if (!NEXORA_CONTACT_EMAIL) {
    statusText.textContent = "Thank you. The form is ready, but Nexora's verified contact email must be configured before inquiries can be sent.";
    return;
  }
  const subject = encodeURIComponent("Nexora website inquiry — " + name);
  const body = encodeURIComponent(
    "Name: " + name + "\nBusiness: " + (data.get("business") || "Not provided") +
    "\nEmail: " + email + "\nPhone: " + (data.get("phone") || "Not provided") +
    "\nService: " + (data.get("service") || "Not selected") +
    "\n\nProject details:\n" + message
  );
  window.location.href = "mailto:" + NEXORA_CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
  statusText.textContent = "Your email app should open with the inquiry prepared. Review and send it.";
});
document.querySelectorAll('a[href^="#"]').forEach((anchor) => anchor.addEventListener("click", (event) => {
  const target = document.querySelector(anchor.getAttribute("href"));
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
}));