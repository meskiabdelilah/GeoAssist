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

### Règles métier à appliquer dans le futur Site service

- Le site appartient à un compte `client`. Vérifier son rôle et son identité
  avant de lui permettre de gérer ses propres sites.
- À la création, vérifier que le secteur existe et qu'il est actif. Une
  future déclaration d'intervention doit aussi proposer uniquement les
  secteurs actifs. La création du site peut être indépendante d'une intervention.
- Après la première déclaration d'intervention, figer le secteur et la
  localisation. Le nom et l'adresse restent modifiables.
- Garder accessibles les sites et données historiques associés à un secteur
  devenu inactif. La suppression de site est hors périmètre.

Le schéma `Site` vérifie les champs requis et réutilise `PointSchema`.
Les coordonnées suivent l'ordre `[longitude, latitude]`, dans les bornes
`[-180, 180]` et `[-90, 90]`. Les références `ObjectId` expriment les
relations vers `User` et `Sector`. Le futur service devra vérifier
l'existence des documents, le propriétaire et l'état du secteur.
