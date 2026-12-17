import type {
  CombinationItem,
  CombinationLook,
  LanguageCode,
  ObjectionItem,
  SalesTip,
  TrainingModelRow,
} from '../types/training';

/**
 * Formats a 12-digit color code into up to 3 space-separated 4-digit slots.
 * Any 4-digit slot equal to "0000" is omitted.
 * Examples:
 *  - "010101010101" -> "0101 0101 0101"
 *  - "010100000000" -> "0101"
 *  - "010101010000" -> "0101 0101"
 */
export function formatColorCode(rawCode: string): string {
  const cleaned = (rawCode || '').trim().replace(/\s+/g, '');
  if (!cleaned) return '';

  // If shorter than 4, return as-is if non-zero
  if (cleaned.length < 4) {
    return /^0+$/.test(cleaned) ? '' : cleaned;
  }

  // Split into 4-digit slots (max 3 slots = 12 digits)
  const maxLen = Math.min(Math.ceil(cleaned.length / 4) * 4, 12);
  const padded = cleaned.slice(0, 12).padEnd(maxLen, '0');
  const slots: string[] = [];

  for (let i = 0; i < padded.length; i += 4) {
    const chunk = padded.slice(i, i + 4);
    if (chunk !== '0000') {
      slots.push(chunk);
    }
  }

  return slots.join(' ');
}

export function normalizeImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/ /g, '%20');
}

/**
 * RFC-4180 compliant semicolon CSV parser handling UTF-8 BOM, quoted multiline cells,
 * and escaped double-quotes ("").
 */
export function parseSemicolonCsv(text: string): Record<string, string>[] {
  const cleanText = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ';') {
        currentRow.push(currentCell);
        currentCell = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
      } else {
        currentCell += ch;
      }
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  if (rows.length === 0) return [];

  const headers = rows[0].map((h) => h.trim());
  const records: Record<string, string>[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (row.every((cell) => !cell.trim())) continue;

    const record: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      record[headers[c]] = (row[c] ?? '').trim();
    }
    records.push(record);
  }

  return records;
}

function parseCombinationLine(rawLine: string): CombinationItem | null {
  const line = rawLine.trim();
  if (!line) return null;

  const httpIdx = line.indexOf('http');
  let imageUrl: string | undefined;
  let metaPart = line;

  if (httpIdx !== -1) {
    imageUrl = normalizeImageUrl(line.slice(httpIdx));
    metaPart = line.slice(0, httpIdx).trim();
  }

  // Collapse tabs and multiple spaces inside metaPart
  const normalizedMeta = metaPart.replace(/\t+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!normalizedMeta) return null;

  // Match up to 3 trailing 4-digit color slots
  const colorMatch = normalizedMeta.match(/^(.*?)\s+((?:\d{4})(?:\s+\d{4}){0,2})$/);
  let model = normalizedMeta;
  let rawColor = '';

  if (colorMatch) {
    model = colorMatch[1].trim();
    rawColor = colorMatch[2].trim();
  }

  const formattedColor = formatColorCode(rawColor);
  const displayLabel = formattedColor ? `${model} ${formattedColor}` : model;

  return {
    model,
    rawColor,
    formattedColor,
    displayLabel,
    imageUrl,
  };
}

function parseBrochureCombinations(raw: string): CombinationLook[] {
  if (!raw.trim()) return [];
  const blocks = raw.split('|').map((b) => b.trim()).filter(Boolean);
  const looks: CombinationLook[] = [];

  blocks.forEach((block, idx) => {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const items = lines
      .map(parseCombinationLine)
      .filter((item): item is CombinationItem => item !== null);

    if (items.length > 0) {
      looks.push({
        id: `brochure-${idx + 1}`,
        source: 'brochure',
        title: `Brochure · Total Look ${idx + 1}`,
        items,
      });
    }
  });

  return looks;
}

