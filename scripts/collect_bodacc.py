#!/usr/bin/env python3
"""Collecte prudente des avis de ventes/cessions du BODACC officiel."""
import json
import os
import urllib.parse
import urllib.request
import time
from urllib.error import HTTPError, URLError
from datetime import datetime, timezone

BASE = "https://bodacc-datadila.opendatasoft.com/api/explore/v2.1"
DATASET = "annonces-commerciales"
OUT = "data/bodacc-business-sales.json"
SOURCE_URL = "https://www.bodacc.fr/"
API_URL = "https://bodacc-datadila.opendatasoft.com/explore/dataset/annonces-commerciales/api/"
HEADERS = {"User-Agent": "DealHunter/0.1 (BODACC open-data reuse)"}


def get_json(url, attempts=4, backoff_seconds=1):
    """Retry temporary API failures (rate limits, server errors and network errors)."""
    request = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                return json.loads(response.read().decode("utf-8-sig"))
        except HTTPError as error:
            retryable = error.code == 429 or error.code in (500, 502, 503, 504)
            if not retryable or attempt == attempts - 1:
                raise
            retry_after = error.headers.get("Retry-After") if error.headers else None
            try:
                delay = max(0, int(retry_after)) if retry_after is not None else backoff_seconds * (2 ** attempt)
            except (TypeError, ValueError):
                delay = backoff_seconds * (2 ** attempt)
            time.sleep(delay)
        except URLError:
            if attempt == attempts - 1:
                raise
            time.sleep(backoff_seconds * (2 ** attempt))
    raise RuntimeError("API BODACC indisponible après plusieurs tentatives.")


def build_api_url(limit=100):
    params = {
        "select": "id,familleavis,familleavis_lib,ville,departement_nom_officiel,numerodepartement,dateparution,url_complete",
        "limit": str(limit),
        "order_by": "dateparution desc",
        "where": "familleavis = 'vente'",
    }
    return f"{BASE}/catalog/datasets/{DATASET}/records?{urllib.parse.urlencode(params)}"


def normalize_notice(row, collected_at):
    """Keep only minimal non-personal metadata; never treat a legal notice as stock."""
    notice_id = str(row.get("id") or "").strip()
    if not notice_id or str(row.get("familleavis") or "").lower() != "vente":
        return None
    raw_url = str(row.get("url_complete") or "").strip()
    if not raw_url.startswith("https://www.bodacc.fr/"):
        raw_url = SOURCE_URL
    city = str(row.get("ville") or "").strip()
    department = str(row.get("departement_nom_officiel") or "").strip()
    department_code = str(row.get("numerodepartement") or "").strip()
    location = " · ".join(part for part in (city, department, department_code) if part)
    event_label = str(row.get("familleavis_lib") or "Ventes et cessions").strip()
    return {
        "source_listing_id": notice_id,
        "title": f"{event_label} — {city or 'lieu à vérifier'}",
        "event_type": "business_transfer",
        "location": location,
        "city": city,
        "department": department,
        "department_code": department_code,
        "published_at": str(row.get("dateparution") or "").strip(),
        "source_url": raw_url,
        "source": "BODACC / DILA",
        "review_status": "pending",
        "signal_type": "cession_entreprise_ou_fonds",
        "is_inventory": False,
        "collected_at": collected_at,
    }


def main():
    collected_at = datetime.now(timezone.utc).isoformat()
    payload = get_json(build_api_url())
    rows = payload.get("results", [])
    if not isinstance(rows, list):
        raise RuntimeError("Réponse BODACC invalide : résultats absents; ancien flux conservé.")
    notices = []
    seen = set()
    for row in rows:
        if not isinstance(row, dict):
            continue
        notice = normalize_notice(row, collected_at)
        if not notice or notice["source_listing_id"] in seen:
            continue
        seen.add(notice["source_listing_id"])
        notices.append(notice)
    if not notices:
        raise RuntimeError("Aucun avis de vente/cession reçu; ancien flux conservé par prudence.")
    os.makedirs("data", exist_ok=True)
    output = {
        "source": "BODACC — API officielle DILA",
        "source_url": SOURCE_URL,
        "api_url": API_URL,
        "license": "Licence Ouverte / Open Licence 2.0",
        "attribution": "Données : DILA / BODACC",
        "collected_at": collected_at,
        "count": len(notices),
        "notice_type": "Ventes et cessions d'entreprises ou de fonds",
        "important_notice": "Ces annonces légales signalent des ventes ou cessions. Elles ne décrivent pas des stocks disponibles et ne constituent pas des offres de marchandises.",
        "notices": notices,
    }
    temp = OUT + ".tmp"
    with open(temp, "w", encoding="utf-8") as handle:
        json.dump(output, handle, ensure_ascii=False, indent=2)
    os.replace(temp, OUT)
    print(f"BODACC: {len(notices)} avis de vente/cession récupérés (signaux à vérifier, pas des stocks).")


if __name__ == "__main__":
    main()
