# Buenro Technical Test

## Installation

```bash
npm install
```

## Démarrage

```bash
# Démarrer MongoDB et l'application
docker-compose up -d

# L'application est accessible sur http://localhost:3000
```

## Arrêt

```bash
docker-compose down
```

## Stack

- NestJS
- MongoDB
- Prisma
- Docker

## 🐳 Docker

Le projet est entièrement containerisé :

- ✅ MongoDB avec authentification
- ✅ Application NestJS avec hot-reload
- ✅ Volumes persistants pour les données
- ✅ Configuration réseau isolée
- ✅ Un seul prérequis : Docker Desktop

Voir [DOCKER-DETAILS.md](./DOCKER-DETAILS.md) pour les détails techniques.

## 🛠️ Développement Local (sans Docker)

```bash
# Installer les dépendances
npm install

# Générer le client Prisma
npx prisma generate

# Démarrer MongoDB (avec Docker)
docker-compose up -d mongodb

# Démarrer l'application
npm run start:dev
```

## 📝 Commandes Utiles

### Docker

```bash
npm run docker:up       # Démarrer l'environnement
npm run docker:down     # Arrêter l'environnement
npm run docker:logs     # Voir les logs en temps réel
```

### Scripts

```bash
./start.sh              # Démarrer tout automatiquement
./validate-setup.sh     # Valider la configuration
```

### Prisma

```bash
npm run prisma:generate # Générer le client Prisma
npx prisma studio       # Interface graphique pour la DB
```

### Tests

```bash
npm test                # Tests unitaires
npm run test:e2e        # Tests e2e
npm run test:cov        # Coverage
npm run test:watch      # Watch mode
```

### Build & Lint

```bash
npm run build           # Compiler le projet
npm run lint            # Linter le code
npm run format          # Formater le code
```

## 🔐 Credentials MongoDB

- **Host**: localhost
- **Port**: 27017
- **Username**: admin
- **Password**: admin123
- **Database**: buenro_db
- **Connection String**: `mongodb://admin:admin123@localhost:27017/buenro_db?authSource=admin`

## 📁 Structure du Projet

```
buenro-technical-test/
├── 📚 Documentation/
│   ├── README.md               # Ce fichier
│   ├── QUICK-START.md          # Guide rapide
│   ├── API-DOCS.md             # Doc API
│   ├── DOCKER-DETAILS.md       # Détails Docker
│   ├── TROUBLESHOOTING.md      # Dépannage
│   ├── CI-CD-GUIDE.md          # CI/CD
│   └── SUMMARY.md              # Résumé
├── 🐳 Docker/
│   ├── docker-compose.yml      # Orchestration
│   ├── Dockerfile              # Image app
│   └── .dockerignore           # Exclusions
├── ⚙️ Configuration/
│   ├── .env                    # Variables d'env
│   ├── .env.example            # Template
│   ├── tsconfig.json           # Config TypeScript
│   ├── nest-cli.json           # Config NestJS
│   └── eslint.config.mjs       # Config ESLint
├── 🗄️ Prisma/
│   ├── schema.prisma           # Schéma DB
│   └── prisma.config.ts        # Config Prisma
├── 💻 Source/
│   └── src/
│       ├── main.ts             # Point d'entrée
│       ├── app.module.ts       # Module principal
│       ├── app.controller.ts   # Routes API
│       ├── app.service.ts      # Logique métier
│       └── prisma.service.ts   # Service Prisma
├── 🧪 Tests/
│   └── test/
│       └── app.e2e-spec.ts     # Tests e2e
└── 🚀 Scripts/
    ├── start.sh                # Démarrage auto
    └── validate-setup.sh       # Validation
```

## 🧪 Tests

```bash
# Tests unitaires
npm test

# Tests e2e (nécessite MongoDB)
docker-compose up -d mongodb
npm run test:e2e

# Coverage
npm run test:cov

# Watch mode
npm run test:watch
```

## � Validation de l'Installation

Pour vérifier que tout est correctement configuré :

```bash
./validate-setup.sh
```

Ce script vérifie :

- ✅ Docker installé et lancé
- ✅ Node.js et npm installés
- ✅ Dépendances installées
- ✅ Fichiers de configuration présents
- ✅ Le projet compile

## 🐛 Problèmes ?

Consultez le [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) pour :

- Problèmes Docker
- Problèmes Prisma
- Problèmes de connexion MongoDB
- Ports déjà utilisés
- Et bien plus...

## 🎯 Modèle de Données

Le projet inclut un modèle `User` exemple :

```prisma
model User {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Pour ajouter d'autres modèles :

1. Modifiez `prisma/schema.prisma`
2. Exécutez `npx prisma generate`
3. Utilisez dans vos services

## 🚀 Déploiement

Voir [CI-CD-GUIDE.md](./CI-CD-GUIDE.md) pour :

- Configuration GitHub Actions
- Configuration GitLab CI
- Déploiement Heroku
- Déploiement AWS
- Et plus...

## 📞 Support

- **Guide rapide** : [QUICK-START.md](./QUICK-START.md)
- **Dépannage** : [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- **Résumé complet** : [SUMMARY.md](./SUMMARY.md)

## ✨ Fonctionnalités

- ✅ API REST fonctionnelle
- ✅ Base de données MongoDB
- ✅ ORM Prisma configuré
- ✅ Docker Compose complet
- ✅ Hot-reload en développement
- ✅ Tests unitaires et e2e
- ✅ TypeScript strict
- ✅ ESLint configuré
- ✅ Documentation complète
- ✅ Scripts de démarrage automatiques
- ✅ Validation de l'environnement
- ✅ Zero configuration pour les évaluateurs

## 📄 Licence

UNLICENSED - Projet de test technique
