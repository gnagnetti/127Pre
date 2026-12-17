import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Globe, Printer } from 'lucide-react';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode } from '../types/training';

interface HeaderProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  showBack?: boolean;
  onBack?: () => void;
  onPrint?: () => void;
  printing?: boolean;
}

export function Header({
  language,
  onLanguageChange,
  showBack = false,
  onBack,
  onPrint,
  printing = false,
}: HeaderProps) {
  const [langOpen, setLangOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[language];
  const currentLang = LANGUAGE_OPTIONS.find((l) => l.code === language) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="w-full border-b border-[#E6E1D8] bg-[#FAF8F4] no-print">
      <div className="max-w-[1140px] mx-auto px-6 sm:px-10 py-4 flex items-center justify-between gap-4">
        {/* Left: Brand Wordmark + Season Subtitle */}
        <div className="flex items-center gap-5 min-w-0">
          {showBack && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6B655D] hover:text-[#1A1918] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5 px-2.5 -ml-2.5 rounded hover:bg-[#EFEBE2]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.backToSearch}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className={`text-left ${onBack ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <div className="font-serif text-[17px] sm:text-[18px] font-semibold tracking-[0.22em] text-[#1A1918] uppercase whitespace-nowrap leading-none">
              LUISA SPAGNOLI
            </div>
            <div className="text-[11px] sm:text-[12px] text-[#787268] mt-1 tracking-[0.01em] whitespace-nowrap">
              {t.brandSubtitle}
            </div>
          </button>
        </div>

        {/* Right: Optional Print + Language Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          {showBack && onPrint && (
            <button
              type="button"
              onClick={onPrint}
              disabled={printing}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-[12px] font-medium text-[#4D4841] bg-white border border-[#DDD6C8] rounded-full hover:border-[#A28452] hover:text-[#1A1918] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#9B7E4E]" />
              <span>{printing ? t.preparingPdf : t.printSheet}</span>
            </button>
          )}

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#DDD6C8] bg-white text-[13px] font-medium text-[#3B3732] hover:border-[#B5A27F] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
            >
              <Globe className="w-3.5 h-3.5 text-[#9B7E4E]" />
              <span>{currentLang.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#787268] transition-transform duration-150 ${
                  langOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langOpen && (
              <div
                role="listbox"
                aria-label={t.languageAriaLabel}
                className="absolute right-0 mt-2 w-40 bg-white border border-[#E2DDD3] rounded-lg shadow-[0_10px_30px_rgba(26,25,24,0.08)] py-1 z-50"
              >
                {LANGUAGE_OPTIONS.map((option) => {
                  const active = option.code === language;
                  return (
                    <button
                      key={option.code}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onLanguageChange(option.code);
                        setLangOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[13px] flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FAF7F1] text-[#9B7E4E] font-semibold'
                          : 'text-[#3B3732] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <span>{option.label}</span>
                      {active && <span className="text-[11px]">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
