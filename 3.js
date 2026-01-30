// =========================================
// 1. REPLICODE ANIMATION LOGIC
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    runIntroSequence();
});

function runIntroSequence() {
    const word1 = document.getElementById('word-1');
    const word2 = document.getElementById('word-2');
    const word3 = document.getElementById('word-3');
    const final = document.getElementById('final-reveal');

    // Timeline for words
    setTimeout(() => word1.classList.add('word-visible'), 500);  // "BUILD"
    setTimeout(() => word2.classList.add('word-visible'), 1500); // "THINK"
    setTimeout(() => word3.classList.add('word-visible'), 2500); // "ENHANCE"
    
    // Final Logo Reveal
    setTimeout(() => {
        final.classList.remove('hidden');
        final.classList.add('visible');
    }, 3500);
}

// =========================================
// 2. SYSTEM ENTRY & TILT
// =========================================
let map;

function enterDashboard() {
    document.getElementById('splash-screen').classList.add('slide-up-exit');
    setTimeout(() => {
        document.getElementById('app-container').classList.remove('hidden');
        document.getElementById('app-container').classList.add('visible');
        initMap();
        loadMarketDefaults();
        initTiltEffect();
    }, 800);
}

function initTiltEffect() {
    const cards = document.querySelectorAll('.tilt-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -5;
            const rotateY = ((x - centerX) / centerX) * 5;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });
}

function switchTab(tabId) {
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active-panel'));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active-panel');
    const btns = Array.from(document.querySelectorAll('.nav-item'));
    const btn = btns.find(b => b.getAttribute('onclick').includes(tabId));
    if(btn) btn.classList.add('active');
    if(tabId === 'home' && map) setTimeout(() => map.invalidateSize(), 200);
}

// =========================================
// 3. THEME TOGGLE
// =========================================
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const icon = document.getElementById('theme-icon');
    
    if (document.body.classList.contains('light-mode')) {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        if(map) {
            map.eachLayer(function (layer) { map.removeLayer(layer); });
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
        }
    } else {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        if(map) {
            map.eachLayer(function (layer) { map.removeLayer(layer); });
            L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);
        }
    }
    addMarkers();
}

// =========================================
// 4. FEATURES (MAP, ADVISOR, SOIL, MARKET)
// =========================================
function initMap() {
    if (map) return;
    map = L.map('map').setView([17.3850, 78.4867], 10);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(map);
    addMarkers();
}

function addMarkers() {
    L.circleMarker([17.3850, 78.4867], { radius: 8, color: '#00e676', fillColor: '#00e676', fillOpacity: 0.8 }).addTo(map).bindPopup("<b>FARM SECTOR A</b>");
    L.circleMarker([17.4300, 78.4000], { radius: 8, color: '#2979ff', fillColor: '#2979ff', fillOpacity: 0.8 }).addTo(map).bindPopup("<b>MANDI HUB</b>");
}

function analyzeCrop(e) {
    e.preventDefault();
    const loc = document.getElementById('location').value;
    const season = document.getElementById('season').value;
    const soil = document.getElementById('soil').value;
    const rain = document.getElementById('rainfall').value;

    const resBox = document.getElementById('advisor-result');
    const nameEl = document.getElementById('rec-name');
    const reasonEl = document.getElementById('rec-reason');

    resBox.classList.remove('hidden');
    nameEl.innerText = "ACCESSING SATELLITE...";
    reasonEl.innerText = "COMPUTING BIOMETRICS...";

    setTimeout(() => {
        let crop = "MILLETS (HYBRID)";
        let reason = "RESILIENT STRAIN DETECTED.";

        if (loc === 'south' && season === 'kharif') {
            if (soil === 'black' && rain === 'low') { crop = "COTTON (BT)"; reason = "BLACK SOIL MOISTURE RETENTION OPTIMAL."; }
            else if (soil === 'red') { crop = "GROUNDNUT"; reason = "RED SOIL ROOT PENETRATION INDEX HIGH."; }
            else { crop = "PADDY (IR64)"; reason = "IRRIGATION CHANNELS DETECTED."; }
        } else if (loc === 'north' && season === 'rabi') {
            crop = "WHEAT (HD-2967)"; reason = "TEMPERATURE GRADIENT OPTIMAL.";
        }

        nameEl.innerHTML = `<span style="color:var(--accent)">${crop}</span>`;
        reasonEl.innerHTML = `CONFIDENCE: 99.9% // ${rain.toUpperCase()} RAIN DETECTED.`;
    }, 1500);
}

