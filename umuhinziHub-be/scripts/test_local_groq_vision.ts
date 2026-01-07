import axios from 'axios';
import FormData from 'form-data';

async function testGroqVisionUpload() {
    console.log('🧪 Testing Local Groq Vision Upload...');

    // Create a simple 1x1 GIF (transparent) mock buffer
    // R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7 is 1x1 gif
    const imageBuffer = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

    const form = new FormData();
    form.append('file', imageBuffer, { filename: 'test_plant.jpg', contentType: 'image/jpeg' });
    form.append('question', 'What is this?');

    try {
        const response = await axios.post('http://localhost:3000/api/ai/ask', form, {
            headers: {
                ...form.getHeaders()
            }
        });

        console.log('✅ Status:', response.status);
        console.log('📝 Advice:', response.data.advice);

    } catch (error: any) {
        console.error('❌ Failed:', error.message);
        if (error.response) {
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

testGroqVisionUpload();
