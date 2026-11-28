import re
import secrets
import time

import pyotp
from django.contrib.auth import get_user_model, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import AuthenticationForm
from django.db import IntegrityError, transaction
from django.shortcuts import redirect, render
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods, require_POST

from .forms import SignupForm
from .models import Authenticator


def begin_verification(request, user):
    request.session.cycle_key()
    request.session["pending_auth"] = {
        "user": user.pk,
        "expires": int(time.time()) + 300,
        "attempts": 0,
        "setup_secret": None if Authenticator.objects.filter(user=user).exists() else pyotp.random_base32(),
    }
    return redirect("verify")


@require_http_methods(["GET", "POST"])
def signup(request):
    if request.user.is_authenticated:
        return redirect("home")
    form = SignupForm(request.POST if request.method == "POST" else None)
    if request.method == "POST" and form.is_valid():
        try:
            with transaction.atomic():
                user = form.save()
        except IntegrityError:
            form.add_error("username", "This username is already taken.")
        else:
            return begin_verification(request, user)
    return render(request, "nexora_auth/account.html", {"form": form, "signup": True})


@require_http_methods(["GET", "POST"])
def log_in(request):
    if request.user.is_authenticated:
        return redirect("home")
    form = AuthenticationForm(request, data=request.POST if request.method == "POST" else None)
    if request.method == "POST" and form.is_valid():
        return begin_verification(request, form.get_user())
    return render(request, "nexora_auth/account.html", {"form": form})


@never_cache
@require_http_methods(["GET", "POST"])
def verify(request):
    if request.user.is_authenticated:
        return redirect("home")
    pending = request.session.get("pending_auth")
    now = int(time.time())
    if not pending or pending["expires"] <= now or pending["attempts"] >= 5:
        request.session.pop("pending_auth", None)
        return redirect("login")
    user = get_user_model().objects.filter(pk=pending["user"], is_active=True).first()
    if user is None:
        request.session.pop("pending_auth", None)
        return redirect("login")
    setup = pending["setup_secret"]
    error = ""
    if request.method == "POST":
        code = request.POST.get("code", "")
        verified = False
        with transaction.atomic():
            # Serialize enrollment and consume each TOTP window only once.
            user = get_user_model().objects.select_for_update().filter(pk=user.pk, is_active=True).first()
            if user:
                device = Authenticator.objects.filter(user=user).first()
                secret = device.secret if device else setup
                if secret and re.fullmatch(r"[0-9]{6}", code):
                    totp = pyotp.TOTP(secret)
                    step = now // totp.interval
                    for window in (step, step - 1, step + 1):
                        if device and window <= device.last_step:
                            continue
                        if secrets.compare_digest(totp.generate_otp(window), code):
                            if device:
                                device.last_step = window
                                device.save(update_fields=["last_step"])
                            else:
                                Authenticator.objects.create(user=user, secret=secret, last_step=window)
                            verified = True
                            break
        if verified:
            request.session.pop("pending_auth", None)
            login(request, user)
            return redirect("home")
        pending["attempts"] += 1
        request.session["pending_auth"] = pending
        error = "This code is incorrect or already used. Try a fresh code from your authenticator."
    return render(request, "nexora_auth/verify.html", {"setup_secret": setup, "error": error})


@require_POST
@login_required
def log_out(request):
    logout(request)
    return redirect("login")


@login_required
def home(request):
    return render(request, "nexora_auth/home.html")
