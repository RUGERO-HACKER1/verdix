import 'dotenv/config';

async function testGroqFull() {
    console.log('🧪 Testing Groq API (Full Debug)...');

    // 1. Check Env
    const key = process.env.GROQ_API_KEY;
    console.log(`🔑 Key configured: ${key ? 'YES (Length: ' + key.length + ')' : 'NO'}`);

    if (!key) {
        console.error('❌ FAILURE: GROQ_API_KEY is missing');
        return;
    }

    // 2. Mock Request Body (similar to controller)
    const payload = {
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: 'Say "Groq is working" if you can hear me.' }],
        temperature: 0.7,
        max_tokens: 1024,
    };

    console.log('📡 Sending Request to https://api.groq.com/openai/v1/chat/completions...');

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        console.log(`Response Status: ${response.status} ${response.statusText}`);

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ API FAILURE: ${errorText}`);
            return;
        }

        const data = await response.json();
        console.log('✅ SUCCESS! Response:', data.choices[0].message.content);

    } catch (e: any) {
        console.error('❌ NETWORK/CODE ERROR:', e.message);
    }
}

testGroqFull();
