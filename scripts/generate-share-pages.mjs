// Generates static Open Graph share pages (news/<id>.html) for articles
// stored in the public Firestore "news" collection. No dependencies:
// uses only Node.js built-ins and the unauthenticated Firestore REST API
// (the same endpoint firebase-live.js already reads in the browser).
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SITE = 'https://madinanewsbd.com';
const SITE_NAME = 'মদিনা নিউজ';
const FALLBACK_IMAGE = SITE + '/logo.jpg';
const API =
  'https://firestore.googleapis.com/v1/projects/madina-news-8f783/' +
  'databases/(default)/documents/news';
const OUT_DIR = path.join(process.cwd(), 'news');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clean(value) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Firestore REST wraps every value, e.g. { stringValue: "..." }.
function fieldValue(field) {
  if (!field) return '';
  return (
    field.stringValue ??
    field.timestampValue ??
    field.integerValue ??
    field.doubleValue ??
    ''
  );
}

async function fetchAllNews() {
  const docs = [];
  let pageToken = '';
  do {
    const url = new URL(API);
    url.searchParams.set('pageSize', '100');
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error('Firestore request failed: ' + res.status + ' ' + (await res.text()));
    }
    const data = await res.json();
    docs.push(...(data.documents ?? []));
    pageToken = data.nextPageToken ?? '';
  } while (pageToken);
  return docs;
}

function sharePage({ id, title, description, image, published }) {
  const pageUrl = SITE + '/news/' + id + '.html';
  const articleUrl = SITE + '/#news/' + id;
  const lines = [
    '<!DOCTYPE html>',
    '<html lang="bn">',
    '<head>',
    '<meta charset="UTF-8">',
    '<title>' + escapeHtml(title) + ' | ' + SITE_NAME + '</title>',
    '<meta name="description" content="' + escapeHtml(description) + '">',
    '<link rel="canonical" href="' + escapeHtml(pageUrl) + '">',
    '<meta property="og:type" content="article">',
    '<meta property="og:site_name" content="' + SITE_NAME + '">',
    '<meta property="og:title" content="' + escapeHtml(title) + '">',
    '<meta property="og:description" content="' + escapeHtml(description) + '">',
    '<meta property="og:image" content="' + escapeHtml(image) + '">',
    '<meta property="og:url" content="' + escapeHtml(pageUrl) + '">',
  ];
  if (published) {
    lines.push('<meta property="article:published_time" content="' + escapeHtml(published) + '">');
  }
  lines.push(
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + escapeHtml(title) + '">',
    '<meta name="twitter:description" content="' + escapeHtml(description) + '">',
    '<meta name="twitter:image" content="' + escapeHtml(image) + '">',
    '<meta http-equiv="refresh" content="0;url=' + escapeHtml(articleUrl) + '">',
    '</head>',
    '<body>',
    '<h1>' + escapeHtml(title) + '</h1>',
    '<p>' + escapeHtml(description) + '</p>',
    '<p><a href="' + escapeHtml(articleUrl) + '">সংবাদটি পড়ুন</a></p>',
    '</body>',
    '</html>',
    ''
  );
  return lines.join('\n');
}

const docs = await fetchAllNews();
await mkdir(OUT_DIR, { recursive: true });
let created = 0;
let skipped = 0;

for (const doc of docs) {
  const id = String(doc.name ?? '').split('/').pop();
  if (!/^[A-Za-z0-9_-]+$/.test(id)) continue;
  const file = path.join(OUT_DIR, id + '.html');
  if (existsSync(file)) {
    skipped++;
    continue;
  }
  const fields = doc.fields ?? {};
  const title = clean(fieldValue(fields.title)) || SITE_NAME;
  const description = clean(fieldValue(fields.body)).slice(0, 300) || title;
  const rawImage = String(fieldValue(fields.image) ?? '').trim();
  const image = /^https?:\/\//.test(rawImage) ? rawImage : FALLBACK_IMAGE;
  const published = clean(fieldValue(fields.createdAt));
  await writeFile(file, sharePage({ id, title, description, image, published }), 'utf8');
  created++;
  console.log('Created news/' + id + '.html');
}

console.log(
  'Done. ' + docs.length + ' article(s) in Firestore, ' +
  created + ' share page(s) created, ' + skipped + ' already existed.'
);
