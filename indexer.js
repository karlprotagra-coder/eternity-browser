const fs = require("fs");
const { Index } = require("flexsearch");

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
// CREATE FLEXSEARCH INDEX
// =======================

const index = new Index({
    tokenize: "forward",
    cache: true,
    resolution: 9
});

console.log("⚡ Building FlexSearch index...");

// =======================
// ADD PAGES
// =======================

pages.forEach((page, i) => {

    const content = `
        ${page.title || ""}
        ${page.text || ""}
    `;

    index.add(i, content);
});

// =======================
// SAVE RAW PAGE IDS
// =======================

const flexData = [];

pages.forEach((page, i) => {

    flexData.push({
        id: i,
        content: `
            ${page.title || ""}
            ${page.text || ""}
        `
    });
});

// =======================
// SAVE FLEX DATA
// =======================

fs.writeFileSync(
    "flex.index",
    JSON.stringify(flexData)
);

console.log(`✅ Indexed ${pages.length} pages`);
console.log("💾 flex.index saved");