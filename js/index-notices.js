// ==========================================================================
// CBNU Research Group - Home / About Page Dynamic Sections
// ==========================================================================

function renderHomeMessage(listEl, tag, className, message) {
    listEl.innerHTML = `<${tag} class="${className}" style="color:#64748b;justify-content:center;padding:24px 0;">${escapeHTML(message)}</${tag}>`;
}

function renderHomePublications(prefix) {
    const pubList = document.getElementById('home-publications-list');
    if (!pubList) return;

    if (window.dataLoadFailed.publications) {
        renderHomeMessage(pubList, 'li', 'home-pub-item', 'Could not load publications. Please try again later.');
        return;
    }
    if (publicationsData.length === 0) {
        renderHomeMessage(pubList, 'li', 'home-pub-item', 'No publications registered yet.');
        return;
    }

    // 연도 내림차순, 같은 연도면 id 내림차순 (최신 4개)
    const topPubs = [...publicationsData].sort((a, b) => {
        const yA = Number(a.year) || 0;
        const yB = Number(b.year) || 0;
        if (yB !== yA) return yB - yA;
        return (b.id || 0) - (a.id || 0);
    }).slice(0, 4);

    pubList.innerHTML = topPubs.map(p => `
        <li class="home-pub-item">
            <div class="home-pub-content">
                <a href="${prefix}publications/publications.html" class="home-pub-title">
                    ${escapeHTML(p.title)}
                </a>
                <div class="home-pub-venue">${escapeHTML(p.venue)}</div>
            </div>
            <span class="home-pub-date">${escapeHTML(p.year)}</span>
        </li>
    `).join('');
}

function renderHomePosts(listId, data, failed, detailUrl, label, count) {
    const listEl = document.getElementById(listId);
    if (!listEl) return;

    if (failed) {
        renderHomeMessage(listEl, 'li', 'home-notice-item', `Could not load ${label}. Please try again later.`);
        return;
    }
    if (data.length === 0) {
        renderHomeMessage(listEl, 'li', 'home-notice-item', `No ${label} registered yet.`);
        return;
    }

    listEl.innerHTML = sortByDateDesc(data).slice(0, count).map(n => `
        <li class="home-notice-item">
            <a href="${detailUrl}?id=${encodeURIComponent(n.id)}" class="notice-title">${escapeHTML(n.title)}</a>
            <span class="notice-date">${escapeHTML(formatYearOnly(n.date))}</span>
        </li>
    `).join('');
}

function renderHomeGallery(prefix) {
    const galleryGrid = document.getElementById('home-gallery-grid');
    if (!galleryGrid) return;

    const validPhotos = galleryData.filter(g => g.thumbnail || g.image);
    if (validPhotos.length === 0) return; // HTML에 있는 기본 안내 문구 유지

    const photos = [...validPhotos].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 3);
    galleryGrid.innerHTML = photos.map(g => {
        const rawPath = String(g.thumbnail || g.image || '').replace(/^(\.\.\/|\.\/)/, '');
        const title = g.title || 'Lab Photo';
        return `
        <a href="${prefix}community/gallery.html" class="home-gallery-item">
            ${g.date ? `<span class="home-gallery-date-badge">${escapeHTML(g.date)}</span>` : ''}
            <img src="${safeUrl(prefix + rawPath)}" alt="${escapeHTML(title)}" loading="lazy">
            <div class="home-gallery-overlay">
                <h4 class="home-gallery-title">${escapeHTML(title)}</h4>
            </div>
        </a>
    `}).join('');
}

function initializeIndexPage() {
    const prefix = SITE_PREFIX;
    renderHomePublications(prefix);
    renderHomePosts('home-news-list', newsData, window.dataLoadFailed.news,
        `${prefix}community/notice-detail.html`, 'news', 4);
    renderHomePosts('home-events-list', eventsData, window.dataLoadFailed.events,
        `${prefix}community/event-detail.html`, 'events', 3);
    renderHomeGallery(prefix);
}

onDataReady(initializeIndexPage);
