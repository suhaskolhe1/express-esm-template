# create-express-esm

A zero-config CLI to scaffold a production-ready **Express.js** backend using **ES Modules (ESM)**, **MongoDB**, and a clean layered folder structure.

## Usage

```bash
npx create-express-esm my-app
```

Or with npm init:

```bash
npm create express-esm my-app
```

Then:

```bash
cd my-app
npm install
npm run dev
```

## What Gets Generated

```
my-app/
├── app.js               # Express app setup (CORS, middleware, routes, error handling)
├── bin/
│   └── www              # HTTP server entry point
├── src/
│   ├── config/
│   ├── controllers/
│   ├── db/
│   │   ├── constants.js # DB name constant
│   │   └── database.js  # Mongoose connection
│   ├── middleware/
│   ├── modal/           # Mongoose models
│   ├── routes/
│   ├── services/
│   └── utils/
├── .env
├── .gitignore
└── package.json
```

## Included Dependencies

| Package         | Purpose                        |
|-----------------|--------------------------------|
| `express`       | Web framework (v5)             |
| `mongoose`      | MongoDB ODM                    |
| `dotenv`        | Environment variable loading   |
| `cors`          | Cross-origin resource sharing  |
| `morgan`        | HTTP request logger            |
| `cookie-parser` | Cookie parsing middleware      |
| `body-parser`   | Request body parsing           |
| `joi`           | Schema validation              |
| `nodemon`       | Dev auto-reload (devDependency)|

## Environment Variables

The generated `.env` file includes:

```env
MONGODB_URI=mongodb://localhost:27017/
PORT=5000
NODE_ENV=development
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

## CORS Behavior

- **Development** (`NODE_ENV=development`) — all origins are allowed
- **Production** — only origins listed in `CORS_ORIGINS` are allowed

## Scripts

| Script        | Description              |
|---------------|--------------------------|
| `npm start`   | Start with Node          |
| `npm run dev` | Start with Nodemon       |

## Requirements

- Node.js >= 18

## License

MIT
