import { GoogleGenAI, Type } from "@google/genai";
import readlineSync from 'readline-sync';
import 'dotenv/config.js';

// Configure the client
const ai = new GoogleGenAI({});

// Bitcoin Tool

async function Cryptocurrency({ coin }) {
    const response =  await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&ids=${coin}`
    );
    const data = await response.json();

    return data;
}

// Weather Tool

async function WeatherInfo({ City }) {
    const response = await fetch(
        `http://api.weatherapi.com/v1/current.json?key=b90db836816a44f5923231135251712&q=${City}&aqi=no`
    );
    const data = await response.json();

    return data;
}

const CryptoInfo = {
    name: 'Cryptocurrency',
    description: 'we can give you current price or any other information related to cryptocurrency like bitcoin ,ethereum etc..',
    parameters: {
        type: Type.OBJECT,
        properties: {
            coin: {
                type: Type.STRING,
                description: 'it will be the name of cryptocurrency'
            }
        },
        required: ['coin']
    }
}

const WeatherInformation = {
    name: 'WeatherInfo',
    description: 'you can get current weather information of any cities like London,Goa etc..',
    parameters: {
        type: Type.OBJECT,
        properties: {
            city: {
                type: Type.STRING,
                description: 'Name of the city for which i have to fetch the weather information like London,goa,etc..'
            }
        },
        required: ['City']
    }
}

const tools = [{
    functionDeclarations: [CryptoInfo, WeatherInformation]
}]

const toolfunctions = {
    'Cryptocurrency': Cryptocurrency,
    'WeatherInfo': WeatherInfo
}

const History = [];

async function runAgent() {
    while (true) {
        const result = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: History,
            config: {
                tools: tools
            }
            ,
        });

        if (result.functionCalls && result.functionCalls.length > 0) {
            console.log('call the function');
            const functionCall = result.functionCalls[0];

           const { name, args } = functionCall;


            // if (name == 'Cryptocurrency') {
            //     const response = await Cryptocurrency(args);
            // }
            // else if (name == 'WeatherInfo') {
            //     const response = await WeatherInfo(args);
            // }

            const response = await toolfunctions[name](args);
            const functionResponsePart = {
                name: functionCall.name,
                response: {
                    result: response,
                },
            };

            // Send the function response back to the model.
            History.push({
                role: "model",
                parts: [{ functionCall: functionCall },],
            });

            History.push({
                role: 'user',
                parts: [{ functionResponse: functionResponsePart },],
            })
        }
        else {
            History.push({
                role: 'model',
                parts: [{ text: result.text },],
            })
            console.log(result.text);
            break;
        }
    }

}

while (true) {
    const question = readlineSync.question('Ask me anything:');

    if (question == 'exit') {
        break;
    }

    History.push({
        role: 'user',
        parts: [{ text: question }]

    }),

        await runAgent();
}