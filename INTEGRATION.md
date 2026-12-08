# Integration guide

This guide covers four ways to send the output of [YouTube Channel Tracker](https://apify.com/duongtuanvu1111/youtube-channel-tracker) to Slack, email or Google Sheets, so new uploads and channel growth reach you without polling by hand.

Every option relies on the same fields in the output:

- New uploads are rows where `type` is `video` and `changeType` is `new`. Use `channelTitle`, `title`, `url`, `publishedAt`, `views` and `isShort` in the message.
- Channel growth is in rows where `type` is `channel` and `changeType` is `changed`. Use `subscribersChange`, `totalViewsChange` and `videoCountChange`.

Run the actor once by hand before you connect anything. The first run has no history, so it returns the 15 latest uploads of every channel as `new`. If you connect Slack first, that first run posts 15 messages per channel.

The actor keeps history per saved task. Direct calls to `acts/duongtuanvu1111~youtube-channel-tracker/...` all share one history named `default`. If you run more than one channel list, save a task per list in Apify Console and use `https://api.apify.com/v2/actor-tasks/{taskId}/run-sync-get-dataset-items` in the steps below.

## n8n (import the workflow)

1. In n8n, create a credential of type **Header Auth**. Set **Name** to `Authorization` and **Value** to `Bearer <your Apify token>`. You'll find the token in Apify Console under **Settings > API & Integrations**.
2. Create a **Slack** credential if you don't have one.
3. Go to **Workflows > Import from File** and pick `n8n/workflow.json`.
4. Open the **Run YouTube Channel Tracker** node, select your Header Auth credential, and edit the channel list in the JSON body.
5. Open the **Post to Slack** node, select your Slack credential, and change `#youtube-alerts` to your channel.
6. Click **Execute workflow** once. This is the baseline run described above. If you don't want the first batch in Slack, disconnect the Slack node for that run.
7. Activate the workflow. It runs every hour. The HTTP node waits up to 300 seconds for the run to finish, which is plenty for a few dozen channels.

To send email instead, replace the Slack node with a **Send Email** or **Gmail** node and use the same expressions.

## Make (HTTP module)

1. Create a scenario. Its schedule (for example every 60 minutes) is set in step 6.
2. Add the **HTTP > Make a request** module:
   - URL: `https://api.apify.com/v2/acts/duongtuanvu1111~youtube-channel-tracker/run-sync-get-dataset-items?clean=true`
   - Method: `POST`
   - Headers: `Authorization` = `Bearer <your Apify token>`
   - Body type: `Raw`, content type `JSON (application/json)`
   - Request content: `{"channels": ["@mkbhd", "@veritasium"], "onlyChanges": true}`
   - Parse response: `Yes`
   - Timeout: `300`
3. Add **Flow Control > Iterator** and map the response `Data` array into it, so each row becomes one bundle.
4. Add a filter between the Iterator and the next module with the condition `type` equals `video` AND `changeType` equals `new`.
5. Add **Slack > Create a Message** (or **Email > Send an email**). Use the message text `{{channelTitle}} uploaded: {{title}} {{url}}`.
6. Run the scenario once for the baseline, then turn scheduling on.

Make also has an official **Apify** app. With it, you can use **Run a Task** followed by **Get Dataset Items** instead of the raw HTTP module.

## Zapier or any webhook (Apify integrations)

With this option, Apify runs the schedule and pushes to you when a run finishes.

1. In Apify Console, save the actor as a task with your channel list and `onlyChanges: true`.
2. Create a schedule under **Schedules > Create new**, set it to hourly or daily, and add the task.
3. Open the task's **Integrations** tab. You have two choices:
   - **Zapier**: use the Apify app in Zapier with the trigger **Finished Task Run**, then the action **Fetch Dataset Items**. Filter on `type = video` and `changeType = new`, then send to Slack, Gmail or any other Zapier app.
   - **HTTP webhook**: add a webhook for the event `Run succeeded` that points to your own URL. The default payload includes `resource.defaultDatasetId`. Your endpoint then fetches `GET https://api.apify.com/v2/datasets/{datasetId}/items?clean=true` with the `Authorization: Bearer` header and filters the rows.
4. Apify's own **Slack** and **Email** integrations on the same tab can notify you when a run finishes. They report the run, not each video, so use Zapier, Make or n8n if you want one message per upload.

## Google Sheets (growth log)

A sheet with one line per channel per day gives you a free growth chart.

1. Set up a daily task with your channels and `onlyChanges: false`, so every channel gets a row each day, even on quiet days.
2. In n8n, Make or Zapier, take the run output (using any of the methods above) and keep the rows where `type` is `channel`.
3. Add a **Google Sheets > Append row** step with these columns: `checkedAt`, `channelTitle`, `subscribers`, `subscribersChange`, `totalViews`, `totalViewsChange`, `videoCount`, `videoCountChange`.
4. Optionally, send the `video` / `new` rows to a second tab with `publishedAt`, `channelTitle`, `title`, `url`, `views`, `likes`, `durationSeconds` and `isShort`.
5. Chart `totalViews` over `checkedAt` per channel. Use total views rather than subscribers, because YouTube rounds subscriber counts to 3 significant digits while total views and video count are exact.

If you don't use an automation tool, Apify's **Google Drive** integration can export each run's dataset as a file. Appending to a single sheet needs one of the tools above.
