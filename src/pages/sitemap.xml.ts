import type { APIRoute } from 'astro';
import { routes } from '../projects.mjs';

export const GET: APIRoute = ({ site }) => {
  const entries = routes.map(path => '<url><loc>' + new URL(path, site).href + '</loc></url>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') + '\n</urlset>', { headers: { 'Content-Type': 'application/xml' } });
};
