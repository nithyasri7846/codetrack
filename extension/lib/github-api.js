
const GitHubAPI = {

    // Make authenticated GitHub API requests
    async request(url, token) {

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28"
            }
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.message || `GitHub API error: ${response.status}`
            );
        }

        return data;
    },

    // Test repository and folder access
    async testConnection(config) {

        const { token, owner, repo, branch, folder } = config;

        if (!token || !owner || !repo || !branch || !folder) {
            throw new Error("Missing GitHub configuration.");
        }

        const baseURL =
            `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

        const repository = await this.request(baseURL, token);

        const folderPath = folder
            .split("/")
            .map(encodeURIComponent)
            .join("/");

        const folderURL =
            `${baseURL}/contents/${folderPath}?ref=${encodeURIComponent(branch)}`;

        const contents = await this.request(folderURL, token);

        if (!Array.isArray(contents)) {
            throw new Error("The configured path is not a directory.");
        }

        return {
            success: true,
            repository: repository.full_name,
            branch,
            folder,
            fileCount: contents.length
        };
    },

    // Upload a new file to GitHub
    async uploadFile(config, filename, sourceCode) {

        const { token, owner, repo, branch, folder } = config;

        if (!token || !owner || !repo || !branch || !folder) {
            throw new Error("Missing GitHub configuration.");
        }

        const path = `${folder}/${filename}`;

        // Convert UTF-8 source code to Base64
        const bytes = new TextEncoder().encode(sourceCode);

        let binary = "";

        bytes.forEach(byte => {
            binary += String.fromCharCode(byte);
        });

        const content = btoa(binary);

        const url =
            `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/` +
            path.split("/").map(encodeURIComponent).join("/");

        const response = await fetch(url, {
            method: "PUT",

            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: `Add ${filename} via CodeTrack`,
                content,
                branch
            })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.message || `GitHub upload failed: ${response.status}`
            );
        }

        return {
            success: true,
            filename,
            path: data.content.path,
            url: data.content.html_url,
            commit: data.commit.sha
        };
    }
};

globalThis.GitHubAPI = GitHubAPI;
