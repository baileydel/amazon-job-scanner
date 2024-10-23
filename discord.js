import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const token = process.env.DISCORD_BOT_TOKEN;
const userId = process.env.DISCORD_USER_ID; // Load user ID from .env

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.DirectMessages],
    partials: ['CHANNEL'], // Needed for DMs
  });

// Function to send a message to a user
export async function sendMessageToUser(messageContent) {
  try {
    const user = await client.users.fetch(userId);
    await user.send(`${messageContent}<@${userId}> `);

  } 
  catch (error) {
    console.error('Could not fetch user or send message:', error);
  }
}

// Function to log in the bot
export function loginBot() {
// Create the Discord client instance
  client.login(token)
    .then(() => {
      console.log('Bot logged in successfully!');
    })
    .catch((error) => {
      console.error('Error logging in:', error);
    });
}



