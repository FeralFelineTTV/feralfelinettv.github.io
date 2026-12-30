
# FeralFelineTTV — YouTube Feed Updater

import json
import re
import urllib.request
import urllib.error
import time
import xml.etree.ElementTree as ET
from pathlib import Path

CHANNEL_ID = "UCny7JBvFDaHE5LWxeBxxmBQ"
VIDEO_LIMIT = 3

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "data" / "videos.json"

FEED_URL = (
    "https://www.youtube.com/feeds/videos.xml"
    f"?channel_id={CHANNEL_ID}"
)

NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015"
}

request = urllib.request.Request(
    FEED_URL,
    headers={"User-Agent": "FeralFelineTTV-Website/1.0"}
)

MAX_ATTEMPTS = 5

for attempt in range(MAX_ATTEMPTS):
    try:
        print(f"Retrieving YouTube feed (attempt {attempt + 1}/{MAX_ATTEMPTS})")

        with urllib.request.urlopen(request, timeout=30) as response:
            root = ET.fromstring(response.read())

        break

    except urllib.error.HTTPError as error:
        if error.code not in (500, 502, 503, 504):
            raise

        if attempt == MAX_ATTEMPTS - 1:
            raise

        delay = 15 * (2 ** attempt)
        print(f"YouTube returned HTTP {error.code}. Retrying in {delay} seconds.")
        time.sleep(delay)

    except (urllib.error.URLError, TimeoutError) as error:
        if attempt == MAX_ATTEMPTS - 1:
            raise

        delay = 15 * (2 ** attempt)
        print(f"Connection failed: {error}. Retrying in {delay} seconds.")
        time.sleep(delay)
videos = []

for entry in root.findall("atom:entry", NS):

    video_id = entry.findtext("yt:videoId", default="", namespaces=NS)
    title = entry.findtext("atom:title", default="", namespaces=NS)
    published = entry.findtext("atom:published", default="", namespaces=NS)

    if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
        continue

    if not title or not published:
        continue

    videos.append({
        "id": video_id,
        "title": title,
        "published": published,
        "url": f"https://www.youtube.com/watch?v={video_id}",
        "thumbnail": (
            f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg"
        )
    })

# Sort newest uploads first.
videos.sort(key=lambda video: video["published"], reverse=True)
videos = videos[:VIDEO_LIMIT]

# Preserve existing data if the feed unexpectedly returns nothing.
if not videos:
    raise RuntimeError("No valid videos received from YouTube.")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

OUTPUT.write_text(
    json.dumps(videos, indent=4, ensure_ascii=False) + "\n",
    encoding="utf-8"
)

print(f"Successfully retrieved {len(videos)} videos.")
