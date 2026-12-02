window.LIB = window.LIB || [];
window.LIB.push({
  id: "travel-us",
  name: "Travel · US Airports & Airlines",
  silo: "Travel · United States",
  kind: "cols",
  source: "First push 2026-12-02. Starter for basic US travel system. Origin → destination operations. Days of week to be considered (Mon–Sun). Airports: major commercial with IATA + scheduled service (OurAirports public domain, filtered). Full set ~501; hubs shown first. Airlines: major US carriers. Claude to supply detailed routes, schedules, and day-of-week logic. Engine load: add <script src=\"data/lib-travel-us.js\"> in manifestation-engine.html if not auto-loaded.",
  data: {
    cols: ["iata", "name", "city", "state", "lat", "lon", "type", "region", "airlines_served"],
    lines: [
      { id: "iata", label: "IATA", fmt: "text" },
      { id: "name", label: "Airport", fmt: "text" },
      { id: "city", label: "City", fmt: "text" },
      { id: "state", label: "State", fmt: "text" },
      { id: "lat", label: "Lat", fmt: "num" },
      { id: "lon", label: "Lon", fmt: "num" },
      { id: "type", label: "Type", fmt: "text" },
      { id: "region", label: "Region", fmt: "text" },
      { id: "airlines_served", label: "Airlines", fmt: "text" }
    ],
    c2: ["Northeast", "Southeast", "Midwest", "Southwest", "West", "Alaska", "Hawaii"],
    ctype: "region",
    assign: { iata: "iata", name: "name", region: "region" },
    t: [
      { s: "ATL", a: "Hartsfield-Jackson Atlanta", al: "Atlanta, GA", id: "ATL", g: [33.6407, -84.4277, 1], st: ["hub"], c2: ["Southeast"] },
      { s: "ORD", a: "Chicago O'Hare", al: "Chicago, IL", id: "ORD", g: [41.9742, -87.9073, 1], st: ["hub"], c2: ["Midwest"] },
      { s: "DFW", a: "Dallas/Fort Worth", al: "Dallas, TX", id: "DFW", g: [32.8998, -97.0403, 1], st: ["hub"], c2: ["Southwest"] },
      { s: "DEN", a: "Denver International", al: "Denver, CO", id: "DEN", g: [39.8561, -104.6737, 1], st: ["hub"], c2: ["West"] },
      { s: "LAX", a: "Los Angeles International", al: "Los Angeles, CA", id: "LAX", g: [33.9416, -118.4085, 1], st: ["hub"], c2: ["West"] },
      { s: "JFK", a: "John F. Kennedy", al: "New York, NY", id: "JFK", g: [40.6413, -73.7781, 1], st: ["hub"], c2: ["Northeast"] },
      { s: "SFO", a: "San Francisco International", al: "San Francisco, CA", id: "SFO", g: [37.6213, -122.3790, 1], st: ["hub"], c2: ["West"] },
      { s: "SEA", a: "Seattle-Tacoma", al: "Seattle, WA", id: "SEA", g: [47.4502, -122.3088, 1], st: ["hub"], c2: ["West"] },
      { s: "MIA", a: "Miami International", al: "Miami, FL", id: "MIA", g: [25.7959, -80.2870, 1], st: ["hub"], c2: ["Southeast"] },
      { s: "EWR", a: "Newark Liberty", al: "Newark, NJ", id: "EWR", g: [40.6895, -74.1745, 1], st: ["hub"], c2: ["Northeast"] },
      { s: "IAH", a: "George Bush Intercontinental", al: "Houston, TX", id: "IAH", g: [29.9844, -95.3414, 1], st: ["hub"], c2: ["Southwest"] },
      { s: "CLT", a: "Charlotte Douglas", al: "Charlotte, NC", id: "CLT", g: [35.2140, -80.9431, 1], st: ["hub"], c2: ["Southeast"] },
      { s: "PHX", a: "Phoenix Sky Harbor", al: "Phoenix, AZ", id: "PHX", g: [33.4342, -112.0116, 1], st: ["hub"], c2: ["Southwest"] },
      { s: "MSP", a: "Minneapolis-Saint Paul", al: "Minneapolis, MN", id: "MSP", g: [44.8820, -93.2218, 1], st: ["hub"], c2: ["Midwest"] },
      { s: "DTW", a: "Detroit Metropolitan", al: "Detroit, MI", id: "DTW", g: [42.2162, -83.3554, 1], st: ["hub"], c2: ["Midwest"] },
      { s: "BOS", a: "Boston Logan", al: "Boston, MA", id: "BOS", g: [42.3656, -71.0096, 1], st: ["hub"], c2: ["Northeast"] },
      { s: "LAS", a: "Harry Reid International", al: "Las Vegas, NV", id: "LAS", g: [36.0840, -115.1537, 1], st: ["hub"], c2: ["West"] },
      { s: "MCO", a: "Orlando International", al: "Orlando, FL", id: "MCO", g: [28.4294, -81.3090, 1], st: ["hub"], c2: ["Southeast"] },
      { s: "HNL", a: "Daniel K. Inouye", al: "Honolulu, HI", id: "HNL", g: [21.3245, -157.9251, 1], st: ["hub"], c2: ["Hawaii"] },
      { s: "ANC", a: "Ted Stevens Anchorage", al: "Anchorage, AK", id: "ANC", g: [61.1744, -149.9964, 1], st: ["hub"], c2: ["Alaska"] }
    ],
    airlines: [
      { iata: "AA", name: "American Airlines", hubs: ["DFW", "CLT", "ORD", "PHX", "MIA"] },
      { iata: "DL", name: "Delta Air Lines", hubs: ["ATL", "DTW", "MSP", "SEA", "SLC"] },
      { iata: "UA", name: "United Airlines", hubs: ["ORD", "DEN", "EWR", "SFO", "IAH"] },
      { iata: "WN", name: "Southwest Airlines", hubs: ["DEN", "LAS", "MDW", "BWI", "DAL"] },
      { iata: "B6", name: "JetBlue", hubs: ["JFK", "BOS", "FLL"] },
      { iata: "AS", name: "Alaska Airlines", hubs: ["SEA", "PDX", "SFO"] },
      { iata: "NK", name: "Spirit Airlines", hubs: ["FLL", "LAS", "DTW"] },
      { iata: "F9", name: "Frontier Airlines", hubs: ["DEN", "LAS", "ORD"] },
      { iata: "HA", name: "Hawaiian Airlines", hubs: ["HNL", "OGG"] },
      { iata: "G4", name: "Allegiant Air", hubs: ["LAS", "SFB", "PIE"] }
    ],
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    note: "Operation is origin → destination. Every day of the week must be considered. Full airport list and route/day details from Claude next."
  }
});
