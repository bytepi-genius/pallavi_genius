(function () {
  const grid = document.getElementById("galleryGrid");
  const filtersContainer = document.getElementById("galleryFilters");
  const emptyMsg = document.getElementById("galleryEmpty");
  if (!grid || !filtersContainer) return;

  let activeFilter = "All";

  function renderPhotos() {
    const filtered = activeFilter === "All" ? photos : photos.filter(p => p.category === activeFilter);
    grid.innerHTML = "";
    if (filtered.length === 0) {
      if (emptyMsg) emptyMsg.style.display = "block";
      return;
    }
    if (emptyMsg) emptyMsg.style.display = "none";

    filtered.forEach((photo, index) => {
      const item = document.createElement("div");
      item.className = "masonry-item reveal";
      item.style.transitionDelay = (index % 6) * 0.06 + "s";
      item.dataset.id = photo.id;
      item.innerHTML = `
        <img src="${photo.src}" alt="${photo.caption}" loading="lazy" />
        <div class="masonry-overlay"><span class="masonry-caption">${photo.caption}</span></div>
      `;
      item.addEventListener("click", () => {
        if (window.Lightbox) window.Lightbox.open(filtered, index);
      });
      grid.appendChild(item);
    });

    document.querySelectorAll(".masonry-item.reveal").forEach(el => {
      setTimeout(() => el.classList.add("visible"), 50);
    });
  }

  filtersContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    filtersContainer.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    renderPhotos();
  });

  renderPhotos();
})();
