import { MIN_CHANGES, ROLLING_WINDOW, type Pick, type Strength } from './math';
import type { AssetInfo, Lang, TimeWindow } from './types';

export const LANG_COOKIE = 'korrelate-lang';

/** Numbers as written in each language: 0.40 / 0,40, with a real minus sign. */
export function num(value: number, digits: number, lang: Lang): string {
  const text = Math.abs(value).toFixed(digits);
  const sign = value < 0 && Number(text) !== 0 ? '−' : '';
  return sign + (lang === 'fr' ? text.replace('.', ',') : text);
}
export const signed = (value: number, digits: number, lang: Lang) =>
  (value > 0 && Number(value.toFixed(digits)) !== 0 ? '+' : '') + num(value, digits, lang);
export const percent = (share: number, lang: Lang) =>
  `${Math.round(share * 100)}${lang === 'fr' ? '\u202f' : ''}%`;
/** A session date, or a moment, which is then shown with its time. */
export function shortDate(date: string | number, lang: Lang, year = false): string {
  if (typeof date === 'number') {
    return new Date(date).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC',
  });
}

const en = {
  nav: { learn: 'Learn', correlations: 'Correlations', soon: 'Coming soon', theme: 'Light or dark', other: 'Passer en français' },
  legal: 'Educational project, not investment advice. Past links promise nothing. Prices come from Yahoo Finance and may contain errors.',
  legalLink: 'Legal notice and credits',
  design: 'Design inspired by',
  notice: {
    title: 'Legal notice and credits',
    sub: 'What this site is, what it is not, and who made what.',
    sections: [
      ['Not investment advice', [
        'Korrelate is an educational project. Nothing here is investment advice, a personal recommendation, or an offer to buy or sell anything. The site knows nothing about your situation, your goals or your means.',
        'The assets are examples chosen because they are well known. Being on the list is not an opinion on their value.',
        'A correlation describes the past. It does not predict prices, and it can change without warning. Investing carries a risk of loss, which can be total, above all with cryptocurrencies.',
        'Before any investment decision, do your own research or ask an authorised professional.',
      ]],
      ['Data and liability', [
        'Prices come from Yahoo Finance. They can be late, incomplete or wrong, and are not meant for trading. They are not covered by any licence of this site.',
        'The calculations are tested, but come without any guarantee of accuracy or availability. To the extent allowed by law, the author is not liable for decisions made from this site.',
      ]],
      ['Independence and trademarks', [
        'Korrelate is an independent project. It is not affiliated with, sponsored or approved by Yahoo, QuantPad, or any of the companies, exchanges, index or fund providers mentioned.',
        'The names of indices, companies, funds and cryptocurrencies belong to their owners. They are only used to say which asset is shown.',
      ]],
      ['Privacy', [
        'No account, no advertising, no audience measurement, no tracking.',
        'Two choices are kept in your browser, only when you make them: the language, in a cookie named korrelate-lang, for one year, and the light or dark theme, in local storage, under korrelate-theme. They are not used for anything else. You can delete them in the settings of your browser.',
        'The server of the site asks Yahoo Finance for the prices. Your browser does not contact Yahoo, and your address is not sent there. As for any site, the host processes technical data such as the IP address to deliver the pages and protect them.',
      ]],
      ['Publisher and host', [
        'Site published on a non-professional basis by Hugo Legrand, who can be reached through the LinkedIn profile linked at the bottom of the page.',
        'Host: Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, United States. Contact: privacy@vercel.com.',
      ]],
    ] as [string, string[]][],
    credits: 'Credits',
    designCredit: ['The visual style is inspired by ', '. The logo, texts, drawings and code of Korrelate are its own.'],
    software: 'Fonts: Inter, Newsreader and IBM Plex Mono, under the SIL Open Font License. Software: Next.js, React and Chart.js, under the MIT licence.',
    code: 'Site designed and written with the help of an AI, Claude. The code is open source, under the MIT licence: reuse it freely, keeping the credit to Hugo Legrand. This does not cover the prices or the names of the assets.',
  },
  author: 'Made by',
  falls: 'falls',
  rises: 'rises',
  quarters: 'Blue areas: both went the same way that day. Red areas: opposite ways.',

  home: {
    welcome: 'Welcome to',
    statement: 'Do markets move together?',
    detail: 'See it, then understand it.',
    text: 'Korrelate is a free educational project to explore, visualize and understand how financial markets relate to each other. A personal project where finance meets statistics, built with the help of AI.',
    where: 'Where to start',
    learnTag: 'New to this? Start here',
    learnTitle: 'Understand correlation',
    learnText: 'What the word means, with a slider to play with, the traps to avoid and three questions to test yourself. Five minutes, no maths.',
    corrTitle: 'Correlations',
    corrText: 'Pick stocks, gold, bonds, currencies or crypto. See which ones move together, and how that changed over time.',
    soonText: 'A new tool is on its way. Stay tuned.',
    open: 'Open',
    ideaTitle: 'The idea in one minute',
    ideas: [
      ['Together', 'When two assets move together, in the same proportions, the correlation gets close to +1.'],
      ['No simple link', 'When the moves of one do not help to guess those of the other, the correlation is close to 0.'],
      ['Opposite', 'When they move in opposite ways, in the same proportions, it gets close to −1.'],
    ],
  },

  bands: {
    none: 'hardly any simple link', loose: 'loose link', clear: 'clear link', strong: 'very strong link',
  } as Record<Strength, string>,
  scale: { opposite: 'Opposite', none: 'No simple link', together: 'Together' },

  corr: {
    title: 'Correlations',
    sub: 'Which assets move together, and which do not.',
    guideTitle: 'How to read this page',
    guide: [
      ['Choose', 'Add or remove assets, then pick a period.'],
      ['Compare', 'In the grid, blue means that two assets move rather together, red rather in opposite ways, grey that there is no simple link.'],
      ['Explore', 'Click a number to read it in plain words and see how it changed.'],
    ],
    guideMore: 'I want the full explanation',
    questionsTitle: 'Not sure where to start? Ask a question',
    questions: {
      bitcoin: 'Does Bitcoin move like the stock market?',
      gold: 'Does gold move like stocks?',
      bonds: 'Do bonds move like stocks?',
      dollar: 'Do gold and the dollar move together?',
    },
    windows: { '30D': '1 month', '90D': '3 months', '1Y': '1 year', '3Y': '3 years' } as Record<TimeWindow['id'], string>,
    over: { '30D': 'Over the last month', '90D': 'Over the last three months', '1Y': 'Over the last year', '3Y': 'Over the last three years' } as Record<TimeWindow['id'], string>,
    add: 'Add an asset…',
    full: (max: number) => `${max} assets at most: remove one to add another`,
    nothing: 'No asset with that name',
    remove: (name: string) => `Remove ${name}`,
    priceTitle: 'Prices, starting from 100',
    priceSub: 'Every asset starts at 100, so that they can be compared: 110 means a level 10% higher than at the start. It is not exactly what an investor would have earned: dividends are not counted, and a rate or the VIX is a level, not something you own.',
    lineNames: 'Put a line forward',
    lineHint: 'Pick a name to bring its line forward.',
    priceDates: (from: string, to: string) => `From ${from} to ${to}, on the days shared by all the assets displayed.`,
    figures: 'See the figures',
    figuresHead: ['Asset', 'At the end', 'Lowest', 'Highest'],
    matrixTitle: 'Correlation grid',
    matrixSub: 'Each cell compares the asset of its row with the asset of its column. Click one to explore it.',
    matrixEmpty: 'Add at least two assets to compare them.',
    loading: 'Reading prices…',
    failed: (names: string) => `Prices could not be read for ${names}. Nothing is shown in their place.`,
    outdated: (names: string) => `Newer prices could not be read for ${names}. The figures use the previous ones.`,
    readAt: (when: string) => `Prices read on ${when}.`,
    retry: 'Try again',
    readTitle: 'What stands out',
    readNote: 'The most extreme numbers of a grid are partly due to chance, above all over a short period.',
    standout: { highest: 'Highest correlation', lowest: 'Lowest correlation', closest: 'Closest to zero' } as Record<Pick['is'][number], string>,
    self: 'An asset compared with itself',
    missing: 'No correlation: click to see why',
  },

  panel: {
    close: 'Close',
    verdict: (a: string, b: string, corr: number, s: Strength) =>
      s === 'none' ? `${a} and ${b}: hardly any simple link. All in all, their moves go neither together nor in opposite ways.`
        : `${a} and ${b}: ${en.bands[s]}, ${corr > 0 ? 'positive' : 'negative'}. All in all, their moves go ${corr > 0 ? 'together' : 'in opposite ways'}, and the large ones count much more than the small ones.`,
    never: 'On no day did both prices move.',
    flat: 'One of the two prices did not vary, or always by the same rate: the correlation does not exist.',
    tooFew: `Fewer than ${MIN_CHANGES} shared changes: too few for a correlation.`,
    days: (together: number, moved: number) => ['Both rose or both fell on ', `${together} days out of ${moved}`],
    paradox: 'Surprising? This count treats all days alike. Correlation gives more weight to large moves, and compares each day with the average of its asset, not with zero.',
    span: (n: number, from: string, to: string) => `${n} changes compared, from ${from} to ${to}`,
    range: (n: number, low: string, high: string, zero: boolean) =>
      `With only ${n} changes, this number is imprecise: the real link could be anywhere between ${low} and ${high} (approximate 95% interval).` +
      (zero ? ' It may even be pure chance.' : ''),
    rollingTitle: 'Has it always been so?',
    rollingSub: `Each point covers the last ${ROLLING_WINDOW} changes shared by both assets, some of them before the period displayed. Neighbouring points share almost all their days, so that chance alone can draw long waves: a rise or a fall proves nothing by itself.`,
    rollingRange: (low: string, high: string) => `Over this period: from ${low} to ${high}.`,
    why: 'What are they?',
    cause: 'A correlation says that two prices moved together, never why. Neither has to cause the other.',
  },

  learn: {
    title: 'Understand correlation',
    sub: 'Five minutes, no maths needed.',
    what: 'What is it?',
    whatText: [
      'Think of umbrellas and raincoats. On rainy days shops sell more of both, on sunny days less of both: their sales go together. Umbrellas and sunglasses do the opposite. Umbrellas and toothpaste have nothing to do with each other.',
      'Correlation puts one number on that idea, between −1 and +1. On markets, we look at two assets day after day and ask: when one had a better day than usual, did the other one too?',
    ],
    play: 'Move the slider',
    playText: 'These two assets are invented. Change their correlation and watch what happens.',
    slider: 'Correlation',
    scatter: 'Each point is one day',
    assetA: 'Asset A',
    assetB: 'Asset B',
    paths: 'Their prices over time',
    invented: 'Invented data',
    playSays: (corr: number, s: Strength) =>
      s === 'none' ? 'No direction stands out. Knowing what A did tells you very little about B.'
        : corr > 0
          ? { loose: 'The cloud leans upwards a little. B goes the way of A a little more often than not.',
              clear: 'The cloud stretches upwards. On a good day for A, B usually has one too.',
              strong: 'The points gather around a rising line. The good days of A are the good days of B, with some exceptions.' }[s]
          : { loose: 'The cloud leans downwards a little. B goes the other way a little more often than not.',
              clear: 'The cloud stretches downwards. On a good day for A, B usually has a bad one.',
              strong: 'The points gather around a falling line. The good days of A are the bad days of B, with some exceptions.' }[s],
    use: 'What is it for?',
    useText: 'Mostly to avoid putting all your eggs in one basket. Owning ten assets that all move together is a bit like owning one. If they do not move together, their swings partly cancel out, and the whole is calmer.',
    mix: (share: string, corr: string) =>
      [`With a correlation of ${corr}, the volatility of a half-and-half mix of A and B, that is the usual size of its moves, is `, share, ' of that of one asset alone.'],
    mixNote: 'True when A and B are equally volatile. It is not a protection for a given day: if both lose 2% today, the mix loses 2%.',
    traps: 'Six traps',
    trapList: [
      ['It is not a cause', 'Ice cream sales and sunburns rise together. Ice cream does not burn anyone: the sun causes both. Two markets can also react to the same news without acting on each other.'],
      ['It changes', 'A link that held for years can weaken or flip in a few weeks. It describes the past and promises nothing.'],
      ['It says nothing about size', 'If A gains 0.1% each time B gains 5%, their correlation can be close to +1. They go the same way, not equally far.'],
      ['Short periods mislead', 'With twenty days, chance alone can draw a link that does not exist. The shorter the period, the less the number can be trusted.'],
    ],
    big: ['Two days can change everything', 'On 18 small days out of 20, A and B went in opposite ways. Two very large days together are enough to make the correlation strongly positive. Take them away and look.'],
    bigToggle: 'Keep the two large days',
    curve: ['Zero does not mean “nothing to do with each other”', 'Here B depends entirely on A: it rises as soon as A moves far, up or down. Yet the correlation is exactly 0, because it only sees links that look like a straight line.'],
    bandsTitle: 'Which number is a big number?',
    bandsText: 'There is no official limit. Here is the convention used on this site, the same on both sides of zero.',
    band: (from: string, to: string | null) => (to ? `${from} to less than ${to}` : `${from} and more`),
    quiz: 'Test yourself',
    quizList: [
      { q: 'Two assets have had a correlation of +0.9 so far. Today the first one gains 1%. What do we know for certain about the second?',
        a: ['It gains 0.9%', 'It rises too', 'Nothing for certain, neither the direction nor the size'],
        right: 2, why: 'A correlation describes past days taken as a whole. It allows exceptions, and gives neither the direction nor the size of the move of a given day.' },
      { q: 'You mix two assets, half and half, that are equally volatile. Which correlation between them makes the calmest mix?',
        a: ['+0.9', '0', '−0.4'],
        right: 2, why: 'The lower the correlation, the more their swings cancel out. At 0 the mix is already calmer than one asset alone; at +0.9 it is hardly calmer at all.' },
      { q: 'Gold and Bitcoin had a correlation of +0.6 last month. Can we say that gold pushes Bitcoin up?',
        a: ['Yes, +0.6 is high', 'No: they may react to the same thing, and one month is short'],
        right: 1, why: 'A correlation never gives a cause, and with some twenty days chance plays a large part.' },
    ],
    right: 'Right.',
    wrong: 'Not quite.',
    method: 'How the numbers of this site are computed',
    methodList: [
      'Prices are daily closing prices from Yahoo Finance, over three years at most.',
      'We compare daily changes, not prices. Two prices that both rise for years look linked even when their days have nothing in common.',
      'Only the days on which both assets have a price are compared. Bitcoin trades on Sundays, stocks do not: its change on Monday then covers the whole weekend.',
      'A day whose session is not over is left out: its price is not a closing price yet.',
      `Below ${MIN_CHANGES} shared changes, no correlation is given.`,
      'Under 100 changes, the interval displayed comes from Fisher’s method, at 95%. It supposes independent days and moves close to a bell curve. Markets have more extreme days than that, so the real uncertainty is probably wider.',
      'The formula is Pearson’s correlation on logarithmic changes, the usual one in finance.',
      'Known limit: markets do not close at the same time. Tokyo has already closed when New York opens, and Paris closes in the middle of the New York day. This gap can change the correlation measured, and often lowers it.',
      'Known limit: gold, oil, gas, copper, silver and wheat are futures contracts, which expire. Moving from one contract to the next can create a small jump that nobody earned or lost.',
    ],
    go: 'See it on real markets',
  },
};

