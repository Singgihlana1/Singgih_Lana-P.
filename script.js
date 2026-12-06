document.addEventListener('DOMContentLoaded', () => {
    const slides = Array.from(document.querySelectorAll('.slide-panel'));
    const hudBars = Array.from(document.querySelectorAll('.hud-bar'));
    const prevSlideBtn = document.getElementById('prevSlideBtn');
    const nextSlideBtn = document.getElementById('nextSlideBtn');
    const prevSlideLabel = document.getElementById('prevSlideLabel');
    const slideCounter = document.getElementById('slideCounter');
    const nextSlideLabel = document.getElementById('nextSlideLabel');
    const nextArrowIcon = document.getElementById('nextArrowIcon');
    const progressRing = document.getElementById('progressRing');

    // Curtain Overlay Elements
    const curtainOverlay = document.getElementById('curtainOverlay');
    const curtainStep = document.getElementById('curtainStep');
    const curtainTitle = document.getElementById('curtainTitle');
    const curtainSub = document.getElementById('curtainSub');
    const curtainLoaderFill = document.getElementById('curtainLoaderFill');

    const curtainEffects = [
        'fx-holo-radar',
        'fx-vertical-doors',
        'fx-diagonal-slice',
        'fx-staircase-bars',
        'fx-3d-flip',
        'fx-pixel-shutter',
        'fx-laser-curtain'
    ];

    let currentIndex = 0;
    let isTransitioning = false;
    const totalSlides = slides.length;
    const circumference = 2 * Math.PI * 25; // r = 25

    /* =========================================================
       1. INTERACTIVE CURSOR SPOTLIGHT PADA KARTU
       ========================================================= */
    document.querySelectorAll('.spotlight-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    /* =========================================================
       2. UPDATE PROGRESS RING & LABEL TOMBOL BACK / NEXT
       ========================================================= */
    function updateNavigationHUD(index) {
        const nextIndex = (index + 1) % totalSlides;
        const prevIndex = (index - 1 + totalSlides) % totalSlides;

        const formattedCurrent = String(index + 1).padStart(2, '0');
        const formattedTotal = String(totalSlides).padStart(2, '0');

        slideCounter.textContent = `${formattedCurrent} / ${formattedTotal}`;
        prevSlideLabel.textContent = slides[prevIndex].dataset.short;
        nextSlideLabel.textContent =
            index === totalSlides - 1
                ? 'Back to Home'
                : `Next: ${slides[nextIndex].dataset.short}`;

        if (index === totalSlides - 1) {
            nextArrowIcon.className = 'ph-bold ph-arrow-counter-clockwise';
        } else {
            nextArrowIcon.className = 'ph-bold ph-arrow-right';
        }

        const progress = (index + 1) / totalSlides;
        progressRing.style.strokeDashoffset = circumference * (1 - progress);

        hudBars.forEach((bar, i) => {
            bar.classList.toggle('active', i === index);
        });
    }

    /* =========================================================
       3. PERPINDAHAN SLIDE DENGAN ANIMASI OVERLAY IN & OUT
          (DELAY 1 DETIK)
       ========================================================= */
    function goToSlide(targetIndex, direction = 'next') {
        const nextIndex = (targetIndex + totalSlides) % totalSlides;
        if (nextIndex === currentIndex || isTransitioning) return;

        isTransitioning = true;

        const targetSlide = slides[nextIndex];
        const fxClass = targetSlide.dataset.fx || curtainEffects[nextIndex % curtainEffects.length];

        // Langkah 1: Pasang layer efek dalam posisi awal tertutup (sebelum .show)
        curtainOverlay.classList.remove(...curtainEffects, 'show');
        curtainLoaderFill.style.transition = 'none';
        curtainLoaderFill.style.width = '0%';
        curtainOverlay.classList.add(fxClass);

        curtainStep.textContent = targetSlide.dataset.step;
        curtainTitle.textContent = targetSlide.dataset.title;
        curtainSub.textContent = targetSlide.dataset.sub || '';

        // Paksa browser merender posisi awal layer, lalu aktifkan .show untuk memicu efek IN
        void curtainOverlay.offsetWidth;
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                curtainLoaderFill.style.transition = '';
                curtainOverlay.classList.add('show');
            });
        });

        // Langkah 2 (500ms): Tukar slide di balik layar saat overlay sudah menutup penuh
        setTimeout(() => {
            const prevSlide = slides[currentIndex];

            targetSlide.classList.add('no-transition');
            targetSlide.classList.remove('exit-left', 'exit-right', 'from-left');
            if (direction === 'prev') {
                targetSlide.classList.add('from-left');
            }
            void targetSlide.offsetWidth;
            targetSlide.classList.remove('no-transition');

            prevSlide.classList.remove('active', 'from-left');
            prevSlide.classList.add(direction === 'prev' ? 'exit-right' : 'exit-left');

            targetSlide.classList.remove('from-left');
            targetSlide.classList.add('active');

            const scrollArea = targetSlide.querySelector('.slide-scroll-area');
            if (scrollArea) scrollArea.scrollTop = 0;

            currentIndex = nextIndex;
            updateNavigationHUD(currentIndex);

            // Langkah 3 (1500ms = 1,5 detik): Lepas .show untuk memicu animasi OUT overlay
            setTimeout(() => {
                curtainOverlay.classList.remove('show');

                setTimeout(() => {
                    prevSlide.classList.remove('exit-left', 'exit-right');
                    isTransitioning = false;
                }, 450);
            }, 1000);
        }, 500);
    }

    // Tombol Next (Kanan) & Back (Kiri)
    nextSlideBtn.addEventListener('click', () => goToSlide(currentIndex + 1, 'next'));
    prevSlideBtn.addEventListener('click', () => goToSlide(currentIndex - 1, 'prev'));

    // Klik indikator bar di kiri atas
    hudBars.forEach((bar) => {
        bar.addEventListener('click', () => {
            const targetIdx = Number(bar.dataset.index);
            const dir = targetIdx < currentIndex ? 'prev' : 'next';
            goToSlide(targetIdx, dir);
        });
    });

    // Tombol CTA internal
    const heroStartBtn = document.getElementById('heroStartBtn');
    const aboutNextBtn = document.getElementById('aboutNextBtn');
    if (heroStartBtn) heroStartBtn.addEventListener('click', () => goToSlide(1, 'next'));
    if (aboutNextBtn) aboutNextBtn.addEventListener('click', () => goToSlide(2, 'next'));

    // Navigasi Keyboard
    document.addEventListener('keydown', (e) => {
        if (drawerOverlay.classList.contains('open')) {
            if (e.key === 'Escape') closeDrawer();
            if (e.key === 'ArrowRight') goToDrawerPhoto(drawerPhotoIndex + 1);
            if (e.key === 'ArrowLeft') goToDrawerPhoto(drawerPhotoIndex - 1);
            return;
        }

        if (lightboxOverlay.classList.contains('open')) {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') showLightboxPhoto(currentDocIndex + 1);
            if (e.key === 'ArrowLeft') showLightboxPhoto(currentDocIndex - 1);
            return;
        }

        if (e.key === 'ArrowRight') {
            goToSlide(currentIndex + 1, 'next');
        } else if (e.key === 'ArrowLeft') {
            goToSlide(currentIndex - 1, 'prev');
        }
    });

    // Dukungan Touch Swipe Horizontal di Layar HP
    let touchStartX = 0;
    let touchStartY = 0;
    const deckViewport = document.getElementById('deckViewport');

    deckViewport.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    deckViewport.addEventListener('touchend', (e) => {
        if (drawerOverlay.classList.contains('open') || lightboxOverlay.classList.contains('open')) return;
        const diffX = touchStartX - e.changedTouches[0].screenX;
        const diffY = Math.abs(touchStartY - e.changedTouches[0].screenY);
        if (Math.abs(diffX) > 65 && diffY < 80) {
            if (diffX > 0) {
                goToSlide(currentIndex + 1, 'next');
            } else {
                goToSlide(currentIndex - 1, 'prev');
            }
        }
    }, { passive: true });

    /* =========================================================
       4. OVERLAY 2: DETAIL DRAWER OVERLAY + MULTI-PHOTO CAROUSEL
       ========================================================= */
    const drawerOverlay = document.getElementById('drawerOverlay');
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const drawerCloseBtn = document.getElementById('drawerCloseBtn');
    const drawerCategory = document.getElementById('drawerCategory');
    const drawerTitle = document.getElementById('drawerTitle');
    const drawerTech = document.getElementById('drawerTech');
    const drawerDesc = document.getElementById('drawerDesc');

    const drawerCarousel = document.getElementById('drawerCarousel');
    const drawerCarouselTrack = document.getElementById('drawerCarouselTrack');
    const drawerPrevPhoto = document.getElementById('drawerPrevPhoto');
    const drawerNextPhoto = document.getElementById('drawerNextPhoto');
    const drawerPhotoCounter = document.getElementById('drawerPhotoCounter');
    const drawerCarouselDots = document.getElementById('drawerCarouselDots');

    let drawerPhotos = [];
    let drawerPhotoIndex = 0;

    function goToDrawerPhoto(index) {
        if (!drawerPhotos.length) return;
        drawerPhotoIndex = (index + drawerPhotos.length) % drawerPhotos.length;
        drawerCarouselTrack.style.transform = `translateX(-${drawerPhotoIndex * 100}%)`;
        drawerPhotoCounter.textContent = `${drawerPhotoIndex + 1} / ${drawerPhotos.length}`;

        Array.from(drawerCarouselDots.children).forEach((dot, i) => {
            dot.classList.toggle('active', i === drawerPhotoIndex);
        });
    }

    function setupDrawerCarousel(imagesList) {
        drawerPhotos = imagesList;
        drawerPhotoIndex = 0;
        drawerCarouselTrack.innerHTML = '';
        drawerCarouselDots.innerHTML = '';

        imagesList.forEach((src, i) => {
            const slideDiv = document.createElement('div');
            slideDiv.className = 'drawer-carousel-slide';
            const img = document.createElement('img');
            img.src = src.trim();
            img.alt = `Detail Photo ${i + 1}`;
            slideDiv.appendChild(img);
            drawerCarouselTrack.appendChild(slideDiv);

            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Photo ${i + 1}`);
            dot.addEventListener('click', () => goToDrawerPhoto(i));
            drawerCarouselDots.appendChild(dot);
        });

        const hasMultiple = imagesList.length > 1;
        drawerPrevPhoto.classList.toggle('hidden', !hasMultiple);
        drawerNextPhoto.classList.toggle('hidden', !hasMultiple);

        goToDrawerPhoto(0);
    }

    drawerPrevPhoto.addEventListener('click', () => goToDrawerPhoto(drawerPhotoIndex - 1));
    drawerNextPhoto.addEventListener('click', () => goToDrawerPhoto(drawerPhotoIndex + 1));

    let carouselTouchX = 0;
    drawerCarousel.addEventListener('touchstart', (e) => {
        carouselTouchX = e.changedTouches[0].screenX;
    }, { passive: true });

    drawerCarousel.addEventListener('touchend', (e) => {
        const diff = carouselTouchX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 40 && drawerPhotos.length > 1) {
            goToDrawerPhoto(diff > 0 ? drawerPhotoIndex + 1 : drawerPhotoIndex - 1);
        }
    }, { passive: true });

    document.querySelectorAll('.detail-trigger').forEach((card) => {
        card.addEventListener('click', () => {
            drawerCategory.textContent = card.dataset.category || 'DETAIL';
            drawerTitle.textContent = card.dataset.title || '';
            drawerTech.textContent = card.dataset.tech || '';
            drawerDesc.textContent = card.dataset.desc || '';

            const rawImages = card.dataset.images || card.dataset.image || '';
            const imagesArray = rawImages.split(',').map((s) => s.trim()).filter(Boolean);
            setupDrawerCarousel(imagesArray);

            drawerOverlay.classList.add('open');
        });
    });

    function closeDrawer() {
        drawerOverlay.classList.remove('open');
    }

    drawerCloseBtn.addEventListener('click', closeDrawer);
    drawerBackdrop.addEventListener('click', closeDrawer);

    /* =========================================================
       5. OVERLAY 3: LIGHTBOX GALLERY OVERLAY (20 FOTO DOKUMENTASI)
       ========================================================= */
    const lightboxOverlay = document.getElementById('lightboxOverlay');
    const lightboxBackdrop = document.getElementById('lightboxBackdrop');
    const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
    const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
    const lightboxNextBtn = document.getElementById('lightboxNextBtn');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCounter = document.getElementById('lightboxCounter');

    const docCards = Array.from(document.querySelectorAll('.doc-card'));
    const docSources = docCards.map((card) => card.querySelector('img').getAttribute('src'));
    let currentDocIndex = 0;

    function showLightboxPhoto(index) {
        currentDocIndex = (index + docSources.length) % docSources.length;
        lightboxImg.src = docSources[currentDocIndex];
        const num = String(currentDocIndex + 1).padStart(2, '0');
        const total = String(docSources.length).padStart(2, '0');
        lightboxCounter.textContent = `${num} / ${total}`;
        lightboxOverlay.classList.add('open');
    }

    function closeLightbox() {
        lightboxOverlay.classList.remove('open');
    }

    docCards.forEach((card, index) => {
        card.addEventListener('click', () => showLightboxPhoto(index));
    });

    lightboxPrevBtn.addEventListener('click', () => showLightboxPhoto(currentDocIndex - 1));
    lightboxNextBtn.addEventListener('click', () => showLightboxPhoto(currentDocIndex + 1));
    lightboxCloseBtn.addEventListener('click', closeLightbox);
    lightboxBackdrop.addEventListener('click', closeLightbox);

    // Inisialisasi awal HUD
    updateNavigationHUD(0);
});
