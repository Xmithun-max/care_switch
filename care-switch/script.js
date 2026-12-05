let hospitals = [];
let activeSpecialty = "";
let currentHospital = null;
const grid = document.getElementById("hospitalGrid");
const searchInput = document.getElementById("searchInput");
const modal = document.getElementById("hospitalModal");
const modalContent = document.getElementById("modalContent");
const toast = document.getElementById("toast");

async function loadHospitals(){
  try {
    const response = await fetch("data/hospitals.json");
    if(!response.ok) throw new Error("Could not load hospital data");
    hospitals = await response.json();
    renderHospitals();
  } catch(error) {
    grid.innerHTML = '<p class="error-message">Hospital data could not load. Run this website with VS Code Live Server rather than opening the HTML file directly.</p>';
    console.error(error);
  }
}
function escapeHTML(value){return String(value ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function countAvailable(h){return h.doctors.filter(d=>d.status==="Available").length;}
function renderHospitals(){
  const query=searchInput.value.trim().toLowerCase();
  let list=hospitals.filter(h=>{
    const searchable=[h.name,h.area,...h.specialties,...h.tests,...h.doctors.map(d=>d.name)].join(" ").toLowerCase();
    const matchesQuery=!query||searchable.includes(query);
    const matchesSpecialty=!activeSpecialty||h.specialties.includes(activeSpecialty)||(activeSpecialty==="Diagnostics"&&h.tests.length>0);
    return matchesQuery&&matchesSpecialty;
  });
  if(document.getElementById("sortSelect").value==="availability") list.sort((a,b)=>countAvailable(b)-countAvailable(a));
  else list.sort((a,b)=>a.name.localeCompare(b.name));
  document.getElementById("resultCount").textContent=`${list.length} hospital${list.length===1?"":"s"} found · Bengaluru demo directory`;
  grid.innerHTML=list.map(h=>`
    <article class="hospital-card">
      <div class="hospital-banner"><span class="hospital-symbol">✚</span><span class="demo-chip">DEMO DIRECTORY</span></div>
      <div class="hospital-body">
        <h4>${escapeHTML(h.name)}</h4><div class="hospital-location">⌖ ${escapeHTML(h.area)}, Bengaluru, Karnataka</div>
        <div class="specialty-tags">${h.specialties.slice(0,3).map(s=>`<span>${escapeHTML(s)}</span>`).join("")}</div>
        <div class="card-meta"><span>${h.doctors.length} sample doctor profiles</span><span class="available-count">${countAvailable(h)} available (demo)</span></div>
        <div class="card-actions"><button data-view="${h.id}">View details</button><button data-switch="${h.id}">Care Switch ↗</button></div>
      </div>
    </article>`).join("");
  document.getElementById("emptyState").classList.toggle("hidden",list.length!==0);
  grid.classList.toggle("hidden",list.length===0);
}
function showHospital(id){
  const h=hospitals.find(x=>x.id===id); if(!h)return; currentHospital=h;
  modalContent.innerHTML=`
    <div class="eyebrow">HOSPITAL PROFILE · DEMO DATA</div><h2 id="modalHospitalName">${escapeHTML(h.name)}</h2><div class="modal-sub">⌖ ${escapeHTML(h.area)}, Bengaluru, Karnataka, India</div>
    <div class="detail-grid">
      <div class="detail-box"><small>SPECIALITIES</small><b>${h.specialties.map(escapeHTML).join(", ")}</b></div>
      <div class="detail-box"><small>DIAGNOSTICS & TESTS</small><b>${h.tests.map(escapeHTML).join(", ")}</b></div>
      <div class="detail-box"><small>HOSPITAL TIMINGS</small><b>${escapeHTML(h.timings)}</b></div>
      <div class="detail-box"><small>EMERGENCY CONTACT</small><b>${escapeHTML(h.phone)}</b></div>
    </div>
    <h3 class="modal-section-title">Doctor profiles & sample availability</h3>
    <div class="doctor-list">${h.doctors.map(d=>`<div class="doctor-row"><div><b>${escapeHTML(d.name)}</b><small>${escapeHTML(d.qualification)} · ${escapeHTML(d.specialty)} · ${escapeHTML(d.experience)}</small><small>${escapeHTML(d.next)}</small></div><span class="status ${d.status.toLowerCase()}">${escapeHTML(d.status.toUpperCase())}</span></div>`).join("")}</div>
    <div class="modal-actions"><button class="button primary" id="bookFromModal">Request appointment</button><button class="button secondary" id="switchFromModal">Find alternatives</button></div>
    <p class="demo-note">All doctor profiles, qualifications, availability and appointment slots in this prototype are illustrative sample data. Confirm details directly with the hospital before making healthcare decisions.</p>`;
  modal.classList.remove("hidden");
  document.getElementById("bookFromModal").addEventListener("click",()=>showBooking(h.id));
  document.getElementById("switchFromModal").addEventListener("click",()=>showAlternatives(h.id));
}
function showAlternatives(id){
  const h=hospitals.find(x=>x.id===id);if(!h)return;
  const matching=hospitals.filter(other=>other.id!==id&&other.specialties.some(s=>h.specialties.includes(s))&&other.doctors.some(d=>d.status==="Available"&&h.specialties.includes(d.specialty)));
  modalContent.innerHTML=`<div class="eyebrow">SMART CARE SWITCH</div><h2 id="modalHospitalName">Explore another care option</h2><p class="modal-sub">Matching speciality options with an available sample doctor. These are demo schedules, not live availability.</p>
  ${matching.length?matching.map(other=>{const doc=other.doctors.find(d=>d.status==="Available"&&h.specialties.includes(d.specialty));return `<div class="alternative-card"><div><b>${escapeHTML(other.name)}</b><small>${escapeHTML(other.area)} · ${escapeHTML(doc.specialty)} · ${escapeHTML(doc.name)}</small><small>${escapeHTML(doc.next)}</small></div><button class="button secondary" data-alt-view="${other.id}">View</button></div>`}).join(""):'<p>No matching alternative in this demo dataset. Try another speciality.'}
  <div class="modal-actions"><button class="button secondary" id="backToHospital">Back to hospital</button></div>`;
  document.querySelectorAll("[data-alt-view]").forEach(btn=>btn.addEventListener("click",()=>showHospital(btn.dataset.altView)));
  document.getElementById("backToHospital").addEventListener("click",()=>showHospital(id));
}
function showBooking(id){
  const h=hospitals.find(x=>x.id===id);if(!h)return;
  modalContent.innerHTML=`<div class="eyebrow">APPOINTMENT REQUEST</div><h2 id="modalHospitalName">Request an appointment</h2><p class="modal-sub">${escapeHTML(h.name)} · This is a prototype request, not a confirmed hospital booking.</p>
  <form class="appointment-form" id="bookingForm">
    <label>Patient name<input name="patient" required maxlength="70" placeholder="Your full name"></label>
    <label>Phone number<input name="phone" required inputmode="tel" pattern="[0-9+() -]{8,18}" placeholder="Contact number"></label>
    <label>Speciality<select name="specialty" required>${h.specialties.map(s=>`<option>${escapeHTML(s)}</option>`).join("")}</select></label>
    <label>Preferred date<input name="date" type="date" required min="${new Date().toISOString().split("T")[0]}"></label>
    <label>Preferred time<select name="time"><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label>
    <button class="button primary" type="submit">Submit demo request →</button>
  </form><p class="demo-note">Do not enter sensitive medical information. The request is saved only in this browser's local storage and is not sent to a hospital.</p>`;
  document.getElementById("bookingForm").addEventListener("submit",e=>{
    e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());
    const requests=JSON.parse(localStorage.getItem("careSwitchRequests")||"[]");
    requests.push({...data,hospital:h.name,createdAt:new Date().toISOString(),status:"Demo request"});
    localStorage.setItem("careSwitchRequests",JSON.stringify(requests));
    modalContent.innerHTML=`<div class="eyebrow">REQUEST SAVED</div><h2 id="modalHospitalName">Thank you, ${escapeHTML(data.patient)}!</h2><p class="modal-sub">Your demo appointment request for ${escapeHTML(h.name)} has been saved in this browser. It has NOT been sent to the hospital or confirmed.</p><button class="button primary" id="doneButton">Done</button>`;
    document.getElementById("doneButton").addEventListener("click",closeModal);
  });
}
function closeModal(){modal.classList.add("hidden");}
function showToast(message){toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2400);}
document.getElementById("searchButton").addEventListener("click",()=>{activeSpecialty="";document.querySelectorAll(".quick-filters button").forEach(b=>b.classList.remove("active"));renderHospitals();document.getElementById("hospitalGrid").scrollIntoView({behavior:"smooth",block:"start"});});
searchInput.addEventListener("input",()=>{activeSpecialty="";document.querySelectorAll(".quick-filters button").forEach(b=>b.classList.remove("active"));renderHospitals();});
document.querySelectorAll(".quick-filters button").forEach(btn=>btn.addEventListener("click",()=>{activeSpecialty=activeSpecialty===btn.dataset.specialty?"":btn.dataset.specialty;searchInput.value="";document.querySelectorAll(".quick-filters button").forEach(b=>b.classList.toggle("active",b===btn&&!!activeSpecialty));renderHospitals();}));
document.getElementById("sortSelect").addEventListener("change",renderHospitals);
document.getElementById("clearSearch").addEventListener("click",()=>{searchInput.value="";activeSpecialty="";document.querySelectorAll(".quick-filters button").forEach(b=>b.classList.remove("active"));renderHospitals();});
grid.addEventListener("click",e=>{const view=e.target.closest("[data-view]");const sw=e.target.closest("[data-switch]");if(view)showHospital(view.dataset.view);if(sw)showAlternatives(sw.dataset.switch);});
document.getElementById("closeModal").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
document.getElementById("menuToggle").addEventListener("click",()=>document.querySelector(".topbar").classList.toggle("nav-open"));
document.querySelectorAll(".topbar nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".topbar").classList.remove("nav-open")));
loadHospitals();
