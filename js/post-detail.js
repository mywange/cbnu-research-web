// ==========================================================================
// CBNU Research Group - News / Events Detail
// 페이지의 <body data-post-type="news|events"> 값에 따라 동작합니다.
// 본문 Markdown은 marked로 변환한 뒤 DOMPurify로 정화해서 넣습니다.
// ==========================================================================

function renderPostDetail() {
    const type = getPostType();
    if (!type) return;

    const postId = new URLSearchParams(window.location.search).get('id');
    if (!postId) {
        showPostError(type, 'Invalid post ID or missing parameter.');
        return;
    }

    if (window.dataLoadFailed[type.failedKey]) {
        showPostError(type, `Could not load ${type.label.toLowerCase()} data. Please try again later.`);
        return;
    }

    const item = type.getData().find(n => String(n.id) === String(postId));
    if (!item) {
        showPostError(type, `Post #${postId} could not be found or has been removed.`);
        return;
    }

    displayPost(type, item);
}

function displayPost(type, item) {
    const titleEl = document.getElementById('post-title');
    const authorEl = document.getElementById('post-author');
    const dateEl = document.getElementById('post-date');
    const contentEl = document.getElementById('post-content');

    if (titleEl) titleEl.textContent = item.title || '';
    if (authorEl) authorEl.textContent = item.author || type.defaultAuthor;
    if (dateEl) dateEl.textContent = formatYearMonth(item.date);

    let contentHtml = renderMarkdown(item.content || item.summary || '');

    if (item.thumbnail) {
        contentHtml = `
            <div class="post-featured-thumbnail" style="margin-bottom: 24px; text-align: center;">
                <img src="${safeUrl(item.thumbnail)}" alt="${escapeHTML(item.title)}" style="max-width: 100%; border-radius: 10px; box-shadow: 0 4px 18px rgba(0,0,0,0.06);">
            </div>
            ${contentHtml}
        `;
    }

    if (contentEl) {
        contentEl.innerHTML = contentHtml || '<p style="color: #64748B;">No additional description provided.</p>';
    }

    const existingAttachments = document.querySelector('.notice-attachments');
    if (existingAttachments) existingAttachments.remove();

    if (Array.isArray(item.attachments) && item.attachments.length > 0) {
        const attachmentsHtml = `
            <div class="notice-attachments">
                <h3><span class="material-symbols-outlined" style="font-size: 19px; color: var(--primary-color);">attach_file</span> Attachments</h3>
                <ul class="attachment-list">
                    ${item.attachments.map(file => `
                        <li class="attachment-item">
                            <a href="${safeUrl(file.url)}" target="_blank" rel="noopener noreferrer" download>
                                <span class="material-symbols-outlined" style="font-size: 17px;">description</span>
                                <span class="file-name">${escapeHTML(file.name || 'Download File')}</span>
                            </a>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
        const footerEl = document.querySelector('.post-detail-footer');
        if (footerEl) footerEl.insertAdjacentHTML('beforebegin', attachmentsHtml);
    }

    document.title = `${item.title} - CBNU DxH Research Group`;
}

function showPostError(type, message) {
    const titleEl = document.getElementById('post-title');
    const authorEl = document.getElementById('post-author');
    const dateEl = document.getElementById('post-date');
    const contentEl = document.getElementById('post-content');

    if (titleEl) titleEl.textContent = 'Post Not Found';
    if (authorEl) authorEl.textContent = '-';
    if (dateEl) dateEl.textContent = '-';
    if (contentEl) {
        contentEl.innerHTML = `
            <div class="post-fallback-box">
                <span class="material-symbols-outlined post-fallback-icon">${type.errorIcon}</span>
                <h3 class="post-fallback-title">404 - Content Unavailable</h3>
                <p class="post-fallback-desc">${escapeHTML(message)}</p>
                <div class="post-fallback-actions">
                    <a href="${type.listPage}" class="btn btn-primary">Back to ${type.label} List</a>
                    <a href="../index.html" class="btn btn-secondary">Go to Home</a>
                </div>
            </div>
        `;
    }
}

onDataReady(renderPostDetail);
