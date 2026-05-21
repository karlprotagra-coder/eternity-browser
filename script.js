// =====================
// API (Render backend)
// =====================
const API = "https://eternity-browser.onrender.com";

// =====================
// STATE
// =====================
let currentTab = 0;
let tabs = [];


// =====================
// SEARCH FUNCTION
// =====================
async function search() {

    const q = document.getElementById("searchInput").value.trim();

    if (!q) return;

    showLoading(true);
    setProgress(30);

    try {

        const res = await fetch(`${API}/search?q=${q}`);
        const data = await res.json();

        setProgress(80);
        showLoading(false);
        setProgress(100);

        setTimeout(() => setProgress(0), 300);

        // AI BOX
        document.getElementById("aiBox").innerText = data.ai || "";

        // RESULTS
        const resultsDiv = document.getElementById("results");
        resultsDiv.innerHTML = "";

        (data.results || []).forEach(item => {

            const div = document.createElement("div");
            div.className = "result";

            div.innerHTML = `
                <b>${item.title || "No title"}</b>
                <p>${(item.text || "").slice(0, 180)}</p>
                <small>${item.url || ""}</small>
            `;

            div.onclick = () => openSite(item.url);

            resultsDiv.appendChild(div);
        });

    } catch (err) {
        console.log("Search error:", err);
        showLoading(false);
        setProgress(0);
    }
}


// =====================
// OPEN WEBSITE (FIXED)
// =====================
function openSite(url) {

    if (!url) return;

    document.getElementById("searchArea").style.display = "none";
    document.getElementById("results").style.display = "none";
    document.getElementById("aiBox").style.display = "none";

    const frame = document.getElementById("frame");
    frame.style.display = "block";
    frame.src = url;

    document.getElementById("urlBar").value = url;
}


// =====================
// URL BAR NAVIGATION
// =====================
function goToUrl() {

    let url = document.getElementById("urlBar").value.trim();

    if (!url) return;

    if (!url.startsWith("http")) {
        url = "https://" + url;
    }

    openSite(url);
}


// =====================
// BACK / FORWARD / RELOAD
// =====================
function goBack() {
    document.getElementById("frame").contentWindow.history.back();
}

function goForward() {
    document.getElementById("frame").contentWindow.history.forward();
}

function reloadPage() {
    document.getElementById("frame").contentWindow.location.reload();
}


// =====================
// LOADING UI
// =====================
function showLoading(state) {

    const loader = document.getElementById("loadingStatus");

    if (state) {
        loader.style.display = "block";
        loader.innerText = "Loading... Connecting to Render...";
    } else {
        loader.style.display = "none";
    }
}


// =====================
// PROGRESS BAR
// =====================
function setProgress(val) {
    document.getElementById("progressBar").style.width = val + "%";
}


// =====================
// SIMPLE TAB SYSTEM
// =====================
function newTab() {

    tabs.push({
        id: Date.now(),
        url: ""
    });

    currentTab = tabs.length - 1;

    renderTabs();
}

function renderTabs() {

    const tabContainer = document.getElementById("tabs");
    tabContainer.innerHTML = "";

    tabs.forEach((tab, index) => {

        const div = document.createElement("div");
        div.className = "tab" + (index === currentTab ? " active" : "");
        div.innerText = "New Tab";

        div.onclick = () => {
            currentTab = index;
            renderTabs();
        };

        tabContainer.appendChild(div);
    });
}


// =====================
// INIT FIRST TAB
// =====================
newTab();