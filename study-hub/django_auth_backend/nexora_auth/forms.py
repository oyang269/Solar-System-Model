from django.contrib.auth.forms import UserCreationForm


class SignupForm(UserCreationForm):
    def clean_username(self):
        username = super().clean_username()
        return username.lower() if username is not None else None
