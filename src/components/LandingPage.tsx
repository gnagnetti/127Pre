import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode, TrainingModelRow } from '../types/training';

interface LandingPageProps {
  models: TrainingModelRow[];
  language: LanguageCode;
  selectedId: string;
  onSelectModel: (id: string) => void;
  onOpenSheet: (id: string) => void;
}

export function LandingPage({
  models,
  language,
  selectedId,
  onSelectModel,
  onOpenSheet,
}: LandingPageProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const filterInputRef = useRef<HTMLInputElement>(null);

  const t = TRANSLATIONS[language];

  const selectedModel = useMemo(
    () => models.find((m) => m.id === selectedId) ?? models[0] ?? null,
    [models, selectedId]
  );

  const filteredModels = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return models;
    return models.filter(
      (m) =>
        m.displayLabel.toLowerCase().includes(q) ||
        m.model.toLowerCase().includes(q) ||
        m.formattedColor.toLowerCase().includes(q) ||
        m.idColoreZ.toLowerCase().includes(q)
    );
  }, [models, filterQuery]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (dropdownOpen) {
      const timer = setTimeout(() => {
        filterInputRef.current?.focus();
      }, 20);
      return () => clearTimeout(timer);
    } else {
      setFilterQuery('');
    }
  }, [dropdownOpen]);

  const handleChooseOption = (model: TrainingModelRow) => {
    onSelectModel(model.id);
    setDropdownOpen(false);
    onOpenSheet(model.id);
  };

  const handleSearchClick = () => {
    if (selectedModel) {
      onOpenSheet(selectedModel.id);
    }
  };

  return (
    <main className="max-w-[840px] mx-auto px-6 sm:px-10 pt-12 sm:pt-16 pb-20">
      {/* Editorial Hero Heading */}
      <div className="mb-9">
        <h1 className="font-serif text-[34px] sm:text-[42px] font-semibold leading-[1.15] tracking-[-0.01em] text-[#1A1918]">
          {t.heroTitle}
        </h1>
        <div className="w-14 h-[1.5px] bg-[#9B7E4E] mt-4 mb-6" />
        <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#5B564F] max-w-[660px]">
          {t.heroSubtitle}
        </p>
      </div>

      {/* Centered Selector Card */}
      <div className="bg-white border border-[#E6E1D8] shadow-[0_6px_26px_rgba(26,25,24,0.045)] p-5 sm:p-6">
        {/* Model + 3x4-digit Colour Variant Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            role="combobox"
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-white border border-[#DFDBD2] rounded-[4px] text-left text-[15px] text-[#1A1918] hover:border-[#B5A27F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A28452]/40 transition-colors cursor-pointer"
          >
            <span className="truncate flex items-center gap-2.5">
              {selectedModel ? (
                <>
                  <span className="font-medium tracking-[0.01em]">{selectedModel.model}</span>
                  {selectedModel.formattedColor && (
                    <span className="font-mono text-[14px] tabular-nums text-[#6B655D]">
                      {selectedModel.formattedColor}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[#8C857B]">{t.selectPlaceholder}</span>
              )}
            </span>
            <ChevronsUpDown className="w-4 h-4 text-[#7A746B] shrink-0" />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#DFDBD2] rounded-[4px] shadow-[0_14px_34px_rgba(26,25,24,0.1)] z-40 overflow-hidden">
              {/* Quick Filter Input */}
              <div className="p-2 border-b border-[#EFECE6] bg-[#FAF8F4]">
                <input
                  ref={filterInputRef}
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && filteredModels.length > 0) {
                      e.preventDefault();
                      handleChooseOption(filteredModels[0]);
                    } else if (e.key === 'Escape') {
                      setDropdownOpen(false);
                    }
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#E2DDD3] rounded-[3px] text-[#1A1918] placeholder:text-[#999288] focus:outline-none focus:border-[#A28452]"
                />
              </div>

              <ul
                role="listbox"
                className="max-h-72 overflow-y-auto py-1 divide-y divide-[#F5F2EC]"
              >
                {filteredModels.length === 0 ? (
                  <li className="px-4 py-3 text-[13px] text-[#7A746B]">{t.noResults}</li>
                ) : (
                  filteredModels.map((item) => {
                    const isSelected = selectedModel?.id === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => handleChooseOption(item)}
                          className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#FAF6EE] text-[#1A1918]'
                              : 'text-[#2D2A26] hover:bg-[#FAF8F4]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-[14px] font-medium tracking-[0.02em] truncate">
                              {item.model}
                            </span>
                            {item.formattedColor && (
                              <span className="font-mono text-[13px] tabular-nums text-[#7C6A4A] whitespace-nowrap">
                                {item.formattedColor}
                              </span>
                            )}
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-[#9B7E4E] shrink-0" />}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Search CTA Button */}
        <button
          type="button"
          onClick={handleSearchClick}
          disabled={!selectedModel}
          className="w-full mt-3.5 bg-[#A28452] hover:bg-[#8E7244] active:bg-[#7D633A] disabled:opacity-50 text-white py-3.5 px-6 rounded-[4px] flex items-center justify-center gap-2.5 text-[12px] font-semibold tracking-[0.2em] uppercase transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>{t.searchButton}</span>
        </button>

        {/* Model Count */}
        <div className="mt-5 text-center text-[11px] font-medium tracking-[0.22em] uppercase text-[#7A746B] tabular-nums">
          {t.modelsCountLabel(models.length)}
        </div>
      </div>
    </main>
  );
}
