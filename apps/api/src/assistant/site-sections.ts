import { readFileSync } from 'node:fs';

export interface ISection {
  title: string;
  text: string;
}

// the path is the same from src and dist
const siteDocument = readFileSync(new URL('../../docs/site.md', import.meta.url), 'utf8');

export const siteSections: ISection[] = siteDocument
  .split(/^## /m)
  .slice(1)
  .map((section) => {
    const [ title, ...lines ] = section.split('\n');

    return { title, text: lines.join('\n').trim() };
  });
