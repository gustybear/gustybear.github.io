/* Same-origin course-page embedding; no effect in the standalone lab. */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('embed') !== '1' || window.parent === window) return;
  document.documentElement.classList.add('embed');
  document.body.classList.add('embed');
  let pending = false;
  let previousHeight = 0;
  const reportHeight = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const height = Math.ceil(document.body.getBoundingClientRect().height);
      if (height > 0 && height !== previousHeight) {
        previousHeight = height;
        window.parent.postMessage({ type: 'ece260-lab-height', height }, location.origin);
      }
    });
  };
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(reportHeight).observe(document.body);
  }
  window.addEventListener('resize', reportHeight);
  window.addEventListener('load', reportHeight);
  document.addEventListener('toggle', reportHeight, true);
  window.addEventListener('message', event => {
    if (event.source === window.parent && event.origin === location.origin && event.data?.type === 'ece260-lab-measure') {
      previousHeight = 0;
      reportHeight();
    }
  });
  reportHeight();
})();
