const express = require('express');
const router = express.Router();
const Faq = require('../models/faq');
const axios = require('axios');

router.post('/', async (req, res) => {
    const { message } = req.body;

    // Step 1: Check internal DB for exact/partial match
    const faq = await Faq.findOne({ question: { $regex: message, $options: 'i' } });
    if (faq) return res.json({ answer: faq.answer });

    // Step 2: Call GPT API for Ayurveda-related questions only
    try {
        const prompt = `
You are an Ayurveda expert. Answer only Ayurveda-related questions. 
If the question is unrelated, politely say 'Sorry, I can only help with Ayurveda-related queries.'
Question: ${message}
        `;

        const response = await axios.post('https://api.openai.com/v1/chat/completions',
            {
            model: 'gpt-3.5-turbo',  // use gpt-3.5-turbo for safety
            messages: [
            { role: 'system', content: 'You are an Ayurveda expert. Answer only Ayurveda-related questions. If unrelated, say: Sorry, I can only help with Ayurveda-related queries.' },
            { role: 'user', content: message }
            ],
            max_tokens: 200
        },
        {
            headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
            }
        }
        );

        const answer = response.data.choices[0].message.content;
        res.json({ answer });

    } catch (err) {
        console.error(err.response ? err.response.data : err.message);  // <-- this prints the real error
        res.json({ answer: "Sorry, something went wrong." });
            }
});

module.exports = router;
