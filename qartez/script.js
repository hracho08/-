// script.js  — ընդարձակ ցուցակ (≈20 խանութ)
// Քարտեզ + շերտ
const map = L.map('map').setView([40.1792, 44.4991], 7.6);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Ընդարձակ խանութների ցուցակ (հասցե + coords).
// Նշում: մի քանիսում կոորդինատները մոտավոր են (քաղաքային կենտրոն/նշված փողոցը),
// աղբյուրներ՝ LIDERIA կայք, Spyur, 2GIS, Yandex, Facebook, հեռախոսային մատյաններ և տեղային ցուցակներ։
const stores = [
  // Yerevan
  { name: "LIDERIA (Vardanants)", city: "Yerevan", addr: "Vardanants St, 96", coords: [40.174211, 44.521143] },
  { name: "LIDERIA (Sevan branch)", city: "Yerevan", addr: "Sevan St, 86/3", coords: [40.156492, 44.505764] },
  { name: "Arevik Building Materials", city: "Yerevan", addr: "Vardanants St, 24", coords: [40.171854, 44.521386] },
  { name: "R & V Comfort (Orbeli)", city: "Yerevan", addr: "Orbeli Bros St, 67/2", coords: [40.193613, 44.488472] },
  { name: "MEGA SHIN (Haghtanak)", city: "Yerevan", addr: "Haghtanak 1st St, 69", coords: [40.179820, 44.437313] },
  { name: "METAL GROUP", city: "Yerevan", addr: "Industrial area (approx)", coords: [40.201700, 44.513000] }, // approximate
  { name: "Bomond (building materials)", city: "Yerevan", addr: "Shengavit / Arabkir area", coords: [40.163000, 44.481000] }, // approximate

  // Gyumri
  { name: "Petrovich (Gyumri branch)", city: "Gyumri", addr: "Haghtanak pox, Gyumri (multiple)", coords: [40.7894, 43.8476] },
  { name: "Panda Master (Gyumri)", city: "Gyumri", addr: "Gortsaran St / Factory area", coords: [40.7900, 43.8440] },

  // Vanadzor
  { name: "Shinanyut Vanadzor (Գյումրի/Վանաձոր)", city: "Vanadzor", addr: "Myasnikyan St, Vanadzor", coords: [40.8128, 44.4886] },

  // Kapan / Syunik
  { name: "Mega Shin (Kapan / branch)", city: "Kapan", addr: "Kapan central", coords: [39.2076, 46.4058] },

  // Abovyan / Kotayk
  { name: "ArmShin / Metal Group (Abovyan area)", city: "Abovyan", addr: "Abovyan center (approx)", coords: [40.2381, 44.5581] },

  // Armavir
  { name: "Armavir Building Materials (local)", city: "Armavir", addr: "Armavir center (approx)", coords: [40.1511, 44.0049] },

  // Ashtarak / Aragatsotn
  { name: "Ashtarak Shin (local)", city: "Ashtarak", addr: "Ashtarak center (approx)", coords: [40.3095, 44.3391] },

  // Hrazdan
  { name: "Hrazdan Building Materials", city: "Hrazdan", addr: "Hrazdan center (approx)", coords: [40.5169, 44.7648] },

  // Ejmiatsin / Vagharshapat
  { name: "Vagharshapat Shin (local)", city: "Vagharshapat", addr: "Vagharshapat center", coords: [40.1476, 44.2942] },

  // Vanadzor additional
  { name: "Im Tun Shinanyut (Vanadzor)", city: "Vanadzor", addr: "Theater area", coords: [40.8125, 44.4890] },

  // Spares / Regional chains
  { name: "MAX SHIN (regional)", city: "Gyumri", addr: "Gyumri area", coords: [40.7900, 43.8476] },
  { name: "SHIN MASTER (regional)", city: "Yerevan", addr: "Yerevan (approx)", coords: [40.1800, 44.5000] },
  { name: "BONA CERAMICS (Yerevan)", city: "Yerevan", addr: "Showroom area", coords: [40.1760, 44.5130] }
];

// Helper arrays
const markers = [];
const listEl = document.getElementById('storesList');
document.getElementById('count').innerText = stores.length;

// small user icon
const userIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/64/64113.png',
  iconSize: [34,34]
});

let userLatLng = null;

// Place markers and list items
stores.forEach((s, idx) => {
  const m = L.marker(s.coords).addTo(map)
    .bindPopup(`<b>${s.name}</b><br>${s.addr}<br><small>${s.city}</small>`);
  markers.push(m);

  const li = document.createElement('li');
  li.className = 'store-item';
  li.innerHTML = `<div style="display:flex;align-items:center;gap:8px">
                    <div style="flex:1">
                      <div class="name">${s.name}</div>
                      <div class="addr">${s.addr}</div>
                      <div class="meta">${s.city}</div>
                    </div>
                    <div class="city-badge">${s.city}</div>
                  </div>`;
  li.addEventListener('click', () => {
    map.setView(s.coords, 14);
    m.openPopup();
  });
  listEl.appendChild(li);
});

// Geolocation
function setUserMarker(lat,lng){
  userLatLng = [lat,lng];
  L.marker(userLatLng, {icon: userIcon}).addTo(map)
    .bindPopup("Դուք այստեղ եք 📍").openPopup();
}

// Try to get user position
if (navigator.geolocation){
  navigator.geolocation.getCurrentPosition(pos => {
    setUserMarker(pos.coords.latitude, pos.coords.longitude);
    map.setView([pos.coords.latitude, pos.coords.longitude], 11);
  }, err => {
    console.warn('Geolocation error:', err);
  });
}

// Haversine distance (meters)
function haversineDistance(a, b){
  const toRad = v => v * Math.PI / 180;
  const [lat1, lon1] = a;
  const [lat2, lon2] = b;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const la1 = toRad(lat1);
  const la2 = toRad(lat2);
  const h = Math.sin(dLat/2)**2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon/2)**2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1-h));
  return R * c;
}

// Nearest button
document.getElementById('nearestBtn').addEventListener('click', () => {
  if (!userLatLng){
    alert("Առաջինը թույլատուր տեղորոշումը (Geolocation) կամ շարժիր քարտեզի վրա, ապա սեղմիր մոտակա խանութը որոնելու համար։");
    return;
  }
  let min = Infinity;
  let idx = -1;
  stores.forEach((s,i) => {
    const d = haversineDistance(userLatLng, s.coords);
    if (d < min){ min = d; idx = i; }
  });
  if (idx >= 0){
    markers[idx].openPopup();
    map.setView(stores[idx].coords, 14);
    alert(`Ամենամոտը՝ ${stores[idx].name} — ${(min/1000).toFixed(2)} կմ`);
  }
});

// Search by name
const searchInput = document.getElementById('search');
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  const items = document.querySelectorAll('.store-item');
  items.forEach((it, i) => {
    const nm = stores[i].name.toLowerCase();
    it.style.display = nm.includes(q) ? 'flex' : 'none';
  });
});
