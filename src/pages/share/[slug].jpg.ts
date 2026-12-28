import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { projects } from '../../projects.mjs';

export function getStaticPaths() {
  return ['portfolio', ...projects.map(p => p.slug)].map(slug => ({ params: { slug } }));
}

// Reuse the same artwork and product backdrops as the homepage cards.
export const GET: APIRoute = async ({ params }) => {
  const overview = params.slug === 'portfolio';
  const cards = overview ? projects.slice(0, 4) : projects.filter(p => p.slug === params.slug);
  const width = overview ? 600 : 1200;
  const height = overview ? 315 : 630;
  const layers = await Promise.all(cards.map(async (card, i) => ({
    input: await sharp('public/' + card.slug + '/' + card.image)
      .resize(width, height, { fit: 'contain', background: card.backdrop })
      .flatten({ background: card.backdrop }).png().toBuffer(),
    top: Math.floor(i / 2) * height,
    left: (i % 2) * width,
  })));
  const bytes = await sharp({ create: { width: 1200, height: 630, channels: 3, background: cards[0].backdrop } })
    .composite(layers).jpeg({ quality: 90 }).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/jpeg' } });
};
