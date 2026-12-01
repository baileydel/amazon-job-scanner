# Amazon Job Scanner

Watches [hiring.amazon.com](https://hiring.amazon.com) for warehouse job and shift openings near a location and reports changes as they happen. Every change is printed to the console, and it can also DM you on Discord.

It is an unofficial personal tool and is not affiliated with Amazon. It depends on the site's internal API, which can change or stop working at any time.

## How it works

Once a minute it:

1. Searches for jobs within a radius of your location.
2. Fetches the shift schedules for each job.
3. Compares the result with the previous poll.
4. Prints any jobs or schedules that were added or removed.
5. Sends the same text to Discord for the sites you track, if Discord is set up.

Nothing is saved between runs, so the first poll after starting lists every current job as added.

## Requirements

- Node.js 18 or newer

## Setup

```
git clone https://github.com/baileydel/amazon-job-scanner.git
cd amazon-job-scanner
npm install
```

Copy `.env.example` to `.env` and fill in your values.

## Configuration

All settings live in `.env`.

| Variable | Required | Description |
|---|---|---|
| `SEARCH_LAT` | Yes | Latitude of the centre of the search area |
| `SEARCH_LNG` | Yes | Longitude of the centre of the search area |
| `SEARCH_RADIUS_MILES` | No | Search radius in miles. Default `100` |
| `USER_AGENT` | In practice, yes | `user-agent` header to send. The site answers `403` to requests without a browser user-agent, so set this to your browser's user-agent string |
| `DISCORD_BOT_TOKEN` | No | Discord bot token. Leave blank to log to the console only |
| `DISCORD_USER_ID` | No | ID of the Discord user to DM |
| `TRACKED_SITES` | No | Comma-separated site IDs that trigger a Discord message, e.g. `pdx7,dpd4`. Blank means every site. The console always shows every site |
| `AMAZON_AUTH_TOKEN` | No | Value for the `authorization` header. Searches currently work without it |

To get coordinates, right-click a spot in Google Maps and copy the latitude and longitude shown.

### Discord

Discord is used only when both `DISCORD_BOT_TOKEN` and `DISCORD_USER_ID` are set. The bot must share a server with you before it can DM you. If the login fails, the scanner keeps running and logs to the console.

## Running

```
node index.js
```

Example output:

```
Discord not configured (DISCORD_BOT_TOKEN / DISCORD_USER_ID) - logging to console only.
Searching within 100 mi of 39.9612, -82.9988
Starting job detection...
Site ID(s): CMH1 | 6 Shifts Available | Location: Etna, OH | 1:25:10 AM
Job Link: https://hiring.amazon.com/app#/jobDetail?jobId=JOB-US-0000020746&locale=en-US&recommended=1
  Added Schedules:
    Schedule ID: SCH-US-0000796674, Hours: 40
    Schedule ID: SCH-US-0000796457, Hours: 40
-----------------------------------------------------
```

If there are no jobs in the area, nothing is printed after `Starting job detection...` until one appears. A failed poll logs one error line and is retried on the next poll.

To keep a log file, redirect the output:

```
node index.js >> scanner.log
```

## Limitations

- Results are capped at 100 jobs per search.
- Discord messages are limited to 2000 characters, so a large batch of changes, such as the first poll in a busy area, may fail to send.
- Automated access may be against the site's terms of use. Use it at your own risk.
