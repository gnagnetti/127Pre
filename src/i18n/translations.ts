import type { LanguageCode } from '../types/training';

export interface UiTranslations {
  languageAriaLabel: string;
  brandSubtitle: string;
  seasonShort: string;
  heroTitle: string;
  heroSubtitle: string;
  selectPlaceholder: string;
  searchPlaceholder: string;
  searchButton: string;
  modelsCountLabel: (count: number) => string;
  noResults: string;
  backToSearch: string;
  printSheet: string;
  preparingPdf: string;
  sheetSubtitle: string;
  idLabel: string;
  compositionLabel: string;
  sectionDescription: string;
  sectionColorVariants: string;
  sectionStyling: string;
  sectionSalesAdvice: string;
  sectionObjections: string;
  answerLabel: string;
  filterAll: string;
  filterBrochure: string;
  filterLookbook: string;
  filterVetrine: string;
  brochureLookTitle: (n: number) => string;
  lookbookLookTitle: (num: string) => string;
  windowLabel: string;
  dollLabel: string;
  totalLookPrefix: string;
  activeBadge: string;
  noDescription: string;
  noAdvice: string;
  noObjections: string;
  noCombinations: string;
  loadingLabel: string;
  errorLabel: string;
  fiberTranslations: Record<string, string>;
}

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'ka', label: 'ქართული' },
  { code: 'lv', label: 'Latviešu' },
  { code: 'ua', label: 'Українська' },
];

