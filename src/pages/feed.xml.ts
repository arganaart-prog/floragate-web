import type { APIRoute } from 'astro';
import { existsSync, readdirSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { SITE_DOMAIN } from '../data/constants';
import { PRODUCTS, type Product } from '../data/products';
import { withBase } from '../utils/paths';
import { getProductDisplayName } from '../utils/productHelpers';

const MAX_IMAGES_PER_PRODUCT = 10;
const IMAGE_EXTENSION_REGEX = /\.(webp|jpe?g|png|avif)$/i;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toAbsoluteUrl(path: string): string {
  return new URL(withBase(path), SITE_DOMAIN).toString();
}

function getProductImageUrls(product: Product): string[] {
  const primaryImage = product.image;
  const urls: string[] = [toAbsoluteUrl(primaryImage)];

  const lastSlashIndex = primaryImage.lastIndexOf('/');
  if (lastSlashIndex === -1) {
    return urls;
  }

  const relativeDir = primaryImage.slice(0, lastSlashIndex);
  const primaryFilename = basename(primaryImage);
  const publicDirPath = resolve(process.cwd(), 'public', relativeDir.replace(/^\/+/, ''));

  if (!existsSync(publicDirPath)) {
    return urls;
  }

  const additionalFiles = readdirSync(publicDirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && IMAGE_EXTENSION_REGEX.test(entry.name) && entry.name !== primaryFilename)
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  for (const filename of additionalFiles) {
    if (urls.length >= MAX_IMAGES_PER_PRODUCT) {
      break;
    }
    urls.push(toAbsoluteUrl(`${relativeDir}/${filename}`));
  }

  return urls;
}

export const GET: APIRoute = () => {
  const itemsXml = PRODUCTS
    .filter((product) => typeof product.priceFrom === 'number' && Number.isFinite(product.priceFrom) && product.priceFrom > 0)
    .map((product) => {
      const id = escapeXml((product.id || product.slug).trim());
      const title = escapeXml(getProductDisplayName(product));
      const description = escapeXml(stripHtml(product.description));
      const link = escapeXml(toAbsoluteUrl(`/produk/${product.slug}/`));
      const price = `${Math.round(product.priceFrom)} IDR`;
      const imageUrls = getProductImageUrls(product);
      const [primaryImageUrl, ...additionalImageUrls] = imageUrls;

      const additionalImageTags = additionalImageUrls
        .map((url) => `      <g:additional_image_link>${escapeXml(url)}</g:additional_image_link>`)
        .join('\n');

      return [
        '    <item>',
        `      <g:id>${id}</g:id>`,
        `      <g:title>${title}</g:title>`,
        `      <g:description>${description}</g:description>`,
        `      <g:link>${link}</g:link>`,
        `      <g:image_link>${escapeXml(primaryImageUrl)}</g:image_link>`,
        ...(additionalImageTags ? [additionalImageTags] : []),
        `      <g:price>${price}</g:price>`,
        '      <g:availability>in_stock</g:availability>',
        '      <g:condition>new</g:condition>',
        '      <g:brand>Floragate</g:brand>',
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    '    <title>Floragate</title>',
    `    <link>${SITE_DOMAIN}</link>`,
    '    <description>Katalog bunga papan, standing flower, dan tabulampot Floragate Malang</description>',
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
