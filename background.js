let activeTabInfo = {
  url: null,
  start: null
};

// Define categories for websites
const productiveSites = ["https://www.google.com", "https://www.github.com", "https://developer.chrome.com"];
const unproductiveSites = ["https://www.youtube.com", "https://www.facebook.com", "https://www.instagram.com"];

function classifyUrl(url) {
  if (unproductiveSites.some(site => url.includes(site))) {
    return "unproductive";
  }
  if (productiveSites.some(site => url.includes(site))) {
    return "productive";
  }
  return "neutral";
}

function updateTime() {
  if (activeTabInfo.url && activeTabInfo.start) {
    const end = Date.now();
    const duration = end - activeTabInfo.start;

    const url = new URL(activeTabInfo.url).hostname;
    const category = classifyUrl(activeTabInfo.url);

    chrome.storage.local.get([url], (result) => {
      const storedData = result[url] || {
        timeSpent: 0,
        category: category
      };
      storedData.timeSpent += duration;

      chrome.storage.local.set({
        [url]: storedData
      });
    });
  }
}

// Track when a new tab becomes active
chrome.tabs.onActivated.addListener(activeInfo => {
  updateTime();
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    activeTabInfo.url = tab.url;
    activeTabInfo.start = Date.now();
  });
});

// Track when a tab is updated (e.g., page navigation)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && changeInfo.url) {
    updateTime();
    activeTabInfo.url = tab.url;
    activeTabInfo.start = Date.now();
  }
});

// Update time every second to handle active, but unchanging, tabs
setInterval(updateTime, 1000);