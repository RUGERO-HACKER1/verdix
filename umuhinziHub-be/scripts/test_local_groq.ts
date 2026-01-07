import axios from 'axios';

async function testLocalGroq() {
    console.log('🧪 Testing Local API (Groq)...');
    try {
        const response = await axios.post('http://localhost:3000/api/ai/ask', {
            question: 'What is the best soil for maize?',
            language: 'English'
        });

        console.log('✅ Status:', response.status);
        console.log('📝 Advice:', response.data.advice);
    } catch (error: any) {
        console.error('❌ Failed:', error.message);
        if (error.response) {
            console.error('Data:', error.response.data);
        }
    }
}

testLocalGroq();