function checkSoil() {
    const n = parseInt(document.getElementById('n-val').value);
    const p = parseInt(document.getElementById('p-val').value);
    const k = parseInt(document.getElementById('k-val').value);
    
    if(isNaN(n) || isNaN(p) || isNaN(k)) { alert("INPUT NPK DATA."); return; }

    const res = document.getElementById('soil-report');
    const bar = document.getElementById('health-bar');
    const texture = document.getElementById('texture-type');
    const growth = document.getElementById('growth-list');
    const tips = document.getElementById('soil-tips');

    res.classList.remove('hidden');
    bar.style.width = "0%";

    setTimeout(() => {
        let score = 0;
        let advice = "";
        let textureType = "SILTY LOAM"; 
        let plants = "SPINACH, TOMATO, CHILLI"; 

        if(n < 200) { 
            textureType = "SANDY (LEACHED)"; 
            plants = "CARROTS, RADISH, POTATO";
            advice += "<li>⚠️ N-LEVEL CRITICAL: INJECT UREA.</li>"; 
        } else if(n > 500) {
            textureType = "CLAY HEAVY";
            plants = "CABBAGE, BROCCOLI";
            advice += "<li>⚠️ N-TOXICITY RISK: HALT FERTILIZER.</li>";
        } else {
            textureType = "LOAMY (OPTIMAL)";
            plants = "WHEAT, COTTON, MAIZE";
            advice += "<li>✅ N-LEVEL OPTIMAL.</li>";
            score += 33;
        }

        if(p >= 10) score += 33;
        if(k >= 110) score += 34;

        texture.innerText = textureType;
        growth.innerText = plants;
        tips.innerHTML = advice;
        bar.style.width = score + "%";
        
        bar.style.background = score > 70 ? "#00ff88" : "#ff003c";
    }, 1000);
}

function loadMarketDefaults() {
    const list = document.getElementById('market-listings');
    list.innerHTML = `
        <div class="market-item">
            <img src="https://images.unsplash.com/photo-1586201375761-83865001e31c?w=150">
            <h5>RICE (GRADE A)</h5>
            <p style="color:var(--accent)">₹2100</p>
            <button class="btn-outline" style="font-size:0.7rem; margin-top:5px">ACQUIRE</button>
        </div>
        <div class="market-item">
            <img src="https://images.unsplash.com/photo-1593005510509-d05b264f1c9c?w=150">
            <h5>RAW COTTON</h5>
            <p style="color:var(--accent)">₹6200</p>
            <button class="btn-outline" style="font-size:0.7rem; margin-top:5px">ACQUIRE</button>
        </div>
    `;
}

function updatePrice(p) { document.getElementById('price-display').innerHTML = `INDEX: <strong>${p}/qt</strong>`; }

function toggleChat() { document.getElementById('chat-window').classList.toggle('active'); }
function handleEnter(e) { if(e.key === 'Enter') sendMessage(); }
function sendMessage() {
    const input = document.getElementById('user-input');
    const box = document.getElementById('chat-body');
    if(!input.value) return;
    box.innerHTML += `<div class="msg user">${input.value}</div>`;
    setTimeout(() => {
        box.innerHTML += `<div class="msg bot">PROCESSING QUERY... CHECK 'MARKET' OR 'SOIL' MODULES.</div>`;
        box.scrollTop = box.scrollHeight;
        input.value = "";
    }, 1000);
}

function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
function confirmSell() { closeModal('sell-modal'); alert("ASSET LISTED ON EXCHANGE."); }

function changeLanguage() {
    const t = document.getElementById('welcome-text');
    const l = document.getElementById('lang-selector').value;
    if(l === 'te') t.innerText = "నమస్కారం.";
    else if(l === 'hi') t.innerText = "नमस्ते।";
    else t.innerText = "WELCOME BACK.";
}