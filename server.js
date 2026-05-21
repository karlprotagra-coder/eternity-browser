const express = require("express");
const fs = require("fs");
const axios = require("axios");
const { Index } = require("flexsearch");

const app = express();

// =======================
// MIDDLEWARE
// =======================
app.use(express.static("www"));
app.use(express.json());

// =======================
// HOME ROUTE
// =======================
app.get("/", (req, res) => {
    res.send("🚀 Eternity Search Server is running ✔");
});

// =======================
// LOAD PAGES
// =======================
let pages = [];

if (fs.existsSync("pages.json")) {

    const raw = fs.readFileSync("pages.json", "utf8");

    if (raw.trim().length > 0) {
        pages = JSON.parse(raw);
    }
}

// =======================
// FLEXSEARCH INDEX
// =======================
const index = new Index({
    tokenize: "forward",
    cache: true,
    resolution: 9
});

console.log("⚡ Loading FlexSearch...");

// =======================
// LOAD INDEX DATA
// =======================
if (fs.existsSync("flex.index")) {

    const raw = fs.readFileSync("flex.index", "utf8");

    if (raw.trim().length > 0) {

        const data = JSON.parse(raw);

        data.forEach(item => {

            index.add(
                item.id,
                `${item.title || ""} ${item.content || ""} ${item.url || ""}`
            );
        });

        console.log("✅ FlexSearch loaded");
    }
}

// =======================
// AI OVERVIEW
// =======================
function aiOverview(results) {

    if (!results || results.length === 0) {
        return "No results found.";
    }

    const top = results[0];

    return `${top.title || ""}\n\n${(top.text || "").slice(0, 300)}`;
}

// =======================
// SEARCH API
// =======================
app.get("/search", async (req, res) => {

    const q = (req.query.q || "").trim();

    if (!q) {

        return res.json({
            ai: "",
            results: []
        });
    }

    // =======================
    // LOCAL FLEXSEARCH
    // =======================
    const matches = index.search(q, 10);

    const results = matches
        .map(id => pages[id])
        .filter(Boolean);

    let aiText = aiOverview(results);

    // =======================
    // WIKIPEDIA FALLBACK
    // =======================
    if (results.length === 0) {

        try {

            console.log("🌍 Fetching Wikipedia:", q);

            const wiki = await axios.get(
                `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`
            );

            if (wiki.data.extract) {

                aiText = wiki.data.extract;

                results.push({
                    title: wiki.data.title || q,
                    text: wiki.data.extract,
                    url: wiki.data.content_urls.desktop.page
                });

                console.log("✅ Wikipedia result added");
            }

        } catch (err) {

            console.log("❌ Wikipedia fetch failed");
        }
    }

    // =======================
    // RESPONSE
    // =======================
    res.json({
        ai: aiText,
        results
    });
});

// =======================
// START SERVER
// =======================
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log("🚀 Eternity running on port " + PORT);
});