import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site } from '../../site.config.mjs';
import { getPosts, postUrl } from '../lib/posts';

export const GET: APIRoute = async () => {
  const posts = (await getPosts()).filter(({ data }) => !data.draft);
  return rss({
    title: site.title,
    description: site.description,
    site: site.url,
    customData: `<language>${site.lang}</language>`,
    items: posts.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      categories: data.tags,
      link: postUrl(id),
    })),
  });
};
