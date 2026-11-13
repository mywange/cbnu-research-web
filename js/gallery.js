// ==========================================================================
// CBNU Research Group - Gallery Page (grid + lightbox)
// ==========================================================================

function getValidGalleryItems() {
    return galleryData.filter(g => g.thumbnail || g.image);
}

function resolveImgPath(raw) {
    if (!raw) return '';
    return '../' + String(raw).replace(/^(\.\.\/|\.\/)/, '');
}

function renderGallery() {
    const container = document.getElementById('gallery-grid-container');
    if (!container) return;

    const valid = getValidGalleryItems();
    if (valid.length === 0) return; // HTML에 있는 기본 안내 문구 유지

    container.innerHTML = valid.map((g, idx) => {
        const title = g.title || 'Lab Photo';
        return `
        <button type="button" class="gallery-item" data-index="${idx}" aria-label="${escapeHTML(title)} - view larger">
            ${g.date ? `<span class="gallery-item-date-badge">${escapeHTML(g.date)}</span>` : ''}
            <span class="gallery-img-wrapper">
                <img src="${safeUrl(resolveImgPath(g.thumbnail || g.image))}" alt="${escapeHTML(title)}" loading="lazy">
            </span>
            <span class="gallery-item-overlay">
                <span class="gallery-item-caption">${escapeHTML(title)}</span>
            </span>
        </button>
    `}).join('');
}

let lastFocusedGalleryItem = null;

function openLightbox(index) {
    const item = getValidGalleryItems()[index];
    if (!item) return;

    lastFocusedGalleryItem = document.activeElement;
    document.getElementById('lightboxImg').src = resolveImgPath(item.image || item.thumbnail);
    document.getElementById('lightboxImg').alt = item.title || 'Lab Photo';
    document.getElementById('lightboxTitle').textContent = item.title || 'Lab Photo';
    document.getElementById('lightboxDesc').textContent = item.description || item.date || '';
    document.getElementById('lightboxModal').classList.add('active');
    document.body.style.overflow = 'hidden';
    document.querySelector('.lightbox-close').focus();
}

function closeLightbox() {
    const modal = document.getElementById('lightboxModal');
    if (!modal || !modal.classList.contains('active')) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (lastFocusedGalleryItem) lastFocusedGalleryItem.focus();
}

document.addEventListener('DOMContentLoaded', function () {
    const grid = document.getElementById('gallery-grid-container');
    if (grid) {
        grid.addEventListener('click', function (e) {
            const item = e.target.closest('.gallery-item');
            if (item) openLightbox(Number(item.dataset.index));
        });
    }

    const modal = document.getElementById('lightboxModal');
    if (modal) {
        // 바깥 어두운 영역이나 닫기 버튼을 누르면 닫힘
        modal.addEventListener('click', function (e) {
            if (e.target === modal || e.target.closest('.lightbox-close')) closeLightbox();
        });
    }
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
});

onDataReady(renderGallery);
