/* 이범석 아카이브 — 서비스 워커 등록 (Play 스토어 패키징·PWA 설치용)
   파일:// 로 열었을 때(로컬 미리보기)는 등록하지 않습니다. */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js').catch(function (err) {
      console.warn('[아카이브] 서비스 워커 등록 실패:', err);
    });
  });
}
