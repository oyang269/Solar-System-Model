#!/usr/bin/env python3
import os
import sys


def main():
    settings = "nexora_auth.test_settings" if sys.argv[1:2] == ["test"] else "nexora_auth.settings"
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", settings)
    from django.core.management import execute_from_command_line

    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