function parseLookbookCombinations(raw: string, prefixId: string): CombinationLook[] {
  if (!raw.trim()) return [];
  const blocks = raw.split('|').map((b) => b.trim()).filter(Boolean);
  const looks: CombinationLook[] = [];

  blocks.forEach((block, idx) => {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let lookNum = `${idx + 1}`;
    const items: CombinationItem[] = [];

    for (const line of lines) {
      const lookPrefixMatch = line.match(/^(\d+)[\t\s]+(.*)$/);
      let content = line;
      if (lookPrefixMatch) {
        lookNum = lookPrefixMatch[1];
        content = lookPrefixMatch[2];
      }
      const parsed = parseCombinationLine(content);
      if (parsed) items.push(parsed);
    }

    if (items.length > 0) {
      looks.push({
        id: `${prefixId}-${lookNum}-${idx}`,
        source: 'lookbook',
        title: `Lookbook #${lookNum}`,
        items,
      });
    }
  });

  return looks;
}

function parseVetrineCombinations(raw: string): CombinationLook[] {
  if (!raw.trim()) return [];
  const blocks = raw.split(/\r?\n\s*\r?\n/).map((b) => b.trim()).filter(Boolean);
  const looks: CombinationLook[] = [];

  blocks.forEach((block, idx) => {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;

    let title = `Window ${idx + 1}`;
    let itemLines = lines;

    if (/^window\b/i.test(lines[0])) {
      title = lines[0].replace(/\s+/g, ' ');
      itemLines = lines.slice(1);
    }

    const items = itemLines
      .map(parseCombinationLine)
      .filter((item): item is CombinationItem => item !== null);

    if (items.length > 0) {
      looks.push({
        id: `vetrine-${idx}-${title.toLowerCase().replace(/\s+/g, '-')}`,
        source: 'vetrine',
        title,
        items,
      });
    }
  });

  return looks;
}

function getBaseModelName(model: string): string {
  return model.replace(/\s*\([^)]*\)/g, '').trim().toUpperCase();
}

function normalizeLookItems(items: CombinationItem[]): CombinationItem[] {
  const deduped: CombinationItem[] = [];
  const seenIndex = new Map<string, number>();

  for (const item of items) {
    const baseName = getBaseModelName(item.model);
    if (!seenIndex.has(baseName)) {
      seenIndex.set(baseName, deduped.length);
      deduped.push(item);
    } else {
      const existingIdx = seenIndex.get(baseName)!;
      const existing = deduped[existingIdx];
      const existingScore = (existing.formattedColor ? 2 : 0) + (existing.imageUrl ? 1 : 0);
      const currentScore = (item.formattedColor ? 2 : 0) + (item.imageUrl ? 1 : 0);
      if (currentScore > existingScore) {
        deduped[existingIdx] = item;
      }
    }
  }

  if (deduped.length > 1 && /^x/i.test(deduped[0].model.trim())) {
    return [...deduped.slice(1), deduped[0]];
  }

  return deduped;
}

function normalizeAndDeduplicateLooks(
  looks: CombinationLook[],
  activeModel: string,
  activeFormattedColor: string
): CombinationLook[] {
  const activeModelUpper = getBaseModelName(activeModel);
  const activeColor = activeFormattedColor.trim();
  const seenBlocks = new Set<string>();
  const result: CombinationLook[] = [];

  for (const look of looks) {
    // Exclude blocks with unselected colour variants of the active model
    const matchingModelItems = look.items.filter(
      (item) => getBaseModelName(item.model) === activeModelUpper
    );

    if (matchingModelItems.length === 0) {
      if (activeColor) continue;
    } else if (activeColor) {
      const hasSelectedVariant = matchingModelItems.some(
        (item) => item.formattedColor === activeColor
      );
      const hasUnselectedVariant = matchingModelItems.some(
        (item) => item.formattedColor !== activeColor
      );
      if (!hasSelectedVariant || hasUnselectedVariant) {
        continue;
      }
    }

    const cleanedItems = normalizeLookItems(look.items);
    if (cleanedItems.length === 0) continue;

    // Deduplicate blocks globally across identical item sets (regardless of window/look title)
    const signature = cleanedItems
      .map((i) => i.displayLabel.toUpperCase())
      .sort()
      .join('|');

    if (!seenBlocks.has(signature)) {
      seenBlocks.add(signature);
      result.push({
        ...look,
        items: cleanedItems,
      });
    }
  }

  return result;
}

