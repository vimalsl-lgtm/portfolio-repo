require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3010;
const { MONGO_URI } = process.env;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

if (!MONGO_URI) {
    console.error('[FAULT] MONGO_URI is missing from the environment.');
    process.exit(1);
}

const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
});

const Message = mongoose.model('Message', contactSchema);

app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, message } = req.body;
        console.log(`[CONTACT] Incoming message from: ${name}`);

        const newRecord = new Message({ name, email, message });
        await newRecord.save();

        res.status(200).json({ success: true });
    } catch (error) {
        console.error('[CONTACT_ERROR]', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

async function startServer() {
    try {
        await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 5000
        });
        console.log('[DB] MongoDB connected');

        app.listen(PORT, () => {
            console.log('=============================================');
            console.log('  VIMAL S L - ARCHITECTURE ONLINE');
            console.log(`  SYSTEM PORT: ${PORT}`);
            console.log(`  ACCESS NODE: http://localhost:${PORT}`);
            console.log('=============================================');
        });
    } catch (error) {
        console.error('[FAULT] Database connection refused:', error.message);
        process.exit(1);
    }
}

startServer();
