import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { TRANSLATIONS, translateComposition } from '../i18n/translations';
import type {
  ColorVariant,
  CombinationLook,
  LanguageCode,
  TrainingModelRow,
} from '../types/training';
import { GarmentImage } from './GarmentImage';

interface TrainingSheetProps {
  model: TrainingModelRow;
  allModels: TrainingModelRow[];
  language: LanguageCode;
  onSelectModel: (id: string) => void;
}

type LookFilter = 'all' | 'brochure' | 'lookbook' | 'vetrine';

export function TrainingSheet({
  model,
  allModels,
  language,
  onSelectModel,
}: TrainingSheetProps) {
  const [lookFilter, setLookFilter] = useState<LookFilter>('all');
  const t = TRANSLATIONS[language];

  // Sibling rows of the same garment model (e.g., ABAISSE 0221 & ABAISSE 1189)
  const siblingRows = useMemo(
    () => allModels.filter((m) => m.model.toUpperCase() === model.model.toUpperCase()),
    [allModels, model.model]
  );

  // Build color variant cards from sibling rows + any extra URLs in Colori disponibili
  const colorVariants = useMemo<ColorVariant[]>(() => {
    const variants: ColorVariant[] = siblingRows.map((row) => ({
      idColoreZ: row.idColoreZ,
      formattedColor: row.formattedColor,
      displayLabel: row.displayLabel,
      imageUrl: row.imageUrl,
      rowIndex: row.rowIndex,
    }));

    const existingUrls = new Set(variants.map((v) => v.imageUrl));
    model.availableColorUrls.forEach((url, idx) => {
      if (!existingUrls.has(url)) {
        variants.push({
          idColoreZ: `extra-${idx}`,
          formattedColor: '',
          displayLabel: `${model.model} · #${variants.length + 1}`,
          imageUrl: url,
        });
      }
    });

    return variants;
  }, [siblingRows, model.availableColorUrls, model.model]);

  // Description fallback to English if chosen language is empty
  const descriptionText = useMemo(() => {
    return (
      model.notes[language]?.trim() ||
      model.notes.en?.trim() ||
      siblingRows.find((r) => r.notes[language]?.trim())?.notes[language] ||
      ''
    );
  }, [model, language, siblingRows]);

  // Sales advice with sibling fallback if variant row omitted advice
  const salesAdvice = useMemo(() => {
    const own = model.advice[language];
    if (own && own.length > 0) return own;
    const siblingLang = siblingRows.find((r) => r.advice[language]?.length > 0)?.advice[language];
    if (siblingLang && siblingLang.length > 0) return siblingLang;
    return model.advice.en?.length > 0
      ? model.advice.en
      : siblingRows.find((r) => r.advice.en?.length > 0)?.advice.en ?? [];
  }, [model, language, siblingRows]);

  // Objections with sibling fallback
  const objections = useMemo(() => {
    const own = model.objections[language];
    if (own && own.length > 0) return own;
    const siblingLang = siblingRows.find((r) => r.objections[language]?.length > 0)?.objections[
      language
    ];
    if (siblingLang && siblingLang.length > 0) return siblingLang;
    return model.objections.en?.length > 0
      ? model.objections.en
      : siblingRows.find((r) => r.objections.en?.length > 0)?.objections.en ?? [];
  }, [model, language, siblingRows]);

  // Exclude any styling block that references an unselected colour variant of the active model,
  // and ensure blocks for a colour-specific sheet feature the selected model + colour variant.
  const relevantCombinations = useMemo<CombinationLook[]>(() => {
    const activeModelUpper = model.model.trim().toUpperCase();
    const activeColor = model.formattedColor.trim();

    return model.combinations.filter((look) => {
      const matchingModelItems = look.items.filter(
        (item) =>
          item.model.replace(/\s*\([^)]*\)/g, '').trim().toUpperCase() === activeModelUpper
      );

      if (matchingModelItems.length === 0) {
        return !activeColor;
      }

      if (!activeColor) {
        return true;
      }

      const hasSelectedVariant = matchingModelItems.some(
        (item) => item.formattedColor === activeColor
      );
      const hasUnselectedVariant = matchingModelItems.some(
        (item) => item.formattedColor !== activeColor
      );

      return hasSelectedVariant && !hasUnselectedVariant;
    });
  }, [model.combinations, model.model, model.formattedColor]);

  const countsBySource = useMemo(() => {
    return {
      all: relevantCombinations.length,
      brochure: relevantCombinations.filter((c) => c.source === 'brochure').length,
      lookbook: relevantCombinations.filter((c) => c.source === 'lookbook').length,
      vetrine: relevantCombinations.filter((c) => c.source === 'vetrine').length,
    };
  }, [relevantCombinations]);

  const filteredCombinations = useMemo<CombinationLook[]>(() => {
    if (lookFilter === 'all') return relevantCombinations;
    return relevantCombinations.filter((c) => c.source === lookFilter);
  }, [relevantCombinations, lookFilter]);

  const findLinkedModelId = (itemModel: string, formattedColor: string): string | null => {
    const cleanItemModel = itemModel.replace(/\s*\([^)]*\)/g, '').trim().toUpperCase();
    const exactMatch = allModels.find(
      (m) =>
        m.model.toUpperCase() === cleanItemModel &&
        (!formattedColor || m.formattedColor === formattedColor)
    );
    if (exactMatch) return exactMatch.id;
    const modelOnly = allModels.find((m) => m.model.toUpperCase() === cleanItemModel);
    return modelOnly ? modelOnly.id : null;
  };

  const translatedComposition = useMemo(
    () => translateComposition(model.composition, t.fiberTranslations),
    [model.composition, t.fiberTranslations]
  );

  const formatLookTitle = (look: CombinationLook) => {
    if (look.source === 'brochure') {
      const numMatch = look.title.match(/(\d+)$/);
      return t.brochureLookTitle(numMatch ? Number(numMatch[1]) : 1);
    }
    if (look.source === 'lookbook') {
      const numMatch = look.title.match(/#(\d+)/);
      return t.lookbookLookTitle(numMatch ? numMatch[1] : '1');
    }
    if (look.source === 'vetrine') {
      return look.title
        .replace(/\bWindow\b/gi, t.windowLabel)
        .replace(/\bDoll\b/gi, t.dollLabel);
    }
    return look.title;
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-8 pt-6 pb-20">
      {/* Quick Model Switcher & Section Nav Toolbar */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="relative w-full sm:w-72">
          <select
            aria-label={t.selectPlaceholder}
            value={model.id}
            onChange={(e) => {
              setLookFilter('all');
              onSelectModel(e.target.value);
            }}
            className="w-full appearance-none bg-white border border-[#DFDBD2] rounded-[4px] pl-3.5 pr-9 py-2 text-[13px] font-medium text-[#1A1918] focus:outline-none focus:border-[#A28452] cursor-pointer"
          >
            {allModels.map((item) => (
              <option key={item.id} value={item.id}>
                {item.displayLabel}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#787268] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
        </div>

        <nav className="flex flex-wrap items-center gap-4 text-[12px] font-medium text-[#6B655D]">
          <a href="#sec-description" className="hover:text-[#9B7E4E] transition-colors whitespace-nowrap">
            {t.sectionDescription}
          </a>
          {translatedComposition && (
            <a href="#sec-composition" className="hover:text-[#9B7E4E] transition-colors whitespace-nowrap">
              {t.sectionComposition}
            </a>
          )}
          <a href="#sec-colours" className="hover:text-[#9B7E4E] transition-colors whitespace-nowrap">
            {t.sectionColorVariants}
          </a>
          <a href="#sec-styling" className="hover:text-[#9B7E4E] transition-colors whitespace-nowrap">
            {t.sectionStyling}
          </a>
          <a href="#sec-advice" className="hover:text-[#9B7E4E] transition-colors whitespace-nowrap">
            {t.sectionSalesAdvice}
          </a>
          <a href="#sec-objections" className="hover:text-[#9B7E4E] transition-colors whitespace-nowrap">
            {t.sectionObjections}
          </a>
        </nav>
      </div>

      {/* Main Editorial Sheet (Modeled after Caprese-B PDF) */}
      <article
        data-print-sheet
        className="bg-white border border-[#E5E1D8] shadow-[0_6px_30px_rgba(26,25,24,0.04)] px-6 sm:px-14 py-10 sm:py-12"
      >
        {/* PDF Page 1 Masthead */}
        <div className="mb-7">
          <div className="text-[14px] sm:text-[15px] font-semibold tracking-[0.22em] text-[#1A1918] uppercase">
            LUISA SPAGNOLI
          </div>
          <div className="text-[12px] text-[#787268] mt-1">{t.sheetSubtitle}</div>

          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-serif text-[32px] sm:text-[40px] font-semibold text-[#1A1918] leading-[1.1] tracking-[-0.01em] flex flex-wrap items-baseline gap-x-3">
              <span>{model.model}</span>
              {model.formattedColor && (
                <span className="font-mono text-[24px] sm:text-[28px] font-normal tabular-nums text-[#4D4841]">
                  {model.formattedColor}
                </span>
              )}
            </h1>

            <div className="flex items-center gap-3 text-[12px] font-medium text-[#9B7E4E] tabular-nums">
              <span>
                {t.idLabel} #{model.rowIndex}
              </span>
            </div>
          </div>
        </div>

        {/* Hero Product Image Frame */}
        <div className="border border-[#E5E1D8] bg-white p-6 sm:p-10 mb-10 flex items-center justify-center">
          <GarmentImage
            src={model.imageUrl}
            alt={model.displayLabel}
            label={model.model}
            code={model.formattedColor}
            eager
            printRole="hero"
            className="w-full h-[280px] sm:h-[380px] flex items-center justify-center"
            imgClassName="max-h-full max-w-full object-contain mx-auto"
          />
        </div>

        {/* Section 1: Description */}
        <section id="sec-description" className="mb-10 scroll-mt-6">
          <h2 className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#9B7E4E]">
            {t.sectionDescription}
          </h2>
          <div className="w-12 h-[1.5px] bg-[#9B7E4E] mt-2 mb-4" />
          <p className="text-[15px] leading-[1.7] text-[#2D2A26] max-w-[74ch]">
            {descriptionText || t.noDescription}
          </p>
        </section>

        {/* Section 2: Composition */}
        {translatedComposition && (
          <section id="sec-composition" className="mb-10 scroll-mt-6 print-break-inside-avoid">
            <h2 className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#9B7E4E]">
              {t.sectionComposition}
            </h2>
            <div className="w-12 h-[1.5px] bg-[#9B7E4E] mt-2 mb-4" />
            <p className="text-[15px] leading-[1.7] text-[#2D2A26] tabular-nums">
              {translatedComposition}
            </p>
          </section>
        )}

        {/* Section 3: Colour Variants */}
        <section id="sec-colours" className="mb-4 scroll-mt-6 print-break-inside-avoid">
          <h2 className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#9B7E4E]">
            {t.sectionColorVariants}
          </h2>
          <div className="w-12 h-[1.5px] bg-[#9B7E4E] mt-2 mb-5" />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {colorVariants.map((variant, idx) => {
              const targetRow = siblingRows.find((r) => r.idColoreZ === variant.idColoreZ);
              const isCurrent = variant.idColoreZ === model.idColoreZ;

              return (
                <div key={`${variant.idColoreZ}-${idx}`} className="group">
                  <button
                    type="button"
                    disabled={!targetRow || isCurrent}
                    onClick={() => {
                      if (targetRow && !isCurrent) {
                        setLookFilter('all');
                        onSelectModel(targetRow.id);
                      }
                    }}
                    className={`w-full text-left border bg-white p-3 transition-colors ${
                      isCurrent
                        ? 'border-[#9B7E4E] ring-1 ring-[#9B7E4E]/30'
                        : targetRow
                        ? 'border-[#E6E1D8] hover:border-[#9B7E4E] cursor-pointer'
                        : 'border-[#E6E1D8]'
                    }`}
                  >
                    <GarmentImage
                      src={variant.imageUrl}
                      alt={variant.displayLabel}
                      label={model.model}
                      code={variant.formattedColor}
                      className="w-full aspect-[4/4.3] flex items-center justify-center"
                      imgClassName="max-h-full max-w-full object-contain mx-auto"
                    />
                  </button>
                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <span className="text-[12px] font-medium text-[#2D2A26] tabular-nums">
                      {variant.formattedColor
                        ? `${model.model} (${variant.formattedColor})`
                        : variant.displayLabel}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] uppercase tracking-wider text-[#9B7E4E] font-medium">
                        {t.activeBadge}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* PDF Page 2: Styling & Combinations */}
        <section
          id="sec-styling"
          className="border-t border-[#ECE7DD] pt-10 mt-12 scroll-mt-6 print-page-break"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#9B7E4E]">
                {t.sectionStyling}
              </h2>
              <div className="w-12 h-[1.5px] bg-[#9B7E4E] mt-2" />
            </div>

            {relevantCombinations.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF8F4] border border-[#E6E1D8] rounded-[4px] no-print">
                <button
                  type="button"
                  onClick={() => setLookFilter('all')}
                  className={`px-3 py-1 text-[11px] font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                    lookFilter === 'all'
                      ? 'bg-white text-[#1A1918] shadow-xs'
                      : 'text-[#6B655D] hover:text-[#1A1918]'
                  }`}
                >
                  {t.filterAll} ({countsBySource.all})
                </button>
                {countsBySource.brochure > 0 && (
                  <button
                    type="button"
                    onClick={() => setLookFilter('brochure')}
                    className={`px-3 py-1 text-[11px] font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                      lookFilter === 'brochure'
                        ? 'bg-white text-[#1A1918] shadow-xs'
                        : 'text-[#6B655D] hover:text-[#1A1918]'
                    }`}
                  >
                    {t.filterBrochure} ({countsBySource.brochure})
                  </button>
                )}
                {countsBySource.lookbook > 0 && (
                  <button
                    type="button"
                    onClick={() => setLookFilter('lookbook')}
                    className={`px-3 py-1 text-[11px] font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                      lookFilter === 'lookbook'
                        ? 'bg-white text-[#1A1918] shadow-xs'
                        : 'text-[#6B655D] hover:text-[#1A1918]'
                    }`}
                  >
                    {t.filterLookbook} ({countsBySource.lookbook})
                  </button>
                )}
                {countsBySource.vetrine > 0 && (
                  <button
                    type="button"
                    onClick={() => setLookFilter('vetrine')}
                    className={`px-3 py-1 text-[11px] font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                      lookFilter === 'vetrine'
                        ? 'bg-white text-[#1A1918] shadow-xs'
                        : 'text-[#6B655D] hover:text-[#1A1918]'
                    }`}
                  >
                    {t.filterVetrine} ({countsBySource.vetrine})
                  </button>
                )}
              </div>
            )}
          </div>

          {filteredCombinations.length === 0 ? (
            <p className="text-[14px] text-[#787268]">{t.noCombinations}</p>
          ) : (
            <div className="space-y-6">
              {filteredCombinations.map((look) => (
                <div
                  key={look.id}
                  className="bg-[#FAF9F6] border border-[#E6E1D8] rounded-[4px] p-5 sm:p-6 print-break-inside-avoid"
                >
                  <div className="text-[14px] font-semibold text-[#1A1918]">
                    {formatLookTitle(look)}
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#5B564F] mt-1 mb-5 tabular-nums">
                    {look.items.map((item) => item.displayLabel).join(', ')}.
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {look.items.map((item, idx) => {
                      const isCurrentGarment =
                        item.model.toUpperCase() === model.model.toUpperCase() &&
                        (!item.formattedColor || item.formattedColor === model.formattedColor);
                      const linkedId = !isCurrentGarment
                        ? findLinkedModelId(item.model, item.formattedColor)
                        : null;

                      return (
                        <div key={`${look.id}-${item.displayLabel}-${idx}`} className="flex flex-col">
                          <div
                            onClick={() => {
                              if (linkedId) {
                                setLookFilter('all');
                                onSelectModel(linkedId);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }
                            }}
                            className={`border bg-white p-2.5 aspect-[4/4.6] flex items-center justify-center transition-colors ${
                              isCurrentGarment
                                ? 'border-[#9B7E4E]'
                                : linkedId
                                ? 'border-[#E6E1D8] hover:border-[#9B7E4E] cursor-pointer'
                                : 'border-[#E6E1D8]'
                            }`}
                          >
                            <GarmentImage
                              src={item.imageUrl}
                              alt={item.displayLabel}
                              label={item.model}
                              code={item.formattedColor}
                              className="w-full h-full flex items-center justify-center"
                              imgClassName="max-h-full max-w-full object-contain mx-auto"
                            />
                          </div>
                          <div className="mt-2 text-[11px] font-medium text-[#3B3732] leading-snug tabular-nums">
                            {item.displayLabel}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* PDF Page 3: Sales Advice & Objection Handling */}
        <section
          id="sec-advice"
          className="border-t border-[#ECE7DD] pt-10 mt-12 scroll-mt-6 print-page-break"
        >
          <h2 className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#9B7E4E]">
            {t.sectionSalesAdvice}
          </h2>
          <div className="w-12 h-[1.5px] bg-[#9B7E4E] mt-2 mb-5" />

          {salesAdvice.length === 0 ? (
            <p className="text-[14px] text-[#787268]">{t.noAdvice}</p>
          ) : (
            <ol className="space-y-4 max-w-[76ch]">
              {salesAdvice.map((tip) => (
                <li
                  key={tip.index}
                  className="text-[14.5px] leading-[1.68] text-[#2D2A26] flex gap-2.5"
                >
                  <span className="font-semibold text-[#9B7E4E] tabular-nums shrink-0">
                    {tip.index}.
                  </span>
                  <span>
                    {tip.title ? (
                      <>
                        <strong className="font-semibold text-[#1A1918]">{tip.title}:</strong>{' '}
                        {tip.body}
                      </>
                    ) : (
                      tip.body
                    )}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section id="sec-objections" className="mt-10 scroll-mt-6 print-break-inside-avoid">
          <h2 className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#9B7E4E]">
            {t.sectionObjections}
          </h2>
          <div className="w-12 h-[1.5px] bg-[#9B7E4E] mt-2 mb-5" />

          {objections.length === 0 ? (
            <p className="text-[14px] text-[#787268]">{t.noObjections}</p>
          ) : (
            <ol className="space-y-5 max-w-[76ch]">
              {objections.map((item) => (
                <li key={item.index} className="text-[14.5px] leading-[1.65]">
                  <div className="font-medium text-[#1A1918] flex gap-2.5">
                    <span className="text-[#9B7E4E] tabular-nums shrink-0">{item.index}.</span>
                    <span>{item.objection}</span>
                  </div>
                  {item.answer && (
                    <div className="pl-6 mt-1.5 text-[14px] text-[#4A463F]">
                      <span className="font-medium text-[#1A1918] mr-1.5">{t.answerLabel}</span>
                      <span>{item.answer}</span>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Sheet Footer */}
        <footer className="mt-14 pt-5 border-t border-[#EFECE6] flex items-center justify-between text-[11px] text-[#8C857B] tabular-nums">
          <span>LUISA SPAGNOLI · {t.seasonShort}</span>
          <span>{model.displayLabel}</span>
        </footer>
      </article>
    </div>
  );
}
