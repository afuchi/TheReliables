(() => {
  const seen = new WeakSet();
  const f = () =>
    document.querySelectorAll(".fight-log").forEach(e => {
      if (!seen.has(e)) {
        seen.add(e);
        e.scrollTop = e.scrollHeight;
      }
    });
  new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
})();
