const express = require("express");
const cors = require("cors");
const { Client, GatewayIntentBits } = require("discord.js");

const app = express();
const PORT = process.env.PORT || 3000;

const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const DISCORD_USER_ID = process.env.DISCORD_USER_ID;

let currentStatus = "offline";
let lastUpdated = null;

app.use(cors());

app.get("/", (req, res) => {
  res.json({
    name: "COSMO Discord Tracker",
    status: "running"
  });
});

app.get("/status", (req, res) => {
  res.json({
    userId: DISCORD_USER_ID,
    status: currentStatus,
    updatedAt: lastUpdated,
    tracker: "online"
  });
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildPresences
  ]
});

client.once("ready", () => {
  console.log(`COSMO tracker connected as ${client.user.tag}`);

  for (const guild of client.guilds.cache.values()) {
    const member = guild.members.cache.get(DISCORD_USER_ID);

    if (member && member.presence) {
      currentStatus = member.presence.status;
      lastUpdated = new Date().toISOString();
      console.log(`Initial COSMO status: ${currentStatus}`);
      break;
    }
  }
});

client.on("presenceUpdate", (oldPresence, newPresence) => {
  if (newPresence.userId !== DISCORD_USER_ID) return;

  currentStatus = newPresence.status || "offline";
  lastUpdated = new Date().toISOString();

  console.log(`COSMO status changed to: ${currentStatus}`);
});

app.listen(PORT, () => {
  console.log(`COSMO tracker server running on port ${PORT}`);
});

if (!DISCORD_BOT_TOKEN) {
  console.error("ERROR: DISCORD_BOT_TOKEN is missing.");
} else if (!DISCORD_USER_ID) {
  console.error("ERROR: DISCORD_USER_ID is missing.");
} else {
  client.login(DISCORD_BOT_TOKEN).catch((error) => {
    console.error("Discord login failed:", error.message);
  });
}
