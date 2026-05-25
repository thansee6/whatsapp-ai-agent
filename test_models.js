require('dotenv').config();
const axios = require('axios');

async function test() {
    try {
        const response = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const models = response.data.models.map(m => m.name);
        console.log("AVAILABLE MODELS:", models);
    } catch (e) {
        if (e.response) {
            console.error("API ERROR:", e.response.status, e.response.data);
        } else {
            console.error("ERROR:", e.message);
        }
    }
}
test();
