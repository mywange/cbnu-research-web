// 예전 주소 -> 새 주소 이동 (쿼리 문자열 ?id=N 유지)
(function () {
    var script = document.currentScript;
    var target = script && script.getAttribute('data-target');
    if (!target) return;
    window.location.replace(target + window.location.search + window.location.hash);
})();
