const SKILLS = [
  "desarrollo de software",
  "aplicaciones web",
  "desarrollo web",
  "aplicaciones móviles",
  "metodologías ágiles",
  "trabajo en equipo",
  "trabajo bajo presión",
  "atención al cliente",
  "atención al público",
  "toma de decisiones",
  "manejo de personal",
  "resolución de problemas",
  "pensamiento crítico",
  "Inteligencia Artificial",
  "Machine Learning",
  "análisis de datos",
  "big data",
  "ciencia de datos",
  "data analytics",
  "business intelligence",
  "Power BI",
  "Tableau",
  "Looker Studio",
  "Excel avanzado",
  "Office 365",
  "Microsoft Office",
  "Excel",
  "Word",
  "PowerPoint",
  "Outlook",
  "SAP",
  "QuickBooks",
  "Oracle",
  "Salesforce",
  "CRM",
  "ERP",
  "concur",
  "TypeScript",
  "JavaScript",
  "Python",
  "Java",
  "PHP",
  "Ruby",
  "C++",
  "C#",
  ".NET",
  "Go",
  "Rust",
  "SQL",
  "PostgreSQL",
  "MySQL",
  "SQL Server",
  "MongoDB",
  "Redis",
  "Node.js",
  "Node.js",
  "React",
  "React Native",
  "Angular",
  "Vue.js",
  "Svelte",
  "Next.js",
  "Django",
  "Laravel",
  "Spring Boot",
  "FastAPI",
  "Flask",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "Google Cloud",
  "GCP",
  "Terraform",
  "Ansible",
  "Jenkins",
  "GitLab CI",
  "GitHub Actions",
  "Git",
  "GitHub",
  "GitLab",
  "Bitbucket",
  "Linux",
  "Windows Server",
  "ciber",
  "seguridad informática",
  "ethical hacking",
  "firewalls",
  "redes",
  "cctv",
  "AutoCAD",
  "Revit",
  "SolidWorks",
  "Civil 3D",
  "Photoshop",
  "Illustrator",
  "Figma",
  "After Effects",
  "Premiere",
  "diseño gráfico",
  "edición de video",
  "community manager",
  "redes sociales",
  "SEO",
  "SEM",
  "Google Ads",
  "Meta Ads",
  "Google Analytics",
  "marketing digital",
  "email marketing",
  "copywriting",
  "ventas",
  "telemarketing",
  "call center",
  "negociación",
  "servicio al cliente",
  "contabilidad",
  "auditoría",
  "impuestos",
  "facturación",
  "nómina",
  "tributación",
  "cuentas por cobrar",
  "cuentas por pagar",
  "presupuesto",
  "costos",
  "finanzas",
  "tesorería",
  "recursos humanos",
  "reclutamiento",
  "selección de personal",
  "pasantías",
  "logística",
  "inventario",
  "cadena de suministro",
  "comercio exterior",
  "aduana",
  "despacho",
  "distribución",
  "transporte",
  "licencia de conducir",
  "montacargas",
  "mecánica",
  "soldadura",
  "electricidad",
  "electrónica",
  "refrigeración",
  "aire acondicionado",
  "mantenimiento",
  "plomería",
  "carpintería",
  "enfermería",
  "farmacia",
  "primeros auxilios",
  "ingles",
  "inglés",
  "bilingüe",
  "francés",
  "portugués",
];

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractSkills(text) {
  if (!text) return [];
  const found = new Set();
  const t = text.toLowerCase();
  for (const skill of SKILLS) {
    const re = new RegExp(`(^|[^a-záéíóúñ0-9])${escapeRe(skill.toLowerCase())}([^a-záéíóúñ0-9]|$)`, "i");
    if (re.test(t)) found.add(skill);
  }
  const byLength = [...found].sort((a, b) => b.length - a.length);
  const kept = [];
  for (const skill of byLength) {
    if (!kept.some((k) => k.toLowerCase().includes(skill.toLowerCase()))) kept.push(skill);
  }
  return kept;
}

export function slugify(s) {
  return (s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function ofertaSlug(o) {
  const hash = (o.id.split(":")[1] || "").slice(0, 8).toLowerCase();
  return `${slugify(o.titulo)}-${hash}`;
}

export function deriveSeniority(text) {
  const t = (text || "").toLowerCase();
  if (/(^|\s)(sr\.?|senior)/.test(t)) return "Senior";
  if (/(^|\s)(jr\.?|junior)/.test(t)) return "Junior";
  if (/trainee|pasante|pasant|becario/.test(t)) return "Trainee";
  if (/(^|\s)mid/.test(t)) return "Mid";
  return "";
}

export function mergeOfertas(prev, fresh, seen = []) {
  const byId = new Map();
  for (const o of prev) byId.set(o.id, { ...o });

  const freshIds = new Set(fresh.map((f) => f.id));
  const seenById = new Map(seen.map((s) => [s.id, s]));
  const now = new Date().toISOString();
  for (const f of fresh) {
    byId.set(f.id, { ...f, missingCount: 0, actualizada: now });
  }
  for (const [id, o] of byId) {
    if (freshIds.has(id)) continue;
    if (seenById.has(id)) {
      const s = seenById.get(id);
      byId.set(id, {
        ...o,
        ...s,
        resumen: o.resumen || s.resumen || "",
        requisitos: o.requisitos ?? [],
        slug: o.slug || "",
        empresa_url: o.empresa_url || s.empresa_url || "",
        missingCount: 0,
      });
    } else {
      byId.set(id, { ...o, missingCount: (o.missingCount ?? 0) + 1 });
    }
  }
  return [...byId.values()].filter((o) => (o.missingCount ?? 0) < 2);
}
