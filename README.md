# SIGMAGPT

SIGMAGPT is a static chat frontend with an Express/Gemini backend and MongoDB chat history.

## Run locally

Start the backend from `Backend`:

```powershell
npm install
npm start
```

Start the frontend from `Frontend` in another terminal:

```powershell
npm install
npm start
```

Set `GEMINI_API_KEY` and `MONGODB_URI` in `Backend/.env`. Chat history is stored in the `sigmagpt` database by default; override it with `MONGODB_DB_NAME` if needed. The frontend is served at `http://localhost:5173`.

## Deploy the backend to Render

1. Connect this GitHub repository to Render and create a Blueprint from `render.yaml`.
2. Set `GEMINI_API_KEY` and `MONGODB_URI` as secret environment variables.
3. After the frontend is deployed, set `FRONTEND_URL` to its Vercel production URL.
4. Ensure MongoDB Atlas allows connections from the Render service's outbound IP addresses.

Render checks `/health` after startup.

## Deploy the frontend to Vercel

1. Import this repository into Vercel and set the project root directory to `Frontend`.
2. Set the `BACKEND_URL` environment variable to the Render service URL, without a trailing slash or `/api/chat`.
3. Deploy. The build writes that URL into the static frontend configuration.
4. Copy the Vercel production URL into Render's `FRONTEND_URL` environment variable and redeploy the backend if needed.

Never commit `Backend/.env`; use the deployment providers' environment-variable settings for secrets.
