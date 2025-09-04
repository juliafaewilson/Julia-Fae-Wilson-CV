/* Collapsible sections */
document.querySelectorAll(".section h3").forEach(header => {
  header.addEventListener("click", () => {
    header.parentElement.classList.toggle("open");
  });
});

/* Export to PDF (guard if button missing) */
const exportBtn = document.getElementById("btn-export");
if (exportBtn) exportBtn.addEventListener("click", () => window.print());

/* ---------- Lightbox Gallery (robust + keyboard support) ---------- */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const closeBtn = lightbox.querySelector(".close");
const prevBtn = lightbox.querySelector(".prev");
const nextBtn = lightbox.querySelector(".next");

let currentIndex = 0;
let currentImages = [];

/* Helper: parse data-images list on the clicked thumbnail */
function parseImagesFrom(el) {
  const listAttr = el.getAttribute("data-images");
  if (listAttr && listAttr.trim().length) {
    return listAttr
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);
  }
  // Fallback: just use the clicked image src
  return [el.getAttribute("src")];
}

/* Open lightbox with images */
function openLightbox(images, startIndex = 0) {
  if (!images || !images.length) return;
  currentImages = images;
  currentIndex = Math.max(0, Math.min(startIndex, images.length - 1));
  updateLightboxImage();
  lightbox.classList.add("open");
  document.body.classList.add("no-scroll");
}

/* Update image source and preload neighbors */
function updateLightboxImage() {
  const src = currentImages[currentIndex];
  lightboxImg.src = src;
  lightboxImg.alt = src.split("/").pop() || "portfolio image";
  // Preload neighbors for snappy nav
  const nextIdx = (currentIndex + 1) % currentImages.length;
  const prevIdx = (currentIndex - 1 + currentImages.length) % currentImages.length;
  [currentImages[nextIdx], currentImages[prevIdx]].forEach(s => { const img = new Image(); img.src = s; });
}

/* Close lightbox */
function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.classList.remove("no-scroll");
  lightboxImg.removeAttribute("src");
}

/* Navigation */
function showNext() {
  currentIndex = (currentIndex + 1) % currentImages.length;
  updateLightboxImage();
}
function showPrev() {
  currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
  updateLightboxImage();
}

/* Event hooks */
document.querySelectorAll(".gallery").forEach(img => {
  img.addEventListener("click", () => {
    const images = parseImagesFrom(img);
    // If the clicked thumb is one of the images listed, start on that one
    const startIndex = Math.max(0, images.indexOf(img.getAttribute("src")));
    openLightbox(images, startIndex);
  });
});

closeBtn.addEventListener("click", closeLightbox);
nextBtn.addEventListener("click", showNext);
prevBtn.addEventListener("click", showPrev);

/* Click outside image closes */
lightbox.addEventListener("click", (e) => {
  const clickedInsideImage = e.target === lightboxImg || e.target === nextBtn || e.target === prevBtn;
  if (!clickedInsideImage) closeLightbox();
});

/* Keyboard controls */
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") showNext();
  if (e.key === "ArrowLeft") showPrev();
});

/* Optional: Auto-slideshow (set >0 to enable, e.g., 3000 for 3s) */
const AUTO_PLAY_INTERVAL_MS = 0;
let autoTimer = null;

function startAutoPlay() {
  if (AUTO_PLAY_INTERVAL_MS > 0) {
    stopAutoPlay();
    autoTimer = setInterval(showNext, AUTO_PLAY_INTERVAL_MS);
  }
}
function stopAutoPlay() {
  if (autoTimer) clearInterval(autoTimer);
  autoTimer = null;
}
lightbox.addEventListener("transitionend", startAutoPlay);
lightbox.addEventListener("click", stopAutoPlay);
