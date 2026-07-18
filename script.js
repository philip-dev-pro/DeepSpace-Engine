// Register för att hålla koll på unika namn och fragment under en hel session
let globalUsedNames = new Set();
let globalUsedFragments = new Set();
let missionSeconds = 0;
let currentSystemData = {};

// Grunddata för vårt riktiga solsystem (Vintergatan)
const ourSystem = [
    { name: "Merkurius", type: "Stenig Planet", temp: 167, grav: "0.37g", desc: "Närmast solen. Dess yta är täckt av kratrar och saknar atmosfär.", color: "#8c7e6d", icon: "🟤" },
    { name: "Venus", type: "Tvillingsplanet", temp: 464, grav: "0.90g", desc: "Varmast pga växthuseffekt. Atmosfären är tjock och giftig.", color: "#e3bb76", icon: "🟠" },
    { name: "Jorden", type: "Beboelig Värld", temp: 15, grav: "1.00g", desc: "Vårt hem. Den enda kända planeten med flytande vatten och liv.", color: "#2271b3", icon: "🌍" },
    { name: "Mars", type: "Den röda planeten", temp: -65, grav: "0.38g", desc: "Kall ökenvärld med solsystemets högsta berg.", color: "#b33b24", icon: "🔴" },
    { name: "Jupiter", type: "Gasjätte", temp: -110, grav: "2.52g", desc: "Solsystemets största planet. Har en storm som rasat i hundratals år.", color: "#d39c7e", icon: "🪐" },
    { name: "Saturnus", type: "Ringplaneten", temp: -140, grav: "1.06g", desc: "Gasjätte med ljusa ringar av is.", color: "#c5ab6e", icon: "🪐" },
    { name: "Uranus", type: "Isjätte", temp: -195, grav: "0.88g", desc: "Isig jätte som roterar på sidan.", color: "#b5e2e2", icon: "🔵" },
    { name: "Neptunus", type: "Isjätte", temp: -201, grav: "1.14g", desc: "Längst bort. Har vindar över 2000 km/h.", color: "#3e54e8", icon: "🔵" }
];

// Ordbank för generatorn - används för att skapa oändlig variation i planetbeskrivningar
const atoms = {
    adj: ["Uråldriga", "Glödande", "Fluorescerande", "Gigantiska", "Mörka", "Kristallina", "Fragmenterade", "Joniserade", "Svävande", "Frusna"],
    geo: ["raviner", "bergskedjor", "slätter", "platåer", "kratrar", "grottsystem", "formationer", "oceaner"],
    verb: ["dominerar", "täcker", "genomsyrar", "formar", "kännetecknar", "utgör"],
    mat: ["flytande diamant", "krossat glas", "metalliskt väte", "fruset kväve", "oxiderad metall", "flytande guld", "elektrisk sand"],
    atmo: ["skapar termiska chocker.", "luktar bränt svavel.", "dallrar av hetta.", "genererar snöstormar.", "glöder i mörkret."],
    mystery: ["Radiosignaler fångas upp.", "Tyngdkraften beter sig kaotiskt.", "Vi ser geometriska mönster.", "Magnetfältet sjunger på natten."]
};

// Delar för namngeneratorn
const prefixes = ["Xy", "Za", "Ve", "Ky", "Om", "Ph", "Ny", "Gl", "My", "Dr", "Ka", "Lo", "Si", "Va", "Ru", "Te", "Bi", "No"];
const suffixes = ["thos", "ris", "dar", "nia", "vex", "tis", "lon", "mira", "zen", "vax", "don", "pel", "tor", "gan"];

// Bygger en unik text genom att pussla ihop slumpmässiga ord från atoms-objektet
function buildGlobalUniqueDesc() {
    const pick = (l) => l[Math.floor(Math.random()*l.length)];
    return `${pick(atoms.adj)} ${pick(atoms.geo)} ${pick(atoms.verb)} ytan, som består av ${pick(atoms.mat)}. Atmosfären ${pick(atoms.atmo)} ${pick(atoms.mystery)}`;
}

// Körs när fönstret laddats klart
window.onload = () => {
    initStars();
    initUniverse();
    loadSystem("Vintergatan", true);
    setInterval(updateTimer, 1000); // Startar mission-timer
};

