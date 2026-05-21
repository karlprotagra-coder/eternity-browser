const axios = require("axios");
const fs = require("fs");

// =======================
// SETTINGS
// =======================

const MAX_PAGES = 2000;
const WORKERS = 20;

// =======================
// STATE
// =======================

const queue = [
    "https://example.com",
    "https://wikipedia.org",
    "https://nodejs.org"
];

const queueSet = new Set(queue);
const visited = new Set();
const pages = [];

// =======================
// BLOCK LIST
// =======================

const blockedDomains = [
    "youtube.com",
    "facebook.com",
    "instagram.com",
    "tiktok.com",
    "twitter.com",
    "x.com",
    "reddit.com",
    "pinterest.com",
    "github.com"
];

const blockedExtensions = [
    ".pdf", ".jpg", ".jpeg", ".png", ".gif", ".mp4", ".zip", ".rar"
];

// =======================
// CHECK BLOCK
// =======================

function isBlocked(url) {

    for (let d of blockedDomains) {
        if (url.includes(d)) return true;
    }

    for (let e of blockedExtensions) {
        if (url.toLowerCase().includes(e)) return true;
    }

    return false;
}

// =======================
// FAST PARSERS
// =======================

function getTitle(html) {
    const match = html.match(/<title>(.*?)<\/title>/i);
    return match ? match[1] : "No Title";
}

function getText(html) {
    return html
        .replace(/<script[\s\S]*?<\/script>/g, "")
        .replace(/<style[\s\S]*?<\/style>/g, "")
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 1200);
}

function getLinks(html) {
    return [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)]
        .map(m => m[1]);
}

// =======================
// FETCH PAGE
// =======================

async function fetchPage(url) {

    try {

        const res = await axios.get(url, {
            timeout: 3000,
            headers: {
                "User-Agent": "FastCrawler/1.0"
            }
        });

        const html = res.data;

        const title = getTitle(html);
        const text = getText(html);

        if (text.length < 50) return;

        pages.push({
            url,
            title,
            text
        });

        console.log(`⚡ ${pages.length} → ${url}`);

        const links = getLinks(html);

        for (let link of links) {

            if (!link.startsWith("http")) continue;
            if (visited.has(link)) continue;
            if (queueSet.has(link)) continue;
            if (isBlocked(link)) continue;

            queue.push(link);
            queueSet.add(link);
        }

    } catch {
        // ignore errors
    }
}

// =======================
// WORKER SYSTEM
// =======================

async function worker() {

    while (queue.length > 0 && visited.size < MAX_PAGES) {

        const url = queue.shift();
        if (!url) continue;

        if (visited.has(url)) continue;
        if (isBlocked(url)) continue;

        visited.add(url);

        await fetchPage(url);
    }
}

// =======================
// SAVE
// =======================

function save() {
    fs.writeFileSync(
        "pages.json",
        JSON.stringify(pages, null, 2)
    );

    console.log("💾 Saved pages.json");
}

// =======================
// START
// =======================

async function start() {

    console.log("🚀 FAST CRAWLER STARTED (2000 LIMIT)");

    const workers = [];

    for (let i = 0; i < WORKERS; i++) {
        workers.push(worker());
    }

    await Promise.all(workers);

    save();

    console.log("🎉 DONE:", pages.length);
}

start();

// =======================
// AUTO SAVE EVERY 30s
// =======================

setInterval(save, 30000);