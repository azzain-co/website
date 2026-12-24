/* =========================================================
   English content: loaded after data.js on pages inside en/
   Keep ids, numbers and image paths in sync with data.js
   ========================================================= */
Object.assign(SITE, {
  name: "Zainova",
  city: "Riyadh · Dammam · Al Khobar, Saudi Arabia", // TODO: actual HQ address
  hours: "24 hours a day, 7 days a week"
});

STATS.splice(0, STATS.length,
  { value: "60+", label: "Specialised services" },
  { value: "10", label: "Main departments" },
  { value: "8", label: "Cities and regions" },
  { value: "24/7", label: "Online requests" }
);

const _svcEn = {
  leaks: { title: "Water leak detection & repair", short: "Accurate electronic leak detection and repair with minimal demolition.",
    points: ["Thermal and acoustic detection without breaking walls", "Water and drainage networks, tanks and pools", "Before-and-after photo report", "Written warranty on works"] },
  electrical: { title: "Electrical works: rough-in & finishing", short: "Electrical rough-in and finishing for commercial and residential buildings, per the Saudi Building Code.",
    points: ["Conduits, cabling, main and sub-distribution boards", "Indoor and outdoor lighting and low-current systems", "Load testing and panel maintenance", "Compliance with safety standards and the Saudi Building Code"] },
  painting: { title: "Painting", short: "Interior and exterior painting for villas, apartments and offices, facade and profile painting, and treatment of peeling paint.",
    points: ["Wall preparation with putty, sanding and primer", "Interior, moisture-resistant and decorative paints", "Facade painting and exterior profile finishes", "Office painting in phases or outside working hours"] },
  plumbing: { title: "Plumbing", short: "Installation and renewal of water and drainage networks and sanitary fixtures.",
    points: ["Full rough-in for new projects", "Renewal of old networks", "Pump and water-heater installation and maintenance"] },
  insulation: { title: "Waterproofing & thermal insulation", short: "Insulating roofs, wet areas and tanks to protect buildings and cut energy use.",
    points: ["Roof insulation with membranes and liquid coatings", "Ground and roof tank insulation", "Thermal insulation to reduce cooling loads"] },
  marble: { title: "Marble & ceramic installation", short: "Marble, granite, ceramic and porcelain installation for floors, stairs, walls and kitchen worktops.",
    points: ["Marble and granite for floors and entrances", "Stair marble, wall marble and kitchen worktops", "Ceramic and porcelain for bathrooms and kitchens"] },
  pest: { title: "Pest control & disinfection", short: "Cockroach, bed bug, termite and rodent control, home and business disinfection, and periodic spraying contracts.",
    points: ["Cockroach, bed bug and ant control", "Termite control and pre-construction soil treatment", "Rodent and reptile control and pigeon deterrents", "Home and business disinfection and periodic spraying contracts"] },
  pools: { title: "Swimming pool services", short: "Pool renovation and retiling, cleaning and maintenance, leak detection and pool shell waterproofing.",
    points: ["Renovating old pools and replacing tiles and mosaic", "Pool cleaning and pump and filter maintenance", "Finding why the pool water level drops", "Waterproofing or re-waterproofing the pool shell"] },
  moving: { title: "Furniture moving", short: "Moving for apartments, villas and offices, with packing, furniture and AC dismantling and installation, and a furniture lift.",
    points: ["Apartment and villa moves within and between cities", "Furniture packing, dismantling and assembly", "AC unit removal and reinstallation", "Furniture lift and office relocation"] },
  renovation: { title: "Home & building renovation (Riyadh only)", short: "Renovation of homes, villas, buildings and bathrooms in Riyadh, coordinating plumbing, electrical, waterproofing, flooring and painting works.",
    points: ["Whole-villa or phased renovation", "Buildings, entrances, corridors and apartments", "Bathrooms, from plumbing and waterproofing to tiles", "A written scope and clear handover stages"] },
  finishing: { title: "Fit-out & preventive maintenance", short: "Fit-out for offices, branches and units, plus annual maintenance contracts.",
    points: ["Office, branch and showroom fit-out", "Gypsum, flooring and decor works", "Annual contracts with scheduled visits"] }
};
SERVICES.forEach((s) => Object.assign(s, _svcEn[s.id] || {}));

