(() => {
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "ATS_SEND_JOB") {
      const url = msg.url;
      chrome.tabs.create({ url }, () => sendResponse({ ok: true }));
      return true;
    }
    if (msg?.type === "ATS_SAVE_CV") {
      chrome.storage.local.set({ ats_cv: msg.cv }, () => sendResponse({ ok: true }));
      return true;
    }
    if (msg?.type === "ATS_COPY_CV") {
      chrome.storage.local.get(["ats_cv"], (res) => sendResponse({ ok: true, cv: res.ats_cv || "" }));
      return true;
    }
    return false;
  });
})();