# Nexora Django authentication

Nexora's static Vercel site uses browser-local demo accounts and an on-screen verification code. This companion app runs separately on localhost and uses Django's database-backed authentication and cookie-based sessions. It does not share credentials, sessions, or progress with the static site. The Django flow uses standard username and password authentication.

## Run locally

Use Python 3.10 or newer. From the repository root, run:

```sh
cd study-hub/django_auth_backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py test
python manage.py runserver
```

On Windows PowerShell, activate the virtual environment with `.venv\Scripts\Activate.ps1`.

Open [localhost:8000](http://127.0.0.1:8000/). Unauthenticated visitors are sent to the login page. Choose **Create an account**, complete the form, and confirm that the protected page displays your username. Log out, try to create the same username with different capitalization, then log in with your original account.

## How it works

- `manage.py`, `settings.py`, `urls.py` and `wsgi.py` make the project runnable. Settings enable SQLite, Django auth, session middleware, CSRF protection, template discovery and password validators.
- `SignupForm` extends Django's `UserCreationForm`. It rejects case-insensitive duplicates, normalizes new usernames to lowercase, and inherits password validation and hashing. The database uniqueness constraint provides a second check when saving.
- The login view uses `AuthenticationForm` to validate credentials. The built-in `login()` function associates the user with a Django session. Session and authentication middleware reconstruct `request.user` on later requests.
- The home view uses `@login_required`, and `home.html` displays `{{ request.user.username }}`. Logout accepts POST, requires a CSRF token, and clears the session with Django's `logout()`.
- The tests cover protected access, password hashing, duplicate usernames, successful and unsuccessful login, POST-only logout, and CSRF protection.

The settings are for local development. By default the Django secret changes when the process restarts. To retain sessions across local restarts, supply your own `NEXORA_DJANGO_SECRET_KEY` environment variable. The SQLite database and virtual environment are ignored by Git.

[Django authentication documentation](https://docs.djangoproject.com/en/5.2/topics/auth/default/)