export const TRANSLATIONS: Record<LanguageCode, UiTranslations> = {
  en: {
    languageAriaLabel: 'Language',
    brandSubtitle: 'Training Material SS 2027',
    seasonShort: 'SS 2027',
    heroTitle: 'Training Material Spring Summer 2027',
    heroSubtitle:
      'Choose a model to open its full training sheet: description, colours, total looks, sales advice and objection handling.',
    selectPlaceholder: 'Select a model and colour...',
    searchPlaceholder: 'Filter by model or colour code...',
    searchButton: 'SEARCH',
    modelsCountLabel: (count) => `${count} MODELS`,
    noResults: 'No matching models found.',
    backToSearch: 'All Models',
    printSheet: 'Print / PDF',
    preparingPdf: 'Preparing PDF...',
    sheetSubtitle: 'Training Material Spring Summer 2027',
    idLabel: 'ID',
    compositionLabel: 'Composition',
    sectionDescription: 'DESCRIPTION',
    sectionColorVariants: 'COLOUR VARIANTS',
    sectionStyling: 'STYLING & COMBINATIONS',
    sectionSalesAdvice: 'SALES ADVICE',
    sectionObjections: 'OBJECTION HANDLING',
    answerLabel: 'Answer:',
    filterAll: 'All',
    filterBrochure: 'Brochure',
    filterLookbook: 'Lookbook',
    filterVetrine: 'Windows',
    brochureLookTitle: (n) => `Brochure · Total Look ${n}`,
    lookbookLookTitle: (num) => `Lookbook · Look #${num}`,
    windowLabel: 'Window',
    dollLabel: 'Doll',
    totalLookPrefix: 'Total Look',
    activeBadge: 'Selected',
    noDescription: 'Style description is not available for this language.',
    noAdvice: 'No sales advice recorded for this variant.',
    noObjections: 'No objection handling entries recorded for this variant.',
    noCombinations: 'No styling combinations available for this model.',
    loadingLabel: 'Loading training archive...',
    errorLabel: 'Unable to load the training dataset.',
    fiberTranslations: {
      COTONE: 'COTTON',
      ELASTAN: 'ELASTANE',
      POLIAMMIDE: 'POLYAMIDE',
      POLIESTERE: 'POLYESTER',
      VISCOSA: 'VISCOSE',
      SETA: 'SILK',
      LANA: 'WOOL',
      LINO: 'LINEN',
      CASHMERE: 'CASHMERE',
    },
  },
  ru: {
    languageAriaLabel: 'Язык',
    brandSubtitle: 'Учебные материалы Весна-Лето 2027',
    seasonShort: 'Весна-Лето 2027',
    heroTitle: 'Учебные материалы Весна-Лето 2027',
    heroSubtitle:
      'Выберите модель, чтобы открыть полную учебную карту: описание, цветовые варианты, тотал-луки, советы по продажам и работу с возражениями.',
    selectPlaceholder: 'Выберите модель и цвет...',
    searchPlaceholder: 'Поиск по модели или коду цвета...',
    searchButton: 'ПОИСК',
    modelsCountLabel: (count) => `${count} МОДЕЛЕЙ`,
    noResults: 'Модели не найдены.',
    backToSearch: 'Все модели',
    printSheet: 'Печать / PDF',
    preparingPdf: 'Подготовка PDF...',
    sheetSubtitle: 'Учебные материалы Весна-Лето 2027',
    idLabel: 'ID',
    compositionLabel: 'Состав',
    sectionDescription: 'ОПИСАНИЕ',
    sectionColorVariants: 'ВАРИАНТЫ ЦВЕТА',
    sectionStyling: 'СТАЙЛИНГ И СОЧЕТАНИЯ',
    sectionSalesAdvice: 'СОВЕТЫ ПО ПРОДАЖАМ',
    sectionObjections: 'УПРАВЛЕНИЕ ВОЗРАЖЕНИЯМИ',
    answerLabel: 'Ответ:',
    filterAll: 'Все',
    filterBrochure: 'Брошюра',
    filterLookbook: 'Лукбук',
    filterVetrine: 'Витрины',
    brochureLookTitle: (n) => `Брошюра · Total Look ${n}`,
    lookbookLookTitle: (num) => `Лукбук · Образ #${num}`,
    windowLabel: 'Витрина',
    dollLabel: 'Манекен',
    totalLookPrefix: 'Total Look',
    activeBadge: 'Выбрано',
    noDescription: 'Описание стиля для этого языка отсутствует.',
    noAdvice: 'Советы по продажам для данного варианта отсутствуют.',
    noObjections: 'Возражения для данного варианта отсутствуют.',
    noCombinations: 'Сочетания для данной модели отсутствуют.',
    loadingLabel: 'Загрузка учебных материалов...',
    errorLabel: 'Не удалось загрузить базу моделей.',
    fiberTranslations: {
      COTONE: 'ХЛОПОК',
      ELASTAN: 'ЭЛАСТАН',
      POLIAMMIDE: 'ПОЛИАМИД',
      POLIESTERE: 'ПОЛИЭСТЕР',
      VISCOSA: 'ВИСКОЗА',
      SETA: 'ШЁЛК',
      LANA: 'ШЕРСТЬ',
      LINO: 'ЛЁН',
      CASHMERE: 'КАШЕМИР',
    },
  },
  ka: {
    languageAriaLabel: 'ენა',
    brandSubtitle: 'სასწავლო მასალები გაზაფხული-ზაფხული 2027',
    seasonShort: 'გაზაფხული-ზაფხული 2027',
    heroTitle: 'სასწავლო მასალები გაზაფხული-ზაფხული 2027',
    heroSubtitle:
      'აირჩიეთ მოდელი სრული სასწავლო ბარათის გასახსნელად: აღწერა, ფერების ვარიანტები, სრული ლუქები, გაყიდვების რჩევები და წინააღმდეგობების მართვა.',
    selectPlaceholder: 'აირჩიეთ მოდელი და ფერი...',
    searchPlaceholder: 'ძიება მოდელით ან ფერის კოდით...',
    searchButton: 'ძიება',
    modelsCountLabel: (count) => `${count} მოდელი`,
    noResults: 'მოდელები ვერ მოიძებნა.',
    backToSearch: 'ყველა მოდელი',
    printSheet: 'ბეჭდვა / PDF',
    preparingPdf: 'PDF მზადდება...',
    sheetSubtitle: 'სასწავლო მასალები გაზაფხული-ზაფხული 2027',
    idLabel: 'ID',
    compositionLabel: 'შემადგენლობა',
    sectionDescription: 'აღწერა',
    sectionColorVariants: 'ფერების ვარიანტები',
    sectionStyling: 'სტაილინგი და შეხამება',
    sectionSalesAdvice: 'გაყიდვების რჩევები',
    sectionObjections: 'წინააღმდეგობების მართვა',
    answerLabel: 'პასუხი:',
    filterAll: 'ყველა',
    filterBrochure: 'ბროშურა',
    filterLookbook: 'ლუქბუქი',
    filterVetrine: 'ვიტრინები',
    brochureLookTitle: (n) => `ბროშურა · Total Look ${n}`,
    lookbookLookTitle: (num) => `ლუქბუქი · ლუქი #${num}`,
    windowLabel: 'ვიტრინა',
    dollLabel: 'მანეკენი',
    totalLookPrefix: 'Total Look',
    activeBadge: 'არჩეული',
    noDescription: 'აღწერა ამ ენაზე ხელმისაწვდომი არ არის.',
    noAdvice: 'გაყიდვების რჩევები არ არის დამატებული.',
    noObjections: 'წინააღმდეგობების მართვა არ არის დამატებული.',
    noCombinations: 'შეხამებები არ არის ხელმისაწვდომი.',
    loadingLabel: 'მონაცემების ჩატვირთვა...',
    errorLabel: 'მონაცემების ჩატვირთვა ვერ მოხერხდა.',
    fiberTranslations: {
      COTONE: 'ბამბა',
      ELASTAN: 'ელასტანი',
      POLIAMMIDE: 'პოლიამიდი',
      POLIESTERE: 'პოლიესტერი',
      VISCOSA: 'ვისკოზა',
      SETA: 'აბრეშუმი',
      LANA: 'მატყლი',
      LINO: 'სელი',
      CASHMERE: 'ქაშმირი',
    },
  },
  lv: {
    languageAriaLabel: 'Valoda',
    brandSubtitle: 'Mācību materiāli Pavasaris–Vasara 2027',
    seasonShort: 'Pavasaris–Vasara 2027',
    heroTitle: 'Mācību materiāli Pavasaris–Vasara 2027',
    heroSubtitle:
      'Izvēlieties modeli, lai atvērtu tā pilno mācību lapu: apraksts, krāsu varianti, koptēli, pārdošanas padomi un iebildumu pārvarēšana.',
    selectPlaceholder: 'Izvēlieties modeli un krāsu...',
    searchPlaceholder: 'Meklēt pēc modeļa vai krāsas koda...',
    searchButton: 'MEKLĒT',
    modelsCountLabel: (count) => `${count} MODEĻI`,
    noResults: 'Atbilstoši modeļi nav atrasti.',
    backToSearch: 'Visi modeļi',
    printSheet: 'Drukāt / PDF',
    preparingPdf: 'Sagatavo PDF...',
    sheetSubtitle: 'Mācību materiāli Pavasaris–Vasara 2027',
    idLabel: 'ID',
    compositionLabel: 'Sastāvs',
    sectionDescription: 'APRAKSTS',
    sectionColorVariants: 'KRĀSU VARIANTI',
    sectionStyling: 'STILS UN KOMBINĀCIJAS',
    sectionSalesAdvice: 'PĀRDOŠANAS PADOMI',
    sectionObjections: 'IEBILDUMU PĀRVARĒŠANA',
    answerLabel: 'Atbilde:',
    filterAll: 'Visi',
    filterBrochure: 'Brošūra',
    filterLookbook: 'Lookbook',
    filterVetrine: 'Skatlogi',
    brochureLookTitle: (n) => `Brošūra · Total Look ${n}`,
    lookbookLookTitle: (num) => `Lookbook · Tēls #${num}`,
    windowLabel: 'Skatlogs',
    dollLabel: 'Manekens',
    totalLookPrefix: 'Total Look',
    activeBadge: 'Izvēlēts',
    noDescription: 'Apraksts šajā valodā nav pieejams.',
    noAdvice: 'Pārdošanas padomi šim variantam nav pieejami.',
    noObjections: 'Iebildumu apstrādes ieraksti nav pieejami.',
    noCombinations: 'Kombinācijas šim modelim nav pieejamas.',
    loadingLabel: 'Ielādē mācību materiālus...',
    errorLabel: 'Neizdevās ielādēt modeļu datus.',
    fiberTranslations: {
      COTONE: 'KOKVILNA',
      ELASTAN: 'ELASTĀNS',
      POLIAMMIDE: 'POLIAMĪDS',
      POLIESTERE: 'POLIESTERIS',
      VISCOSA: 'VISKOZE',
      SETA: 'ZĪDS',
      LANA: 'VILNA',
      LINO: 'LINS',
      CASHMERE: 'KAŠMIRS',
    },
  },
  ua: {
    languageAriaLabel: 'Мова',
    brandSubtitle: 'Навчальні матеріали Весна-Літо 2027',
    seasonShort: 'Весна-Літо 2027',
    heroTitle: 'Навчальні матеріали Весна-Літо 2027',
    heroSubtitle:
      'Оберіть модель, щоб відкрити повну навчальну картку: опис, варіанти кольору, тотал-луки, поради з продажу та роботу із запереченнями.',
    selectPlaceholder: 'Оберіть модель та колір...',
    searchPlaceholder: 'Пошук за моделлю або кодом кольору...',
    searchButton: 'ПОШУК',
    modelsCountLabel: (count) => `${count} МОДЕЛЕЙ`,
    noResults: 'Моделі не знайдено.',
    backToSearch: 'Усі моделі',
    printSheet: 'Друк / PDF',
    preparingPdf: 'Підготовка PDF...',
    sheetSubtitle: 'Навчальні матеріали Весна-Літо 2027',
    idLabel: 'ID',
    compositionLabel: 'Склад',
    sectionDescription: 'ОПИС',
    sectionColorVariants: 'ВАРІАНТИ КОЛЬОРУ',
    sectionStyling: 'СТАЙЛІНГ ТА ПОЄДНАННЯ',
    sectionSalesAdvice: 'ПОРАДИ З ПРОДАЖУ',
    sectionObjections: 'РОБОТА ІЗ ЗАПЕРЕЧЕННЯМИ',
    answerLabel: 'Відповідь:',
    filterAll: 'Усі',
    filterBrochure: 'Брошура',
    filterLookbook: 'Лукбук',
    filterVetrine: 'Вітрини',
    brochureLookTitle: (n) => `Брошура · Total Look ${n}`,
    lookbookLookTitle: (num) => `Лукбук · Образ #${num}`,
    windowLabel: 'Вітрина',
    dollLabel: 'Манекен',
    totalLookPrefix: 'Total Look',
    activeBadge: 'Обрано',
    noDescription: 'Опис стилю для цієї мови відсутній.',
    noAdvice: 'Поради з продажу для цього варіанта відсутні.',
    noObjections: 'Робота із запереченнями для цього варіанта відсутня.',
    noCombinations: 'Поєднання для цієї моделі відсутні.',
    loadingLabel: 'Завантаження навчальних матеріалів...',
    errorLabel: 'Не вдалося завантажити базу моделей.',
    fiberTranslations: {
      COTONE: 'БАВОВНА',
      ELASTAN: 'ЕЛАСТАН',
      POLIAMMIDE: 'ПОЛІАМІД',
      POLIESTERE: 'ПОЛІЕСТЕР',
      VISCOSA: 'ВІСКОЗА',
      SETA: 'ШОВК',
      LANA: 'ВОВНА',
      LINO: 'ЛЬОН',
      CASHMERE: 'КАШЕМІР',
    },
  },
};
