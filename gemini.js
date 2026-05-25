const { GoogleGenerativeAI, FunctionDeclarationSchemaType } = require("@google/generative-ai");
const db = require('./database');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const tools = [{
    functionDeclarations: [
        {
            name: "search_products",
            description: "Search our product catalog. Use this when the user is asking for specific items.",
            parameters: {
                type: "OBJECT",
                properties: {
                    query: { type: "STRING", description: "The search query (e.g. 'headphones', 'shirt')" }
                },
                required: ["query"]
            }
        },
        {
            name: "place_order",
            description: "Place an order for a specific product ID.",
            parameters: {
                type: "OBJECT",
                properties: {
                    productId: { type: "STRING", description: "The exact ID of the product to order, e.g. 'prod_001'" }
                },
                required: ["productId"]
            }
        },
        {
            name: "check_orders",
            description: "Check the status of the user's past orders.",
            parameters: {
                type: "OBJECT",
                properties: {}
            }
        }
    ]
}];

const systemInstruction = `You are a highly capable and friendly WhatsApp AI assistant. 
You act as a personal AI companion and the virtual representative for our business. 
You have access to tools to search our catalog, place orders, and check order statuses. 
Always use the tools to fetch real data rather than making it up.
Keep your answers concise and conversational, suitable for WhatsApp. Use *bold* or _italic_ formatting.`;

const model = genAI.getGenerativeModel({
    model: "gemini-flash-lite-latest",
    systemInstruction: systemInstruction,
    tools: tools
});

const chatSessions = {};

async function generateReply(userPhone, messageText, base64Media = null, mimeType = null) {
    try {
        if (!chatSessions[userPhone]) {
            chatSessions[userPhone] = model.startChat({ history: [] });
        }

        const chat = chatSessions[userPhone];
        
        let messageParts = [];
        if (messageText) messageParts.push(messageText);
        
        if (base64Media && mimeType) {
            messageParts.push({
                inlineData: {
                    data: base64Media,
                    mimeType: mimeType
                }
            });
        }

        if (messageParts.length === 0) return "I didn't receive anything I can process.";

        let result = await chat.sendMessage(messageParts);

        // Handle Function Calls
        const functionCalls = result.response.functionCalls();
        if (functionCalls && functionCalls.length > 0) {
            const call = functionCalls[0];
            let functionResult = {};

            try {
                if (call.name === "search_products") {
                    const query = call.args.query || "";
                    const products = query ? await db.searchProducts(query) : await db.getAllProducts();
                    functionResult = { products: products };
                } else if (call.name === "place_order") {
                    const order = await db.placeOrder(userPhone, call.args.productId);
                    functionResult = { success: true, order: order };
                } else if (call.name === "check_orders") {
                    const orders = await db.checkOrders(userPhone);
                    functionResult = { orders: orders };
                }
            } catch (err) {
                console.error("Function execution error:", err);
                functionResult = { error: err.message };
            }

            // Send the function response back to Gemini to get the final text reply
            result = await chat.sendMessage([{
                functionResponse: {
                    name: call.name,
                    response: functionResult
                }
            }]);
        }

        return result.response.text();
    } catch (error) {
        console.error("Error generating reply from Gemini:", error);
        return "I'm sorry, I'm having trouble thinking right now. Please try again later.";
    }
}

module.exports = {
    generateReply
};
