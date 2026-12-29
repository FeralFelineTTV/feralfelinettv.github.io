
# FeralFelineTTV — YouTube Feed Updater

import json
import re
import urllib.request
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

with urllib.request.urlopen(request, timeout=30) as response:
    root = ET.fromstring(response.read())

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
