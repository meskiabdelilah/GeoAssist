# GeoAssist

Application MERN de gestion des interventions techniques géolocalisées.

## Prérequis

- Git
- Docker
- Docker Compose

## Installation et démarrage

### 1. Créer le volume MongoDB

```bash
sudo docker volume create geoassist-mongo-data
```

### 2. Construire et démarrer les services

```bash
sudo docker compose up -d --build
```

### 3. Accéder à l'application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000/api |
| Health Check | http://localhost:3000/api/health |

### 4. Exécuter les tests

```bash
sudo docker compose exec backend npm test
```

### 5. Arrêter les services

```bash
sudo docker compose down
```

Les données MongoDB sont conservées dans le volume externe `geoassist-mongo-data`.

## Authentification

Créer `server/.env` à partir de `server/.env.example` si nécessaire. Définir
`JWT_SECRET` avec une valeur privée et `JWT_EXPIRES_IN` avec la durée souhaitée.
Utiliser `http://localhost:5173` pour respecter l'origine CORS du backend.

```bash
sudo docker compose exec backend npm run seed:users
npm --prefix client run lint
npm --prefix client run build
```

Les comptes ci-dessous sont des fixtures de développement créées par le seeder.

| Rôle | Email | Mot de passe de test |
|---|---|---|
| Client | `client1@geoassist.test` | `Client123!` |
| Technician | `tech1@geoassist.test` | `Tech123!` |

| Route | Comportement |
|---|---|
| `/` et `/login` | Connexion ou redirection vers le dashboard du compte connecté |
| `/client/dashboard` | Réservé au rôle `client` |
| `/technician/dashboard` | Réservé au rôle `technician` |
| `/403` | Accès refusé |
| Autre URL | Page introuvable |

Le formulaire valide les données avec Zod puis appelle `POST /api/auth/login`.
Le frontend conserve le JWT dans `sessionStorage` et le profil en mémoire.
Au rafraîchissement, Axios envoie le JWT à `GET /api/auth/me`. Le dashboard
reste masqué le temps de la vérification. Un rejet du JWT termine la session.
Une panne réseau permet de réessayer avec le même jeton.

**Logout** efface le jeton, le profil et le cache React Query. Le JWT reste
valide côté serveur jusqu'à son expiration. Les guards React Router gèrent
la navigation. Le backend reste responsable de l'authentification et des
autorisations sur les API.

`sessionStorage` persiste au rafraîchissement du même onglet. Tout script
exécuté dans l'origine peut lire le JWT, notamment en cas de XSS. Passer à un
cookie `HttpOnly` demanderait au backend d'émettre et de lire ce cookie, ainsi
qu'une configuration des credentials, de CORS et de la protection CSRF.

Pour vérifier localement, se connecter avec chaque rôle, rafraîchir le
dashboard, puis ouvrir le dashboard de l'autre rôle et vérifier `/403`.
Après **Logout**, rouvrir directement un dashboard et vérifier la redirection
vers `/login`. Pour tester un jeton invalide, remplacer la valeur
`geoassist.token` par `invalid` dans DevTools puis rafraîchir. Pour tester une
panne, bloquer temporairement les requêtes vers l'API dans DevTools, rafraîchir
une session valide, puis réactiver les requêtes et cliquer sur **Try again**.
En production, configurer l'hébergement du frontend pour servir `index.html`
sur les routes de l'application.

## Secteurs et sites — phase 1

Le seeder ajoute les secteurs de développement suivants. Il conserve les
valeurs et les dates des documents déjà présents, même lorsque leur libellé
ou leur disponibilité a changé.

| Code | Libellé | Actif à la création |
|---|---|---|
| `CASA-CENTRE` | Casablanca Centre | Oui |
| `CASA-ANFA` | Casablanca Anfa | Oui |
| `CASA-HAY-HASSANI` | Casablanca Hay Hassani | Non |

```bash
sudo docker compose exec backend npm run seed:sectors
sudo docker compose exec backend npm run seed:sectors
sudo docker compose exec backend npm test -- --runInBand
```

Avec une configuration locale dans `server/.env`, exécuter
`npm --prefix server run seed:sectors` sur l'hôte. À la seconde exécution,
les trois lignes doivent indiquer `Skipped`. Le code est normalisé en
majuscules après suppression des espaces aux extrémités. MongoDB impose
son unicité avec un index.

### GET /api/sectors

Envoyer le JWT d'un compte `client` dans l'en-tête
`Authorization: Bearer <token>`. Le statut `200` retourne les secteurs
actifs, triés par libellé puis par code.

```json
{
  "sectors": [
    {
      "id": "507f1f77bcf86cd799439011",
      "code": "CASA-ANFA",
      "label": "Casablanca Anfa"
    }
  ]
}
```

Quand aucun secteur ne correspond, la réponse est `{"sectors":[]}`. Un
JWT absent ou invalide donne `401`, un compte `technician` reçoit `403`
et une erreur de lecture des secteurs donne `500`. Pour vérifier les
statuts localement, appeler la route sans en-tête, puis se connecter avec
les deux comptes de test et répéter l'appel avec chaque JWT. Après le
seeding d'une base neuve, vérifier que `CASA-HAY-HASSANI` est absent de
la liste.

## Sites, signalements et disponibilité

### Données locales

```bash
docker compose exec backend npm run seed:users
docker compose exec backend npm run seed:sectors
docker compose exec backend npm run seed:sites
docker compose exec backend npm run seed:interventions
```

