import HomeClient from "@/components/HomeClient";
import { getOfertaBySlug } from "@/lib/data";
import { formatOferta } from "@/lib/ofertas";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ oferta?: string }>;
}) {
  const { oferta } = await searchParams;
  const ofertaData = oferta ? getOfertaBySlug(oferta) : undefined;
  return <HomeClient initialJobText={ofertaData ? formatOferta(ofertaData) : ""} />;
}
