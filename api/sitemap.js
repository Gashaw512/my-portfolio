const { createPublicClient } = require("../server/supabase");

const siteUrl = (process.env.SITE_URL || "https://gashawkidane.vercel.app").replace(/\/$/, "");

module.exports = async function handler(req, res, dependencies = {}) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }

  const staticPaths = ["/", "/about", "/project", "/security-case-studies", "/writing", "/experience", "/skills", "/education", "/certifications", "/publications", "/achievements", "/resume", "/contact"];
  try {
    const client = (dependencies.createPublicClient || createPublicClient)();
    const { data, error } = await client
      .from("portfolio_entries")
      .select("slug")
      .eq("kind", "projects")
      .eq("status", "published");
    if (error) throw error;
    const { data: publications, error: publicationsError } = await client
      .from("portfolio_entries")
      .select("slug")
      .eq("kind", "publications")
      .eq("status", "published");
    if (publicationsError) throw publicationsError;
    const { data: caseStudies, error: caseStudyError } = await client
      .from("portfolio_entries")
      .select("slug")
      .eq("kind", "security_case_studies")
      .eq("status", "published");
    if (caseStudyError) throw caseStudyError;
    const projectSlugs = data.map((entry) => `/project/${encodeURIComponent(entry.slug)}`);
    const caseStudySlugs = caseStudies.map((entry) => `/security-case-studies/${encodeURIComponent(entry.slug)}`);
    const writingSlugs = publications.map((entry) => `/writing/${encodeURIComponent(entry.slug)}`);
    const urls = [...staticPaths, ...projectSlugs, ...caseStudySlugs, ...writingSlugs]
      .map((path) => `<url><loc>${siteUrl}${path}</loc></url>`)
      .join("");
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  } catch (error) {
    console.error("Sitemap project lookup failed", {
      code: error && error.code ? error.code : "SITEMAP_LOOKUP_FAILED",
      message: error && error.message ? error.message : "Unexpected error"
    });
    const status = Number.isInteger(error && error.status) ? error.status : 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(status).json({
      error: status >= 500 ? "The sitemap could not be generated. Please try again later." : error.message
    });
  }
};
