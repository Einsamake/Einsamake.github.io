import { getCollection } from 'astro:content';
import { site } from '../../site.config.mjs';

const dateFormat = new Intl.DateTimeFormat(site.lang, {
  dateStyle: 'long',
  timeZone: 'UTC',
});

export async function getPosts() {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

export function formatDate(date: Date) {
  return dateFormat.format(date);
}

export function postUrl(id: string) {
  return `/posts/${id.split('/').map(encodeURIComponent).join('/')}/`;
}

export function tagUrl(tag: string) {
  return `/tags/${encodeURIComponent(tag)}/`;
}
