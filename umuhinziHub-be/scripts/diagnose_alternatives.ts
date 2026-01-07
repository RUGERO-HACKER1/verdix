import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

async function diagnose() {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return;

    let log = '';
    const genAI = new GoogleGenerativeAI(key);

    const models = ['gemini-1.5-pro', 'gemini-pro-vision', 'gemini-pro'];

    for (const modelName of models) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            await model.generateContent('Hi');
            log += `SUCCESS: ${modelName} works\n`;
        } catch (e: any) {
            log += `FAILURE (${modelName}): ${e.message.substring(0, 50)}...\n`;
        }
    }

    fs.writeFileSync(path.join(__dirname, '../ai_alternatives.txt'), log);
    console.log(log);
}

diagnose();
