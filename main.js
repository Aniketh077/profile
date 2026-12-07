const bar = document.getElementById("progress");
const nav = document.querySelector(".nav");

function onScroll() {
  if (!bar || !nav) return;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = height > 0 ? window.scrollY / height : 0;
  bar.style.width = `${Math.min(100, ratio * 100)}%`;
  nav.classList.toggle("scrolled", window.scrollY > 8);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const finePointer = window.matchMedia("(pointer: fine)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = document.documentElement.classList.contains("motion") && !reduceMotion;

if (motion) {
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      seen.unobserve(entry.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });

  document.querySelectorAll(".reveal").forEach((el) => {
    const group = [...el.parentElement.children].filter((node) => node.classList.contains("reveal"));
    el.style.setProperty("--d", `${Math.max(0, group.indexOf(el)) * 90}ms`);
    seen.observe(el);
  });
  document.querySelectorAll(".logo-tile").forEach((el, index) => {
    el.classList.add("pop");
    el.style.setProperty("--d", `${index * 40}ms`);
    seen.observe(el);
  });
}

if (finePointer && !reduceMotion) {
  document.querySelectorAll(".card, .focus article, .facts div, .logo-tile, .timeline article, .school li, .reach a").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      el.style.transform = `rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateY(-6px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}
