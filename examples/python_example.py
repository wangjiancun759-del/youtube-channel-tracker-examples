"""Run YouTube Channel Tracker and print new uploads and channel changes.

pip install apify-client
export APIFY_TOKEN=...
python python_example.py
"""
import os

from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])

run_input = {
    "channels": ["@mkbhd", "https://www.youtube.com/@veritasium"],
    "onlyChanges": True,
    "trackViewGrowth": False,
}

run = client.actor("duongtuanvu1111/youtube-channel-tracker").call(run_input=run_input)

for row in client.dataset(run["defaultDatasetId"]).iterate_items():
    if row["type"] == "channel":
        print(f"{row['channelTitle']}: {row['subscribers']} subs ({row.get('subscribersChange')}), "
              f"{row['totalViews']} views ({row.get('totalViewsChange')}), [{row['changeType']}]")
    elif row["changeType"] == "new":
        kind = "Short" if row.get("isShort") else "video"
        print(f"  new {kind}: {row['title']} - {row['url']} ({row.get('views')} views)")
