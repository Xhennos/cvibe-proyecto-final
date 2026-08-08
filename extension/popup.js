const APP_URL = "https://ats-cv-optimizer-isrv.vercel.app";

const jobTitleEl = document.getElementById("job-title");
const jobHostEl = document.getElementById("job-host");
const sendBtn = document.getElementById("send");
const cvStateEl = document.getElementById("cv-state");
const copyBtn = document.getElementById("copy");
const copyMsgEl = document.getElementById("copy-msg");

chrome.storage.local.get(["ats_job", "ats_cv"], (res) => {
  const job = res.ats_job;
  if (job?.text) {
    const host = new URL(job.url).hostname;
    jobTitleEl.textContent = job.title || "Vacante detectada";
    jobHostEl.textContent = host;
    sendBtn.disabled = false;
  } else {
    jobTitleEl.textContent = "Ninguna";
    jobHostEl.textContent = "Abre una vacante en tu navegador y recárgala.";
  }

  if (res.ats_cv) {
    cvStateEl.textContent = "Disponible para pegar en tu postulación.";
    copyBtn.disabled = false;
  }
});

sendBtn.addEventListener("click", () => {
  chrome.storage.local.get(["ats_job"], (res) => {
    if (!res.ats_job?.url) return;
    chrome.runtime.sendMessage(
      { type: "ATS_SEND_JOB", url: APP_URL + "/?ext=1" },
      () => window.close()
    );
  });
});

copyBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "ATS_COPY_CV" }, (res) => {
    if (res?.cv) {
      navigator.clipboard
        .writeText(res.cv)
        .then(() => {
          copyMsgEl.textContent = "CV copiado al portapapeles";
        })
        .catch(() => {
          copyMsgEl.textContent = "No se pudo copiar";
        });
    }
  });
});