// Run manually in HomeyScript. This only reads device/variable metadata.
// Keep the result private; never send API keys or personal device identifiers to a forum.
const devices = await Homey.devices.getDevices();
const variables = await Homey.logic.getVariables();
return {
  devices: Object.values(devices).map(d => ({
    name: d.name, id: d.id,
    capabilities: Object.keys(d.capabilitiesObj || {}).map(id => ({
      id, units: d.capabilitiesObj[id]?.units ?? null
    }))
  })),
  stringVariables: Object.values(variables).filter(v => v.type === 'string').map(v => ({name:v.name,id:v.id}))
};
