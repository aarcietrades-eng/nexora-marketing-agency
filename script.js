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

// Immersive motion layer: pointer depth, scroll reveals and ambient particles.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const heroArt = document.querySelector(".hero-art");
  const tiltItems = document.querySelectorAll(".service, .work-grid > article, .steps article, .advantages article, .industry-grid > div, .capabilities > div");

  if (!reduceMotion && finePointer) {
    heroArt?.addEventListener("pointermove", (event) => {
      const rect = heroArt.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      heroArt.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 6}deg)`;
      heroArt.style.setProperty("--pointer-x", `${x * 12}px`);
      heroArt.style.setProperty("--pointer-y", `${y * 12}px`);
    });
    heroArt?.addEventListener("pointerleave", () => {
      heroArt.style.transform = "";
      heroArt.style.setProperty("--pointer-x", "0px");
      heroArt.style.setProperty("--pointer-y", "0px");
    });
    tiltItems.forEach((item) => {
      item.addEventListener("pointermove", (event) => {
        const rect = item.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        const strength = item.matches(".service,.work-grid > article") ? 5 : 2.5;
        item.style.transform = `perspective(900px) rotateX(${-y * strength}deg) rotateY(${x * strength}deg) translateY(-2px)`;
        item.style.setProperty("--shine-x", `${(x + .5) * 100}%`);
        item.style.setProperty("--shine-y", `${(y + .5) * 100}%`);
      });
      item.addEventListener("pointerleave", () => { item.style.transform = ""; });
    });
  }

  if ("IntersectionObserver" in window) {
    const targets = document.querySelectorAll(".section-head,.service,.why-copy,.advantages article,.steps article,.work-grid > article,.industry-grid > div,.closing,.contact-grid");
    targets.forEach((item) => item.classList.add("js-reveal"));
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -35px 0px" });
    targets.forEach((item) => observer.observe(item));
  }

  const canvas = document.querySelector(".nexora-particle-scene");
  const context = canvas?.getContext("2d", { alpha: true });
  if (!canvas || !context || reduceMotion) return;
  let width = 0, height = 0, frame = 0, particles = [];
  const pointer = { x: -1000, y: -1000 };
  const createParticles = () => {
    const count = Math.min(46, Math.max(18, Math.round(width / 28)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
      radius: Math.random() * 1.5 + .45, phase: Math.random() * Math.PI * 2
    }));
  };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  };
  const draw = () => {
    context.clearRect(0, 0, width, height);
    particles.forEach((p, index) => {
      p.x += p.vx; p.y += p.vy; p.phase += .008;
      if (p.x < -10) p.x = width + 10; if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10; if (p.y > height + 10) p.y = -10;
      const dx = pointer.x - p.x, dy = pointer.y - p.y, distance = Math.hypot(dx, dy);
      if (distance < 130 && distance > 0) { p.x -= dx / distance * .12; p.y -= dy / distance * .12; }
      const alpha = .18 + (Math.sin(p.phase) + 1) * .11;
      context.beginPath(); context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(105,160,255,${alpha})`; context.fill();
      for (let j = index + 1; j < particles.length; j++) {
        const q = particles[j], gap = Math.hypot(p.x - q.x, p.y - q.y);
        if (gap < 105) {
          context.beginPath(); context.moveTo(p.x, p.y); context.lineTo(q.x, q.y);
          context.strokeStyle = `rgba(67,136,255,${(1 - gap / 105) * .09})`; context.lineWidth = .7; context.stroke();
        }
      }
    });
    frame = window.requestAnimationFrame(draw);
  };
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (event) => { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
  resize(); draw();
  window.addEventListener("pagehide", () => window.cancelAnimationFrame(frame), { once: true });
})();