const _projEn = [
  { title: "Full maintenance for office complexes", client: "Real estate company", sector: "Offices", location: "Riyadh", desc: "Annual contract covering electrical, plumbing and painting for multi-storey office buildings." },
  { title: "Leak detection & repair for villas", client: "Residential villa", sector: "Villas", location: "Dammam", desc: "Leak detection with equipment and no demolition, spot repair and a photo report." },
  { title: "Electrical rough-in for retail branches", client: "Retail chain", sector: "Retail", location: "Qassim", desc: "Complete electrical rough-in and finishing, boards and lighting." },
  { title: "Painting for residential compounds", client: "Developer", sector: "Residential", location: "Riyadh", desc: "Exterior and interior painting for the buildings of residential compounds." },
  { title: "Roof insulation for warehouses", client: "Logistics company", sector: "Industrial", location: "Al Khobar", desc: "Waterproofing and thermal insulation for large roof areas." },
  { title: "Plumbing renewal for schools", client: "Private schools", sector: "Education", location: "Buraidah", desc: "Replacing water and drainage networks and installing new sanitary fixtures." }
];
PROJECTS.forEach((p, i) => Object.assign(p, _projEn[i] || {}));

SECTORS.splice(0, SECTORS.length, "Office complexes", "Hotels & serviced apartments", "Hospitals & clinics", "Schools & universities", "Factories & warehouses", "Malls & retail branches", "Real estate developers", "Facility management companies");
CLIENTS.forEach((c, i) => { c.name = "Client " + (i + 1); });

FAQ.splice(0, FAQ.length,
  { q: "Do you work with companies on annual contracts?", a: "Yes. We offer annual maintenance contracts with scheduled preventive visits and emergency response, with a technical report after each visit." },
  { q: "How do we get a quote for our facility?", a: "Send your facility details and scope from the quote page. An engineer will arrange a site visit, then we send a detailed technical and financial proposal." },
  { q: "Can you work without disrupting our operations?", a: "Yes. We schedule work outside business hours or in phases to suit how your facility runs." },
  { q: "Which areas do you cover?", a: "We currently cover Riyadh, Dammam and Al Khobar. Large projects in other cities can be arranged by agreement." },
  { q: "Do you provide a warranty?", a: "Yes. The warranty is written into the contract per item, along with a documented handover report with photos." }
);

const _priceLabelEn = { leaks: "Facility area", electrical: "Rough-in area", painting: "Wall area", plumbing: "Facility area", insulation: "Roof area", finishing: "Fit-out area" };
Object.keys(PRICING).forEach((k) => { PRICING[k].label = _priceLabelEn[k]; PRICING[k].unit = "m²"; });
const _condEn = { new: "New / shell building", used: "Occupied building (renovation)", live: "Operating facility (after-hours work)" };
PRICING_CONDITION.forEach((c) => { c.label = _condEn[c.id]; });

const _baEn = ["Facade painting for office buildings", "Damp and leak repair in hotel bathrooms"];
BEFORE_AFTER.forEach((b, i) => { b.title = _baEn[i] || b.title; });
VISIT_SLOTS.splice(0, VISIT_SLOTS.length, "9:00 - 11:00 AM", "11:00 AM - 1:00 PM", "1:00 - 3:00 PM", "3:00 - 5:00 PM");

AUDIENCES.splice(0, AUDIENCES.length,
  { icon: "🏢", title: "Office complexes", lead: "A workplace that is always ready.",
    points: ["Scheduled preventive maintenance after hours", "Fast response to electrical faults and leaks", "Repainting without stopping work", "Regular reports for facility management"] },
  { icon: "🏨", title: "Hotels & hospitals", lead: "Continuous operation, no interruptions.",
    points: ["Leak detection without breaking or disturbing guests", "Work in phases based on occupancy", "24/7 emergency teams", "Strict safety and cleanliness standards"] },
  { icon: "🏭", title: "Factories & warehouses", lead: "Protect assets and reduce downtime.",
    points: ["Waterproofing and insulation for large roofs", "Electrical panel and load maintenance", "Epoxy floor coatings", "Schedules that fit operating shifts"] },
  { icon: "🏗️", title: "Developers & facility managers", lead: "An execution partner you can rely on.",
    points: ["Bulk fit-out and handover of units", "Maintenance contracts for whole portfolios", "Clear pricing per item", "A responsible engineer for every project"] }
);
