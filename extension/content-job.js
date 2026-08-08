(() => {
  function pickJobText() {
    const selectors = [
      'main article',
      'article',
      'main [class*="job-details"]',
      'main [class*="description"]',
      'main',
      'body',
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const text = (el.innerText || "").replace(/\s+/g, " ").trim();
      if (text.length > 400) return text;
    }
    return (document.body?.innerText || "").replace(/\s+/g, " ").trim();
  }

  function isJobPage(locationHref, text) {
    const url = locationHref.toLowerCase();
    const jobish =
      /ofertas?|vacant|empelo|job|career|trabajo|postula|aplica/i.test(url) ||
      /salario|requisito|remuneraci|postul|aplica|vacante|título del cargo|experiencia/i.test(text.slice(0, 3000));
    return jobish && text.length > 200;
  }

  const text = pickJobText();
  if (!isJobPage(window.location.href, text)) return;

  chrome.storage.local.set({
    ats_job: {
      url: window.location.href,
      title: document.title || "",
      text,
      capturedAt: Date.now(),
    },
  });
})();