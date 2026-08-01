export function getSiteUrl(): string {
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const preview = process.env.VERCEL_URL;
  return `https://${production ?? preview ?? "ats-cv-optimizer.vercel.app"}`;
}
