# dseller.site — The Dream Seller | Mendel GBEKOU

Site de Mendel GBEKOU, consultant social media marketing, et Iris, son assistante virtuelle.

## Comment le site est mis en ligne

Netlify est relié à ce dépôt GitHub. À chaque modification enregistrée ici, Netlify reconstruit et publie le site tout seul.

- Commande de construction : `npm run build` (déjà réglée dans `netlify.toml`)
- Dossier publié : `dist`
- Fonction serveur d'Iris : `netlify/functions/api.ts` (appelle `server.ts`)

## Réglages à faire dans Netlify (une seule fois)

| Variable | Rôle |
| --- | --- |
| `GEMINI_API_KEY` | Clé Gemini (gratuite sur aistudio.google.com). Sans elle, Iris fonctionne en mode menus. |
| `GEMINI_MODEL` | Facultatif. Modèle Gemini, `gemini-3.6-flash` par défaut (secours : `gemini-3.5-flash-lite`). |
| `VITE_GA_ID` | Facultatif. Identifiant Google Analytics (chargé seulement si le visiteur accepte). |

Formulaires Netlify : `iris-lead` (fiches prospects avec score chaud / tiède / froid), `formation-waitlist`, `quote-request`. Activer les notifications e-mail dans Site configuration → Notifications.

## Où changer les textes

Presque tout le contenu vient de **`src/content/facts.ts`** : offres, prix, chiffres, témoignages, études de cas, FAQ, section « Comment on travaille ensemble ». Le site, Iris (`iris-knowledge.ts`), les données pour Google et `llms.txt` lisent tous ce fichier.

## Lancer le site sur un ordinateur

```bash
npm install
npm run dev
```

Créer un fichier `.env.local` avec `GEMINI_API_KEY=...` pour tester Iris. Ne jamais publier ce fichier.
Diagnostic : https://dseller.site/api/health indique si la clé est bien lue (sans jamais l'afficher).
