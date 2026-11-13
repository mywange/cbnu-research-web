// ==========================================================================
// CBNU Research Group - People Page Tabs
// ==========================================================================

document.addEventListener('DOMContentLoaded', function () {
    const tabs = document.querySelectorAll('.people-tabs .tab-btn');
    const sections = document.querySelectorAll('.people-section');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const target = tab.getAttribute('data-target');
            sections.forEach(sec => {
                sec.style.display = (target === 'all' || sec.id === target) ? 'block' : 'none';
            });
        });
    });
});
