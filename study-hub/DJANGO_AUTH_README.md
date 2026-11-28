# Nexora Django authentication and Neon

The buildless Vercel site uses browser-local demo accounts and an on-screen demo code. This companion runs separately on localhost. Django stores accounts, sessions and enrolled authenticators in SQLite or the configured Neon development database.

## Start with SQLite

Use Python 3.10 or newer. From the repository root:

```sh
cd study-hub/django_auth_backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py test
python manage.py migrate
python manage.py check_database
python manage.py runserver
```

On Windows PowerShell, activate the virtual environment with `.venv\Scripts\Activate.ps1`. To use SQLite, leave `DATABASE_URL` unset in both the shell and `.env.local`.

Open [localhost:8000](http://127.0.0.1:8000/). Sign up, enter the displayed **setup key** into a time-based authenticator app, then enter its current six-digit code. Later logins require a fresh code from that same authenticator. The home page displays your username. Log out with the form, then try signing up with the same username using different capitalization.

## Connect an isolated Neon development branch

1. If you installed the tools under `~/.local/nexora-cli`, add them to this Terminal session. Use the installed Node folder if its version differs.

   ```sh
   export PATH="$HOME/.local/nexora-cli/node-v26.13.1-darwin-arm64/bin:$HOME/.local/nexora-cli/node_modules/.bin:$PATH"
   node --version
   neonctl --version
   neonctl auth
   neonctl projects list
   ```

   Complete the sign-in in the browser. Copy the project ID for your Study Hub project. Keep API keys and database URLs out of chat and terminal output.

2. In `study-hub/django_auth_backend/`, list the branches. Use an existing development branch, or create one with a read/write compute. A schema-only branch avoids copying parent data. Select the intended parent explicitly if creating a branch.

   ```sh
   PROJECT_ID='replace-with-your-project-id'
   DEV_BRANCH='nexora-dev'
   neonctl branches list --project-id "$PROJECT_ID"

   # Only if you need to create the branch:
   DEV_PARENT='replace-with-confirmed-parent-branch'
   neonctl branches create --project-id "$PROJECT_ID" --name "$DEV_BRANCH" --parent "$DEV_PARENT" --schema-only --no-secrets
   ```

3. Pin the development branch in the ignored CLI context. The helper verifies the branch, requests the pooled URL internally, and writes it to `.env.local` with owner-only permissions. The helper refuses default, protected, or production-named branches. Confirm that the named branch belongs to development.

   ```sh
   neonctl link --project-id "$PROJECT_ID" --branch "$DEV_BRANCH" --no-env-pull --no-config
   python3 configure_neon.py --project "$PROJECT_ID" --branch "$DEV_BRANCH"
   git check-ignore .neon .env.local .env.development
   ```

   If you already have an exported `DATABASE_URL` in this shell, use a fresh terminal or run `unset DATABASE_URL` before continuing. Shell variables take precedence. Use the helper's `--replace` only after confirming the development branch.

4. With the virtual environment active, verify the pooler, inspect the migration plan, apply it, and start Django.

   ```sh
   python manage.py check_database --require-neon
   python manage.py migrate --plan
   python manage.py migrate
   python manage.py showmigrations nexora_auth
   python manage.py runserver
   ```

## How it works

- Django uses `UserCreationForm` for password validation, hashing, and case-insensitive duplicate checks. `AuthenticationForm` validates credentials. A five-minute pending session gates access until TOTP succeeds, and the last accepted code window is saved to prevent reuse.
- The protected home uses `@login_required`. Logout uses a CSRF-protected POST and clears the Django session.
- `python-dotenv` reads the backend's `.env.local`. `dj-database-url` configures the database and `psycopg` connects over TLS. The hosted Neon pool handles connection reuse. Server-side cursors are disabled for transaction pooling.
- The default `python manage.py test` command uses a separate in-memory SQLite database. `check_database --require-neon` tests the live connection without showing credentials.
- Local settings generate a new Django secret on process restart unless you supply `NEXORA_DJANGO_SECRET_KEY`. The Vercel project excludes this companion. Keep the Django development server on loopback.

[Neon CLI documentation](https://github.com/neondatabase/neonctl) · [Django authentication documentation](https://docs.djangoproject.com/en/5.2/topics/auth/default/)
