(function () {
  const lightbox = document.getElementById("lightbox");
  const img = document.getElementById("lightboxImg");
  const caption = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxClose");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");
  if (!lightbox) return;

  let currentList = [];
  let currentIndex = 0;

  function show(index) {
    if (!currentList.length) return;
    currentIndex = (index + currentList.length) % currentList.length;
    const photo = currentList[currentIndex];
    img.src = photo.src;
    img.alt = photo.caption;
    caption.textContent = photo.caption;
  }

  function open(list, index) {
    currentList = list;
    show(index);
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function close() {
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function next() { show(currentIndex + 1); }
  function prev() { show(currentIndex - 1); }

  closeBtn.addEventListener("click", close);
  nextBtn.addEventListener("click", next);
  prevBtn.addEventListener("click", prev);

  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  window.Lightbox = { open, close };
})();
