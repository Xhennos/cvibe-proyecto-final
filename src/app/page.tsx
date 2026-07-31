import HomeClient from "@/components/HomeClient";
import { getOferta, formatOferta } from "@/lib/ofertas";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ oferta?: string }>;
}) {
  const { oferta } = await searchParams;
  const ofertaData = oferta ? getOferta(oferta) : undefined;
  return <HomeClient initialJobText={ofertaData ? formatOferta(ofertaData) : ""} />;
}
