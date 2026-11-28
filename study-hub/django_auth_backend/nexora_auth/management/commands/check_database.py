from django.core.management.base import BaseCommand, CommandError
from django.db import Error, connection


class Command(BaseCommand):
    help = "Check the selected database without displaying its connection URL."

    def add_arguments(self, parser):
        parser.add_argument("--require-neon", action="store_true")

    def handle(self, *args, **options):
        if options["require_neon"]:
            host = connection.settings_dict.get("HOST", "")
            if connection.vendor != "postgresql" or "-pooler." not in host or not host.endswith(".neon.tech"):
                raise CommandError("A pooled Neon Postgres endpoint is required. Check DATABASE_URL in .env.local.")
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                if cursor.fetchone() != (1,):
                    raise CommandError("Unexpected database check result.")
        except Error:
            raise CommandError("Database connection failed. Check the local database configuration.") from None
        self.stdout.write(self.style.SUCCESS(f"{connection.vendor} connection passed."))
