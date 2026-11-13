// ==========================================================================
// CBNU Research Group - Data Loader
// ==========================================================================

// 사이트 루트 기준 경로 접두사 ('' 또는 '../')
const SITE_PREFIX = /\/(community|publications|people|about|research)\//.test(window.location.pathname) ? '../' : '';

// JSON 파일 로드. 실패하면 null 반환. (?t= 로 매번 최신 데이터를 받음)
async function fetchJson(filename) {
    try {
        const response = await fetch(`${SITE_PREFIX}data/${filename}?t=${Date.now()}`);
        if (!response.ok) return null;
        const data = await response.json();
        return Array.isArray(data) ? data : null;
    } catch (e) {
        console.error(`${filename} 로드 오류:`, e);
        return null;
    }
}

// 전역 데이터
let newsData = [];
let eventsData = [];
let galleryData = [];
let publicationsData = [];

// 로드 실패한 데이터셋 이름 기록 (예: dataLoadFailed.publications === true)
window.dataLoadFailed = {};
window.dataReady = false;

async function initializeData() {
    const [news, events, gallery, publications] = await Promise.all([
        fetchJson('news-data.json'),
        fetchJson('events-data.json'),
        fetchJson('gallery-data.json'),
        fetchJson('publications-data.json')
    ]);

    window.dataLoadFailed = {
        news: news === null,
        events: events === null,
        gallery: gallery === null,
        publications: publications === null
    };

    newsData = news || [];
    eventsData = events || [];
    galleryData = gallery || [];
    publicationsData = publications || [];

    window.dataReady = true;
    window.dispatchEvent(new CustomEvent('dataLoaded', {
        detail: { newsData, eventsData, galleryData, publicationsData }
    }));
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeData);
} else {
    initializeData();
}
