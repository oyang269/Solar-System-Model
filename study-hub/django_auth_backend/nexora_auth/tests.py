from django.contrib.auth import get_user_model
from django.test import Client, TestCase
from django.urls import reverse


class AuthenticationTests(TestCase):
    password = "Forest-study!test-898"

    def signup(self, username):
        return self.client.post(reverse("signup"), {
            "username": username,
            "password1": self.password,
            "password2": self.password,
        })

    def test_home_requires_login(self):
        response = self.client.get(reverse("home"))
        self.assertRedirects(response, reverse("login") + "?next=/")

    def test_signup_creates_hashed_password_and_session(self):
        self.assertRedirects(self.signup("Nessie"), reverse("home"))
        account = get_user_model().objects.get(username="nessie")
        self.assertTrue(account.check_password(self.password))
        self.assertNotEqual(account.password, self.password)
        self.assertContains(self.client.get(reverse("home")), "Welcome, nessie!")

    def test_duplicate_username_rejected_case_insensitively(self):
        get_user_model().objects.create_user(username="nessie", password=self.password)
        response = self.signup("NESSIE")
        self.assertContains(response, "already exists")
        self.assertEqual(get_user_model().objects.count(), 1)

    def test_login_then_post_logout(self):
        get_user_model().objects.create_user(username="nessie", password=self.password)
        bad = self.client.post(reverse("login"), {"username": "nessie", "password": "wrong"})
        self.assertEqual(bad.status_code, 200)
        self.assertNotIn("_auth_user_id", self.client.session)
        good = self.client.post(reverse("login"), {"username": "nessie", "password": self.password})
        self.assertRedirects(good, reverse("home"))
        self.assertEqual(self.client.get(reverse("logout")).status_code, 405)
        self.assertRedirects(self.client.post(reverse("logout")), reverse("login"))
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_signup_requires_csrf_token(self):
        self.assertEqual(Client(enforce_csrf_checks=True).post(reverse("signup")).status_code, 403)
