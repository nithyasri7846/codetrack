
chrome.runtime.onInstalled.addListener(() => {
    console.log("CodeTrack extension installed successfully.");

    chrome.storage.local.set({
        totalSynced: 0,
        syncHistory: []
    });
});

chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {

        if (message.type === "CODETRACK_TEST") {
            sendResponse({
                success: true,
                message: "Background service worker is running!"
            });
        }

        return true;
    }
);
