import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const env = (name) => (process.env[name] ?? '').trim();

// Read a required numeric setting, exiting with a clear message if it is missing or invalid
const requiredNumber = (name) => {
    const value = Number(env(name));
    if (env(name) === '' || Number.isNaN(value)) {
        console.error(`Missing or invalid ${name} in .env (see .env.example).`);
        process.exit(1);
    }
    return value;
};

// Search location
export const searchLocation = {
    lat: requiredNumber('SEARCH_LAT'),
    lng: requiredNumber('SEARCH_LNG'),
    distance: env('SEARCH_RADIUS_MILES') === '' ? 100 : requiredNumber('SEARCH_RADIUS_MILES'),
};

// Site IDs that trigger a Discord message (lowercase). Empty means every site.
export const trackedSites = env('TRACKED_SITES')
    .split(',')
    .map(site => site.trim().toLowerCase())
    .filter(Boolean);

// Discord is optional: it is only used when both values are set
export const discord = {
    token: env('DISCORD_BOT_TOKEN'),
    userId: env('DISCORD_USER_ID'),
};
export const discordEnabled = discord.token !== '' && discord.userId !== '';

// Optional value for the "authorization" header sent to hiring.amazon.com
export const amazonAuthToken = env('AMAZON_AUTH_TOKEN');

// Optional "user-agent" header. hiring.amazon.com returns 403 to anything that is not a browser user-agent.
export const userAgent = env('USER_AGENT');