function parseSalesAdvice(raw: string): SalesTip[] {
  if (!raw.trim()) return [];
  const parts = raw.split('|').map((p) => p.trim()).filter(Boolean);

  return parts.map((part, idx) => {
    const cleaned = part.replace(/^\d{1,2}\s*[.)]?\s*/, '').trim();
    const colonIdx = cleaned.indexOf(':');
    if (colonIdx > 0 && colonIdx < 80) {
      return {
        index: idx + 1,
        title: cleaned.slice(0, colonIdx).trim(),
        body: cleaned.slice(colonIdx + 1).trim(),
        raw: cleaned,
      };
    }
    return {
      index: idx + 1,
      body: cleaned,
      raw: cleaned,
    };
  });
}

function parseObjections(raw: string): ObjectionItem[] {
  if (!raw.trim()) return [];
  const parts = raw
    .split('|')
    .map((p) => p.trim().replace(/^\d{1,2}\s*[.)]?\s*/, '').trim())
    .filter(Boolean);

  const items: ObjectionItem[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const objection = parts[i];
    const answer = parts[i + 1] ?? '';
    if (objection) {
      items.push({
        index: items.length + 1,
        objection,
        answer,
      });
    }
  }
  return items;
}

export function parseTrainingCsv(csvText: string): TrainingModelRow[] {
  const records = parseSemicolonCsv(csvText);

  return records
    .filter((rec) => Boolean(rec.DS_MODELLO && rec.DS_MODELLO.trim()))
    .map((rec, index) => {
      const model = rec.DS_MODELLO.trim();
      const idColoreZ = (rec.Id_Colore_Z || '').trim();
      const formattedColor = formatColorCode(idColoreZ);
      const displayLabel = formattedColor ? `${model} ${formattedColor}` : model;

      const availableColorUrls = (rec['Colori disponibili'] || '')
        .split('|')
        .map((u) => normalizeImageUrl(u))
        .filter((u): u is string => Boolean(u));

      const notes: Record<LanguageCode, string> = {
        en: rec.NOTE_DI_STILE_EN || '',
        ru: rec.NOTE_DI_STILE_RU || '',
        ka: rec.NOTE_DI_STILE_KA || '',
        lv: rec.NOTE_DI_STILE_LV || '',
        ua: rec.NOTE_DI_STILE_UA || '',
      };

      const advice: Record<LanguageCode, SalesTip[]> = {
        en: parseSalesAdvice(rec.consigli_EN || ''),
        ru: parseSalesAdvice(rec.consigli_ru || ''),
        ka: parseSalesAdvice(rec.consigli_KA || ''),
        lv: parseSalesAdvice(rec.consigli_LV || ''),
        ua: parseSalesAdvice(rec.consigli_UA || ''),
      };

      const objections: Record<LanguageCode, ObjectionItem[]> = {
        en: parseObjections(rec.Objection_EN || ''),
        ru: parseObjections(rec.Objection_ru || ''),
        ka: parseObjections(rec.Objection_KA || ''),
        lv: parseObjections(rec.Objection_LV || ''),
        ua: parseObjections(rec.Objection_UA || ''),
      };

      const combinations = normalizeAndDeduplicateLooks(
        [
          ...parseBrochureCombinations(rec['Abbinamenti Brochure'] || ''),
          ...parseLookbookCombinations(rec['Abbinamenti Lookbook'] || '', 'lb1'),
          ...parseLookbookCombinations(rec['Abbinamenti Lookbook_2'] || '', 'lb2'),
          ...parseVetrineCombinations(rec['Abbinamenti Vetrine'] || ''),
          ...parseVetrineCombinations(rec['Abbinamenti Vetrine2'] || ''),
        ],
        model,
        formattedColor
      );

      return {
        id: `${model}-${idColoreZ || index}`,
        rowIndex: index + 1,
        model,
        idColoreZ,
        formattedColor,
        displayLabel,
        imageUrl: normalizeImageUrl(rec.Url) || availableColorUrls[0] || '',
        composition: (rec.DS_COMP_MERCEOLOGICA || '').trim(),
        availableColorUrls,
        notes,
        advice,
        objections,
        combinations,
      };
    });
}
