export type CaseId = 'vulkan-8' | 'severny-kod' | 'marshrut-108' | 'kronos-lab';

export interface CaseMetric {
  value: string;
  label: string;
}

export interface CaseStudy {
  id: CaseId;
  index: string;
  title: string;
  category: string;
  year: string;
  clientCity: string;
  accent: string;
  surfaceTint: string;
  tagline: string;
  summary: string;
  challenge: string;
  solution: string;
  wowFeature: string;
  metrics: CaseMetric[];
  stack: string[];
  easingCurve: string;
  easingLabel: string;
  fpsTarget: number;
  wireframeNotes: string[];
  leadType: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'vulkan-8',
    index: '01',
    title: 'ВУЛКАН-8',
    category: 'Конфигуратор электробайка',
    year: '2026',
    clientCity: 'Москва',
    accent: '#FF3B1F',
    surfaceTint: '#140907',
    tagline: 'Вращение рамы и акустический симулятор двигателя при скролле',
    summary:
      'Флагманский запуск московского городского электробайка с тактильным конфигуратором посадки, режимов тяги и предзаказом в один экран.',
    challenge:
      'Покупатели не чувствовали динамику и характер байка по плоским карточкам товара — конверсия в запись на тест-драйв застряла на уровне 1,4%.',
    solution:
      'Собрали линейный кинетический сценарий: по мере скролла рама раскрывается на узлы, меняет геометрию подвески и синхронно пересчитывает дальность хода и цену сборки в рублях.',
    wowFeature:
      'Встроенный процедурный симулятор электротяги на Web Audio API — обороты и гармоники мотора откликаются на скорость прокрутки страницы и переключение режимов Eco / Sport.',
    metrics: [
      { value: '+148%', label: 'заявок на тест-драйв за 6 недель' },
      { value: '390 000 ₽', label: 'средний чек предзаказа' },
      { value: '4 мин 12 сек', label: 'глубина работы с конфигуратором' },
    ],
    stack: ['React 19', 'TypeScript', 'Framer Motion', 'Web Audio API', 'SVG CAD'],
    easingCurve: 'cubic-bezier(0.22, 1, 0.36, 1)',
    easingLabel: 'Spring snap / Brake settle',
    fpsTarget: 60,
    wireframeNotes: [
      'parallax offset 0.35 на контуре рамы',
      'spring stiffness 280 / damping 24',
      'WebAudio harmonic pitch от скорости скролла',
      '3D-tilt карточки ±5° без layout reflow',
    ],
    leadType: 'Конфигуратор и запуск продукта',
  },
  {
    id: 'severny-kod',
    index: '02',
    title: 'СЕВЕРНЫЙ КОД',
    category: 'Цифровой архив биеннале медиаарта',
    year: '2025',
    clientCity: 'СПб / Москва',
    accent: '#D4FF00',
    surfaceTint: '#0D1006',
    tagline: 'Нелинейная карта экспозиций, где звук меняется от удалённости зала',
    summary:
      'Интерактивный каталог 120 медиаинсталляций, превращённый в пространственную карту звуковых и световых павильонов.',
    challenge:
      'Обычная плитка работ убивала атмосферу выставки — зрители уходили со страницы каталога через 40 секунд и редко доходили до программы лекций.',
    solution:
      'Заменили список залов живой координатной плоскостью с плавной оптической сеткой: маршруты соединяют авторов по темам, а фокусная камера приближает нужную экспозицию без перезагрузок.',
    wowFeature:
      'Пространственная акустика залов — фильтр среза и громкость процедурного эмбиента плавно меняются в зависимости от дистанции курсора до выбранного павильона.',
    metrics: [
      { value: '6 мин 14 сек', label: 'среднее время сессии в архиве' },
      { value: '94 000', label: 'гостей онлайн за первый месяц' },
      { value: '18 500 000 ₽', label: 'сбор с онлайн-абонементов и каталога' },
    ],
    stack: ['React', 'SVG Optical Grid', 'Spatial Web Audio', 'Motion Springs', 'SSR Cache'],
    easingCurve: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easingLabel: 'Exponential drift / Gallery glide',
    fpsTarget: 60,
    wireframeNotes: [
      'изометрическая проекция 5 залов экспозиции',
      'затухание звука 1 / (1 + d²) по дистанции',
      'оптический муар на compositor-слое',
      'фокус-кольца с откликом 140 мс',
    ],
    leadType: 'Интерактивный архив / выставка',
  },
  {
    id: 'marshrut-108',
    index: '03',
    title: 'МАРШРУТ 108',
    category: 'Промо фестиваля электронной сцены и света',
    year: '2026',
    clientCity: 'Москва',
    accent: '#00F0FF',
    surfaceTint: '#041114',
    tagline: 'Синхронизация световой сцены с битом и лайнап как виниловая стойка',
    summary:
      'Билетная витрина и лайв-афиша трёхдневного фестиваля звука и лазерной сценографии с мгновенным выбором сетов.',
    challenge:
      'Нужно было передать энергию ночного шоу в браузере и продать первую волну билетов без перегруза мобильной сети и потери скорости загрузки.',
    solution:
      'Спроектировали ультралёгкую векторную сцену с ритм-синхронизацией и горизонтальным просмотром артистов, напоминающим перебор пластинок в реальной стойке.',
    wowFeature:
      'Генеративный BPM-движок синхронизирует угол лучей прожекторов, частотные полосы и микросдвиги обложки с темпом выбранного артиста.',
    metrics: [
      { value: 'Sold Out', label: 'первая волна за 11 часов' },
      { value: '28 400 000 ₽', label: 'выручка с билетов и мерча' },
      { value: '0,7 сек', label: 'время первого отклика на 4G' },
    ],
    stack: ['React 19', 'TypeScript', 'Clock-Synced SVG', 'WebAudio Synth', 'Edge CDN'],
    easingCurve: 'cubic-bezier(0.76, 0, 0.24, 1)',
    easingLabel: 'Sharp beat cut / Laser sweep',
    fpsTarget: 60,
    wireframeNotes: [
      'ритм-сетка 128 BPM привязана к transform',
      'лучевая триангуляция 12 точек сцены',
      'lazy preload расписания без блокировки UI',
      'WebAudio pluck on hover по артистам',
    ],
    leadType: 'Промо-сайт события / фестиваля',
  },
  {
    id: 'kronos-lab',
    index: '04',
    title: 'КРОНОС.ЛАБ',
    category: 'Сайт биотех-лаборатории долголетия',
    year: '2026',
    clientCity: 'Сколково',
    accent: '#C8B6FF',
    surfaceTint: '#0D0B14',
    tagline: 'Послойное сканирование молекулярных протоколов при скролле',
    summary:
      'Инвестиционная презентация исследовательской лаборатории, объясняющая сложные биомаркеры через строгий интерактивный разрез.',
    challenge:
      'Инвесторы и партнёры терялись в академических PDF-презентациях — ключевой разрыв между научным прорывом и понятным продуктовым оффером.',
    solution:
      'Перевели whitepaper в чистую интерактивную историю: скролл поочерёдно подсвечивает слои протокола, сравнивает когортные метрики и ведёт к защищённому запросу датарума.',
    wowFeature:
      'Послойный рентген-сканер молекулярных пластин — плоскость сканирования разрезает схему в реальном времени и проявляет аннотации по каждому маркеру.',
    metrics: [
      { value: 'x3.2', label: 'конверсия в заявку инвестора' },
      { value: '180 000 000 ₽', label: 'привлечено в закрытом раунде' },
      { value: '82%', label: 'дочитываемость научного разбора' },
    ],
    stack: ['React 19', 'TypeScript', 'Scroll Clip-Path', 'Isometric SVG', 'Motion'],
    easingCurve: 'cubic-bezier(0.32, 0.72, 0, 1)',
    easingLabel: 'Precision glide / Lab caliper',
    fpsTarget: 60,
    wireframeNotes: [
      'плоскость сканирования по scrollYProgress',
      'изометрия 4 протокольных слоёв (z-stack)',
      'табличные цифры tabular-nums для цифр раунда',
      'мгновенный переход финал / чертёж в модалке',
    ],
    leadType: 'Инвест-презентация / DeepTech',
  },
];
