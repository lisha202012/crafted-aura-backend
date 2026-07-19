# Crafted Aura — Product API

This is the backend the owner panel on the website is already wired up to use.
Until you deploy it, the site runs fine on its own with demo data — this is
only needed once you want product changes to actually save and show up for
every visitor, not just your browser tab.

Free stack: **MongoDB Atlas** (free 512MB cluster) + **Render** (free web service).

## 1. Create a free database (MongoDB Atlas)

1. Go to mongodb.com/cloud/atlas and create a free account.
2. Create a free **M0** cluster (any region close to you).
3. Under **Database Access**, add a database user with a username + password.
4. Under **Network Access**, add `0.0.0.0/0` (allow access from anywhere) — simplest for a small store.
5. Click **Connect > Drivers**, copy the connection string. It looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/...`

## 2. Configure this folder

1. Copy `.env.example` to `.env`.
2. Paste your connection string into `MONGO_URI`, replacing `<user>` and `<password>`.
3. Set `ADMIN_PASSCODE` to whatever passcode you want to type into the owner panel.

## 3. Run it locally (optional, to test first)

```bash
cd backend
npm install
npm start
```

You should see `Connected to MongoDB` and `Crafted Aura API listening on port 4000`.
Visit `http://localhost:4000/api/products` — it should return `[]` (empty, until you add products).

## 4. Deploy for free (Render)

1. Push this `backend` folder to a GitHub repo (or the whole project — Render can build from a subfolder).
2. On render.com, create a **New Web Service**, connect the repo.
3. Set:
   - **Root directory:** `backend`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
4. Add the same environment variables from your `.env` (`MONGO_URI`, `ADMIN_PASSCODE`) in Render's dashboard under **Environment**.
5. Deploy. Render gives you a URL like `https://crafted-aura-backend.onrender.com`.

## 5. Connect the website to it

Open `index.html`, find this line near the top of the `<script>` tag:

```js
const API_BASE_URL = '';
```

Change it to your Render URL + `/api`:

```js
const API_BASE_URL = 'https://crafted-aura-backend.onrender.com/api';
```

Reload the site. The owner panel (⚙ button, bottom-left) now saves for real —
anything added, edited, or deleted there is stored in MongoDB and shows up for
every visitor, on every device.

## Notes

- The free Render tier sleeps after inactivity — the first request after a
  while can take ~30 seconds to wake up. Fine for a small shop; upgrade later
  if that becomes annoying.
- The passcode gate is intentionally simple. It stops casual visitors from
  editing your catalog, but it is **not** real authentication — don't store
  anything sensitive behind it, and consider real login (e.g. a proper
  username/password with hashing, or a service like Clerk/Auth0) before this
  becomes a serious business.
- Each product can now hold **multiple photos** (drag to reorder in the owner
  panel — the first one is the cover shown on cards). They're sent as base64
  text inside the JSON body, which is why `server.js` raises Express's
  body-size limit to 20mb. For a bigger catalog with lots of photos per item,
  switching to real file uploads (e.g. Cloudinary's free tier) will be
  lighter than storing images as text in MongoDB.
