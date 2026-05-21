let tabs = [];
let activeTab = null;

function openTab(url, title) {

    const id = Date.now();

    tabs.push({ id, url, title });

    renderTabs();

    switchTab(id);
}

function switchTab(id) {

    activeTab = id;

    const tab = tabs.find(t => t.id === id);

    document.getElementById("frame").src = tab.url;
}

function renderTabs() {

    const container = document.getElementById("tabs");
    container.innerHTML = "";

    tabs.forEach(tab => {

        container.innerHTML += `
            <div class="tab" onclick="switchTab(${tab.id})">
                ${tab.title}
            </div>
        `;
    });
}

// auto test tab
openTab("https://wikipedia.org", "Wikipedia");