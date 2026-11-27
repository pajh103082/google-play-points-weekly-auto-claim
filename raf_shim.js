// 背景分頁的動畫影格替代（v1.2.5，2026-11-27）
//
// Chrome 會暫停「看不見的分頁」的 requestAnimationFrame（視窗縮小、分頁在背景、螢幕關閉都算）。
// Play Points 的領取對話框要靠它才會長出內容（「按一下即可查看獎勵內容」）、播完開獎動畫（「+N 你已獲得 N 點」）。
// 自動執行時插件的分頁在背景 → 對話框一直是空的 → 領不到；手動按的時候 Chrome 開在前面所以會成功。
// 這支在 Play Points 頁面一開始就載入（manifest 的 content_scripts，world: MAIN），
// 分頁看不見的時候改用計時器頂替；看得見的時候照用 Chrome 原本的，所以平常自己逛 Play 不受影響。
(() => {
  if (window.__gpRafShim) return;
  window.__gpRafShim = true;
  const nativeRaf = window.requestAnimationFrame.bind(window);
  const nativeCancel = window.cancelAnimationFrame.bind(window);
  const timers = new Map();
  let seq = 1e9;   // 跟 Chrome 自己的編號錯開
  window.requestAnimationFrame = function (cb) {
    if (!document.hidden) return nativeRaf(cb);
    const id = seq++;
    timers.set(id, setTimeout(() => { timers.delete(id); cb(performance.now()); }, 16));
    return id;
  };
  window.cancelAnimationFrame = function (id) {
    if (timers.has(id)) { clearTimeout(timers.get(id)); timers.delete(id); }
    else nativeCancel(id);
  };
})();
