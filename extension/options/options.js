
const form = document.getElementById("githubForm");
const saveButton = document.getElementById("saveButton");
const testButton = document.getElementById("testButton");
const message = document.getElementById("message");
const tokenStatus = document.getElementById("tokenStatus");

async function loadSettings() {
    const settings = await chrome.storage.local.get([
        "githubToken",
        "githubOwner",
        "githubRepo",
        "githubBranch",
        "githubFolder"
    ]);

    document.getElementById("owner").value =
        settings.githubOwner || "nithyasri7846";

    document.getElementById("repo").value =
        settings.githubRepo || "PYTHON_PRACITCE";

    document.getElementById("branch").value =
        settings.githubBranch || "main";

    document.getElementById("folder").value =
        settings.githubFolder || "LEETCODE";

    tokenStatus.textContent = settings.githubToken
        ? "A GitHub token is saved in this browser."
        : "No token configured.";
}

function getFormConfig() {
    return {
        githubOwner: document.getElementById("owner").value.trim(),
        githubRepo: document.getElementById("repo").value.trim(),
        githubBranch: document.getElementById("branch").value.trim(),
        githubFolder: document.getElementById("folder").value.trim()
    };
}

async function saveSettings() {
    const settings = getFormConfig();
    const enteredToken =
        document.getElementById("token").value.trim();

    const existing = await chrome.storage.local.get("githubToken");

    if (!settings.githubOwner || !settings.githubRepo ||
        !settings.githubBranch || !settings.githubFolder) {
        throw new Error("Please complete all configuration fields.");
    }

    if (!enteredToken && !existing.githubToken) {
        throw new Error("Please enter your GitHub token.");
    }

    await chrome.storage.local.set({
        ...settings,
        ...(enteredToken ? { githubToken: enteredToken } : {})
    });

    document.getElementById("token").value = "";

    tokenStatus.textContent =
        "GitHub token is saved in this browser.";

    return true;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        await saveSettings();
        message.textContent = "Configuration saved successfully.";
        message.style.color = "#3fb950";
    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#f85149";
    }
});

testButton.addEventListener("click", async () => {
    try {
        testButton.disabled = true;
        message.textContent = "Testing GitHub connection...";

        const settings = getFormConfig();
        const saved = await chrome.storage.local.get("githubToken");

        if (!saved.githubToken) {
            throw new Error("Save your GitHub token first.");
        }

        // Save current repository settings before testing.
        await chrome.storage.local.set(settings);

        const response = await chrome.runtime.sendMessage({
            type: "GITHUB_TEST",
            config: {
                token: saved.githubToken,
                owner: settings.githubOwner,
                repo: settings.githubRepo,
                branch: settings.githubBranch,
                folder: settings.githubFolder
            }
        });

        if (!response?.success) {
            throw new Error(response?.error || "Connection failed.");
        }

        const result = response.data;

        message.textContent =
            `Connected! ${result.repository}/${result.folder} ` +
            `(${result.fileCount} items found).`;

        message.style.color = "#3fb950";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#f85149";

    } finally {
        testButton.disabled = false;
    }
});

loadSettings();

const uploadTestButton =
    document.getElementById("uploadTestButton");

uploadTestButton.addEventListener("click", async () => {
    try {
        uploadTestButton.disabled = true;
        message.textContent = "Uploading test file...";

        const settings = getFormConfig();
        const saved = await chrome.storage.local.get("githubToken");

        if (!saved.githubToken) {
            throw new Error("GitHub token not found. Save settings first.");
        }

        const response = await chrome.runtime.sendMessage({
            type: "GITHUB_UPLOAD_TEST",
            config: {
                token: saved.githubToken,
                owner: settings.githubOwner,
                repo: settings.githubRepo,
                branch: settings.githubBranch,
                folder: settings.githubFolder
            }
        });

        if (!response?.success) {
            throw new Error(response?.error || "Upload failed.");
        }

        message.textContent =
            "Uploaded successfully: " + response.data.path;

        message.style.color = "#3fb950";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#f85149";

    } finally {
        uploadTestButton.disabled = false;
    }
});

