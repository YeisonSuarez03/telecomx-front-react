# TelecomX Front (Vite + React + Tailwind + MUI + Redux Toolkit)

This project is a minimal scaffold for a React app using Vite, Tailwind CSS, Material UI, and Redux Toolkit with RTK Query.

Quick start (PowerShell):

```powershell
cd c:\Users\Yeison\Documents\GitHub\telecomx-front-react
npm install
npm run dev
```

Build:

```powershell
npm run build
npm run preview
```

Notes:
- RTK Query example calls https://jsonplaceholder.typicode.com/posts
- Tailwind is configured via `tailwind.config.cjs` and PostCSS
- MUI theme is in `src/theme.js`

Authorizer setup:

- Create a `.env` file at the project root (same folder as `package.json`) with the Authorizer URL:

```text
# .env
VITE_AUTHORIZER_URL=https://<your-authorizer-instance>.your-domain
```

Replace the URL above with your Authorizer instance URL. The app reads it via `import.meta.env.VITE_AUTHORIZER_URL`.

Routes:
- `/auth` — public auth (login/signup)
- `/` — protected home (requires login)
