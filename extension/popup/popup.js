
document.addEventListener("DOMContentLoaded", async () => {

    const data = await chrome.storage.local.get([
        "totalSynced"
    ]);

    document.getElementById("totalSynced").textContent =
        data.totalSynced || 0;

    document.getElementById("testButton")
        .addEventListener("click", async () => {

            const response = await chrome.runtime.sendMessage({
                type: "CODETRACK_TEST"
            });

            document.getElementById("message").textContent =
                response.message;
        });

    document.getElementById("settingsButton")
        .addEventListener("click", () => {
            chrome.runtime.openOptionsPage();
        });

});