Pour une exécution sur l'hôte, remplacer `docker compose exec backend npm run`
par `npm --prefix server run` et configurer `server/.env`. Les seeders Sites et
Signalements insèrent respectivement six sites et dix signalements, puis
ignorent leurs identifiants fixes aux exécutions suivantes. Ils ne modifient
pas les fiches existantes. Ils réutilisent les comptes et secteurs déjà
seedés. Les signalements de démonstration passent par le service de création
et démarrent tous en `pending`, avec un événement initial cohérent.

### Contrats HTTP

Les routes utilisent le JWT Bearer. Les erreurs indiquent un `message`
dans le corps JSON. Les listes et détails de sites préservent le libellé et
l'état actif ou inactif du secteur.

| Méthode et chemin | Rôle | Corps ou paramètres | Succès |
|---|---|---|---|
| `GET /api/sites` | client | — | `200 { sites }` |
| `GET /api/sites/:id` | client | — | `200 { site }` |
| `POST /api/sites` | client | `name`, `address`, `sector`, `location` | `201 { site }` |
| `PATCH /api/sites/:id` | client | Sous-ensemble des mêmes champs | `200 { site }` |
| `GET /api/interventions` | client | Filtres facultatifs `status`, `site`, `sector` | `200 { interventions }` |
| `GET /api/interventions/:id` | client | — | `200 { intervention }` |
| `POST /api/interventions` | client | `title`, `description`, `site` | `201 { intervention }` |
| `PATCH /api/technicians/me/availability` | technician | `{ "isAvailable": true }` (booléen strict) | `200 { user }` |

Un JWT manquant ou invalide donne `401`. Un rôle incorrect donne `403`. Une
ressource inexistante ou détenue par un autre client donne `404`. Une saisie
invalide ou un secteur indisponible donne `400`. Une modification des
coordonnées ou du secteur verrouillés, ou un conflit d'écriture sur un site,
donne `409`. Les échecs inattendus donnent `500`.

Une localisation a la forme `{"type":"Point","coordinates":[-7.6,33.6]}`.
Le serveur prend le propriétaire dans `req.user`. Le signalement copie le
secteur et la localisation après vérification du site et de l'activité du
secteur. Le serveur crée la date, l'état initial et l'historique initial
avec l'identité du client. Le passage à indisponible modifie uniquement le
profil du technicien. Les réponses de connexion et de `/api/auth/me`
incluent sa disponibilité pour synchroniser l'interface.

| Valeur stockée | Terme métier | Libellé UI |
|---|---|---|
| `pending` | À prendre en charge | Awaiting assignment |
| `assigned` | Affectée | Assigned |
| `in_progress` | En cours | In progress |
| `completed` | Terminée | Completed |

### Protection du site et limites

Une création de signalement réserve le document Site par une écriture
atomique dans `pendingReport`. Le PATCH de secteur ou de coordonnées exige
l'absence de cette réservation et de signalement antérieur, et vérifie que
les valeurs lues correspondent toujours aux valeurs stockées. Une fois
l'insertion confirmée, le service marque `hasReports` et retire la réservation.
Le nom et l'adresse restent éditables. Aucun replica set n'est nécessaire
pour ces conditions sur un seul document.

Site et Intervention restent deux documents distincts. Si le processus est
interrompu après la réservation, ou si la base ne confirme pas le résultat
de l'insertion, le site peut rester réservé. Les modifications géographiques
et les nouveaux rapports sont alors bloqués. Pour résoudre l'incident,
arrêter le processus concerné, examiner l'Intervention référencée par
`pendingReport` et l'historique du site, puis réconcilier `hasReports` et
retirer la réservation sur ce site. Éviter un déverrouillage automatique
tant qu'une insertion pourrait être en cours. L'état du secteur est vérifié
avant insertion, sans transaction commune avec une future administration
des secteurs.

### Interfaces et points d'intégration

- **Carte de sélection** · `SiteForm` dans `client/src/pages/SitesPage.jsx`.
  Renseigner les mêmes champs contrôlés `longitude` et `latitude` que la
  saisie manuelle, et respecter le verrouillage pour un site déjà signalé.
- **Position et recherche de proximité** · `AvailabilityPanel` dans
  `client/src/pages/DashboardPage.jsx`, puis la route `/technician/nearby`
  dans `client/src/App.jsx`. Le modèle Intervention contient la localisation
  GeoJSON et peut recevoir l'index géospatial lors de cette phase.
- **Affectation, cycle de vie et notes** · `server/src/models/Intervention.js`.
  Le schéma fournit `technician`, `status`, `closedAt`, `notes` et
  `history`. Les emplacements UI sont `/technician/mission` et
  `/technician/history`. Le détail client affiche déjà l'historique en lecture seule.
- **Statistiques** · `/client/statistics` dans `client/src/App.jsx`.

Le layout utilise le logo local du nouveau login lorsqu'il est présent et
affiche le nom GeoAssist depuis un clone sans cet asset.

### Vérifications locales

```bash
npm --prefix server test -- --runInBand
npm --prefix client run lint
npm --prefix client run build
```

Avec les comptes de développement, créer un site, modifier ses coordonnées,
signaler un problème sur ce site et rouvrir le formulaire du site. Les
coordonnées et le secteur doivent être verrouillés, tandis que le nom
reste éditable. Vérifier les filtres et le détail du signalement, se
déconnecter, puis changer la disponibilité avec le compte technician.
Après rafraîchissement, vérifier que le profil et la disponibilité sont
restaurés.
