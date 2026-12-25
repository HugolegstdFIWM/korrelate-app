# Korrelate

**Est-ce que les marchés bougent ensemble ?** Korrelate est un site éducatif et gratuit. Il montre les liens entre les actions, l'or, les obligations, les monnaies et les cryptos, et il explique la corrélation à quelqu'un qui n'en a jamais entendu parler.

**Voir le site : [korrelate.vercel.app](https://korrelate.vercel.app)**

*[English version](README.md)*

![La page Corrélations : une grille de corrélations et la lecture d'une paire](docs/correlations-fr.png)

## Ce qu'on y trouve

- **Comprendre** : ce qu'est la corrélation, avec un curseur de −1 à +1, six pièges à éviter et trois questions pour se tester.
- **Corrélations** : jusqu'à 8 actifs parmi 52, sur 1 mois à 3 ans. Un clic sur un nombre le traduit en mots simples, montre chaque journée comme un point, et montre comment le lien a changé.
- En français et en anglais, en clair et en sombre, sur ordinateur et sur téléphone.

## Le lancer

Il faut [Node.js](https://nodejs.org) 20.9 ou plus récent. Il n'y a ni clé API ni base de données.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000.

| Commande | Ce qu'elle fait |
|---|---|
| `npm test` | Teste les calculs et la liste des actifs |
| `npm run typecheck` | Vérifie les types |
| `npm run build`, puis `npm start` | Construit et lance la version de production |

## Comment les nombres sont calculés

- **Les variations de chaque jour, pas les prix.** Deux prix qui montent pendant des années ont l'air liés même si leurs journées n'ont rien en commun.
- **Associées par date.** Le Bitcoin s'échange le dimanche, pas les actions. Seuls les jours où les deux actifs ont un prix sont comparés.
- **Corrélation de Pearson** sur les variations logarithmiques. Le graphique du passé utilise les 30 séances qui précèdent chaque point.
- **Rien n'est inventé.** Si un prix ne peut pas être lu, le site le dit. Les seules données inventées sont dans la leçon, et c'est écrit.

Limites connues : les marchés ne ferment pas à la même heure, ce qui peut changer la corrélation mesurée entre Tokyo ou Paris et New York, et souvent la baisser ; les dividendes ne sont pas comptés. Les mots « léger », « net » et « très fort » suivent une convention choisie pour ce site (0,2, 0,5 et 0,8).

## Comment c'est construit

Next.js 16, React 19, TypeScript et Chart.js.

```
app/          les pages, et api/market-data : le seul code serveur, qui lit les prix
components/   ce qu'on voit à l'écran
lib/          catalog.ts (actifs), math.ts (calculs), i18n.ts (tous les textes)
styles/       couleurs et mise en page
public/       logo et polices
```

Pour ajouter un actif, il suffit d'une entrée dans `lib/catalog.ts`, avec son symbole Yahoo Finance et sa description dans les deux langues. Le serveur refuse tout symbole absent de cette liste.

## Le mettre en ligne

Le projet tourne sur [Vercel](https://vercel.com) sans aucun réglage : importer le dépôt et déployer.

## Crédits

Fait par [Hugo Legrand](https://www.linkedin.com/in/hugo-legrand-njal/). Les polices Inter, Newsreader et IBM Plex Mono sont sous licence SIL Open Font ; les licences sont dans `public/fonts`.

Le style visuel est inspiré de [QuantPad](https://quantpad.ai/). Korrelate est indépendant, sans affiliation avec QuantPad, Yahoo ou les entreprises citées. Next.js, React et Chart.js sont sous licence MIT.

Le code est open source, sous [licence MIT](LICENSE) : réutilisez-le librement, en gardant le crédit à Hugo Legrand. Elle ne couvre ni les prix, ni les noms des actifs, ni les polices.

C'est un projet éducatif, pas un conseil en investissement. Les mentions légales complètes sont sur la page `/legal` du site.
