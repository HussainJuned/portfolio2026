# Portfolio API

Express + SQLite API behind the admin panel at `/admin`. It stores all site content
(profile, contact, skills, projects, theme) and uploaded images, and serves:

| Path                  | What                                                        |
| --------------------- | ----------------------------------------------------------- |
| `GET /api/content`    | Everything the public site shows (no login needed)          |
| `/api/auth/*`         | Login, logout, session check, password change               |
| `/api/admin/*`        | Content edits and image uploads (login required)            |
| `GET /uploads/<file>` | Uploaded images                                             |

It imports types and starting content from `../shared`, so it runs from a checkout of the
whole repo, not from this folder alone.

## Local development

```sh
cd server
npm install
npm run create-admin -- yourname   # asks for a password (10+ characters)
npm run dev                        # API on http://127.0.0.1:3001
```

Then run `npm run dev` in the repo root. Vite forwards `/api` and `/uploads` to the API.
Open http://localhost:5173/admin.

The first start creates `server/data/portfolio.db` and fills it from `shared/defaults.ts`.
`server/data/` (database and uploads) is gitignored.

- **Migrations:** `src/db.ts` tracks a schema version in SQLite's `user_version`, so older
  databases are upgraded once at startup. Version 2 added work experience.
- **Unused images:** at startup and every 6 hours, uploads that no content refers to
  (including images linked in Markdown write-ups) are deleted. Only files older than 24 hours
  are removed, so an image you uploaded but haven't saved yet is kept.

## Settings

All optional, via environment variables:

| Variable         | Default                    | Notes                                                |
| ---------------- | -------------------------- | ---------------------------------------------------- |
| `PORT`           | `3001`                     |                                                      |
| `HOST`           | `127.0.0.1`                | Keep it local; Caddy is the public entry point.      |
| `DB_PATH`        | `server/data/portfolio.db` |                                                      |
| `UPLOAD_DIR`     | `server/data/uploads`      | Keep it outside `~/sites/portfolio`. The deploy's `rsync --delete` would wipe it. |
| `NODE_ENV`       |                            | Set to `production` on the server (HTTPS-only cookie). |
| `SECURE_COOKIES` | on in production           | `false` only if you test production mode over plain HTTP. |
| `TRUST_PROXY`    | `loopback`                 | Where Caddy connects from. `uniquelocal` when the API runs in Docker (Caddy on the Docker network). |

## Deploying on the Oracle server

The GitHub Action only uploads the built site (`dist/`) into `~/sites/portfolio`. Its deploy
key can't run commands, so you set up the API once by hand and update it with `git pull`.

### 1. Install and create the admin

Node 22+ and build tools for the SQLite module (`sudo apt install build-essential python3`
if `npm ci` fails building `better-sqlite3`).

```sh
git clone https://github.com/HussainJuned/portfolio2026.git ~/portfolio2026
cd ~/portfolio2026/server
npm ci
NODE_ENV=production npm run create-admin -- yourname
```

### 2. Run it as a service

`/etc/systemd/system/portfolio-api.service`:

```ini
[Unit]
Description=Portfolio API
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/portfolio2026/server
Environment=NODE_ENV=production
ExecStart=/usr/bin/npm start
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now portfolio-api
curl http://127.0.0.1:3001/api/health   # {"ok":true}
```

### 3. Route it through Caddy

The site now has real URLs (`/projects/...`, `/admin`), so Caddy must also fall back to
`index.html` for paths that aren't files. Merge this into your existing site block:

```caddy
hussainjuned.com {
	handle /api/* {
		reverse_proxy 127.0.0.1:3001
	}
	handle /uploads/* {
		reverse_proxy 127.0.0.1:3001
	}
	handle {
		root * /home/ubuntu/sites/portfolio
		try_files {path} /index.html
		file_server
	}
}
```

Then `sudo systemctl reload caddy`.

### Updating the API later

```sh
cd ~/portfolio2026 && git pull && cd server && npm ci && sudo systemctl restart portfolio-api
```

### Backups

All content lives in `server/data/`. Back up that folder. To copy the database safely while
the API is running, use `sqlite3 portfolio.db ".backup backup.db"`.

### Forgot the password?

On the server, run `NODE_ENV=production npm run create-admin -- yourname` again. That resets
the password and logs out every session.
