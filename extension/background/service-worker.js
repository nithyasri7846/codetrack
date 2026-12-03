
importScripts("../lib/github-api.js");

chrome.runtime.onInstalled.addListener(async () => {
    console.log("CodeTrack installed.");

    const data = await chrome.storage.local.get([
        "totalSynced",
        "syncHistory"
    ]);

    await chrome.storage.local.set({
        totalSynced: data.totalSynced ?? 0,
        syncHistory: data.syncHistory ?? []
    });
});

chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {

        if (message.type === "CODETRACK_TEST") {
            sendResponse({
                success: true,
                message: "Background service worker is running!"
            });

            return;
        }

        if (message.type === "GITHUB_TEST") {
            (async () => {
                try {
                    const result =
                        await GitHubAPI.testConnection(message.config);

                    sendResponse({
                        success: true,
                        data: result
                    });

                } catch (error) {
                    sendResponse({
                        success: false,
                        error: error.message
                    });
                }
            })();

            return true;
        }

if (message.type === "GITHUB_UPLOAD_TEST") {
    (async () => {
        try {
            const result = await GitHubAPI.uploadFile(
                message.config,
                "codetrack_test.py",
                `# Uploaded automatically by CodeTrack

def hello():
    return "CodeTrack GitHub integration works!"

print(hello())
`
            );

            sendResponse({
                success: true,
                data: result
            });

        } catch (error) {
            console.error("GitHub upload error:", error);

            sendResponse({
                success: false,
                error: error.message
            });
        }
    })();

    return true;
}

    }
);
