/* 이범석 아카이브 — 서비스 워커 등록 (Play 스토어 패키징·PWA 설치용) v2
   파일:// 로 열었을 때(로컬 미리보기)는 등록하지 않습니다.
   · updateViaCache: 'none' — 브라우저가 sw.js를 HTTP 캐시하지 않고 항상 새로 확인합니다.
   · 새 서비스 워커로 교체되면(이미 쓰던 앱이었을 때만) 한 번만 새로고침해 최신 화면을 보여 줍니다. */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', function () {
    var hadController = !!navigator.serviceWorker.controller;
    var reloaded = false;

    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
      // 배포 직후 새 sw.js가 있으면 바로 갱신 시도
      reg.update().catch(function () {});
      // 앱으로 다시 돌아올 때마다 업데이트 확인
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') reg.update().catch(function () {});
      });
    }).catch(function (err) {
      console.warn('[아카이브] 서비스 워커 등록 실패:', err);
    });

    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
  });
}
