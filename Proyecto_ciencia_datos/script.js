document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------
     1. Menú móvil responsive
     ------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navItems = document.querySelectorAll('.nav-link');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navItems.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------
     2. Barra de progreso de lectura y resaltado de sección activa
     ------------------------------------------------------------ */
  const readingProgress = document.getElementById('readingProgress');
  const sections = document.querySelectorAll('section[id], div.subblock[id]');
  const allTocLinks = document.querySelectorAll('.toc-list a, .nav-link');

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (readingProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      readingProgress.style.width = `${pct.toFixed(1)}%`;
    }

    let currentId = '';
    const offset = 125;
    sections.forEach((sec) => {
      if (sec.offsetTop - offset <= scrollTop) {
        currentId = sec.id;
      }
    });

    if (currentId) {
      allTocLinks.forEach((a) => {
        const target = a.getAttribute('href')?.replace('#', '');
        a.classList.toggle('active', target === currentId);
      });
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------
     3. Selector de histogramas por sector (Paso 15)
     ------------------------------------------------------------ */
  const histButtons = document.querySelectorAll('.hist-tab-btn');
  const histPanels = document.querySelectorAll('.hist-panel');

  histButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sector = btn.dataset.sector;
      histButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      histPanels.forEach((panel) => {
        const show = sector === 'all' || panel.dataset.sector === sector;
        panel.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ------------------------------------------------------------
     4. Filtro de variables excluidas (Paso 20)
     ------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const exclusionRows = document.querySelectorAll('#exclusionsTable tbody tr');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      exclusionRows.forEach((row) => {
        const show = category === 'all' || row.dataset.category === category;
        row.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ------------------------------------------------------------
     5. Lightbox modal para ampliar gráficas originales
     ------------------------------------------------------------ */
  const zoomableImgs = Array.from(document.querySelectorAll('img.zoomable-fig'));
  const lightbox = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let activeImgIdx = -1;

  function openLightbox(index) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    activeImgIdx = (index + zoomableImgs.length) % zoomableImgs.length;
    const targetImg = zoomableImgs[activeImgIdx];
    const fig = targetImg.closest('figure');
    const caption = fig?.querySelector('figcaption')?.textContent || targetImg.alt || '';

    lightboxImg.src = targetImg.getAttribute('src');
    lightboxImg.alt = targetImg.alt || '';
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    activeImgIdx = -1;
  }

  zoomableImgs.forEach((img, idx) => {
    img.addEventListener('click', () => openLightbox(idx));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => openLightbox(activeImgIdx - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => openLightbox(activeImgIdx + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(activeImgIdx - 1);
    if (e.key === 'ArrowRight') openLightbox(activeImgIdx + 1);
  });
});
