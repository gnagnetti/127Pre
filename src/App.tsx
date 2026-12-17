import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { TrainingSheet } from './components/TrainingSheet';
import { TRANSLATIONS } from './i18n/translations';
import type { LanguageCode, TrainingModelRow } from './types/training';
import { parseTrainingRecords, type RawTrainingRecord } from './utils/csvParser';
import { printLowQualityPdf } from './utils/lowResPrint';

const DATASET_PATH = '/assets/training_records.json';

export default function App() {
  const [models, setModels] = useState<TrainingModelRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [selectedId, setSelectedId] = useState<string>('');
  const [activeSheetId, setActiveSheetId] = useState<string | null>(null);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadDataset() {
      try {
        setLoading(true);
        const res = await fetch(DATASET_PATH);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const records = (await res.json()) as RawTrainingRecord[];
        const parsed = parseTrainingRecords(records);
        if (!cancelled) {
          setModels(parsed);
          if (parsed.length > 0) {
            setSelectedId(parsed[0].id);
          }
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load CSV');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDataset();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeModel = useMemo(
    () => models.find((m) => m.id === activeSheetId) ?? null,
    [models, activeSheetId]
  );

  const t = TRANSLATIONS[language];

  const handleOpenSheet = (id: string) => {
    setSelectedId(id);
    setActiveSheetId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToLanding = () => {
    setActiveSheetId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrintLowQuality = async () => {
    if (printing) return;
    setPrinting(true);
    try {
      await printLowQualityPdf();
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1A1918]">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        showBack={Boolean(activeModel)}
        onBack={activeModel ? handleBackToLanding : undefined}
        onPrint={activeModel ? handlePrintLowQuality : undefined}
        printing={printing}
      />

      {loading ? (
        <div className="max-w-[840px] mx-auto px-6 py-24 text-center text-[14px] text-[#787268]">
          {t.loadingLabel}
        </div>
      ) : error ? (
        <div className="max-w-[840px] mx-auto px-6 py-24 text-center">
          <p className="text-[15px] text-[#8B3A2B] font-medium">{t.errorLabel}</p>
          <p className="text-[13px] text-[#787268] mt-1">{error}</p>
        </div>
      ) : activeModel ? (
        <TrainingSheet
          model={activeModel}
          allModels={models}
          language={language}
          onSelectModel={handleOpenSheet}
        />
      ) : (
        <LandingPage
          models={models}
          language={language}
          selectedId={selectedId}
          onSelectModel={setSelectedId}
          onOpenSheet={handleOpenSheet}
        />
      )}
    </div>
  );
}
