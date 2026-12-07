# Comprendre LifeBalance — guide de lecture

Ce document explique **chaque bloc de code**, **pourquoi chaque technologie est utilisée**, et **comment le front, le back et la base communiquent**. Il est fait pour être lu tranquillement, sans rien lancer.

Sommaire :

1. [Vue d’ensemble : avant / après](#1-vue-densemble--avant--après)
2. [Le voyage d’une requête, pas à pas](#2-le-voyage-dune-requête-pas-à-pas)
3. [Le front-end, fichier par fichier](#3-le-front-end-fichier-par-fichier)
4. [Le back-end, fichier par fichier](#4-le-back-end-fichier-par-fichier)
5. [Authentification et autorisation](#5-authentification-et-autorisation)
6. [La base de données](#6-la-base-de-données)
7. [Vercel, Render, TiDB : qui fait quoi](#7-vercel-render-tidb-qui-fait-quoi)
8. [Variables d’environnement](#8-variables-denvironnement)
9. [Travailler en local](#9-travailler-en-local)
10. [Comment explorer le code soi-même](#10-comment-explorer-le-code-soi-même)
11. [Lexique](#11-lexique)
12. [Aide-mémoire pour une présentation](#12-aide-mémoire-pour-une-présentation)

---

## 1. Vue d’ensemble : avant / après

### L’application d’origine

Au départ, LifeBalance était un site statique :

| Fichier | Rôle |
| --- | --- |
| `index.html`, `tasks.html`, `budget.html`, `settings.html` | 4 pages séparées |
| `style.css` | tout le style, y compris le mode sombre |
| `app.js` | un seul script chargé sur les 4 pages |

Les données étaient stockées dans le navigateur avec `localStorage` :

```js
localStorage.setItem("myTasks", JSON.stringify(tasks));
```

Conséquences : si on changeait de navigateur ou d’ordinateur, les données disparaissaient. Il n’y avait aucun compte, aucun mot de passe, aucun serveur.

### La version actuelle

| Couche | Technologie | Rôle |
| --- | --- | --- |
| Navigateur | React | affiche les écrans et envoie les actions |
| Hébergement front | Vercel | sert les fichiers React compilés |
| API | Node.js + Express | reçoit les requêtes, vérifie l’utilisateur, parle à la base |
| Hébergement back | Render | fait tourner l’API 24 h/24 |
| Base | MySQL (TiDB Cloud) | stocke les comptes, tâches et transactions |

Schéma simplifié :

```
[ Navigateur ]
      │  https://lifebalance-nu.vercel.app
      ▼
[ React / Vercel ] ──── fetch + Bearer JWT ────▶ [ Express / Render ]
                                                        │
                                                        │ Sequelize
                                                        ▼
                                                  [ MySQL / TiDB ]
```

### Ce qui a changé, et ce qui n’a pas changé

**Pas changé :** les écrans, les couleurs, les boutons, la barre latérale, les conversions XOF/EUR/USD, le mode clair/sombre, les boutons Reset.

**Changé :**

- le HTML statique est devenu des composants React ;
- `localStorage` est devenu une base MySQL ;
- il y a maintenant un compte, un login et un logout ;
- chaque action passe par l’API ;
- le code est séparé en deux projets : `client/` et `server/`.

Les anciens fichiers HTML/CSS/JS sont toujours à la racine du dépôt, comme référence. Ils ne sont pas utilisés par la version déployée.

---

## 2. Le voyage d’une requête, pas à pas

Exemple : l’utilisateur coche une tâche sur le dashboard.

1. **Clic dans React**
   Le composant `Dashboard` appelle `toggle(task)`.

2. **Appel de l’API côté client**
   `api.updateTask(id, true)` appelle `request('/tasks/' + id, { method: 'PUT', ... })`.

3. **Ajout du token**
   `request()` lit le JWT stocké dans `localStorage` et ajoute l’en-tête :

   ```http
   Authorization: Bearer eyJhbGciOi...
   Content-Type: application/json
   ```

4. **Requête HTTP**
   Le navigateur envoie la requête vers `VITE_API_URL`, c’est-à-dire :

   ```
   https://lifebalance-api.onrender.com/api/tasks/3
   ```

5. **CORS**
   Le navigateur vérifie d’abord avec une requête `OPTIONS` que Render autorise le domaine Vercel. La réponse contient :

   ```http
   Access-Control-Allow-Origin: https://lifebalance-nu.vercel.app
   ```

6. **Middleware `authenticate` sur Render**
   Express vérifie le JWT, récupère l’utilisateur dans la base et met `req.user`.

7. **Route `/api/tasks/:id`**
   Elle cherche la tâche avec **deux conditions** :

   ```js
   where: { id: req.params.id, userId: req.user.id }
   ```

   Le `userId` garantit qu’un utilisateur ne peut pas modifier la tâche d’un autre.

8. **Sequelize → MySQL**
   `task.update({ completed: true })` devient un `UPDATE tasks SET completed = 1 WHERE id = ...`.

9. **Réponse JSON**
   Le serveur renvoie `{ task: { id, text, completed, ... } }`.

10. **Mise à jour de l’écran**
    React remplace la tâche dans son état local avec `setTasks(...)`. Le checkbox et le pourcentage se mettent à jour immédiatement.

Le même schéma s’applique à toutes les actions : ajouter une tâche, ajouter une dépense, changer la devise, se déconnecter.

---

## 3. Le front-end, fichier par fichier

### `client/package.json`

Déclare les dépendances et les commandes :

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview"
}
```

- `dev` lance le serveur local de développement avec rechargement automatique.
- `build` produit le dossier `dist/` envoyé à Vercel.
- React, React DOM et React Router sont les seules dépendances runtime.

### `client/vite.config.js`

```js
export default defineConfig({
  plugins: [react()]
});
```

Vite est le « compilateur » du front. Le plugin React permet d’écrire des fichiers `.jsx`.

### `client/index.html`

Point d’entrée minimal :

```html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

React vient remplacer `#root` par toute l’application.

### `client/src/main.jsx`

```jsx
<BrowserRouter>
  <AuthProvider>
    <App />
  </AuthProvider>
</BrowserRouter>
```

Trois enveloppes :

- `BrowserRouter` : active le routage par URL (`/tasks`, `/budget`…) ;
- `AuthProvider` : rend la session disponible partout ;
- `App` : contient les routes.

Le CSS global est importé ici.

### `client/src/App.jsx`

Définit les routes :

```jsx
<Route path="/login" element={<Login />} />
<Route element={<ProtectedRoute />}>
  <Route element={<Layout />}>
    <Route path="/" element={<Dashboard />} />
    <Route path="/tasks" element={<Tasks />} />
    <Route path="/budget" element={<Budget />} />
    <Route path="/settings" element={<Settings />} />
  </Route>
</Route>
```

Lecture :

- `/login` et `/register` sont publics ;
- toutes les autres pages passent d’abord par `ProtectedRoute` ;
- puis par `Layout`, qui affiche la barre latérale ;
- les pages sont ensuite rendues dans `<Outlet />`.

### `client/src/api.js`

C’est la **seule porte de sortie** vers le back.

```js
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')...
```

`import.meta.env.VITE_API_URL` est une variable **de build** : sa valeur est remplacée dans le code JavaScript au moment de `vite build`. En production, elle vaut `https://lifebalance-api.onrender.com/api`.

La fonction `request()` centralise :

- les headers JSON ;
- le token Bearer ;
- la gestion des erreurs ;
- la suppression du token si le serveur répond `401`.

```js
if (response.status === 401 && token) {
  setToken(null);
  window.dispatchEvent(new Event('lifebalance:unauthorized'));
}
```

L’événement personnalisé prévient `AuthContext` que la session est terminée, pour ramener l’utilisateur vers le login.

L’objet `api` est un simple catalogue de fonctions : `api.getTasks()`, `api.addExpense(category, amount)`, `api.saveSettings(...)`, etc. Les pages ne font jamais de `fetch` directement.

### `client/src/context/AuthContext.jsx`

C’est le **cerveau de la session**. Il garde trois états :

```js
const [user, setUser] = useState(null);
const [settings, setSettings] = useState(DEFAULT_SETTINGS);
const [loading, setLoading] = useState(true);
```

**Au chargement de l’appli** (`useEffect` vide) :

```js
if (!getToken()) { setLoading(false); return; }
const data = await api.me();
setUser(data.user);
setSettings({ currency: data.user.currency, theme: data.user.theme });
```

C’est ce qui explique le « je me reconnecte et je retrouve tout » : le token reste dans le navigateur, et `GET /auth/me` redemande les informations au serveur.

**Le thème** est appliqué au `<body>` :

```js
document.body.classList.toggle('dark-mode', settings.theme === 'Dark');
```

Exactement comme dans l’ancien `app.js`, sauf que la valeur vient maintenant de la base.

**Les actions** :

| Fonction | Effet |
| --- | --- |
| `login()` | appelle l’API, stocke le token, met l’utilisateur à jour |
| `register()` | idem après création du compte |
| `logout()` | appelle l’API puis supprime le token localement |
| `updateSettings()` | sauvegarde devise/thème puis met l’état à jour |

### `client/src/components/ProtectedRoute.jsx`

```js
if (loading) return <p className="center-message">Loading...</p>;
return user ? <Outlet /> : <Navigate to="/login" replace />;
```

- tant que la session n’est pas vérifiée, on attend ;
- si personne n’est connecté, on redirige vers `/login` ;
- sinon on affiche la page demandée.

### `client/src/components/Layout.jsx`

Reproduit l’interface d’origine :

```jsx
<header>...</header>
<main>
  <section className="nav-bar">
    <h2>LifeBalance</h2>
    <nav>
      <NavLink to="/" end className={navClass}>Dashboard</NavLink>
      ...
      <button className="nav-logout" onClick={handleLogout}>Log out</button>
    </nav>
  </section>
  <Outlet />
</main>
```

Le titre du `<header>` change selon l’URL (table `HEADERS`) : c’est une façon de garder les mêmes titres que les anciennes pages HTML sans duplicated le markup.

`NavLink` ajoute automatiquement la classe `active` sur le lien courant — l’ancien code le faisait à la main avec `class="active"`.

Le bouton **Log out** est positionné en bas de la barre latérale en CSS, pour rester visible.

### `client/src/pages/Dashboard.jsx`

Deux appels au montage :

```js
Promise.all([api.getTasks(), api.getBudget()])...
```

Il calcule le pourcentage :

```js
const percentage = tasks.length === 0
  ? 0
  : Math.round((completed / tasks.length) * 100);
```

Et affiche les finances avec `formatAmount(budget.income, settings.currency)`.

Les checkboxes du dashboard sont actives : cocher une tâche ici appelle la même API que sur la page Tasks.

### `client/src/pages/Tasks.jsx`

État local : `tasks`, `input`, `error`.

- `addTask()` : `api.addTask(text)` puis ajout dans le tableau ;
- `toggle()` : `api.updateTask(id, !completed)` ;
- `reset()` : `api.resetTasks()` puis `setTasks([])`.

À chaque fois, l’écran est mis à jour avec le retour du serveur, pas avec une supposition locale.

### `client/src/pages/Budget.jsx`

Trois formulaires. Après chaque ajout, la fonction `load()` rappelle `GET /api/budget` :

```js
await action();
resetFields();
await load();
```

Pourquoi recharger ? Parce que les **totaux** sont calculés côté serveur à partir des transactions. Cela évite d’avoir deux versions différentes des chiffres.

La liste affiche :

- `Income: +...`
- `Clothing: -...`
- `Savings: +...`

avec les mêmes classes CSS `income`, `expense`, `savings` que l’ancienne version.

### `client/src/pages/Settings.jsx`

Deux `<select>` contrôlés par React :

```jsx
value={currency} onChange={(event) => setCurrency(event.target.value)}
```

- **Save Changes** appelle `updateSettings({ currency, theme })` ;
- **Reset to Default** enregistre directement `XOF` + `Light`.

Le changement de thème est immédiat car `AuthContext` met à jour `settings.theme`, ce qui déclenche le `useEffect` sur `<body>`.

### `client/src/pages/Login.jsx` et `Register.jsx`

Nouveaux écrans. Ils utilisent le formulaire HTML natif (`required`, `type="email"`, `minLength="6"`) puis appellent `login()` ou `register()` du contexte.

S’ils sont déjà connectés, ils redirigent vers `/` avec `<Navigate>`.

### `client/src/utils/currency.js`

```js
export function convertCurrency(amount, currency) {
  if (currency === 'EUR') return amount / 655;
  if (currency === 'USD') return amount / 586;
  return amount;
}
```

Logique inchangée par rapport à l’ancien `app.js` : la base stocke toujours en XOF, EUR et USD ne servent qu’à l’affichage.

### `client/src/styles/style.css`

Le fichier d’origine est conservé à l’identique. Quelques règles ont été ajoutées :

- `.nav-logout` : bouton fixé en bas de la barre latérale ;
- `.nav-user` : email affiché sous le titre ;
- `.auth-page`, `.auth-card` : écrans de connexion ;
- `.form-error`, `.form-success` : messages ;
- variantes `dark-mode` pour ces nouveaux éléments.

### `client/vercel.json`

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

React Router gère les URL dans le navigateur. Si quelqu’un ouvre directement `/tasks`, Vercel doit renvoyer `index.html` puis laisser React décider. Sans cette règle : erreur 404.

### `client/public/_redirects`

Équivalent pour Netlify : `/* /index.html 200`.

### `client/.env.example` et `client/.gitignore`

- `.env.example` : modèle avec `VITE_API_URL=http://localhost:5000/api` ;
- `.gitignore` contient `.vercel` (dossier généré par le CLI Vercel).

---

## 4. Le back-end, fichier par fichier

### `server/package.json`

Dépendances :

| Package | Rôle |
| --- | --- |
| `express` | serveur HTTP et routes |
| `sequelize` | ORM : manipule la base avec des objets JavaScript |
| `mysql2` | pilote MySQL utilisé par Sequelize |
| `bcryptjs` | hachage des mots de passe |
| `jsonwebtoken` | création et vérification des JWT |
| `cors` | autorise le domaine Vercel |
| `dotenv` | lit le fichier `.env` |

Scripts : `dev` avec nodemon, `start` avec node (utilisé par Render).

### `server/.env.example`

Modèle des secrets : connexion MySQL, `JWT_SECRET`, `CLIENT_URL`, etc. Le vrai `.env` n’est jamais commité. Sur Render, ces valeurs sont saisies dans le dashboard.

### `server/src/app.js`

C’est le point d’entrée.

**Ordre des middleware — important :**

```js
app.use(cors({ origin(...) { ... } }));
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', ...);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/settings', settingsRoutes);
app.use((_req, res) => res.status(404).json(...));
app.use(errorHandler);
```

- CORS doit être avant les routes, sinon le navigateur bloque tout ;
- `express.json()` transforme le corps JSON en `req.body` ;
- le 404 attrape les routes inconnues ;
- `errorHandler` est toujours le dernier.

**CORS :**

```js
if (!origin || allowedOrigins.includes(origin) || /\.vercel\.app$/.test(origin))
```

`CLIENT_URL` contient l’URL Vercel. Les URL `*.vercel.app` sont aussi autorisées pour les previews.

**Démarrage :**

```js
await sequelize.authenticate();
await sequelize.sync({ constraints: ... });
app.listen(PORT, ...);
```

`sync()` crée les tables si elles n’existent pas. `constraints: false` évite les clés étrangères, que TiDB Starter ne gère pas par défaut.

`if (require.main === module) start();` permet de importer `app` dans un test sans lancer le serveur.

### `server/src/config/database.js`

```js
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: 'mysql',
  dialectOptions: DB_SSL === 'true' ? { ssl: { require: true, rejectUnauthorized: false } } : {}
});
```

- `dialect: 'mysql'` : on parle le protocole MySQL, même avec TiDB ;
- `DB_SSL=true` : obligatoire chez TiDB Cloud ;
- `rejectUnauthorized: false` : accepte le certificat du fournisseur ;
- le pool de connexions évite d’ouvrir une connexion par requête.

### `server/src/models/user.js`

```js
email: {
  type: DataTypes.STRING(255),
  unique: true,
  set(value) {
    this.setDataValue('email', String(value).trim().toLowerCase());
  }
}
```

Le setter normalise les emails : `Alice@Example.com` devient `alice@example.com`, donc pas de doublon.

```js
passwordHash: {
  type: DataTypes.STRING(255),
  field: 'password_hash'
}
```

Sequelize appelle la propriété `passwordHash` en JavaScript, mais la colonne SQL s’appelle `password_hash`.

```js
User.prototype.toJSON = function () {
  const { passwordHash, ...safeValues } = this.get();
  return safeValues;
};
```

**Point de sécurité clé :** à chaque `res.json(user)`, le hash est retiré. Même si un développeur renvoie l’objet entier, le mot de passe haché ne sort pas.

`currency`, `theme` et `role` sont des `ENUM` : la base refuse toute autre valeur.

### `server/src/models/task.js`

`text`, `completed`, plus les clés automatiques que Sequelize ajoute : `id`, `createdAt`, `updatedAt`, `userId`.

### `server/src/models/transaction.js`

```js
amount: { type: DataTypes.DECIMAL(12, 2) }
```

`DECIMAL` évite les erreurs d’arrondi des nombres flottants pour l’argent. TiDB renvoie la valeur sous forme de chaîne, d’où le `Number(...)` dans les routes.

### `server/src/models/index.js`

```js
User.hasMany(Task, { foreignKey: { name: 'userId', allowNull: false } });
Task.belongsTo(User, { foreignKey: 'userId' });
```

Ces associations permettent d’écrire `Task.findAll({ where: { userId } })` et de savoir quelle table possède la colonne.

### `server/src/middleware/auth.js`

**`signToken(user)`**

```js
jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
```

Le JWT contient l’id et le rôle. Il est signé : si quelqu’un modifie l’id, la signature ne correspond plus.

**`authenticate`**

1. lit `Authorization: Bearer ...` ;
2. vérifie la signature et l’expiration ;
3. recharge l’utilisateur dans la base ;
4. place l’utilisateur dans `req.user` ;
5. sinon renvoie `401`.

**`authorize(...roles)`**

```js
if (!allowedRoles.length || allowedRoles.includes(req.user.role)) return next();
return res.status(403).json(...);
```

- `401` = tu n’es pas connecté ;
- `403` = tu es connecté mais tu n’as pas le droit.

### `server/src/middleware/errorHandler.js`

Transforme les erreurs techniques en réponses JSON propres :

- erreur Sequelize de validation → `400` ;
- email dupliqué → `409` ;
- origine CORS refusée → `403` ;
- reste → `500` générique (on ne divulgue pas les détails).

### `server/src/utils/asyncHandler.js`

```js
module.exports = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
```

Express 4 ne gère pas tout seul les promesses rejetées. Ce petit wrapper envoie l’erreur à `errorHandler`.

### `server/src/routes/auth.js`

**Register**

```js
const user = await User.create({
  name: cleanName,
  email: cleanEmail,
  passwordHash: await bcrypt.hash(String(password), 12)
});
```

Le nombre `12` est le « coût » de bcrypt : plus il est haut, plus le calcul est long et difficile à attaquer.

**Login**

```js
const valid = user && await bcrypt.compare(password, user.passwordHash);
```

On ne stocke jamais le mot de passe en clair, donc on ne peut pas le comparer directement : bcrypt recalcule un hash à partir de ce qui a été tapé et compare les deux.

Le message d’erreur est volontairement le même pour un email inconnu ou un mauvais mot de passe : `Invalid email or password.` — ça évite de révéler quels emails existent.

**Logout**

Le JWT n’est pas stocké côté serveur : le client supprime simplement son token. La route existe pour confirmer proprement l’opération.

**Me**

`GET /auth/me` renvoie l’utilisateur connecté. C’est la route utilisée au rechargement de la page.

### `server/src/routes/tasks.js`

```js
router.use(authenticate);
```

Toutes les routes du fichier sont protégées.

- `GET /` : tâches de `req.user.id`, triées par id ;
- `POST /` : crée une tâche avec `userId: req.user.id` ;
- `PUT /:id` : cherche avec `id` **et** `userId` ;
- `DELETE /` : supprime uniquement les tâches de cet utilisateur.

### `server/src/routes/budget.js`

```js
function summarize(transactions) {
  const sums = { income: 0, expenses: 0, savings: 0 };
  ...
  return { ...sums, balance: income - expenses - savings, transactions };
}
```

Il n’existe **pas** de table « budget » : les totaux sont calculés à partir des transactions. Une seule source de vérité.

Les trois routes `POST /income`, `/expense`, `/savings` appellent la même fonction `addTransaction(req, res, type)`. La catégorie n’est obligatoire que pour une dépense.

### `server/src/routes/settings.js`

`GET` renvoie devise et thème ; `PUT` valide les valeurs puis `req.user.update(...)`. Comme les préférences sont sur la table `users`, elles reviennent automatiquement avec `/auth/me`.

### `render.yaml`

```yaml
services:
  - type: web
    name: lifebalance-api
    runtime: node
    rootDir: server
    plan: free
    buildCommand: npm install
    startCommand: npm start
    healthCheckPath: /api/health
```

Render lit ce fichier : il sait ainsi que le code Node se trouve dans `server/`, qu’il doit installer les dépendances, lancer `npm start`, et surveiller `/api/health`.

Les variables marquées `sync: false` sont demandées à la création ; `JWT_SECRET` est généré automatiquement (`generateValue: true`).

---

## 5. Authentification et autorisation

### Hachage, pas chiffrement

Un mot de passe **chiffré** pourrait être déchiffré avec une clé. Un mot de passe **haché** ne peut pas être retrouvé : on peut seulement recalculer un hash et comparer.

```
 inscription :  "secret123" ──bcrypt──▶ "$2a$12$K5..."
 connexion   :  "secret123" ──bcrypt──▶ "$2a$12$K5..."  == stocké ? ✅
```

Deux personnes ayant le même mot de passe n’auront pas le même hash, car bcrypt ajoute un sel aléatoire.

### JWT en trois parties

```
eyJhbGciOi... . eyJpZCI6MSwicm9sZSI6InVzZXIifQ . signature
   header            payload (id, role, expiration)
```

Le serveur vérifie la signature avec `JWT_SECRET`. Si elle est invalide : `401`.

### Les quatre routes en résumé

| Route | Quand | Résultat |
| --- | --- | --- |
| `POST /register` | création de compte | hash stocké + token renvoyé |
| `POST /login` | connexion | token renvoyé |
| `GET /me` | rechargement de la page | utilisateur + préférences |
| `POST /logout` | déconnexion | token supprimé côté client |

### Authentication vs Authorization

- **Authentication** : « qui es-tu ? » → le JWT ;
- **Authorization** : « as-tu le droit ? » → le rôle et les filtres `userId`.

Exemple concret : modifier la tâche id 3 alors qu’elle appartient à quelqu’un d’autre renvoie `404`, pas `403`. Pourquoi ? Parce que la requête cherche `id = 3 ET userId = mon id` : pour moi, cette tâche n’existe tout simplement pas. C’est une façon de ne pas révéler l’existence des données des autres.

### Pourquoi le token dans `localStorage` ?

Le front (Vercel) et le back (Render) sont sur deux domaines différents. Les cookies cross-domain demanderaient `SameSite=None; Secure` et une configuration plus délicate. Un token Bearer fonctionne simplement : le front l’envoie dans chaque requête.

Le prix à payer : il faut bien configurer CORS, et le token est accessible au JavaScript du site (d’où l’importance de ne pas mettre de secret dedans — le JWT ne contient que l’id et le rôle).

---

## 6. La base de données

### Les tables

| Table | Colonnes principales |
| --- | --- |
| `users` | `id`, `name`, `email`, `password_hash`, `currency`, `theme`, `role`, `createdAt`, `updatedAt` |
| `tasks` | `id`, `userId`, `text`, `completed`, `createdAt`, `updatedAt` |
| `transactions` | `id`, `userId`, `type`, `category`, `amount`, `createdAt`, `updatedAt` |

`type` vaut `income`, `expense` ou `savings`.

### Pourquoi stocker en XOF ?

L’ancienne applicationconvertissait déjà tout en XOF avant de sauvegarder. La base garde cette règle : une seule unité de stockage, et la devise choisie ne change que l’affichage. Si on stockait en EUR et en XOF en même temps, les totaux seraient incohérents.

### `sync()` et clés étrangères

`sequelize.sync()` crée les tables au démarrage si elles n’existent pas. C’est pratique pour un projet de cours. En production, on utiliserait plutôt des **migrations** (`DB_SYNC=false`).

`DB_SYNC_CONSTRAINTS=false` évite de créer des `FOREIGN KEY` : TiDB Cloud Starter ne les active pas par défaut. L’intégrité est donc assurée dans le code (filtres par `userId`) plutôt que par la base.

### Voir les données

TiDB Cloud → instance `lifebalance` → **SQL Editor** → sélectionner la base `lifebalance` :

```sql
SHOW TABLES;
SELECT id, name, email, currency, theme, role FROM users;
SELECT id, userId, text, completed FROM tasks;
SELECT id, userId, type, category, amount FROM transactions;
```

Au début, `users` est vide : c’est normal. Les lignes apparaissent après inscription sur le site.

---

## 7. Vercel, Render, TiDB : qui fait quoi

### Vercel — le front

Vercel prend le dossier `client/`, lance `npm run build`, obtient `client/dist`, et sert ces fichiers sur un CDN.

Points clés :

- **Root Directory = `client`** : sinon Vercel chercherait un `package.json` à la racine ;
- **Framework = Vite** : Vercel connaît la commande de build et le dossier de sortie ;
- **Build-time env** : `VITE_API_URL` doit exister *pendant* le build, sinon le bundle contient `localhost` ;
- **rewrites** : toutes les URLs renvoient `index.html` pour React Router ;
- URL gratuite : `*.vercel.app` ; un domaine personnalisé s’ajoute dans Settings → Domains.

### Render — l’API

Render est un « serveur » classique : il exécute un processus Node qui écoute sur un port.

- **Web Service**, pas Static Site : il y a du code serveur ;
- **Root Directory = `server`** ;
- **Build** : `npm install`, **Start** : `npm start` ;
- **Health check** `/api/health` : Render vérifie que le service répond ;
- **Plan gratuit** : le service se met en veine après 15 minutes sans requête, le premier accès prend ~1 minute ;
- **Auto-deploy** : un `git push` sur `main` relance un build.

### TiDB Cloud — la base

TiDB est compatible MySQL : on utilise le même pilote `mysql2` et le même dialecte Sequelize.

- plan **Starter** gratuit (5 GiB, 50 M requêtes/mois) ;
- port **4000** (pas 3306) ;
- **TLS obligatoire** → `DB_SSL=true` ;
- base utilisée : `lifebalance`.

### Pourquoi trois services ?

On pourrait tout mettre sur une seule machine, mais séparer permet de :

- servir le front depuis un CDN rapide (Vercel) ;
- garder les secrets et la logique sur un serveur (Render) ;
- garder les données dans une base gérée et sauvegardée (TiDB).

Le front ne touche jamais directement la base : il n’y a pas de mot de passe MySQL dans le code React.

### Le lien entre les deux

Deux mécanismes :

1. `VITE_API_URL` sur Vercel dit au front où est l’API ;
2. `CLIENT_URL` sur Render dit à l’API quel domaine est autorisé (CORS).

Si l’un des deux est faux : soit le front appelle la mauvaise URL, soit le navigateur bloque la réponse.

### Que se passe-t-il lors d’un `git push` ?

- Render : détecte le push, `npm install`, `npm start`, nouveau deploiement.
- Vercel : seulement si le projet est relié à GitHub. Sinon il faut redéployer manuellement ou avec le CLI.

---

## 8. Variables d’environnement

| Variable | Où | Rôle |
| --- | --- | --- |
| `VITE_API_URL` | Vercel (build) | URL de l’API pour le front |
| `PORT` | Render | port d’écoute (10000 chez Render) |
| `DB_HOST` | Render / `.env` | adresse TiDB |
| `DB_PORT` | Render / `.env` | `4000` |
| `DB_NAME` | Render / `.env` | `lifebalance` |
| `DB_USER` | Render / `.env` | utilisateur TiDB |
| `DB_PASS` | Render / `.env` | mot de passe TiDB |
| `DB_SSL` | Render / `.env` | active TLS |
| `DB_SYNC` | Render / `.env` | crée les tables au démarrage |
| `DB_SYNC_CONSTRAINTS` | Render / `.env` | désactive les clés étrangères |
| `JWT_SECRET` | Render / `.env` | signe les tokens |
| `JWT_EXPIRES_IN` | Render / `.env` | durée de validité (`7d`) |
| `CLIENT_URL` | Render / `.env` | origine autorisée par CORS |
| `NODE_ENV` | Render | `production` |

Règle : **jamais de secret dans le code**, seulement dans `.env` (local) ou dans le dashboard (déploiement). Les fichiers `.env.example` sont des modèles sans valeurs réelles.

---

## 9. Travailler en local

```bash
cd server
npm install
copy .env.example .env
npm run dev

# dans un autre terminal
cd client
npm install
copy .env.example .env
npm run dev
```

`server/.env` peut utiliser la base TiDB (avec `DB_SSL=true`) : c’est pratique pour tester exactement la même base qu’en production.

Build de production :

```bash
cd client && npm run build
```

Si `node_modules` est supprimé ou si le projet est cloné ailleurs, il faut refaire `npm install`. Sinon, rien à faire.

---

## 10. Comment explorer le code soi-même

Quelques exercices simples, dans VS Code :

1. **Suivre une action.** Ouvre `Tasks.jsx`, mets un `console.log` dans `addTask`, tape une tâche, regarde la console du navigateur.
2. **Voir la requête.** Onglet Network du navigateur → filtre `Fetch/XHR` → clique sur une requête `/api/tasks` → regarde l’onglet Headers (Authorization) et Response.
3. **Voir la session.** Dans la console : `localStorage.getItem('lifebalance_token')`.
4. **Voir le thème.** Dans la console : `document.body.classList.contains('dark-mode')`.
5. **Voir la base.** TiDB Cloud → SQL Editor → `SELECT * FROM tasks;`.
6. **Comprendre le hash.** Inscris un compte puis regarde `password_hash` : ça ne ressemble pas au mot de passe, c’est normal.
7. **Tester une protection.** Essaie `PUT /api/tasks/999` avec le token d’un autre compte : réponse `404`.

---

## 11. Lexique

| Terme | Sens simple |
| --- | --- |
| React | bibliothèque pour construire l’interface avec des composants |
| Composant | morceau d’interface réutilisable (`<Tasks />`, `<Layout />`) |
| State | donnée mémorisée par un composant, qui déclenche un redessin |
| useEffect | code exécuté après le rendu, souvent pour charger des données |
| Props | données passées d’un composant parent à un enfant |
| SPA | application d’une seule page, l’URL change sans recharger |
| Vite | outil qui compile React en fichiers statiques |
| Node.js | JavaScript côté serveur |
| Express | framework HTTP : routes, middleware, JSON |
| Middleware | fonction qui passe avant une route (auth, CORS, erreurs) |
| ORM | couche qui transforme des objets en SQL (Sequelize) |
| JWT | token signé qui prouve l’identité |
| bcrypt | fonction de hachage lente, faite pour les mots de passe |
| CORS | règle du navigateur qui autorise ou refuse un autre domaine |
| Hash | empreinte irréversible d’un mot de passe |
| Bearer | façon d’envoyer le token : `Authorization: Bearer xxx` |
| ENV | variable de configuration outside du code |
| Health check | route simple qui dit « le serveur est vivant » |
| Deploy | mettre une version en ligne |
| Build | transformer le code source en fichiers servables |

---

## 12. Aide-mémoire pour une présentation

**1. Qu’est-ce qui a changé par rapport au premier projet ?**
Le même interface, mais React à la place des pages HTML, une API Node à la place de `app.js`, MySQL à la place de `localStorage`, et des comptes avec login/logout.

**2. Pourquoi React ?**
Pour avoir une seule application avec des composants réutilisables et un état centralisé, au lieu de recharger 4 pages HTML.

**3. Pourquoi Node/Express ?**
Pour avoir un serveur qui vérifie l’identité, applique les droits et parle à la base. Le front ne doit jamais contenir les identifiants de la base.

**4. Pourquoi MySQL + Sequelize ?**
MySQL stocke les données durablement. Sequelize évite d’écrire le SQL à la main et gère les types, la validation et les relations.

**5. Pourquoi hacher les mots de passe ?**
Si la base fuit, l’attaquant ne récupère pas les mots de passe, seulement des empreintes inutilisables.

**6. Différence entre authentication et authorization ?**
Authentication vérifie qui tu es (JWT). Authorization vérifie ce que tu as le droit de faire (rôle + filtre `userId`).

**7. Comment les données reviennent-elles après reconnexion ?**
Le token reste dans le navigateur. Au chargement, `/auth/me` renvoie l’utilisateur et ses préférences ; les pages appellent `/tasks` et `/budget`.

**8. Comment le front parle au back ?**
Avec `fetch` via `api.js`. Chaque requête contient `Authorization: Bearer <token>`. La réponse est du JSON.

**9. Pourquoi CORS ?**
Le front est sur `vercel.app` et le back sur `onrender.com` : ce sont deux domaines différents. `CLIENT_URL` indique à Render quel domaine est autorisé.

**10. Que font Vercel, Render et TiDB ?**
Vercel sert le React, Render exécute l’API, TiDB stocke les données. Les variables d’environnement font le lien entre les trois.

---

Liens utiles :

- Application : https://lifebalance-nu.vercel.app
- API : https://lifebalance-api.onrender.com/api/health
- Procédure de déploiement : `DEPLOY_STEPS.md`
- Configuration du projet : `README.md`
