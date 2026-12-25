import type { AssetInfo, TimeWindow } from './types';

/** Descriptions are written for someone who has never bought anything on a market. */
export const ASSET_CATALOG: Record<string, AssetInfo> = {
  '^GSPC': {
    short: 'SPX', cat: 'indices', slot: 1, name: { en: 'S&P 500', fr: 'S&P 500' },
    desc: {
      en: 'About 500 of the largest US companies in one number. When people say "the market went up", this is often what they mean.',
      fr: 'Environ 500 des plus grandes entreprises américaines en un seul chiffre. Quand on dit « la bourse a monté », c’est souvent de lui qu’on parle.',
    },
  },
  '^NDX': {
    short: 'NDX', cat: 'indices', slot: 7, name: { en: 'Nasdaq 100', fr: 'Nasdaq 100' },
    desc: {
      en: 'The 100 largest non-financial companies listed on the Nasdaq, with a heavy share of technology.',
      fr: 'Les 100 plus grandes entreprises non financières du Nasdaq, avec une forte part de technologie.',
    },
  },
  '^GDAXI': {
    short: 'DAX', cat: 'indices', slot: 4, name: { en: 'DAX (Germany)', fr: 'DAX (Allemagne)' },
    desc: {
      en: '40 major companies listed in Frankfurt. It is often used as a thermometer of European stocks.',
      fr: '40 grandes entreprises cotées à Francfort. Il sert souvent de thermomètre des actions européennes.',
    },
  },
  '^N225': {
    short: 'NKY', cat: 'indices', slot: 8, name: { en: 'Nikkei 225 (Japan)', fr: 'Nikkei 225 (Japon)' },
    desc: {
      en: '225 large Japanese companies. Tokyo closes before New York opens, so it often reacts one day late to US news.',
      fr: '225 grandes entreprises japonaises. Tokyo ferme avant l’ouverture de New York : il réagit souvent avec un jour de retard aux nouvelles américaines.',
    },
  },
  '^DJI': {
    short: 'DOW', cat: 'indices', slot: 1, name: { en: 'Dow Jones', fr: 'Dow Jones' },
    desc: {
      en: '30 very well-known US companies. The oldest of the famous indices, but a narrow one.',
      fr: '30 très grandes entreprises américaines connues. Le plus ancien des indices célèbres, mais il en couvre peu.',
    },
  },
  '^RUT': {
    short: 'RUT', cat: 'indices', slot: 6, name: { en: 'Russell 2000 (small US companies)', fr: 'Russell 2000 (petites entreprises US)' },
    desc: {
      en: 'About 2,000 smaller US companies. They depend more on the US economy and on interest rates than the giants do.',
      fr: 'Environ 2 000 entreprises américaines plus petites. Elles dépendent plus de l’économie du pays et des taux d’intérêt que les géants.',
    },
  },
  '^FCHI': {
    short: 'CAC', cat: 'indices', slot: 5, name: { en: 'CAC 40 (France)', fr: 'CAC 40 (France)' },
    desc: {
      en: '40 major companies listed in Paris, with a large share of luxury, energy and industry.',
      fr: '40 grandes entreprises cotées à Paris, avec une forte part de luxe, d’énergie et d’industrie.',
    },
  },
  '^STOXX50E': {
    short: 'SX5E', cat: 'indices', slot: 3, name: { en: 'Euro Stoxx 50 (euro area)', fr: 'Euro Stoxx 50 (zone euro)' },
    desc: {
      en: '50 of the largest companies of the euro area, mostly French and German.',
      fr: '50 des plus grandes entreprises de la zone euro, surtout françaises et allemandes.',
    },
  },
  '^FTSE': {
    short: 'FTSE', cat: 'indices', slot: 2, name: { en: 'FTSE 100 (United Kingdom)', fr: 'FTSE 100 (Royaume-Uni)' },
    desc: {
      en: 'The 100 largest companies listed in London. Many are oil, mining or banking groups that earn their money abroad.',
      fr: 'Les 100 plus grandes entreprises cotées à Londres. Beaucoup de pétrole, de mines et de banques, qui gagnent leur argent à l’étranger.',
    },
  },
  '^HSI': {
    short: 'HSI', cat: 'indices', slot: 8, name: { en: 'Hang Seng (Hong Kong)', fr: 'Hang Seng (Hong Kong)' },
    desc: {
      en: 'Large companies listed in Hong Kong, many of them Chinese. Hong Kong closes before New York opens.',
      fr: 'De grandes entreprises cotées à Hong Kong, dont beaucoup de chinoises. Hong Kong ferme avant l’ouverture de New York.',
    },
  },
  'URTH': {
    short: 'WORLD', cat: 'indices', slot: 1, name: { en: 'World stocks (MSCI World)', fr: 'Actions du monde (MSCI World)' },
    desc: {
      en: 'A fund that follows large companies of more than twenty rich countries. The United States weigh the most by far.',
      fr: 'Un fonds qui suit les grandes entreprises de plus de vingt pays riches. Les États-Unis y pèsent de loin le plus lourd.',
    },
  },
  'EEM': {
    short: 'EM', cat: 'indices', slot: 4, name: { en: 'Emerging countries stocks', fr: 'Actions des pays émergents' },
    desc: {
      en: 'A fund of companies from China, Taiwan, India, Korea, Brazil and others.',
      fr: 'Un fonds d’entreprises de Chine, de Taïwan, d’Inde, de Corée, du Brésil et d’autres pays.',
    },
  },
  '^VIX': {
    short: 'VIX', cat: 'indices', slot: 8, name: { en: 'Fear index (VIX)', fr: 'Indice de la peur (VIX)' },
    desc: {
      en: 'How much investors expect the S&P 500 to swing over the next month. It usually jumps when stocks fall. It is a measure, not something you can own.',
      fr: 'L’ampleur des mouvements que les investisseurs attendent du S&P 500 sur le mois à venir. Il bondit en général quand la bourse chute. C’est une mesure, pas quelque chose qu’on peut posséder.',
    },
  },
  'AAPL': {
    short: 'AAPL', cat: 'stocks', slot: 3, name: { en: 'Apple', fr: 'Apple' },
    desc: {
      en: 'iPhones, computers and services. One of the largest companies in the world.',
      fr: 'iPhone, ordinateurs et services. L’une des plus grandes entreprises du monde.',
    },
  },
  'MSFT': {
    short: 'MSFT', cat: 'stocks', slot: 1, name: { en: 'Microsoft', fr: 'Microsoft' },
    desc: {
      en: 'Windows, Office and rented computing power for companies.',
      fr: 'Windows, Office et de la puissance de calcul louée aux entreprises.',
    },
  },
  'NVDA': {
    short: 'NVDA', cat: 'stocks', slot: 6, name: { en: 'Nvidia', fr: 'Nvidia' },
    desc: {
      en: 'It designs the chips used to train artificial intelligence. Its price moves a lot.',
      fr: 'Elle conçoit les puces qui servent à entraîner l’intelligence artificielle. Son prix bouge beaucoup.',
    },
  },
  'AMZN': {
    short: 'AMZN', cat: 'stocks', slot: 4, name: { en: 'Amazon', fr: 'Amazon' },
    desc: {
      en: 'Online shopping, and rented computing power, which brings in much of its profit.',
      fr: 'La vente en ligne, et de la puissance de calcul louée, qui rapporte une grande part de ses bénéfices.',
    },
  },
  'GOOGL': {
    short: 'GOOGL', cat: 'stocks', slot: 2, name: { en: 'Alphabet (Google)', fr: 'Alphabet (Google)' },
    desc: {
      en: 'Google, YouTube and Android. It lives mostly on advertising.',
      fr: 'Google, YouTube et Android. Elle vit surtout de la publicité.',
    },
  },
  'META': {
    short: 'META', cat: 'stocks', slot: 7, name: { en: 'Meta (Facebook)', fr: 'Meta (Facebook)' },
    desc: {
      en: 'Facebook, Instagram and WhatsApp. Almost all its income comes from advertising.',
      fr: 'Facebook, Instagram et WhatsApp. Presque tous ses revenus viennent de la publicité.',
    },
  },
  'TSLA': {
    short: 'TSLA', cat: 'stocks', slot: 8, name: { en: 'Tesla', fr: 'Tesla' },
    desc: {
      en: 'Electric cars and batteries. Its price reacts strongly to news and to expectations.',
      fr: 'Voitures électriques et batteries. Son prix réagit fortement aux nouvelles et aux attentes.',
    },
  },
  'MC.PA': {
    short: 'LVMH', cat: 'stocks', slot: 5, name: { en: 'LVMH', fr: 'LVMH' },
    desc: {
      en: 'Louis Vuitton, Dior, Sephora. The French luxury giant depends a lot on customers in Asia and the United States.',
      fr: 'Louis Vuitton, Dior, Sephora. Le géant français du luxe dépend beaucoup de ses clients d’Asie et des États-Unis.',
    },
  },
  'TTE.PA': {
    short: 'TTE', cat: 'stocks', slot: 4, name: { en: 'TotalEnergies', fr: 'TotalEnergies' },
    desc: {
      en: 'The French oil and gas group. Its price often follows the price of oil.',
      fr: 'Le groupe français de pétrole et de gaz. Son cours suit souvent le prix du pétrole.',
    },
  },
  'BTC-USD': {
    short: 'BTC', cat: 'crypto', slot: 2, name: { en: 'Bitcoin', fr: 'Bitcoin' },
    desc: {
      en: 'The first and largest cryptocurrency. It trades every day, weekends included, and its price moves a lot.',
      fr: 'La première et la plus grosse cryptomonnaie. Elle s’échange tous les jours, week-end compris, et son prix bouge beaucoup.',
    },
  },
  'ETH-USD': {
    short: 'ETH', cat: 'crypto', slot: 7, name: { en: 'Ethereum', fr: 'Ethereum' },
    desc: {
      en: 'The currency of a network that runs programs without a central owner. The second largest cryptocurrency.',
      fr: 'La monnaie d’un réseau qui fait tourner des programmes sans propriétaire central. La deuxième cryptomonnaie.',
    },
  },
  'SOL-USD': {
    short: 'SOL', cat: 'crypto', slot: 6, name: { en: 'Solana', fr: 'Solana' },
    desc: {
      en: 'A competitor of Ethereum built to be fast and cheap to use. Its price moves even more.',
      fr: 'Un concurrent d’Ethereum conçu pour être rapide et peu cher. Son prix bouge encore plus.',
    },
  },
  'BNB-USD': {
    short: 'BNB', cat: 'crypto', slot: 4, name: { en: 'BNB', fr: 'BNB' },
    desc: {
      en: 'The coin of Binance, a very large cryptocurrency exchange.',
      fr: 'La monnaie de Binance, une très grande plateforme d’échange de cryptomonnaies.',
    },
  },
  'XRP-USD': {
    short: 'XRP', cat: 'crypto', slot: 1, name: { en: 'XRP', fr: 'XRP' },
    desc: {
      en: 'A cryptocurrency designed for fast payments between countries.',
      fr: 'Une cryptomonnaie conçue pour des paiements rapides entre pays.',
    },
  },
  'DOGE-USD': {
    short: 'DOGE', cat: 'crypto', slot: 5, name: { en: 'Dogecoin', fr: 'Dogecoin' },
    desc: {
      en: 'It started as a joke in 2013. Its price depends mostly on fashion and social networks.',
      fr: 'Née comme une blague en 2013. Son prix dépend surtout de la mode et des réseaux sociaux.',
    },
  },
  'GC=F': {
    short: 'XAU', cat: 'commodities', slot: 4, name: { en: 'Gold', fr: 'Or' },
    desc: {
      en: 'The metal people have kept for thousands of years to protect their savings. Many buy it when they are worried.',
      fr: 'Le métal qu’on garde depuis des millénaires pour protéger son épargne. Beaucoup en achètent quand ils sont inquiets.',
    },
  },
  'CL=F': {
    short: 'OIL', cat: 'commodities', slot: 6, name: { en: 'Oil (US crude)', fr: 'Pétrole (brut américain)' },
    desc: {
      en: 'The price of a barrel of US crude. It depends on growth, on producing countries and on conflicts.',
      fr: 'Le prix d’un baril de brut américain. Il dépend de la croissance, des pays producteurs et des conflits.',
    },
  },
  'ZW=F': {
    short: 'WEAT', cat: 'commodities', slot: 8, name: { en: 'Wheat', fr: 'Blé' },
    desc: {
      en: 'Weather, harvests and exports drive its price, much more than the stock market does.',
      fr: 'La météo, les récoltes et les exportations font son prix, bien plus que la bourse.',
    },
  },
  'HG=F': {
    short: 'COPR', cat: 'commodities', slot: 2, name: { en: 'Copper', fr: 'Cuivre' },
    desc: {
      en: 'It is in cables, buildings and engines. Its price is watched as a sign of how industry is doing.',
      fr: 'On le trouve dans les câbles, les bâtiments, les moteurs. Son prix est suivi comme un signe de santé de l’industrie.',
    },
  },
  'SI=F': {
    short: 'XAG', cat: 'commodities', slot: 1, name: { en: 'Silver', fr: 'Argent (métal)' },
    desc: {
      en: 'It often follows gold, but it is also used by industry, and it moves more.',
      fr: 'Il suit souvent l’or, mais il sert aussi à l’industrie, et il bouge davantage.',
    },
  },
  'BZ=F': {
    short: 'BRENT', cat: 'commodities', slot: 3, name: { en: 'Oil (Brent)', fr: 'Pétrole (Brent)' },
    desc: {
      en: 'The price of oil used as a reference in Europe and much of the world.',
      fr: 'Le prix du pétrole qui sert de référence en Europe et dans une grande partie du monde.',
    },
  },
  'NG=F': {
    short: 'GAS', cat: 'commodities', slot: 7, name: { en: 'Natural gas (US)', fr: 'Gaz naturel (US)' },
    desc: {
      en: 'Used for heating and electricity. Weather and storage move its price sharply.',
      fr: 'Il sert au chauffage et à l’électricité. La météo et les stocks font fortement bouger son prix.',
    },
  },
  'TLT': {
    short: 'TLT', cat: 'bonds', slot: 5, name: { en: 'Long US bonds', fr: 'Obligations US longues' },
    desc: {
      en: 'Loans to the US government for 20 years or more, grouped in one fund. When interest rates rise, its price falls.',
      fr: 'Des prêts à l’État américain sur 20 ans ou plus, regroupés dans un fonds. Quand les taux d’intérêt montent, son prix baisse.',
    },
  },
  '^TNX': {
    short: '10YR', cat: 'bonds', slot: 8, name: { en: 'US 10-year rate', fr: 'Taux US à 10 ans' },
    desc: {
      en: 'The interest rate the US government pays to borrow for 10 years. It is a rate, not a price: it rises when bonds fall.',
      fr: 'Le taux d’intérêt que paie l’État américain pour emprunter sur 10 ans. C’est un taux, pas un prix : il monte quand les obligations baissent.',
    },
  },
  'LQD': {
    short: 'LQD', cat: 'bonds', slot: 3, name: { en: 'Loans to solid companies', fr: 'Prêts aux entreprises solides' },
    desc: {
      en: 'Bonds of US companies judged reliable, grouped in one fund. They are sensitive to interest rates.',
      fr: 'Des obligations d’entreprises américaines jugées fiables, regroupées dans un fonds. Elles sont sensibles aux taux d’intérêt.',
    },
  },
  'HYG': {
    short: 'HYG', cat: 'bonds', slot: 2, name: { en: 'Loans to riskier companies', fr: 'Prêts aux entreprises plus risquées' },
    desc: {
      en: 'Bonds of more fragile US companies, which pay a higher rate. They often behave a little like stocks.',
      fr: 'Des obligations d’entreprises américaines plus fragiles, qui paient un taux plus élevé. Elles se comportent souvent un peu comme des actions.',
    },
  },
  'DX-Y.NYB': {
    short: 'DXY', cat: 'fx', slot: 3, name: { en: 'US dollar index', fr: 'Indice du dollar' },
    desc: {
      en: 'The strength of the dollar against six other currencies, the euro first. Gold and oil are priced in dollars, so it matters for them.',
      fr: 'La force du dollar face à six autres monnaies, l’euro en premier. L’or et le pétrole se paient en dollars : il compte donc pour eux.',
    },
  },
  'EURUSD=X': {
    short: 'EURUSD', cat: 'fx', slot: 7, name: { en: 'Euro in dollars', fr: 'Euro en dollars' },
    desc: {
      en: 'How many dollars one euro buys. It rises when the euro gets stronger.',
      fr: 'Combien de dollars on obtient pour un euro. Il monte quand l’euro se renforce.',
    },
  },
  'JPY=X': {
    short: 'USDJPY', cat: 'fx', slot: 8, name: { en: 'Dollar in yen', fr: 'Dollar en yens' },
    desc: {
      en: 'How many yen one dollar buys. It falls when the yen gets stronger.',
      fr: 'Combien de yens on obtient pour un dollar. Il baisse quand le yen se renforce.',
    },
  },
  'GBPUSD=X': {
    short: 'GBPUSD', cat: 'fx', slot: 2, name: { en: 'British pound in dollars', fr: 'Livre sterling en dollars' },
    desc: {
      en: 'How many dollars one British pound buys. It rises when the pound gets stronger.',
      fr: 'Combien de dollars on obtient pour une livre. Il monte quand la livre se renforce.',
    },
  },
  'CHF=X': {
    short: 'USDCHF', cat: 'fx', slot: 5, name: { en: 'Dollar in Swiss francs', fr: 'Dollar en francs suisses' },
    desc: {
      en: 'How many Swiss francs one dollar buys. The franc is often bought in troubled times, and this number then falls.',
      fr: 'Combien de francs suisses on obtient pour un dollar. Le franc est souvent acheté en période de crise, et ce nombre baisse alors.',
    },
  },
  'ARKK': {
    short: 'ARKK', cat: 'etfs', slot: 7, name: { en: 'Innovation stocks (ARK)', fr: 'Actions innovation (ARK)' },
    desc: {
      en: 'A fund that buys young technology and health companies. It often amplifies the moves of the stock market.',
      fr: 'Un fonds qui achète de jeunes entreprises de technologie et de santé. Il amplifie souvent les mouvements de la bourse.',
    },
  },
  'XBI': {
    short: 'XBI', cat: 'etfs', slot: 3, name: { en: 'Biotech stocks', fr: 'Actions biotech' },
    desc: {
      en: 'Companies that develop medicines. The result of one clinical trial can move them more than the economy.',
      fr: 'Des entreprises qui développent des médicaments. Un essai clinique peut les faire bouger plus que l’économie.',
    },
  },
  'JETS': {
    short: 'JETS', cat: 'etfs', slot: 1, name: { en: 'Airline stocks', fr: 'Actions compagnies aériennes' },
    desc: {
      en: 'Airlines and airports. They depend on how much people travel and on the price of fuel.',
      fr: 'Des compagnies aériennes et des aéroports. Ils dépendent des voyages et du prix du carburant.',
    },
  },
  'PHO': {
    short: 'PHO', cat: 'etfs', slot: 1, name: { en: 'Water stocks', fr: 'Actions de l’eau' },
    desc: {
      en: 'Companies that treat, save and transport water.',
      fr: 'Des entreprises qui traitent, économisent et transportent l’eau.',
    },
  },
  'MOO': {
    short: 'MOO', cat: 'etfs', slot: 6, name: { en: 'Farming stocks', fr: 'Actions de l’agriculture' },
    desc: {
      en: 'Seeds, fertilisers, tractors: the companies that supply farms.',
      fr: 'Semences, engrais, tracteurs : les entreprises qui fournissent les exploitations agricoles.',
    },
  },
  'SMH': {
    short: 'SMH', cat: 'etfs', slot: 6, name: { en: 'Chip makers', fr: 'Fabricants de puces' },
    desc: {
      en: 'Companies that design or make electronic chips, Nvidia among them.',
      fr: 'Des entreprises qui conçoivent ou fabriquent des puces électroniques, dont Nvidia.',
    },
  },
  'XLF': {
    short: 'XLF', cat: 'etfs', slot: 4, name: { en: 'US banks and finance', fr: 'Banques et finance US' },
    desc: {
      en: 'US banks, insurers and payment companies. Interest rates matter a lot to them.',
      fr: 'Banques, assureurs et sociétés de paiement américains. Les taux d’intérêt comptent beaucoup pour eux.',
    },
  },
  'XLE': {
    short: 'XLE', cat: 'etfs', slot: 2, name: { en: 'US oil companies', fr: 'Compagnies pétrolières US' },
    desc: {
      en: 'Large US oil and gas companies. They often follow the price of oil.',
      fr: 'De grandes compagnies américaines de pétrole et de gaz. Elles suivent souvent le prix du pétrole.',
    },
  },
};

// This order follows the colour slots 1 to 5, which are safe side by side.
export const DEFAULT_SYMBOLS = ['^GSPC', 'BTC-USD', 'DX-Y.NYB', 'GC=F', 'TLT'];

export const TIME_WINDOWS: TimeWindow[] = [
  { id: '30D', days: 30 },
  { id: '90D', days: 90 },
  { id: '1Y', days: 365 },
  { id: '3Y', days: 1095 },
];

/** Questions a beginner may ask, each answered by one pair. The wording is in lib/i18n.ts. */
export const QUESTIONS: { id: 'bitcoin' | 'gold' | 'bonds' | 'dollar'; pair: [string, string] }[] = [
  { id: 'bitcoin', pair: ['^GSPC', 'BTC-USD'] },
  { id: 'gold', pair: ['^GSPC', 'GC=F'] },
  { id: 'bonds', pair: ['^GSPC', 'TLT'] },
  { id: 'dollar', pair: ['DX-Y.NYB', 'GC=F'] },
];
