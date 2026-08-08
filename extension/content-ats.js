(() => {
  const PENDING_KEY = "atscv_pending";

  chrome.storage.local.get(["ats_job"], ({ ats_job }) => {
    if (!ats_job?.text) return;
    const raw = sessionStorage.getItem(PENDING_KEY);
    let pending = { cv: undefined, job: undefined };
    if (raw) {
      try {
        pending = { ...pending, ...JSON.parse(raw) };
      } catch {
        /* ignore */
      }
    }
    pending.job = ats_job.text;
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    chrome.storage.local.remove("ats_job");
  });
})();

(() => {
  const CV_KEY = "atscv_last_cv";

  function forwardCv() {
    chrome.storage.local.get(["ats_cv"], ({ ats_cv }) => {
      const current = localStorage.getItem(CV_KEY);
      if (current && current !== ats_cv) {
        chrome.runtime.sendMessage({ type: "ATS_SAVE_CV", cv: current });
      }
    });
  }

  if (document.readyState === "complete") {
    forwardCv();
  } else {
    window.addEventListener("load", forwardCv, { once: true });
  }
})();