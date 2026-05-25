require('dotenv').config();
const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');
const { generateReply } = require('./gemini');
const db = require('./database');

// Initialize the WhatsApp Client
const client = new Client({
    authStrategy: new LocalAuth(), // Saves the session so you don't have to scan the QR code every time
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Event: QR Code generated. Scan this with your phone.
client.on('qr', (qr) => {
    console.log('\n======================================================');
    console.log('🤖 SCAN THIS QR CODE WITH YOUR WHATSAPP TO LOG IN 🤖');
    console.log('======================================================\n');
    qrcode.generate(qr, { small: true });
});

// Event: Client successfully authenticated and ready.
client.on('ready', () => {
    console.log('✅ WhatsApp AI Agent is connected and ready to reply!');
});

// Event: Received a new message
client.on('message', async (msg) => {
    // Optional: Only reply to direct messages, ignore groups and statuses
    const chat = await msg.getChat();
    if (chat.isGroup || msg.from === 'status@broadcast') {
        return; 
    }

    const senderNumber = msg.from;
    const messageText = msg.body;

    console.log(`📩 Received message from ${senderNumber}`);

    let base64Media = null;
    let mimeType = null;

    // Check if the message contains an image/media
    if (msg.hasMedia) {
        try {
            const media = await msg.downloadMedia();
            if (media && media.mimetype.startsWith('image/')) {
                base64Media = media.data;
                mimeType = media.mimetype;
                console.log(`🖼️  Received an image (${mimeType})`);
            }
        } catch (error) {
            console.error("Error downloading media:", error);
        }
    }

    // Generate AI Reply using Gemini (now supports images and tools)
    const aiReply = await generateReply(senderNumber, messageText, base64Media, mimeType);
    console.log(`🤖 AI Reply: ${aiReply}`);

    // Send the reply back to the user
    await msg.reply(aiReply);
});

// Start everything up
async function startApp() {
    try {
        console.log("Initializing database...");
        await db.initDB();
        console.log("Database ready. Starting WhatsApp client...");
        client.initialize();
    } catch (err) {
        console.error("Failed to start application:", err);
    }
}

startApp();