const fr: typeof en = {
  nav: { learn: 'Comprendre', correlations: 'Corrélations', soon: 'Bientôt', theme: 'Clair ou sombre', other: 'Switch to English' },
  legal: 'Projet éducatif, pas un conseil en investissement. Les liens passés ne promettent rien. Les prix viennent de Yahoo Finance et peuvent contenir des erreurs.',
  legalLink: 'Mentions légales et crédits',
  design: 'Design inspiré de',
  notice: {
    title: 'Mentions légales et crédits',
    sub: 'Ce que ce site est, ce qu’il n’est pas, et qui a fait quoi.',
    sections: [
      ['Pas un conseil en investissement', [
        'Korrelate est un projet éducatif. Rien ici n’est un conseil en investissement, une recommandation personnalisée ou une offre d’achat ou de vente. Le site ne connaît ni votre situation, ni vos objectifs, ni vos moyens.',
        'Les actifs sont des exemples choisis parce qu’ils sont connus. Leur présence dans la liste n’est pas un avis sur leur valeur.',
        'Une corrélation décrit le passé. Elle ne prédit pas les prix et peut changer sans prévenir. Investir comporte un risque de perte, qui peut être totale, surtout avec les cryptomonnaies.',
        'Avant toute décision d’investissement, faites vos propres recherches ou consultez un professionnel agréé.',
      ]],
      ['Données et responsabilité', [
        'Les prix viennent de Yahoo Finance. Ils peuvent être en retard, incomplets ou faux, et ne sont pas faits pour passer des ordres. Ils ne sont couverts par aucune licence de ce site.',
        'Les calculs sont testés, mais fournis sans garantie d’exactitude ni de disponibilité. Dans les limites permises par la loi, l’auteur n’est pas responsable des décisions prises à partir de ce site.',
      ]],
      ['Indépendance et marques', [
        'Korrelate est un projet indépendant. Il n’est ni affilié à Yahoo, à QuantPad, ou aux entreprises, bourses, fournisseurs d’indices ou de fonds cités, ni parrainé ou approuvé par eux.',
        'Les noms d’indices, d’entreprises, de fonds et de cryptomonnaies appartiennent à leurs propriétaires. Ils servent uniquement à dire quel actif est affiché.',
      ]],
      ['Vie privée', [
        'Pas de compte, pas de publicité, pas de mesure d’audience, pas de pistage.',
        'Deux choix sont gardés dans votre navigateur, seulement quand vous les faites\u00a0: la langue, dans un cookie nommé korrelate-lang, pendant un an, et le thème clair ou sombre, dans le stockage local, sous le nom korrelate-theme. Ils ne servent à rien d’autre. Vous pouvez les effacer dans les réglages de votre navigateur.',
        'C’est le serveur du site qui demande les prix à Yahoo Finance. Votre navigateur ne contacte pas Yahoo, et votre adresse ne lui est pas transmise. Comme pour tout site, l’hébergeur traite des données techniques, comme l’adresse IP, pour envoyer les pages et les protéger.',
      ]],
      ['Éditeur et hébergeur', [
        'Site publié à titre non professionnel par Hugo Legrand, joignable par son profil LinkedIn, en bas de page.',
        'Hébergeur\u00a0: Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. Contact\u00a0: privacy@vercel.com.',
      ]],
    ],
    credits: 'Crédits',
    designCredit: ['Le style visuel est inspiré de ', '. Le logo, les textes, les dessins et le code de Korrelate lui sont propres.'],
    software: 'Polices\u00a0: Inter, Newsreader et IBM Plex Mono, sous licence SIL Open Font. Logiciels\u00a0: Next.js, React et Chart.js, sous licence MIT.',
    code: 'Site conçu et écrit avec l’aide d’une IA, Claude. Le code est open source, sous licence MIT\u00a0: réutilisez-le librement, en gardant le crédit à Hugo Legrand. Elle ne couvre ni les prix, ni les noms des actifs.',
  },
  author: 'Fait par',
  falls: 'baisse',
  rises: 'monte',
  quarters: 'Zones bleues\u00a0: les deux sont allés dans le même sens ce jour-là. Zones rouges\u00a0: en sens inverse.',

  home: {
    welcome: 'Bienvenue sur',
    statement: 'Est-ce que les marchés bougent ensemble\u00a0?',
    detail: 'Le voir, puis le comprendre.',
    text: 'Korrelate est un projet éducatif gratuit pour explorer, visualiser et comprendre les liens entre les marchés financiers. Un projet personnel à la croisée de la finance et des statistiques, construit avec l’aide de l’IA.',
    where: 'Par où commencer',
    learnTag: 'Vous débutez\u00a0? Commencez ici',
    learnTitle: 'Comprendre la corrélation',
    learnText: 'Ce que le mot veut dire, avec un curseur pour jouer, les pièges à éviter et trois questions pour se tester. Cinq minutes, sans maths.',
    corrTitle: 'Corrélations',
    corrText: 'Choisissez des actions, de l’or, des obligations, des monnaies ou des cryptos. Voyez ce qui bouge ensemble, et comment ça a changé.',
    soonText: 'Un nouvel outil arrive. À suivre.',
    open: 'Ouvrir',
    ideaTitle: 'L’idée en une minute',
    ideas: [
      ['Ensemble', 'Quand deux actifs bougent ensemble, dans les mêmes proportions, la corrélation s’approche de +1.'],
      ['Pas de lien simple', 'Quand les mouvements de l’un n’aident pas à deviner ceux de l’autre, la corrélation est proche de 0.'],
      ['À l’opposé', 'Quand ils bougent en sens inverse, dans les mêmes proportions, elle s’approche de −1.'],
    ],
  },

  bands: { none: 'presque pas de lien simple', loose: 'lien léger', clear: 'lien net', strong: 'lien très fort' },
  scale: { opposite: 'À l’opposé', none: 'Pas de lien simple', together: 'Ensemble' },

  corr: {
    title: 'Corrélations',
    sub: 'Les actifs qui bougent ensemble, et ceux qui ne le font pas.',
    guideTitle: 'Comment lire cette page',
    guide: [
      ['Choisir', 'Ajoutez ou retirez des actifs, puis prenez une période.'],
      ['Comparer', 'Dans la grille, bleu veut dire que deux actifs bougent plutôt ensemble, rouge plutôt à l’opposé, gris qu’il n’y a pas de lien simple.'],
      ['Explorer', 'Cliquez sur un nombre pour le lire en mots simples et voir comment il a changé.'],
    ],
    guideMore: 'Je veux l’explication complète',
    questionsTitle: 'Pas d’idée\u00a0? Posez une question',
    questions: {
      bitcoin: 'Le Bitcoin bouge-t-il comme la bourse\u00a0?',
      gold: 'L’or bouge-t-il comme les actions\u00a0?',
      bonds: 'Les obligations bougent-elles comme les actions\u00a0?',
      dollar: 'L’or et le dollar bougent-ils ensemble\u00a0?',
    },
    windows: { '30D': '1 mois', '90D': '3 mois', '1Y': '1 an', '3Y': '3 ans' },
    over: { '30D': 'Sur le dernier mois', '90D': 'Sur les trois derniers mois', '1Y': 'Sur la dernière année', '3Y': 'Sur les trois dernières années' },
    add: 'Ajouter un actif…',
    full: (max) => `${max} actifs au maximum\u00a0: retirez-en un pour en ajouter`,
    nothing: 'Aucun actif de ce nom',
    remove: (name) => `Retirer ${name}`,
    priceTitle: 'Les prix, en partant de 100',
    priceSub: 'Chaque actif part de 100, pour pouvoir les comparer\u00a0: 110 veut dire un niveau 10\u00a0% plus haut qu’au début. Ce n’est pas exactement ce qu’un investisseur aurait gagné\u00a0: les dividendes ne sont pas comptés, et un taux ou le VIX est un niveau, pas quelque chose qu’on possède.',
    lineNames: 'Mettre une courbe en évidence',
    lineHint: 'Choisissez un nom pour faire ressortir sa courbe.',
    priceDates: (from, to) => `Du ${from} au ${to}, sur les jours communs à tous les actifs affichés.`,
    figures: 'Voir les chiffres',
    figuresHead: ['Actif', 'À la fin', 'Au plus bas', 'Au plus haut'],
    matrixTitle: 'Grille des corrélations',
    matrixSub: 'Chaque case compare l’actif de sa ligne à celui de sa colonne. Cliquez pour explorer.',
    matrixEmpty: 'Ajoutez au moins deux actifs pour les comparer.',
    loading: 'Lecture des prix…',
    failed: (names) => `Les prix n’ont pas pu être lus pour ${names}. Rien n’est affiché à leur place.`,
    outdated: (names) => `Des prix plus récents n’ont pas pu être lus pour ${names}. Les chiffres utilisent les précédents.`,
    readAt: (when) => `Prix lus le ${when}.`,
    retry: 'Réessayer',
    readTitle: 'Ce qui ressort',
    readNote: 'Les nombres les plus extrêmes d’une grille sont en partie dus au hasard, surtout sur une période courte.',
    standout: { highest: 'Corrélation la plus haute', lowest: 'Corrélation la plus basse', closest: 'La plus proche de zéro' },
    self: 'Un actif comparé à lui-même',
    missing: 'Pas de corrélation\u00a0: cliquez pour savoir pourquoi',
  },

  panel: {
    close: 'Fermer',
    verdict: (a, b, corr, s) =>
      s === 'none' ? `${a} et ${b}\u00a0: presque pas de lien simple. Tout compte fait, leurs mouvements ne vont ni ensemble, ni à l’opposé.`
        : `${a} et ${b}\u00a0: ${fr.bands[s]}, ${corr > 0 ? 'positif' : 'négatif'}. Tout compte fait, leurs mouvements vont ${corr > 0 ? 'ensemble' : 'à l’opposé'}, et les grands comptent bien plus que les petits.`,
    never: 'Aucun jour où les deux prix ont bougé.',
    flat: 'L’un des deux prix n’a pas varié, ou toujours du même pourcentage\u00a0: la corrélation n’existe pas.',
    tooFew: `Moins de ${MIN_CHANGES} variations communes\u00a0: trop peu pour une corrélation.`,
    days: (together, moved) => ['Les deux ont monté ou baissé ensemble ', `${together} jours sur ${moved}`],
    paradox: 'Surprenant\u00a0? Ce comptage traite tous les jours de la même façon. La corrélation donne plus de poids aux grands mouvements, et compare chaque jour à la moyenne de son actif, pas à zéro.',
    span: (n, from, to) => `${n} variations comparées, du ${from} au ${to}`,
    range: (n, low, high, zero) =>
      `Avec seulement ${n} variations, ce nombre est imprécis\u00a0: le vrai lien pourrait se situer n’importe où entre ${low} et ${high} (intervalle approximatif à 95${'\u00a0'}%).` +
      (zero ? ' C’est peut-être même un pur hasard.' : ''),
    rollingTitle: 'Est-ce que ça a toujours été le cas\u00a0?',
    rollingSub: `Chaque point porte sur les ${ROLLING_WINDOW} dernières variations communes aux deux actifs, dont certaines avant la période affichée. Deux points voisins partagent presque tous leurs jours\u00a0: le hasard seul peut dessiner de longues vagues. Une hausse ou une baisse ne prouve rien à elle seule.`,
    rollingRange: (low, high) => `Sur cette période\u00a0: de ${low} à ${high}.`,
    why: 'De quoi s’agit-il\u00a0?',
    cause: 'Une corrélation dit que deux prix ont bougé ensemble, jamais pourquoi. Aucun des deux n’est forcément la cause de l’autre.',
  },

  learn: {
    title: 'Comprendre la corrélation',
    sub: 'Cinq minutes, sans maths.',
    what: 'C’est quoi\u00a0?',
    whatText: [
      'Pensez aux parapluies et aux imperméables. Les jours de pluie, les magasins vendent plus des deux\u00a0; les jours de soleil, moins des deux\u00a0: leurs ventes vont ensemble. Les parapluies et les lunettes de soleil font l’inverse. Les parapluies et le dentifrice n’ont rien à voir.',
      'La corrélation met un nombre sur cette idée, entre −1 et +1. Sur les marchés, on regarde deux actifs jour après jour et on se demande\u00a0: quand l’un a eu une meilleure journée que d’habitude, l’autre aussi\u00a0?',
    ],
    play: 'Bougez le curseur',
    playText: 'Ces deux actifs sont inventés. Changez leur corrélation et regardez ce qui se passe.',
    slider: 'Corrélation',
    scatter: 'Chaque point est une journée',
    assetA: 'Actif A',
    assetB: 'Actif B',
    paths: 'Leurs prix dans le temps',
    invented: 'Données inventées',
    playSays: (corr, s) =>
      s === 'none' ? 'Aucune direction ne se dessine. Savoir ce qu’a fait A ne dit pas grand-chose de B.'
        : corr > 0
          ? { loose: 'Le nuage penche un peu vers le haut. B va dans le sens de A un peu plus d’une fois sur deux.',
              clear: 'Le nuage s’étire vers le haut. Un bon jour pour A en est en général un pour B.',
              strong: 'Les points se serrent autour d’une ligne qui monte. Les bons jours de A sont ceux de B, avec quelques exceptions.' }[s]
          : { loose: 'Le nuage penche un peu vers le bas. B part dans l’autre sens un peu plus d’une fois sur deux.',
              clear: 'Le nuage s’étire vers le bas. Un bon jour pour A en est en général un mauvais pour B.',
              strong: 'Les points se serrent autour d’une ligne qui descend. Les bons jours de A sont les mauvais jours de B, avec quelques exceptions.' }[s],
    use: 'À quoi ça sert\u00a0?',
    useText: 'Surtout à ne pas mettre tous ses œufs dans le même panier. Avoir dix actifs qui bougent tous ensemble, c’est un peu comme n’en avoir qu’un. S’ils ne bougent pas ensemble, leurs mouvements se compensent en partie, et le tout est plus calme.',
    mix: (share, corr) =>
      [`Avec une corrélation de ${corr}, la volatilité d’un mélange moitié A, moitié B, c’est-à-dire l’ampleur habituelle de ses mouvements, vaut `, share, ' de celle d’un actif seul.'],
    mixNote: 'Vrai quand A et B sont aussi volatils l’un que l’autre. Ce n’est pas une protection pour un jour donné\u00a0: si les deux perdent 2\u00a0% aujourd’hui, le mélange perd 2\u00a0%.',
    traps: 'Six pièges',
    trapList: [
      ['Ce n’est pas une cause', 'Les ventes de glaces et les coups de soleil augmentent ensemble. La glace ne brûle personne\u00a0: le soleil cause les deux. Deux marchés peuvent aussi réagir à la même nouvelle sans agir l’un sur l’autre.'],
      ['Ça change', 'Un lien qui a tenu des années peut s’affaiblir ou s’inverser en quelques semaines. Il décrit le passé et ne promet rien.'],
      ['Ça ne dit rien de l’ampleur', 'Si A gagne 0,1\u00a0% chaque fois que B gagne 5\u00a0%, leur corrélation peut être proche de +1. Ils vont dans le même sens, pas aussi loin.'],
      ['Les périodes courtes trompent', 'Avec vingt jours, le hasard seul peut dessiner un lien qui n’existe pas. Plus la période est courte, moins on peut se fier au nombre.'],
    ],
    big: ['Deux jours peuvent tout changer', 'Pendant 18 petits jours sur 20, A et B sont allés en sens inverse. Deux très grands jours ensemble suffisent à rendre la corrélation fortement positive. Retirez-les et regardez.'],
    bigToggle: 'Garder les deux grands jours',
    curve: ['Zéro ne veut pas dire «\u00a0rien à voir\u00a0»', 'Ici, B dépend entièrement de A\u00a0: il monte dès que A s’éloigne, vers le haut ou vers le bas. Pourtant la corrélation vaut exactement 0, car elle ne voit que les liens qui ressemblent à une ligne droite.'],
    bandsTitle: 'À partir de quand est-ce beaucoup\u00a0?',
    bandsText: 'Il n’y a pas de limite officielle. Voici la convention de ce site, la même des deux côtés de zéro.',
    band: (from, to) => (to ? `de ${from} à moins de ${to}` : `${from} et plus`),
    quiz: 'Testez-vous',
    quizList: [
      { q: 'Jusqu’ici, deux actifs ont eu une corrélation de +0,9. Aujourd’hui, le premier gagne 1\u00a0%. Que sait-on avec certitude du second\u00a0?',
        a: ['Il gagne 0,9\u00a0%', 'Il monte aussi', 'Rien de certain, ni le sens ni l’ampleur'],
        right: 2, why: 'Une corrélation décrit les jours passés pris dans leur ensemble. Elle laisse des exceptions, et ne donne ni le sens ni l’ampleur du mouvement d’un jour précis.' },
      { q: 'Vous mélangez, moitié-moitié, deux actifs aussi volatils l’un que l’autre. Quelle corrélation entre eux donne le mélange le plus calme\u00a0?',
        a: ['+0,9', '0', '−0,4'],
        right: 2, why: 'Plus la corrélation est basse, plus leurs mouvements se compensent. À 0, le mélange est déjà plus calme qu’un seul actif\u00a0; à +0,9, il l’est à peine plus.' },
      { q: 'L’or et le Bitcoin ont eu une corrélation de +0,6 le mois dernier. Peut-on dire que l’or fait monter le Bitcoin\u00a0?',
        a: ['Oui, +0,6 est élevé', 'Non\u00a0: ils réagissent peut-être à la même chose, et un mois, c’est court'],
        right: 1, why: 'Une corrélation ne donne jamais une cause, et sur une vingtaine de jours le hasard joue beaucoup.' },
    ],
    right: 'Exact.',
    wrong: 'Pas tout à fait.',
    method: 'Comment les nombres de ce site sont calculés',
    methodList: [
      'Les prix sont les cours de clôture de chaque jour sur Yahoo Finance, sur trois ans au plus.',
      'On compare les variations de chaque jour, pas les prix. Deux prix qui montent pendant des années ont l’air liés même si leurs journées n’ont rien en commun.',
      'Seuls les jours où les deux actifs ont un prix sont comparés. Le Bitcoin s’échange le dimanche, pas les actions\u00a0: sa variation du lundi couvre alors tout le week-end.',
      'Un jour dont la séance n’est pas finie est laissé de côté\u00a0: son prix n’est pas encore un cours de clôture.',
      `En dessous de ${MIN_CHANGES} variations communes, aucune corrélation n’est donnée.`,
      'Sous 100 variations, l’intervalle affiché vient de la méthode de Fisher, à 95\u00a0%. Elle suppose des jours indépendants et des variations proches d’une courbe en cloche. Les marchés ont plus de jours extrêmes que ça\u00a0: la vraie incertitude est sans doute plus large.',
      'La formule est la corrélation de Pearson sur les variations logarithmiques, la plus courante en finance.',
      'Limite connue\u00a0: les marchés ne ferment pas à la même heure. Tokyo a déjà fermé quand New York ouvre, et Paris ferme au milieu de la journée de New York. Ce décalage peut changer la corrélation mesurée, et souvent la baisser.',
      'Limite connue\u00a0: l’or, le pétrole, le gaz, le cuivre, l’argent et le blé sont des contrats à terme, qui expirent. Passer d’un contrat au suivant peut créer un petit saut que personne n’a gagné ni perdu.',
    ],
    go: 'Le voir sur de vrais marchés',
  },
};

export const TEXT: Record<Lang, typeof en> = { en, fr };

export const CATEGORY: Record<Lang, Record<AssetInfo['cat'], string>> = {
  en: { indices: 'Stock indices', stocks: 'Companies', crypto: 'Crypto', commodities: 'Commodities', bonds: 'Bonds and rates', fx: 'Currencies', etfs: 'Stocks by theme' },
  fr: { indices: 'Indices boursiers', stocks: 'Entreprises', crypto: 'Crypto', commodities: 'Matières premières', bonds: 'Obligations et taux', fx: 'Monnaies', etfs: 'Actions par thème' },
};
