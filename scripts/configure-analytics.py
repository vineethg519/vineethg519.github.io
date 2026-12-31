#!/usr/bin/env python3
"""Generate public static analytics configuration from environment variables."""
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit

environment = os.getenv("PORTFOLIO_ENV", "development")
website_id = os.getenv("UMAMI_WEBSITE_ID", "").strip()
script_url = os.getenv("UMAMI_SCRIPT_URL", "https://cloud.umami.is/script.js").strip()
domains = [x.strip().lower() for x in os.getenv("UMAMI_DOMAINS", "vineethg519.github.io").split(",") if x.strip()]
if environment not in ("production", "development"):
    raise SystemExit("PORTFOLIO_ENV must be production or development")
if environment == "production":
    if not re.fullmatch(r"[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}", website_id):
        raise SystemExit("UMAMI_WEBSITE_ID must be a valid website UUID")
    url = urlsplit(script_url)
    if url.scheme != "https" or not url.hostname or url.username or url.password or url.query or url.fragment:
        raise SystemExit("UMAMI_SCRIPT_URL must be HTTPS without credentials/query/hash")
    if not domains or any(not re.fullmatch(r"(?:[a-z0-9-]+\.)+[a-z0-9-]+", d) or d.endswith((".localhost", ".test")) for d in domains):
        raise SystemExit("UMAMI_DOMAINS must contain production hostnames only")
else:
    website_id, domains = "", []
config = dict(environment=environment, websiteId=website_id, scriptUrl=script_url, domains=domains)
path = Path(__file__).resolve().parent.parent / "analytics-config.js"
path.write_text("// Generated from deployment environment variables.\nwindow.PORTFOLIO_ANALYTICS = " + json.dumps(config) + ";\n", encoding="utf-8")
print("Generated", path.name, "(" + environment + ")")
