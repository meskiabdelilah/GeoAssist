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