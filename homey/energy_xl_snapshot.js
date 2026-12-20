// Energy Glucose XL 1.0.0 -- read-only device adapter, writes only its own text variable.
// Configure IDs and capability names using discover_homey_devices.js.
// Empty IDs/fields are omitted, not assumed zero. No devices are controlled.
const CONFIG = {
  variableId: "", // ID of the dedicated text variable "Energy XL snapshot".
  devices: {
    energy: "", price: "", water: "", outdoor: "", car1: "", car2: ""
  },
  // [device alias, actual capability ID, multiplication factor]
  // These are illustrative Homey capability names; edit to match your devices.
  // Power must be W, positive grid = import, positive battery = charge.
  // Price must be MINOR currency per kWh (multiply major units by 100 if appropriate).
  fields: {
    soc:                ["energy", "hems_soc", 1],
    solar_w:            ["energy", "measure_power.solar_hems", 1],
    grid_w:             ["energy", "measure_power.grid_hems", 1],
    battery_w:          ["energy", "measure_power.battery_hems", 1],
    water_w:            ["energy", "measure_power.load1_hems", 1],
    mode:               ["energy", "hems_action"],
    price_ore:          ["price", "measure_price", 1],
    price_level:        ["price", ""],
    water_c:            ["water", "measure_temperature.sensor1", 1],
    outdoor_c:          ["outdoor", "measure_temperature", 1],
    solar_tomorrow_kwh: ["energy", "", 1],
    hems_health:        ["energy", ""],
    car_a_soc:          ["car1", "measure_battery", 1],
    car_b_soc:          ["car2", "measure_battery", 1],
    car_a_state:        ["car1", ""],
    car_b_state:        ["car2", ""],
    car_a_kw:           ["car1", "", 0.001],
    car_b_kw:           ["car2", "", 0.001]
  },
  // Optional: estimate time to the specified reserve while discharging.
  // Use usable capacity in kWh and reserve percentage. No assumptions by default.
  usableCapacityKwh: null,
  reservePct: null
};
const finite = v => typeof v === "number" && Number.isFinite(v);
if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(CONFIG.variableId)) {
  throw Error("Set variableId to the ID of your dedicated Energy XL snapshot text variable.");
}
const variables = await Homey.logic.getVariables();
const target = Object.values(variables).find(v => v.id === CONFIG.variableId);
if (!target || target.type !== "string" || target.name !== "Energy XL snapshot") {
  throw Error("Create an exactly named text variable: Energy XL snapshot. Check its ID.");
}
const found = Object.fromEntries(await Promise.all(
  Object.entries(CONFIG.devices).map(async ([alias,id]) =>
    [alias, id ? await Homey.devices.getDevice({id}).catch(() => null) : null])
));
const snapshot = {ts:Math.floor(Date.now()/1000)};
const strings = new Set(["mode","price_level","hems_health","car_a_state","car_b_state"]);
for (const [field,[alias,capability,factor=1]] of Object.entries(CONFIG.fields)) {
  const d=found[alias];
  if (!d || d.available===false || !capability) continue;
  const raw=d.capabilitiesObj?.[capability]?.value;
  if (strings.has(field)) {
    if (typeof raw === "string" && raw.length && raw.length<=40) snapshot[field]=raw;
    else if (field==="hems_health" && typeof raw==="boolean") snapshot[field]=raw?"OK":"ERROR";
  } else if (finite(raw) && finite(factor) && finite(raw*factor)) {
    const value=raw*factor;
    if (["soc","car_a_soc","car_b_soc"].includes(field) && (value<0 || value>100)) continue;
    if (["solar_w","water_w","car_a_kw","car_b_kw","solar_tomorrow_kwh"].includes(field) && value<0) continue;
    if (["water_c","outdoor_c"].includes(field) && (value< -80 || value>120)) continue;
    snapshot[field]=Math.round(value*1000)/1000;
  }
}
if (finite(CONFIG.usableCapacityKwh) && CONFIG.usableCapacityKwh>0 &&
    finite(CONFIG.reservePct) && CONFIG.reservePct>=0 && CONFIG.reservePct<100) {
  snapshot.reserve_pct=CONFIG.reservePct;
  if (finite(snapshot.soc) && finite(snapshot.battery_w) && snapshot.battery_w<=-200) {
    snapshot.remain_min=Math.round(Math.max(0,snapshot.soc-CONFIG.reservePct)*CONFIG.usableCapacityKwh*600/(-snapshot.battery_w));
  }
}
// Timestamp means snapshot creation, not the freshness of every device capability.
if (Object.keys(snapshot).filter(k=>k!=="ts" && k!=="reserve_pct").length===0) {
  throw Error("No mapped device values are available. Check IDs and capabilities.");
}
await Homey.logic.updateVariable({id:CONFIG.variableId,variable:{value:JSON.stringify(snapshot)}});
return {updated:true, fields:Object.keys(snapshot)};
