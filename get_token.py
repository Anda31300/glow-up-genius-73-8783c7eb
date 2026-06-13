#!/usr/bin/env python3
"""Recupere le JWT token Supabase via email + mot de passe."""
import json, sys, io, getpass
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

try:
    import requests
except ImportError:
    sys.exit("pip install requests")

SUPABASE_URL  = "https://edokwhbnurvgirjtzmyf.supabase.co"
SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkb2t3aGJudXJ2Z2lyanR6bXlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3MjMxOTUsImV4cCI6MjA5MjA4MzE5NX0.G7dA5cy1tvX5Kfgft6TVRThqLT2ue5pCdEyiNvPesks"

email = input("Email: ").strip()
pwd   = input("Mot de passe: ").strip()

r = requests.post(
    f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
    headers={"Content-Type": "application/json", "apikey": SUPABASE_ANON},
    json={"email": email, "password": pwd},
    timeout=30,
)

if not r.ok:
    sys.exit(f"Erreur {r.status_code}: {r.text[:300]}")

token = r.json().get("access_token")
if not token:
    sys.exit(f"Pas de token dans la reponse: {r.text[:300]}")

print(f"\nJWT TOKEN:\n{token}\n")
print("Commande a lancer:")
print(f'python pipeline_fal.py {token} https://fal.run/fal-ai/nano-banana 0814e0f0-d173-4865-97e2-15fcaa4cbbfb:894b5ddd5cf067a9a8358186b8ccb009')
