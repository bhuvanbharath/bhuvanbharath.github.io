import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API_ROOT = "https://api.raindrop.io/rest/v1/raindrops"
OUTPUT = Path("js/raindrop-links.json")


def api_request(token: str, url: str) -> dict:
    request = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/json",
            "User-Agent": "bhuvanbharath.github.io Raindrop sync",
        },
    )

    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def fetch_collection(token: str, collection_id: str) -> list[dict]:
    items = []
    page = 0

    while True:
        query = urllib.parse.urlencode({"perpage": 50, "page": page})
        payload = api_request(token, f"{API_ROOT}/{collection_id}?{query}")
        batch = payload.get("items", [])
        items.extend(batch)

        if len(batch) < 50:
            break

        page += 1
        if page >= 100:
            raise RuntimeError("Raindrop pagination limit reached (100 pages)")

    return items


def fetch_raindrops(token: str, collection_id: str) -> list[dict]:
    if collection_id in {"0", "-1", ""}:
        return fetch_collection(token, "-1")
    return fetch_collection(token, collection_id)


def normalize(items: list[dict]) -> list[dict]:
    normalized = []

    for item in items:
        link = item.get("link")
        if not isinstance(link, str) or not link.startswith(("http://", "https://")):
            continue

        title = item.get("title") or link
        excerpt = item.get("excerpt") or ""
        cover = item.get("cover") or ""
        tags = item.get("tags") if isinstance(item.get("tags"), list) else []
        tags = [str(tag).strip() for tag in tags if str(tag).strip()][:8]

        try:
            domain = urllib.parse.urlparse(link).netloc.lower().removeprefix("www.")
        except Exception:
            domain = ""

        created = item.get("created")
        normalized.append({
            "title": str(title).strip(),
            "link": link,
            "excerpt": str(excerpt).strip(),
            "cover": str(cover).strip(),
            "tags": tags,
            "domain": domain,
            "created": str(created).strip() if created else "",
        })

    normalized.sort(key=lambda link: link["created"], reverse=True)
    return normalized


def main() -> int:
    token = os.getenv("RAINDROP_TEST_TOKEN", "").strip()
    collection_id = os.getenv("RAINDROP_COLLECTION_ID", "-1").strip() or "-1"

    if not token:
        print("RAINDROP_TEST_TOKEN is not set; cannot sync Raindrop links.", file=sys.stderr)
        return 1

    try:
        items = fetch_raindrops(token, collection_id)
    except Exception as exc:
        print(f"Failed to fetch Raindrop links: {exc}", file=sys.stderr)
        return 1

    manifest = {
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "collectionId": collection_id,
        "links": normalize(items),
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(manifest['links'])} Raindrop links to {OUTPUT}")
    return 0


if __name__ == "__main":
    raise SystemExit(main())
