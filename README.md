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
