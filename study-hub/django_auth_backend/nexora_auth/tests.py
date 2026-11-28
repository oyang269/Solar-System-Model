from unittest.mock import patch

import pyotp
from django.contrib.auth import get_user_model
from django.test import Client, TestCase
from django.urls import reverse

from .models import Authenticator


class AuthenticationTests(TestCase):
    password = "Forest-study!test-898"

    def signup(self, username):
        return self.client.post(reverse("signup"), {
            "username": username,
            "password1": self.password,
            "password2": self.password,
        })

    def credentials(self, password):
        return self.client.post(reverse("login"), {"username": "nessie", "password": password})

    def submit_code(self, secret, timestamp):
        with patch("nexora_auth.views.time.time", return_value=timestamp):
            code = pyotp.TOTP(secret).at(timestamp)
            return self.client.post(reverse("verify"), {"code": code})

    def test_home_requires_login(self):
        self.assertRedirects(self.client.get(reverse("home")), reverse("login") + "?next=/")

    def test_signup_requires_mfa_and_persists_authenticator(self):
        self.assertRedirects(self.signup("Nessie"), reverse("verify"))
        account = get_user_model().objects.get(username="nessie")
        self.assertTrue(account.check_password(self.password))
        self.assertNotEqual(account.password, self.password)
        self.assertNotIn("_auth_user_id", self.client.session)
        pending = self.client.session["pending_auth"]
        secret = pending["setup_secret"]
        self.assertContains(self.client.get(reverse("verify")), secret)
        response = self.submit_code(secret, pending["expires"] - 300)
        self.assertRedirects(response, reverse("home"))
        self.assertEqual(Authenticator.objects.get(user=account).secret, secret)
        self.assertContains(self.client.get(reverse("home")), "Welcome, nessie!")

    def test_duplicate_username_rejected_case_insensitively(self):
        get_user_model().objects.create_user(username="nessie", password=self.password)
        self.assertContains(self.signup("NESSIE"), "already exists")
        self.assertEqual(get_user_model().objects.count(), 1)

    def test_login_requires_new_code_then_post_logout(self):
        account = get_user_model().objects.create_user(username="nessie", password=self.password)
        device = Authenticator.objects.create(user=account, secret=pyotp.random_base32())
        self.assertEqual(self.credentials("wrong").status_code, 200)
        self.assertNotIn("pending_auth", self.client.session)
        self.assertRedirects(self.credentials(self.password), reverse("verify"))
        pending = self.client.session["pending_auth"]
        self.assertIsNone(pending["setup_secret"])
        self.assertNotContains(self.client.get(reverse("verify")), device.secret)
        now = pending["expires"] - 300
        self.assertRedirects(self.submit_code(device.secret, now), reverse("home"))
        self.assertEqual(self.client.get(reverse("logout")).status_code, 405)
        self.assertRedirects(self.client.post(reverse("logout")), reverse("login"))
        self.assertNotIn("_auth_user_id", self.client.session)
        self.assertRedirects(self.credentials(self.password), reverse("verify"))
        self.assertContains(self.submit_code(device.secret, now), "already used")
        self.assertNotIn("_auth_user_id", self.client.session)
        self.assertRedirects(self.submit_code(device.secret, now + 30), reverse("home"))

    def test_signup_requires_csrf_token(self):
        self.assertEqual(Client(enforce_csrf_checks=True).post(reverse("signup")).status_code, 403)

    def test_expired_challenge_cannot_set_session(self):
        self.signup("nessie")
        pending = self.client.session["pending_auth"]
        self.assertRedirects(self.submit_code(pending["setup_secret"], pending["expires"]), reverse("login"))
        self.assertNotIn("_auth_user_id", self.client.session)
