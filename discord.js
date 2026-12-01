import { discord, discordEnabled } from './config.js';

let client = null; // Only created when Discord is configured and login succeeds

// Function to send a message to a user (does nothing when Discord is off)
export async function sendMessageToUser(messageContent) {
  if (!client) return;

  try {
    const user = await client.users.fetch(discord.userId);
    await user.send(`${messageContent}<@${discord.userId}> `);
  }
  catch (error) {
    console.error('Could not fetch user or send message:', error);
  }
}

// Function to log in the bot. Returns true when Discord notifications are active.
export async function loginBot() {
  if (!discordEnabled) {
    console.log('Discord not configured (DISCORD_BOT_TOKEN / DISCORD_USER_ID) - logging to console only.');
    return false;
  }

  try {
    // Loaded here so the library is only needed when Discord is used
    const { Client, GatewayIntentBits, Partials } = await import('discord.js');
    const newClient = new Client({
      intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.DirectMessages],
      partials: [Partials.Channel], // Needed for DMs
    });

    await newClient.login(discord.token);
    client = newClient;
    console.log('Bot logged in successfully!');
    return true;
  }
  catch (error) {
    console.error('Error logging in to Discord - continuing with console output only:', error.message);
    return false;
  }
}
