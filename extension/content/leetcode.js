
console.log("CodeTrack: LeetCode content script loaded.");

function getProblemSlug() {
    const match = window.location.pathname.match(
        /\/problems\/([^/]+)/
    );

    return match ? match[1] : null;
}

const problemSlug = getProblemSlug();

console.log("Current problem:", problemSlug);
