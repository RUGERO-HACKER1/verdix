import 'dotenv/config';
import fs from 'fs';
import path from 'path';

async function testGroqVision() {
    console.log('🧪 Testing Groq Vision API...');
    const key = process.env.GROQ_API_KEY;

    if (!key) {
        console.error('❌ GROQ_API_KEY missing');
        return;
    }

    // 1x1 Transparent Pixel Base64
    const base64Image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    const dataUrl = `data:image/png;base64,${base64Image}`;

    const payload = {
        model: 'llama-3.2-11b-vision-preview',
        messages: [
            {
                role: "user",
                content: [
                    { type: "text", text: "What color is this image?" },
                    { type: "image_url", image_url: { url: dataUrl } }
                ]
            }
        ],
        temperature: 0.1,
        max_tokens: 300
    };

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const err = await response.text();
            throw new Error(`API Error: ${response.status} ${err}`);
        }

        const data = await response.json();
        console.log('✅ Success! Model Response:', data.choices[0].message.content);

    } catch (e: any) {
        console.error('❌ Vision Test Failed:', e.message);
    }
}

testGroqVision();
