export const travelLog = {
  title: 'Travel Log',
  path: '/travel-log/',
  description: 'Путешествия, политика и историческая память.',
  introductionLabel: 'О проекте',
  contentsLabel: 'Оглавление',
  seriesContentsLabel: 'Публикации серии',
  readSeriesLabel: 'Открыть серию',
  readStoryLabel: 'Открыть публикацию',
  channelLabel: 'Канал в Telegram',
  channelUrl: 'https://t.me/travellogg',
  newTabLabel: ' (откроется в новой вкладке)',
  allSeriesLabel: 'Все серии',
  mark: '/travel-log/emblem.svg',
  identity: '/travel-log/identity.svg',
};

export type TravelImage = {
  kind: 'image';
  sources: { url: string; width: number }[];
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

export type TravelVideo = {
  kind: 'video';
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
  caption?: string;
  captions?: { src: string; language: string; label: string }[];
};

export type TravelStory = {
  slug: string;
  publishedAt?: string;
  title: string;
  paragraphs?: string[];
  media?: (TravelImage | TravelVideo)[];
};

export type TravelSeries = {
  slug: string;
  title: string;
  nativeTitle?: { text: string; language: string };
  stories: TravelStory[];
};

export const introduction: TravelStory = {
  slug: 'introduction',
  title: 'Вступление',
  paragraphs: [
    'В основе этого проекта — накопленный за годы путешествий визуальный архив, личные наблюдения и размышления.',
    'При этом круг интересовавших меня вопросов далеко не всегда имел отношение к туризму.',
    'Меня интересует устройство обществ, природа власти, отношения человека и государства, историческая память и представления о свободе.',
    'Оказавшись в другой стране, замечаешь не только особенности чужого общества, но и условность многих вещей, которые в собственном привык воспринимать как данность.',
    'Путешествие здесь — прежде всего способ сравнительного познания. Возможность увидеть, насколько по-разному могут быть устроены человеческие общества и насколько различными могут быть границы дозволенного в них.',
  ],
};

const featureImage: TravelImage = {
  kind: 'image',
  sources: [480, 960, 1440].map((width) => ({ url: `/travel-log/catalunya-${width}.webp`, width })),
  width: 1440,
  height: 810,
  alt: 'Двое мужчин у парапета. За ними деревья и цветные фасады домов.',
};

const catalonia: TravelSeries = {
  slug: 'catalonia',
  title: 'Каталония',
  nativeTitle: { text: 'Catalunya', language: 'ca' },
  stories: [
    {
      slug: 'between-autonomy-and-sovereignty',
      title: 'Между автономией и суверенитетом',
      media: [featureImage],
    },
    {
      slug: 'geography-of-representations',
      publishedAt: '2026-12-30T17:38:43+03:00',
      title: 'География представлений',
      paragraphs: [
        'Нам свойственно мыслить в категориях абсолютного, имея при этом весьма локальный опыт существования.',
        'Каталония является частью испанского государства, располагая собственным парламентом, правительством и значительной законодательной самостоятельностью.',
        'Вопрос лишь в том, в какой степени наши представления о природе власти являются результатом осмысления, а в какой степени результатом привычки.',
      ],
      media: [
        {
          kind: 'video',
          src: '/travel-log/catalonia-geography-1.mp4',
          poster: '/travel-log/catalonia-geography-1.webp',
          width: 720,
          height: 1278,
          label: 'Видео из публикации «География представлений»',
        },
        {
          kind: 'video',
          src: '/travel-log/catalonia-geography-2.mp4',
          poster: '/travel-log/catalonia-geography-2.webp',
          width: 720,
          height: 1278,
          label: 'Видео из публикации «География представлений»',
        },
        {
          kind: 'image',
          sources: [360, 540, 720].map((width) => ({
            url: `/travel-log/catalonia-geography-photo-${width}.webp`,
            width,
          })),
          width: 720,
          height: 1280,
          alt: 'Фотография из публикации «География представлений».',
        },
      ],
    },
    {
      "slug": "politics-of-private-space",
      "title": "Политика частного пространства",
      "paragraphs": [
        "По моим ощущениям тогда, каталонские флаги висели из каждого второго окна. Значительная их часть - Estelada, флаг сторонников независимости.",
        "Желтые ленты в знак солидарности с преследуемыми лидерами движения висят даже на велосипедах.",
        "Часть испанского конституционного конфликта существовала где-то между окнами жилых домов и велосипедными рамами."
      ],
      "media": [
        {
          "kind": "image",
          "sources": [
            {
              "url": "/travel-log/politics-of-private-space-1.jpg",
              "width": 720
            }
          ],
          "width": 720,
          "height": 1280,
          "alt": "Каталонские флаги на балконах жилых домов."
        },
        {
          "kind": "image",
          "sources": [
            {
              "url": "/travel-log/politics-of-private-space-2.jpg",
              "width": 720
            }
          ],
          "width": 720,
          "height": 1280,
          "alt": "Каталонские флаги и жёлтые ленты на фасадах домов."
        },
        {
          "kind": "image",
          "sources": [
            {
              "url": "/travel-log/politics-of-private-space-3.jpg",
              "width": 720
            }
          ],
          "width": 720,
          "height": 1280,
          "alt": "Велосипеды на фоне дома с каталонским флагом и жёлтой лентой."
        }
      ]
    },
  ],
};

// stories содержит только материалы, открытые для публикации на сайте.
const series: TravelSeries[] = [
  catalonia,
  { slug: 'prague', title: 'Прага', stories: [] },
  { slug: 'venice', title: 'Венеция', stories: [] },
  { slug: 'florence', title: 'Флоренция', stories: [] },
  { slug: 'sri-lanka', title: 'Шри-Ланка', stories: [] },
  { slug: 'turkey', title: 'Турция', stories: [] },
];

// В публичном оглавлении только серии с вышедшими материалами: будущие темы не анонсируются.
export const publishedSeries = series.filter(({ stories }) => stories.length > 0);

export function storyCountLabel(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? 'публикация'
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? 'публикации'
        : 'публикаций';
  return `${count} ${word}`;
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long',
  timeZone: 'Europe/Moscow',
});
export const formatPublishedAt = (date: string) => dateFormat.format(new Date(date));

export const seriesPath = (slug: string) => `${travelLog.path}places/${slug}/`;
export const storyPath = (slug: string) => `${travelLog.path}stories/${slug}/`;
