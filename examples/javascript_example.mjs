// Run YouTube Channel Tracker and print new uploads and channel changes.
// npm install apify-client
// export APIFY_TOKEN=...
// node javascript_example.mjs
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });
if (!process.env.APIFY_TOKEN) throw new Error('Set APIFY_TOKEN first');

const input = {
    channels: ['@mkbhd', 'https://www.youtube.com/@veritasium'],
    onlyChanges: true,
    trackViewGrowth: false,
};

const run = await client.actor('duongtuanvu1111/youtube-channel-tracker').call(input);
const { items } = await client.dataset(run.defaultDatasetId).listItems();

for (const row of items) {
    if (row.type === 'channel') {
        console.log(`${row.channelTitle}: ${row.subscribers} subs (${row.subscribersChange}), `
            + `${row.totalViews} views (${row.totalViewsChange}), [${row.changeType}]`);
    } else if (row.changeType === 'new') {
        console.log(`  new ${row.isShort ? 'Short' : 'video'}: ${row.title} - ${row.url} (${row.views} views)`);
    }
}
