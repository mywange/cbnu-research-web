// ==========================================================================
// CBNU Research Group - News / Events List
// 페이지의 <body data-post-type="news|events"> 값에 따라 동작합니다.
// ==========================================================================

const POSTS_PER_PAGE = 10;
let currentPostPage = 1;

function renderPostMessage(container, message) {
    container.innerHTML = `
        <div class="notice-row" style="display: block; text-align: center; padding: 40px; color: #999; grid-column: 1 / -1;">
            ${escapeHTML(message)}
        </div>
    `;
}

function renderPostList() {
    const type = getPostType();
    const container = document.getElementById('post-list');
    const pagination = document.getElementById('pagination');
    if (!type || !container) return;

    if (window.dataLoadFailed[type.failedKey]) {
        renderPostMessage(container, `Could not load ${type.label.toLowerCase()}. Please try again later.`);
        if (pagination) pagination.innerHTML = '';
        return;
    }

    const sorted = sortByDateDesc(type.getData());
    if (sorted.length === 0) {
        renderPostMessage(container, `No ${type.label.toLowerCase()} registered yet.`);
        if (pagination) pagination.innerHTML = '';
        return;
    }

    const totalPages = Math.ceil(sorted.length / POSTS_PER_PAGE);
    currentPostPage = Math.min(Math.max(1, currentPostPage), totalPages);
    const startIndex = (currentPostPage - 1) * POSTS_PER_PAGE;
    const pageItems = sorted.slice(startIndex, startIndex + POSTS_PER_PAGE);

    container.innerHTML = pageItems.map((item, idx) => `
        <div class="notice-row">
            <div class="notice-num">${sorted.length - (startIndex + idx)}</div>
            <div class="notice-subject">
                <a href="${type.detailPage}?id=${encodeURIComponent(item.id)}">${escapeHTML(item.title)}</a>
            </div>
            <div class="notice-author">Admin</div>
            <div class="notice-date-col">${escapeHTML(formatYearMonth(item.date))}</div>
        </div>
    `).join('');

    if (pagination) {
        pagination.innerHTML = renderPaginationHtml(currentPostPage, totalPages);
        bindPagination(pagination, page => {
            currentPostPage = page;
            renderPostList();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

onDataReady(renderPostList);
