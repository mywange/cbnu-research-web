// ==========================================================================
// CBNU Research Group - Shared Utilities
// 모든 페이지에서 공통으로 쓰는 함수 모음. 다른 페이지 스크립트보다 먼저 로드해야 합니다.
// ==========================================================================

// 연구실 구성원 이름 목록 (Publications / 홈 화면에서 굵게 표시)
// 새 구성원이 들어오면 여기 한 곳만 수정하면 됩니다.
const LAB_MEMBERS = [
    'David Y. Kang',
    'Bogoan Kim',
    'Bogoan kim',
    'Hojin Kim',
    'Changu Lee',
    'Seungjun Park',
    'Sujin Yoon',
    'Minhyeok Kim',
    'Dong Hyeon Lee',
    'Dayun Jeong',
    'Siwang Seo',
    'Dong Wook Lee'
];

const LAB_MEMBERS_PATTERN = new RegExp(
    '\\b(' + LAB_MEMBERS.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b(\\*|†)?',
    'g'
);

// News / Events 게시판 설정 (페이지의 <body data-post-type="..."> 값으로 선택)
// URL(notice-detail.html?id=N, event-detail.html?id=N)은 영구 링크이므로 바꾸지 마세요.
const POST_TYPES = {
    news: {
        label: 'News',
        listPage: 'notice.html',
        detailPage: 'notice-detail.html',
        getData: () => newsData,
        failedKey: 'news',
        defaultAuthor: 'Admin',
        errorIcon: 'error_outline'
    },
    events: {
        label: 'Events',
        listPage: 'events.html',
        detailPage: 'event-detail.html',
        getData: () => eventsData,
        failedKey: 'events',
        defaultAuthor: 'Organizer',
        errorIcon: 'event_busy'
    }
};

function getPostType() {
    return POST_TYPES[document.body.dataset.postType] || null;
}

// HTML 특수문자 이스케이프 (innerHTML에 데이터를 넣을 때 반드시 사용)
function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// 링크 주소 검증: http(s), mailto, 상대 경로만 허용 (javascript: 등 차단)
function safeUrl(url) {
    if (!url) return '#';
    const trimmed = String(url).trim();
    if (/^(https?:|mailto:)/i.test(trimmed)) return escapeHTML(trimmed);
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return '#';
    return escapeHTML(trimmed);
}

// 저자 문자열을 이스케이프한 뒤 연구실 구성원 이름을 굵게 표시
function formatAuthors(authorsStr) {
    if (!authorsStr) return '';
    return escapeHTML(authorsStr).replace(LAB_MEMBERS_PATTERN, (match, name, mark) => {
        return `<strong>${name}${mark || ''}</strong>`;
    });
}

// "2026.09.07" / "2026-09-07" -> "2026.09"
function formatYearMonth(dateStr) {
    if (!dateStr) return '-';
    const cleaned = String(dateStr).trim().replace(/-/g, '.');
    const parts = cleaned.split('.');
    if (parts.length >= 2) {
        return `${parts[0]}.${parts[1]}`;
    }
    return cleaned;
}

// "2026.09.07" -> "2026"
function formatYearOnly(dateStr) {
    if (!dateStr) return '';
    const match = String(dateStr).match(/\b(20\d\d)\b/);
    return match ? match[1] : String(dateStr).substring(0, 4);
}

// 날짜 내림차순, 같은 날짜면 id 내림차순
function sortByDateDesc(data) {
    return [...data].sort((a, b) => {
        const dateA = String(a.date || '');
        const dateB = String(b.date || '');
        if (dateB !== dateA) return dateB.localeCompare(dateA);
        return (b.id || 0) - (a.id || 0);
    });
}

// Markdown -> 안전한 HTML (marked + DOMPurify가 로드된 페이지에서만 사용)
function renderMarkdown(raw) {
    const text = raw || '';
    if (typeof marked === 'undefined') {
        return escapeHTML(text).replace(/\n/g, '<br>');
    }
    const html = marked.parse(text);
    if (typeof DOMPurify !== 'undefined') {
        return DOMPurify.sanitize(html);
    }
    // DOMPurify 없이는 원문 HTML을 신뢰하지 않음
    return escapeHTML(text).replace(/\n/g, '<br>');
}

// 페이지네이션 HTML (클릭은 data-page 속성으로 처리 - 인라인 onclick 사용 안 함)
function renderPaginationHtml(currentPage, totalPages) {
    if (totalPages <= 1) return '';
    let html = '';
    if (currentPage > 1) {
        html += `<a href="#" class="page-link-btn" data-page="${currentPage - 1}" aria-label="Previous page">&laquo;</a>`;
    }
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    for (let i = startPage; i <= endPage; i++) {
        html += `<a href="#" class="page-link-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</a>`;
    }
    if (currentPage < totalPages) {
        html += `<a href="#" class="page-link-btn" data-page="${currentPage + 1}" aria-label="Next page">&raquo;</a>`;
    }
    return html;
}

// 페이지네이션 컨테이너에 클릭 핸들러를 한 번만 연결
function bindPagination(container, onChange) {
    if (!container || container.dataset.bound === '1') return;
    container.dataset.bound = '1';
    container.addEventListener('click', function (e) {
        const link = e.target.closest('[data-page]');
        if (!link) return;
        e.preventDefault();
        onChange(Number(link.dataset.page));
    });
}

// 데이터 로드 완료 시 콜백 실행 (이미 로드된 경우 즉시 실행)
function onDataReady(callback) {
    if (window.dataReady) {
        callback();
    } else {
        window.addEventListener('dataLoaded', callback, { once: true });
    }
}
