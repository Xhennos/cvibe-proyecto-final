export function validateOfertas(ofertas) {
  const errors = [];
  for (const o of ofertas) {
    for (const field of ["id", "portal", "url", "titulo", "empresa", "ubicacion", "resumen", "slug"]) {
      if (typeof o[field] !== "string" || o[field].trim() === "") {
        errors.push(`${o.id}: campo '${field}' vacío o no string`);
      }
    }
    if (!Array.isArray(o.requisitos) || o.requisitos.some((r) => typeof r !== "string")) {
      errors.push(`${o.id}: requisitos no es string[]`);
    }
    if (typeof o.missingCount !== "number") {
      errors.push(`${o.id}: missingCount no es number`);
    }
    if (typeof o.actualizada !== "string" || Number.isNaN(Date.parse(o.actualizada))) {
      errors.push(`${o.id}: actualizada inválida`);
    }
  }
  const ids = new Set(ofertas.map((o) => o.id));
  for (const id of ids) {
    if (ofertas.filter((o) => o.id === id).length > 1) errors.push(`duplicado: ${id}`);
  }
  return errors;
}
