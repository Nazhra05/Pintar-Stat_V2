# Hosting: PINTAR-STAT on the VPS

Set up by the owner on 2026-12-25 (O-02). This repository is public: never write passwords, keys, admin addresses or the server's IP address here.

## What runs where
| Part | Value |
|---|---|
| Address | `https://pintar-stat.bps1310.cloud` (DNS record type A, name `pintar-stat`) |
| Server | Ubuntu 24.04 at Hostinger, managed with CloudPanel; other sites run on it too |
| Linux user | `pintarstat`, without admin rights |
| Code | `/home/pintarstat/htdocs/pintar-stat.bps1310.cloud`, a checkout of `main` |
| Node.js | 24.24.0, installed by CloudPanel in the user's `.nvm` |
| App | systemd service `pintar-stat` (no PM2: both would fight over the port), only on `127.0.0.1:3011`; nginx passes the domain on to it |
| Database | PostgreSQL 18, database `pintar_stat`, role `pintarstat` |
| Certificate | Let's Encrypt, made in CloudPanel |
| Backup | daily at 18:00 UTC (01:00 WIB) in `/var/backups/pintar-stat`, kept for about 14 days |

Do not touch the other sites, databases and ports, and do not reinstall the server or choose a new template: that would delete the other sites too.

In the commands below, "root" means the prompt `root@...`, and "app user" means after `su - pintarstat` and `cd ~/htdocs/pintar-stat.bps1310.cloud`. `exit` goes back to root.

## Publish an update
Pages can fail for a minute or two while the update runs, so choose a quiet moment.

1. As root, make a backup:
   ```text
   sudo -u postgres bash -c 'cd /tmp && pg_dump -Fc pintar_stat > /var/backups/pintar-stat/pintar_stat-before-$(date +%F-%H%M).dump && ls -lh /var/backups/pintar-stat'
   ```
2. As the app user, note the current version (needed to go back), then update:
   ```text
   git log -1 --oneline
   ```
   ```text
   git pull --ff-only && npm ci && npm run db:migrate && npm run db:seed:server && npm run build
   ```
   `db:seed:server` updates the list of Kelas, Langkah and OPD; it adds no accounts. Never run `npm run db:seed` here: it adds fictional agents.
3. Only when the build succeeded, as root:
   ```text
   systemctl restart pintar-stat && sleep 5 && systemctl is-active pintar-stat
   ```
4. Open the site, sign in, and open one Langkah.

## Go back to the previous version
As the app user, with the version noted before the update:
```text
git checkout <commit> && npm ci && npm run build
```
Then restart as in step 3. The next update starts with `git switch main`.

This does not undo a database migration. If the update changed the database and the old version fails, restore the backup as well.

## Restore a backup
Everything saved after the backup is lost. The current database is kept under another name, so the step can be undone. As root, with the name of the backup file filled in:
```text
systemctl stop pintar-stat
sudo -u postgres createdb --owner=pintarstat pintar_stat_new
sudo -u postgres bash -c 'cd /tmp && pg_restore -d pintar_stat_new /var/backups/pintar-stat/<file>.dump'
```
Only when that gave no error:
```text
sudo -u postgres psql -c 'ALTER DATABASE pintar_stat RENAME TO pintar_stat_old'
sudo -u postgres psql -c 'ALTER DATABASE pintar_stat_new RENAME TO pintar_stat'
systemctl start pintar-stat
```
Tested on 2026-12-25: a backup restored into an empty database gave the same row counts. The two renames have not been tried on the server yet.

The backups are on the same server. Keep a copy elsewhere, or switch on the VPS backup at Hostinger.

## Move or delete an account
There is no page for this, except that a public account can register for an OPD or BPS from its Profil. The admin can only reject somebody who still waits; for an approved account, as root, with the Google email filled in (small letters). Each answers `UPDATE 1` or `DELETE 1`; with `0` the email is wrong and nothing happened.

