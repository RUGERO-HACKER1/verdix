import 'dotenv/config';

async function testGroq() {
    console.log('🧪 Testing Groq API...');
    const key = process.env.GROQ_API_KEY;
    const provider = process.env.AI_PROVIDER;

    console.log(`🔑 Key configured: ${key ? 'YES' : 'NO'}`);
    console.log(`⚙️ Provider: ${provider}`);

    if (provider !== 'groq') {
        console.error('❌ AI_PROVIDER is not set to groq');
        return;
    }

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama3-70b-8192',
                messages: [{ role: 'user', content: 'Say "Groq is working" if you can hear me.' }],
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${await response.text()}`);
        }

        const data = await response.json();
        console.log('✅ Response:', data.choices[0].message.content);

    } catch (e: any) {
        console.error('❌ Test Failed:', e.message);
    }
}

testGroq();
