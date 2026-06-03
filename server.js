require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();

// Standard middleware
app.use(cors({
    origin: '*' // Allow Firebase frontend to connect
}));
app.use(express.json());

// MongoDB connection
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

let dbConnection = null;

async function connectToDatabase() {
    if (dbConnection) return dbConnection;
    await client.connect();
    dbConnection = client.db('certif_db');
    return dbConnection;
}

app.get('/', (req, res) => {
    res.send('Certificate Validator API is running!');
});

app.get('/api/validate/:code', async (req, res) => {
    const { code } = req.params;

    if (!code) {
        return res.status(400).json({ error: 'Certificate code is required' });
    }

    try {
        const db = await connectToDatabase();
        const certifs = db.collection('certificates');

        const certificate = await certifs.findOne({ code: code });

        if (!certificate) {
            return res.status(404).json({ error: 'Certificate not found or invalid' });
        }

        return res.status(200).json({ certificate });
    } catch (error) {
        console.error('Database query failed:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running securely on port ${PORT}`);
});