To BPS (or `umum`, or the slug of an OPD); the progress stays:
```text
sudo -u postgres psql pintar_stat -c "UPDATE users SET opd_id = (SELECT id FROM opds WHERE slug = 'bps'), updated_at = now() WHERE email = '<email>'"
```
Delete an account with its progress, when its owner asks for it. This cannot be undone:
```text
sudo -u postgres psql pintar_stat -c "DELETE FROM users WHERE email = '<email>'"
```

## Change the settings
The settings are in `.env` in the code folder, readable by the app user only. After a change, restart the service; a new build is not needed.

| Name | Value on the server |
|---|---|
| `DATABASE_URL` | `postgresql://pintarstat:<password>@127.0.0.1:5432/pintar_stat` |
| `AUTH_SECRET` | made by `npm run env:init`; changing it signs everybody out |
| `CLIENT_ID`, `CLIENT_SECRET` | from Google Cloud |
| `ADMIN_EMAIL` | the Google emails of the admins, separated by commas |
| `AUTH_URL` | `https://pintar-stat.bps1310.cloud` |
| `NEXT_PUBLIC_APP_URL` | `https://pintar-stat.bps1310.cloud` |

Without `AUTH_URL` the app takes `https://localhost:3011` for its own address in the sign-in callback (seen on 2026-12-25). Check it with:
```text
curl -s https://pintar-stat.bps1310.cloud/api/auth/providers
```

Google Cloud: the redirect URI is `https://pintar-stat.bps1310.cloud/api/auth/callback/google`, and the publishing status is "In production". The logo stays empty until brand verification is requested.

## When something is wrong
As root:
```text
systemctl status pintar-stat --no-pager | head -12
```
```text
journalctl -u pintar-stat -n 50 --no-pager
```
- **502 Bad Gateway:** the service is not running, or runs on another port than the App Port in CloudPanel (3011).
- **`redirect_uri_mismatch`:** the redirect URI in Google Cloud differs from the one above.
- **`password authentication failed`:** the password in `DATABASE_URL` is not the one of the role `pintarstat`.
- **`client password must be a string` or host `base`:** `DATABASE_URL` does not have the form above.

## Set up a new server
1. Make the DNS record, and in CloudPanel a Node.js site with the domain, a free App Port and its own site user.
2. As root: `sudo -u postgres createuser --pwprompt pintarstat`, then `sudo -u postgres createdb --owner=pintarstat pintar_stat`.
3. As the app user, in the site folder. It holds `.well-known` for the certificate, so `git clone` refuses it:
   ```text
   git init -b main && git remote add origin https://github.com/Nazhra05/Pintar-Stat_V2.git && git fetch origin && git checkout -B main --track origin/main
   ```
4. Check that nginx serves no project files before writing `.env`: `https://<domain>/package.json` must give 502, not the file.
5. `npm ci`, then `npm run env:init && chmod 600 .env`, and fill in `.env` as above.
6. `npm run db:migrate`, `npm run db:seed:server`, `npm run build`.
7. As root, write `/etc/systemd/system/pintar-stat.service`:
   ```text
   [Unit]
   Description=PINTAR-STAT
   After=network.target postgresql.service

   [Service]
   User=pintarstat
   WorkingDirectory=/home/pintarstat/htdocs/pintar-stat.bps1310.cloud
   Environment=NODE_ENV=production
   ExecStart=/home/pintarstat/.nvm/versions/node/v24.24.0/bin/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3011
   Restart=always
   RestartSec=5
   NoNewPrivileges=true
   PrivateTmp=true

   [Install]
   WantedBy=multi-user.target
   ```
   Then `systemctl daemon-reload && systemctl enable --now pintar-stat`. After a change of the Node.js version, correct the path in `ExecStart`.
8. Make the certificate in CloudPanel, only for this domain, without `www`.
9. As root, make the folder with `install -d -m 700 -o postgres -g postgres /var/backups/pintar-stat`, and write `/etc/cron.d/pintar-stat-backup`:
   ```text
   0 18 * * * postgres pg_dump -Fc pintar_stat > /var/backups/pintar-stat/pintar_stat-$(date +\%F).dump && find /var/backups/pintar-stat -name '*.dump' -mtime +14 -delete
   ```
