# 📸 InstaScope — Analyseur d'abonnés Instagram

Outil 100% local pour analyser vos abonnés et abonnements Instagram.  
Aucune connexion à Instagram, aucun risque de bannissement.

## Ce que ça fait

- **Non réciproques** — qui vous suivez mais qui ne vous suit pas en retour
- **Triage** — checklist pour vérifier les non-réciproques un par un
- **Fans** — qui vous suit mais que vous ne suivez pas
- **Désabonnés** — qui s'est désabonné (nécessite un ancien export)
- **Fantômes** — estimation des abonnés mutuels potentiellement inactifs
- **Dashboard** — statistiques globales et ratios

## Comment obtenir vos données Instagram

1. Ouvrez Instagram → **Paramètres** → **Centre de comptes**
2. **Vos informations et autorisations** → **Télécharger vos informations**
3. Sélectionnez votre compte, cochez **Abonnés et abonnements**
4. Format : **JSON** — Période : **Depuis le début**
5. Validez et attendez la notification (quelques minutes)
6. Téléchargez et décompressez l'archive
7. Vous trouverez les fichiers dans le dossier `followers_and_following/`

## Lancer le projet

### Prérequis
- [Node.js](https://nodejs.org) version 18 ou plus

### Installation

```bash
# Cloner le projet
git clone https://github.com/VOTRE-USERNAME/instascope.git
cd instascope

# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev
```

L'app s'ouvre sur `http://localhost:5173`

### Déployer en ligne

```bash
# Générer les fichiers de production
npm run build
```

Le dossier `dist/` contient le site prêt à déployer sur :
- **GitHub Pages** — poussez le contenu de `dist/` sur la branche `gh-pages`
- **Netlify** — glissez le dossier `dist/` sur netlify.com/drop
- **Vercel** — connectez le repo GitHub, ça se déploie automatiquement

## Sécurité & Vie privée

- ✅ Tout le traitement est fait **localement dans votre navigateur**
- ✅ Aucune donnée n'est envoyée sur internet
- ✅ Aucune connexion à votre compte Instagram
- ✅ Zéro risque de bannissement

## Licence

MIT — faites-en ce que vous voulez.
