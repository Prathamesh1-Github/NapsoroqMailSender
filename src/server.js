import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import nodemailer from 'nodemailer';

const app = express();
app.use(cors());
app.use(express.json());

// --- CONFIGURATION ---
const MONGO_URI = 'mongodb+srv://mernuserNapsoroq:bsIAyrzcnV1xHevF@cluster0.blbi5.mongodb.net/?appName=Cluster0';
const PORT = 5000;

// --- MONGODB CONNECTION ---
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err);
        console.log('Ensure your IP is whitelisted in MongoDB Atlas Network Access');
    });

// --- SCHEMA DEFINITION ---
const VisitorSchema = new mongoose.Schema({
    email: String,
    companyName: String,
    clickTime: { type: Date, default: Date.now },
    userAgent: String,
    source: String
});

const Visitor = mongoose.model('Visitor', VisitorSchema);

// --- ENDPOINTS ---

// 1. Track Visitor (Landing Page Load)
app.post('/api/track', async (req, res) => {
    try {
        const { email, companyName } = req.body;

        const newVisitor = new Visitor({
            email,
            companyName,
            userAgent: req.headers['user-agent'],
            source: 'email_campaign_v1'
        });

        await newVisitor.save();
        console.log(`[DB SAVE] Visitor logged: ${email} from ${companyName}`);

        res.status(200).json({ success: true, message: 'Tracked successfully' });
    } catch (error) {
        console.error('Tracking Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 2. Send Email (SMTP via Nodemailer)
app.post('/api/send-email', async (req, res) => {
    const { smtpEmail, smtpPassword, recipientEmail, subject, body } = req.body;

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: smtpEmail,
                pass: smtpPassword
            }
        });

        await transporter.sendMail({
            from: smtpEmail,
            to: recipientEmail,
            subject,
            text: body
        });

        console.log(`[EMAIL SENT] To: ${recipientEmail}`);
        res.status(200).json({ success: true });
    } catch (error) {
        console.error(`[EMAIL FAIL] To: ${recipientEmail} | Error: ${error.message}`);
        res.status(500).json({ success: false, error: error.message });
    }
});

// --- START SERVER ---
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Accepting API calls from Frontend...\n`);
});
