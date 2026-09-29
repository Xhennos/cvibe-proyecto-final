export function activeOfferIds(ofertas) {
  const ids = ofertas.map((oferta) => oferta.id).filter((id) => typeof id === "string" && id.length > 0);
  if (ids.length !== ofertas.length || new Set(ids).size !== ids.length) {
    throw new Error("Las ofertas activas deben tener IDs únicos y no vacíos");
  }
  return ids;
}

export async function removeStaleOffers(query, ids) {
  if (ids.length === 0) throw new Error("No se eliminan ofertas sin un catálogo activo válido");
  const result = await query("DELETE FROM ofertas WHERE NOT (id = ANY($1::text[]))", [ids]);
  return result.rowCount ?? 0;
}
