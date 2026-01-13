import { Client, GatewayIntentBits, ActivityType } from "discord.js";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

// ---------- CONFIG ----------
const RULES_CHANNEL_ID = "1459495324618985472"; // jouw kanaal-ID

const SERVER_RULES = `
1. Algemeen gedrag
1.1 Wees respectvol naar iedereen, inclusief staffleden, moderators en andere leden. Beledigingen, discriminatie, bedreigingen, intimidatie of haatdragende opmerkingen zijn niet toegestaan.
 1.2 Gebruik correcte taal; vermijd scheldwoorden, obscene of aanstootgevende uitdrukkingen.
 1.3 Geen spam, herhalende berichten of irrelevante content in de kanalen. Dit omvat ook het sturen van onnodige afbeeldingen, GIFs of links.
 1.4 Vermijd politiek, religie of controversiële onderwerpen tenzij dit specifiek in een daarvoor bedoeld kanaal is toegestaan.
 1.5 Vermijd overmatig gebruik van @everyone, @here of het taggen van leden zonder toestemming.

2. Bots kopen
2.1 Alleen serieuze kopers worden geholpen. Zorg dat je duidelijk aangeeft welke bot je wilt kopen en eventuele vragen hebt over functionaliteit.
 2.2 Misleiding, fraude of oplichting is niet toegestaan. Iedereen die hieraan doet, wordt per direct geband.
 2.3 Discussies over prijzen of transacties moeten netjes en professioneel verlopen. Dreigementen of intimidatie leiden tot waarschuwingen of bans.
 2.4 Probeer geen onnodige onderhandelingen of vragen te spammen in de kanalen.

3. Transacties
3.1 Betalingen gebeuren via de afgesproken en veilige methode, bijvoorbeeld PayPal, Discord Payment of een andere overeengekomen manier.
 3.2 Na betaling wordt de bot geleverd volgens de gemaakte afspraken. Leveringsproblemen dienen eerlijk en respectvol opgelost te worden.
 3.3 De server en staff zijn niet verantwoordelijk voor externe problemen zoals mislukte betalingen buiten de afgesproken methode of technische fouten van de koper/verkoper.
 3.4 Houd altijd een bewijs van betaling bij, bijvoorbeeld screenshots of transactienummers, voor het geval er een probleem ontstaat.

4. Veiligheid
4.1 Deel geen gevoelige persoonlijke informatie, zoals wachtwoorden, bankgegevens, ID-nummers of andere vertrouwelijke informatie.
 4.2 Vertrouw geen andere verkopers of kopers buiten deze server; controleer altijd of iemand betrouwbaar is via de server kanalen.
 4.3 Klik niet op verdachte links en download geen bestanden van onbekende personen.
 4.4 Meld verdachte activiteiten of oplichting direct bij de staff.

5. Staffleden
5.1 Staffleden hebben het recht om berichten te verwijderen, waarschuwingen te geven, mutes of bans uit te delen bij overtredingen van de regels.
 5.2 Volg altijd de aanwijzingen van staffleden op. Discussies over staffbeslissingen moeten via DM of het aangewezen kanaal plaatsvinden, niet publiekelijk.
 5.3 Staffleden zijn er om de server veilig en netjes te houden. Respecteer hun rol en beslissingen.
 5.4 Misbruik van staffrechten door leden of staff zal leiden tot directe sancties.

6. Discord ToS
6.1 Alles wat hier gebeurt moet voldoen aan de Discord Terms of Service. Bots, services of transacties die deze schenden worden niet toegestaan of verkocht.
 6.2 Het delen van content die illegaal, piraterij-gerelateerd of in strijd met de Discord regels is, is verboden.
 6.3 Overtredingen kunnen leiden tot waarschuwingen, mutes, tijdelijke bans of permanente bans, afhankelijk van de ernst van de overtreding.
`;

const COOLDOWN_TIME = 10000; // 10 seconden
const cooldown = new Map();

// ---------- DISCORD CLIENT ----------
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// ---------- READY EVENT ----------
client.once("ready", () => {
  console.log(`✅ Bot online als ${client.user.tag}`);
  client.user.setActivity("Murat's Shop", { type: ActivityType.Watching });
});

// ---------- MESSAGE HANDLER ----------
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  // Alleen reageren in het opgegeven kanaal
  if (message.channel.id !== RULES_CHANNEL_ID) return;

  // Cooldown per gebruiker
  if (cooldown.has(message.author.id)) return;
  cooldown.set(message.author.id, true);
  setTimeout(() => cooldown.delete(message.author.id), COOLDOWN_TIME);

  // Typing indicator
  await message.channel.sendTyping();

  try {
    // Groq API call
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
  model: "llama-3.1-8b-instant",
  messages: [
    {
      role: "system",
      content: `
Je bent een Murat's Shop regel-assistent.
Beantwoord ALLEEN vragen over deze serverregels.
Bij elk antwoord voeg je altijd toe:
"Kan ik je nog met iets anders helpen?"

Als een vraag niet in de regels staat, zeg:
"Dat staat niet in de regels. Kan ik je nog met iets anders helpen?"

REGELS:
${SERVER_RULES}
      `
    },
    { role: "user", content: message.content }
  ]
})

      }
    );

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content || "Er ging iets mis met de AI.";
    message.reply(answer);
  } catch (err) {
    console.error("Groq API fout:", err);
    message.reply("⚠️ Er ging iets mis bij het AI antwoord.");
  }
});


import http from "http";

const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Bot is running ✅");
}).listen(PORT, () => {
    console.log(`Server draait op poort ${PORT}`);
});


// ---------- LOGIN ----------
client.login(process.env.DISCORD_TOKEN);

