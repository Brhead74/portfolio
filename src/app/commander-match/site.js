// Previews need full addresses. Vercel provides the site's own domain.
const host =
  process.env.VERCEL_ENV === "preview" ? process.env.VERCEL_URL : process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = host ? { metadataBase: new URL(`https://${host}`) } : {};
