function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function slugifyHeading(heading) {
  return heading
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function sanitizeHref(href) {
  const trimmed = String(href || '').trim();
  if (/^(?:https?:|mailto:|#|\/|\.)/i.test(trimmed)) return escapeHtml(trimmed);
  return '#';
}

function renderInline(rawText, rewriteHref) {
  let out = '';
  const text = String(rawText);
  const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > lastIndex) {
      out += escapeHtml(text.slice(lastIndex, match.index));
    }
    if (match[1]) {
      out += `<code>${escapeHtml(match[1].slice(1, -1))}</code>`;
    } else if (match[2]) {
      out += `<strong>${escapeHtml(match[2].slice(2, -2))}</strong>`;
    } else if (match[3]) {
      out += `<em>${escapeHtml(match[3].slice(1, -1))}</em>`;
    } else if (match[4]) {
      const linkMatch = match[4].match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const label = escapeHtml(linkMatch[1]);
        const target = rewriteHref ? rewriteHref(linkMatch[2]) : linkMatch[2];
        out += `<a href="${sanitizeHref(target)}">${label}</a>`;
      }
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    out += escapeHtml(text.slice(lastIndex));
  }
  return out;
}

export function renderMarkdownToHtml(markdown, { rewriteHref, headingOffset = 0 } = {}) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  const headingCounts = new Map();
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      html.push(`<pre class="doc-code"><code${cls}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (headingMatch) {
      const level = Math.min(6, headingMatch[1].length + headingOffset);
      const rawTitle = headingMatch[2];
      const baseSlug = slugifyHeading(rawTitle) || 'section';
      const count = headingCounts.get(baseSlug) || 0;
      headingCounts.set(baseSlug, count + 1);
      const id = count === 0 ? baseSlug : `${baseSlug}-${count}`;
      html.push(`<h${level} id="${escapeHtml(id)}">${renderInline(rawTitle, rewriteHref)}</h${level}>`);
      i += 1;
      continue;
    }

    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const parseCells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const headers = parseCells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseCells(lines[i]));
        i += 1;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th scope="col">${renderInline(h, rewriteHref)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${renderInline(c, rewriteHref)}</td>`).join('')}</tr>`).join('')}</tbody>`;
      html.push(`<div class="table-scroll" tabindex="0" role="region" aria-label="Reference table"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const rawItem = lines[i].replace(/^\s*[-*]\s+/, '');
        const checkMatch = rawItem.match(/^\[( |x|X)\]\s+(.*)$/);
        if (checkMatch) {
          const checked = checkMatch[1].toLowerCase() === 'x';
          items.push(`<li class="doc-check"><span class="check-box" aria-hidden="true">${checked ? '[x]' : '[ ]'}</span><span>${renderInline(checkMatch[2], rewriteHref)}</span></li>`);
        } else {
          items.push(`<li>${renderInline(rawItem, rewriteHref)}</li>`);
        }
        i += 1;
      }
      html.push(`<ul class="doc-list">${items.join('')}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const rawItem = lines[i].replace(/^\s*\d+\.\s+/, '');
        i += 1;
        let liHtml = `<li>${renderInline(rawItem, rewriteHref)}`;
        if (i < lines.length && /^\s{2,}[-*]\s+/.test(lines[i])) {
          const nested = [];
          while (i < lines.length && /^\s{2,}[-*]\s+/.test(lines[i])) {
            nested.push(`<li>${renderInline(lines[i].replace(/^\s*[-*]\s+/, ''), rewriteHref)}</li>`);
            i += 1;
          }
          liHtml += `<ul class="doc-sublist">${nested.join('')}</ul>`;
        }
        items.push(`${liHtml}</li>`);
      }
      html.push(`<ol class="doc-ordered">${items.join('')}</ol>`);
      continue;
    }

    if (line.trim().startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      html.push(`<blockquote class="doc-quote"><p>${renderInline(quoteLines.join(' '), rewriteHref)}</p></blockquote>`);
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith('```') &&
      !lines[i].match(/^(#{1,6})\s+/) &&
      !lines[i].trim().startsWith('|') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('>')
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    html.push(`<p>${renderInline(paraLines.join(' '), rewriteHref)}</p>`);
  }

  return html.join('\n');
}
