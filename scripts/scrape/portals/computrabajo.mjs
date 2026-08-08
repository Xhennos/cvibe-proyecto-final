import { parse } from "node-html-parser";
import { extractSkills, deriveSeniority, ofertaSlug } from "../normalize.mjs";

function clean(s) {
  return (s || "").replace(/\s+/g, " ").trim();
}

export function parseListing(html) {
  const root = parse(html);
  const items = [];
  for (const card of root.querySelectorAll("article.box_offer")) {
    const link = card.querySelector("a.js-o-link");
    const href = link?.getAttribute("href");
    const id = card.getAttribute("data-id");
    if (!link || !href || !id) continue;

    const ps = card.querySelectorAll("p");
    const companyEl = card.querySelector("p.dFlex.fs16") || ps[1];
    const locEl = card.querySelector("p.fs16.fc_base.mt5:not(.dFlex)") || ps[2];
    const timeEl = card.querySelector("p.fs13") || ps[3];

    items.push({
      id: `computrabajo:${id}`,
      portal: "computrabajo",
      url: `https://www.computrabajo.com.pa${href.split("#")[0]}`,
      titulo: clean(link.text),
      empresa: clean(companyEl?.text || ""),
      ubicacion: clean(locEl?.text || ""),
      publicada: clean(timeEl?.text || ""),
      requisitos: [],
      resumen: "",
    });
  }
  return items;
}

export function parseDetail(html, item) {
  const root = parse(html);
  const h1 = root.querySelector("h1.fwB.fs24");
  if (h1) item.titulo = clean(h1.text);

  const empresaLink = root.querySelector('a[href*="empresas/ofertas-de-trabajo-de-"]');
  if (empresaLink) {
    item.empresa_url = new URL(empresaLink.getAttribute("href"), "https://pa.computrabajo.com").href;
  }

  const meta = root.querySelector("p.fs16");
  const metaText = clean(meta?.text || "");
  const dash = metaText.indexOf(" - ");
  if (dash > 0) {
    item.empresa = metaText.slice(0, dash).trim();
    if (!item.ubicacion) item.ubicacion = metaText.slice(dash + 3).trim();
  } else if (metaText && !item.empresa) {
    item.empresa = metaText;
  }

  const section = root.querySelector('div[div-link="oferta"]');
  const tags = [];
  const salario = [];
  if (section) {
    for (const tag of section.querySelectorAll("span.tag.base")) {
      const t = clean(tag.text);
      if (/a convenir|B\/\.?|por hora|mensual|anual/i.test(t)) salario.push(t);
      else tags.push(t);
    }
    for (const el of section.querySelectorAll("h3, span.tag")) el.remove();
    let text = clean(section.text);
    const junk = text.search(/Aptitudes asociadas|Palabras clave|Mostar competencias|Mostrar competencias/);
    if (junk > 0) text = text.slice(0, junk);
    item.resumen = text.slice(0, 1500);
  }

  item.salario = salario[0] || "";
  item.contrato = tags[0] || "";
  item.requisitos = extractSkills(`${item.titulo} ${item.resumen}`);
  item.seniority = deriveSeniority(`${item.titulo} ${item.resumen}`);
  item.slug = ofertaSlug(item);
  return item;
}

export const computrabajo = {
  name: "computrabajo",
  baseUrl: "https://www.computrabajo.com.pa",
  crawlPaths: ["/empleos-en-panama", "/ofertas-de-trabajo/"],
  listingUrl: (page) => `https://www.computrabajo.com.pa/empleos-en-panama?p=${page}`,
  maxPages: 20,
  parseListing,
  parseDetail,
};
