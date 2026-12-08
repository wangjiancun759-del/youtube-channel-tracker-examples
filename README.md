# YouTube Channel Tracker: API examples

These are examples for calling the [YouTube Channel Tracker](https://apify.com/duongtuanvu1111/youtube-channel-tracker) Apify actor from curl, Python, JavaScript and n8n.

The actor watches a list of YouTube channels on a schedule. Each run returns one row per channel with subscribers, total views and video count plus the change since the previous run, and one row for every video uploaded since then (title, URL, publish time, views, likes, duration, Shorts flag). History is kept in your Apify account, so you don't need a database or a YouTube API key.

This repo contains only client examples. The actor runs on Apify.

## Quick start

1. Create an Apify account and copy your API token from **Console > Settings > API & Integrations**.
2. Export it:

   ```bash
   export APIFY_TOKEN=your_token_here
   ```

3. Run any example:

   ```bash
   bash examples/curl.sh

   pip install apify-client
   python examples/python_example.py

   npm install apify-client
   node examples/javascript_example.mjs
   ```

All examples read the token from `APIFY_TOKEN`. Never commit your token.

## Input

```json
{
    "channels": ["@mkbhd", "https://www.youtube.com/@veritasium", "UCX6OQ3DkcsbYNE6H8uQQuVA"],
    "onlyChanges": true,
    "trackViewGrowth": false
}
```

| Field | Meaning |
| --- | --- |
| `channels` | @handles, channel IDs (UC...) or channel URLs (`/@name`, `/channel/UC...`, `/c/name`, `/user/name`). |
| `onlyChanges` | Skip channel rows whose numbers did not change since the last run. New videos are always returned. |
| `trackViewGrowth` | Also return rows for already-seen recent videos with `previousViews` and `viewsChange`. |
| `youtubeApiKey` | Optional. Your own YouTube Data API v3 key, for live video views and likes and durations for Shorts. |

## Output rows

| `type` / `changeType` | Meaning |
| --- | --- |
| `channel` / `new` | First run for this channel, so there are no previous values yet. |
| `channel` / `changed` | Subscribers, total views or video count moved. Look at `subscribersChange`, `totalViewsChange` and `videoCountChange`. |
| `channel` / `same` | Nothing moved. These rows are left out when `onlyChanges` is on. |
| `video` / `new` | Uploaded or first seen since the last run. On the first run you get the 15 latest uploads per channel. |
| `video` / `updated` | View growth row, returned only when `trackViewGrowth` is on. |

Subscriber counts are rounded by YouTube to 3 significant digits. Total views and video count are exact.

## What's inside

- `examples/curl.sh` runs the actor synchronously and prints the rows.
- `examples/python_example.py` uses `apify-client` and prints new uploads and channel deltas.
- `examples/javascript_example.mjs` is the same example with the JavaScript client.
- `n8n/workflow.json` is an hourly n8n workflow that posts new uploads to Slack.
- `INTEGRATION.md` explains how to set up n8n, Make, Zapier or webhooks, and Google Sheets.

## History and tasks

The actor remembers the previous run per **saved task**. Direct calls to the actor (as in these examples) share one history named `default`. If you track several separate channel lists, save one task per list in Apify Console and call `actor-tasks/{taskId}/run-sync-get-dataset-items` instead.

## Pricing

$2.00 per 1,000 rows (one row is one channel snapshot or one video), plus Apify platform usage. See the [store page](https://apify.com/duongtuanvu1111/youtube-channel-tracker).

## Links

- Actor: https://apify.com/duongtuanvu1111/youtube-channel-tracker
- Apify API docs, run actor synchronously: https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post
- Apify Schedules: https://docs.apify.com/platform/schedules
