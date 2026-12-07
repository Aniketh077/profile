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
  const heroName = document.querySelector(".hero h1");
  if (heroName) {
    const pieces = [...heroName.childNodes];
    heroName.replaceChildren();
    heroName.classList.add("split");
    heroName.setAttribute("aria-label", "Aniketh Vadthya");
    let index = 0;
    pieces.forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE && node.nodeName !== "EM") return;
      node.textContent.split(/(\s+)/).forEach((chunk) => {
        if (!chunk) return;
        if (/^\s+$/.test(chunk)) {
          heroName.appendChild(document.createTextNode(" "));
          return;
        }
        const word = document.createElement(node.nodeName === "EM" ? "em" : "span");
        word.className = "word";
        [...chunk].forEach((char) => {
          const letter = document.createElement("span");
          letter.className = "ch";
          letter.style.setProperty("--d", `${index * 42}ms`);
          letter.textContent = char;
          word.appendChild(letter);
          index += 1;
        });
        heroName.appendChild(word);
      });
    });
  }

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

  const stage = document.querySelector(".stage");
  if (stage) {
    const canvas = document.createElement("canvas");
    canvas.className = "field";
    canvas.setAttribute("aria-hidden", "true");
    stage.prepend(canvas);
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let points = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let frame = 0;
    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(46, Math.max(18, Math.round(width / 32)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      points.forEach((point) => {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        const dx = point.x - pointerX;
        const dy = point.y - pointerY;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 150) {
          point.x += (dx / distance) * 0.45;
          point.y += (dy / distance) * 0.45;
        }
      });
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const a = points[i];
          const b = points[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance < 140) {
            ctx.strokeStyle = `rgba(255, 106, 0, ${(1 - distance / 140) * 0.38})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = "rgba(246, 243, 238, 0.9)";
      points.forEach((point) => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 1.7, 0, Math.PI * 2);
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    stage.addEventListener("pointermove", (event) => {
      const rect = stage.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
    });
    stage.addEventListener("pointerleave", () => {
      pointerX = -9999;
      pointerY = -9999;
    });
    document.addEventListener("visibilitychange", () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(draw);
    });
    frame = requestAnimationFrame(draw);
  }
}

if (finePointer && !reduceMotion) {
  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  glow.setAttribute("aria-hidden", "true");
  document.body.appendChild(glow);
  window.addEventListener("pointermove", (event) => {
    glow.classList.add("on");
    glow.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
  });
  window.addEventListener("pointerleave", () => glow.classList.remove("on"));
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
