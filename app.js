<!-- ======================== -->
<!-- ======== app.js ======== -->
<!-- ======================== -->
<script>
// Register Service Worker for offline mode
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/service-worker.js");
}

// Load lessons from server (or offline cache)
async function loadLessons() {
    const lessonsDiv = document.getElementById("lessons");

    try {
        const res = await fetch("https://example.com/api/lessons");
        const data = await res.json();

        localStorage.setItem("lessons", JSON.stringify(data)); // Cache offline
        displayLessons(data);
    } catch (err) {
        const cached = JSON.parse(localStorage.getItem("lessons") || "[]");
        displayLessons(cached);
    }
}

function displayLessons(lessons) {
    const div = document.getElementById("lessons");
    div.innerHTML = "<h2>Lessons</h2>" + lessons.map(l => `<p>• ${l.title}</p>`).join("");
}

// Save assignment offline
function saveAssignment() {
    const text = document.getElementById("assignment-input").value;
    if (!text) return;

    let stored = JSON.parse(localStorage.getItem("assignments") || "[]");
    stored.push({ text, synced: false });
    localStorage.setItem("assignments", JSON.stringify(stored));

    alert("Assignment saved (offline)");
}

// Sync assignments when online
async function syncAssignments() {
    let items = JSON.parse(localStorage.getItem("assignments") || "[]");
    let unsynced = items.filter(x => !x.synced);

    for (const a of unsynced) {
        try {
            await fetch("https://example.com/api/assignments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(a)
            });
            a.synced = true;
        } catch (err) {
            console.log("Offline, sync later");
        }
    }

    localStorage.setItem("assignments", JSON.stringify(items));
}

window.addEventListener("online", syncAssignments);

loadLessons();
</script>
