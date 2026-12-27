const gallery = document.querySelector("#galeri");
const rail = gallery.querySelector(".rail");
const slides = [...rail.children];
const dialog = gallery.querySelector("dialog");
const large = dialog.querySelector("img");
let current = 0;
const dots = slides.map((a, i) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", a.dataset.title);
  dot.onclick = () => go(i);
  gallery.querySelector(".dots").append(dot);
  a.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    show(i);
    zoom();
  };
  return dot;
});
function show(i) {
  current = i;
  const a = slides[i];
  gallery.querySelector("#counter").textContent =
    String(i + 1).padStart(2, "0") + " / 0" + slides.length;
  gallery.querySelector("#screenName").textContent = a.dataset.title;
  gallery.querySelector("#summary").textContent = a.dataset.copy;
  dots.forEach((d, k) => d.setAttribute("aria-current", k === i));
  large.src = a.href;
  large.alt = a.firstElementChild.alt;
}
let moving = false,
  settle;
function go(i) {
  const previous = current;
  show((i + slides.length) % slides.length);
  moving = true;
  clearTimeout(settle);
  settle = setTimeout(() => (moving = false), 800);
  rail.scrollTo({
    left: current * rail.clientWidth,
    behavior: Math.abs(previous - current) > 1 ? "instant" : "auto",
  });
}
rail.addEventListener("scrollend", () => (moving = false));
rail.addEventListener("wheel", () => (moving = false), { passive: true });
let startX = null;
rail.addEventListener("dragstart", (e) => e.preventDefault());
rail.addEventListener("pointerdown", (e) => {
  moving = false;
  if (e.pointerType !== "mouse" || e.button !== 0) return;
  startX = e.clientX;
  e.target.setPointerCapture(e.pointerId);
});
rail.addEventListener("pointercancel", () => (startX = null));
rail.addEventListener("pointerup", (e) => {
  if (startX === null) return;
  const delta = e.clientX - startX;
  startX = null;
  if (Math.abs(delta) < 35) return;
  const preventZoom = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  rail.addEventListener("click", preventZoom, { once: true, capture: true });
  setTimeout(() => rail.removeEventListener("click", preventZoom, true), 120);
  go(current - Math.sign(delta));
});
function zoom() {
  dialog.showModal();
}
gallery.querySelector("#expand").onclick = zoom;
gallery.querySelector("#close").onclick = () => dialog.close();
gallery
  .querySelectorAll("[data-step]")
  .forEach((b) => (b.onclick = () => go(current + Number(b.dataset.step))));
gallery.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    go(current + (e.key === "ArrowRight" ? 1 : -1));
  }
});
rail.addEventListener(
  "scroll",
  () => {
    const i = Math.max(
      0,
      Math.min(
        slides.length - 1,
        Math.round(rail.scrollLeft / rail.clientWidth),
      ),
    );
    if (!moving && i !== current) show(i);
  },
  { passive: true },
);
show(0);