// Stänger ner startskärmen
function startMission() { document.getElementById("start-screen").style.display = "none"; }

// Räknar upp tiden man varit ute på uppdrag
function updateTimer() {
    missionSeconds++;
    const m = Math.floor(missionSeconds / 60).toString().padStart(2, '0');
    const s = (missionSeconds % 60).toString().padStart(2, '0');
    document.getElementById("mission-timer").innerText = `TID: ${m}:${s}`;
}

/**
 * Huvudfunktion för att generera ett planetsystem.
 * isReal bestämmer om vi laddar Vintergatan eller skapar ett nytt AI-system.
 */
function loadSystem(name, isReal) {
    const hub = document.querySelector(".system-hub");
    const list = document.getElementById("planet-list");
    hub.innerHTML = '<div class="sun"></div>';
    list.innerHTML = "";
    document.getElementById("location-label").innerText = name;
    currentSystemData = {};
    let planetsToDisplay = [];

    if (isReal) {
        planetsToDisplay = [...ourSystem];
    } else {
        const count = Math.floor(Math.random() * 3) + 5;
        for (let i = 0; i < count; i++) {
            let pName = prefixes[Math.floor(Math.random()*prefixes.length)] + suffixes[Math.floor(Math.random()*suffixes.length)];
            while (globalUsedNames.has(pName)) { pName += " X"; }
            globalUsedNames.add(pName);

            let isRare = Math.random() < 0.001; // Sällsynthets-odds (1 på 1000)
            let temp, grav;
            if (isRare) {
                temp = Math.floor(Math.random() * 20) + 10;
                grav = (Math.random() * 0.2 + 0.9).toFixed(2);
                planetsToDisplay.push({ name: pName, isRare: true, type: "Beboelig Värld (Klass M)", temp: temp, grav: grav + "g", desc: "Vegetationen är violett. Atmosfären doftar som regn. En perfekt spegel av Jorden.", color: "#2ecc71", icon: "🌍" });
            } else {
                temp = (Math.floor(Math.random() * 1000) - 272);
                grav = (Math.random() * 3 + 0.1).toFixed(2);
                planetsToDisplay.push({ name: pName, isRare: false, type: temp > 300 ? "Inferno-planet" : (temp < -150 ? "Kryo-värld" : "Exoplanet"), temp: temp, grav: grav + "g", desc: buildGlobalUniqueDesc(), color: `hsl(${Math.random()*360}, 65%, 50%)`, icon: ["🟢", "🟣", "🟡", "⚪", "🌑", "💠", "🪐", "🔴", "🟠"][Math.floor(Math.random()*9)] });
            }
        }
        // Sortering baserat på temperatur (varmast först)
        planetsToDisplay.sort((a, b) => b.temp - a.temp);
    }

    planetsToDisplay.forEach((p, i) => {
        currentSystemData[p.name] = p;
        addPlanetToUI(p.name, p.icon, i, p.isRare);
    });
}

// Skapar planetens fysiska representation i 3D-vyn och listan
function addPlanetToUI(name, icon, index, isRare) {
    const hub = document.querySelector(".system-hub");
    const orbit = document.createElement("div");
    orbit.className = "orbit";
    orbit.style.width = orbit.style.height = (index * 75 + 180) + "px";
    orbit.style.animationDuration = (index * 5 + 10) + "s";
    
    const node = document.createElement("div");
    node.className = "planet-node";
    node.innerHTML = icon;
    node.onclick = (e) => { e.stopPropagation(); showPlanetDetails(name); };
    
    orbit.appendChild(node);
    hub.appendChild(orbit);

    const list = document.getElementById("planet-list");
    const li = document.createElement("li");
    li.innerText = name + ` (${currentSystemData[name].temp}°C)`;
    if (isRare) li.className = "rare-discovery"; 
    li.onclick = () => showPlanetDetails(name);
    list.appendChild(li);
}

