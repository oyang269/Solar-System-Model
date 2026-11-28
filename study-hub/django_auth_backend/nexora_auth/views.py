from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import AuthenticationForm
from django.db import IntegrityError, transaction
from django.shortcuts import redirect, render
from django.views.decorators.http import require_http_methods, require_POST

from .forms import SignupForm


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
            login(request, user)
            return redirect("home")
    return render(request, "nexora_auth/account.html", {"form": form, "signup": True})


@require_http_methods(["GET", "POST"])
def log_in(request):
    if request.user.is_authenticated:
        return redirect("home")
    form = AuthenticationForm(request, data=request.POST if request.method == "POST" else None)
    if request.method == "POST" and form.is_valid():
        login(request, form.get_user())
        return redirect("home")
    return render(request, "nexora_auth/account.html", {"form": form})


@require_POST
@login_required
def log_out(request):
    logout(request)
    return redirect("login")


@login_required
def home(request):
    return render(request, "nexora_auth/home.html")
