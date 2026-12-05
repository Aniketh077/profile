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
