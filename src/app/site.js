// Link previews need full addresses. Vercel provides the site's own domain.
const host =
  process.env.VERCEL_ENV === "preview" ? process.env.VERCEL_URL : process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = host ? { metadataBase: new URL(`https://${host}`) } : {};

export const AUTHOR = "Maxime Constantineau";

// Title, description and picture for one page of the portfolio.
export function pageMetadata({ title, description, path, preview, alt }) {
  const image = { url: `/preview/${preview}`, width: 1200, height: 630, alt };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: AUTHOR, type: "website", locale: "fr_CA", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
