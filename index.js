import express from 'express';
const app = express();
let dataList = [];

import {
    dataexportepisodeslist,
} from './parse.js';

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
    res.send('Hello, Express!');
});

app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    try {
        // dataList = await scrapedataList();
        dataList = await dataexportepisodeslist();
        console.log('data list scraped successfully');
    } catch (error) {
        console.error('Error scraping data list:', error);
    }
});


