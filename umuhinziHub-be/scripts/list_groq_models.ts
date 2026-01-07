import 'dotenv/config';
import axios from 'axios';

async function listModels() {
    const key = process.env.GROQ_API_KEY;
    console.log('🔍 Listing Groq Models...');

    try {
        const response = await axios.get('https://api.groq.com/openai/v1/models', {
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json',
            }
        });

        console.log('✅ Models Available:');
        response.data.data.forEach((m: any) => {
            console.log(`- ${m.id}`);
        });

    } catch (e: any) {
        console.error('❌ Failed:', e.message);
        if (e.response) {
            console.error('Data:', JSON.stringify(e.response.data, null, 2));
        }
    }
}

listModels();