// Sparar inlägg i webbläsarens lokala minne (Krav för Webbutveckling 2)
document.getElementById("discoveryForm").onsubmit = (e) => {
    e.preventDefault();
    const log = { id: Date.now(), planet: document.getElementById("p-name").innerText, desc: document.getElementById("p-desc").innerText, user: document.getElementById("username").value.toLowerCase().trim(), note: document.getElementById("note").value, time: document.getElementById("mission-timer").innerText };
    let logs = JSON.parse(localStorage.getItem("spaceLogs") || "[]");
    logs.push(log);
    localStorage.setItem("spaceLogs", JSON.stringify(logs));
    alert("SPARAD!");
    e.target.reset();
};

/**
 * Arkiv-funktioner för att hämta specifika loggar baserat på användarnamn.
 */
function renderLogs() {
    const container = document.getElementById("log-container");
    const searchName = document.getElementById("log-search-name").value.toLowerCase().trim();
    if (!searchName) { alert("Ange ett namn först."); return; }
    const logs = JSON.parse(localStorage.getItem("spaceLogs") || "[]").filter(l => l.user === searchName);
    if (logs.length === 0) { container.innerHTML = `<p>Inga fynd hittades.</p>`; return; }
    container.innerHTML = "";
    logs.reverse().forEach(l => {
        container.innerHTML += `<div class="log-item"><button class="delete-btn" onclick="deleteLog(${l.id})">X</button><b>${l.planet}</b><div class="log-data">${l.desc}</div><strong>Notering:</strong> ${l.note}</div>`;
    });
}

function deleteLog(id) {
    let logs = JSON.parse(localStorage.getItem("spaceLogs") || "[]").filter(l => l.id !== id);
    localStorage.setItem("spaceLogs", JSON.stringify(logs));
    renderLogs();
}

function openLogbook() { document.getElementById("logbook-screen").style.display = "flex"; }

function closeLogbook() { 
    // Rensar sökfältet och logg-vyn när man stänger (Integritets-skydd)
    document.getElementById("log-search-name").value = "";
    document.getElementById("log-container").innerHTML = "<p>Ange ditt namn ovan för att hämta sparade data.</p>";
    document.getElementById("logbook-screen").style.display = "none"; 
}

// Skapar bakgrundsstjärnorna slumpmässigt
function initStars() {
    const field = document.getElementById("starfield");
    for (let i = 0; i < 200; i++) {
        const star = document.createElement("div");
        star.className = "star";
        star.style.width = star.style.height = "2px";
        star.style.left = Math.random() * 100 + "%";
        star.style.top = Math.random() * 100 + "%";
        field.appendChild(star);
    }
}

// Skapar galax-punkterna i universum-vyn
function initUniverse() {
    const map = document.getElementById("galaxy-map");
    const galaxies = ["Vintergatan", "Andromeda", "Sombrero", "Whirlpool", "Pinwheel", "Centaurus", "Triangulum", "Messier"];
    galaxies.forEach(gName => {
        const div = document.createElement("div");
        div.className = "galaxy-point";
        div.innerHTML = `🌀<span style="font-size:10px; display:block;">${gName}</span>`;
        div.style.left = (Math.random() * 70 + 15) + "%";
        div.style.top = (Math.random() * 70 + 15) + "%";
        div.onclick = () => { loadSystem(gName, gName === "Vintergatan"); toggleUniverse(); };
        map.appendChild(div);
    });
}

// Uppdaterar faktarutan till vänster med vald planets data
function showPlanetDetails(name) {
    const data = currentSystemData[name];
    if(!data) return;
    document.getElementById("fact-card").classList.remove("hidden");
    document.getElementById("p-name").innerText = name;
    document.getElementById("p-type").innerText = data.type;
    document.getElementById("p-desc").innerText = data.desc;
    document.getElementById("stat-temp").innerText = data.temp + "°C";
    document.getElementById("stat-grav").innerText = data.grav;
    const color = data.color || "white";
    document.getElementById("planet-big-preview").style.background = `radial-gradient(circle at 30% 30%, ${color}, #000)`;
}

// Växlar mellan galax-karta och solsystem-vy
function toggleUniverse() {
    const solar = document.getElementById("solar-view");
    const univ = document.getElementById("universe-view");
    const btn = document.getElementById("nav-btn");
    const isHidden = solar.classList.toggle("hidden");
    univ.classList.toggle("hidden", !isHidden);
    btn.innerText = isHidden ? "TILLBAKA" : "UTFORSKA UNIVERSUM ↑";
}