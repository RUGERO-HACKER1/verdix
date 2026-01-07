import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

async function diagnose() {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
        fs.writeFileSync('ai_error.txt', 'FAILURE: Missing API Key');
        return;
    }

    let log = '';

    try {
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        await model.generateContent('Hi');
        log += 'SUCCESS: gemini-1.5-flash works\n';
    } catch (e: any) {
        log += `FAILURE (gemini-1.5-flash): ${e.message}\n`;
        if (e.response) log += JSON.stringify(e.response) + '\n';
    }

    try {
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        await model.generateContent('Hi');
        log += 'SUCCESS: gemini-pro works\n';
    } catch (e: any) {
        log += `FAILURE (gemini-pro): ${e.message}\n`;
    }

    fs.writeFileSync(path.join(__dirname, '../ai_error.txt'), log);
    console.log('DONE');
}

diagnose();
