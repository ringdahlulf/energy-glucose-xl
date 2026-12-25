# Setup guide — Energy Glucose XL

This guide covers fēnix 8 Pro (47 mm AMOLED) and Enduro 3. Check the store listing for compatibility with your exact watch. Energy XL Home is a separate optional app. The glucose and Homey integrations are independent and disabled by default.

## Install or update from Connect IQ

1. Pair your watch with your phone in Garmin Connect and check that it is connected.
2. On your phone, open [Energy Glucose XL in the Connect IQ Store](https://apps.garmin.com/en-US/apps/eaca2f0f-b37c-4076-be89-7808847560a7) and select the correct watch.
3. Choose **Install**, or **Update** if Connect IQ offers an update for your installed store version. Allow the watch to sync.
4. Select **Energy Glucose XL** in the watch-face menu. In the Connect IQ app, open the installed watch face’s **Settings**, make your choices, then save and sync again.

If you used a private test build, set up the store version from Connect IQ on your phone. The private builds use different app IDs, so their settings do not transfer. Store users configure their own optional integrations in the app settings. Keep private `.SET` files and API keys out of GitHub, support requests, and screenshots.

## Basic watch face

The clock follows the watch’s 12/24-hour setting. The yellow smart-notification counter is hidden at zero. The normal face shows steps and watch battery when the optional fields are disabled. Use Connect IQ settings to choose the accent colour and always-on display preference. Ordinary use requires no credentials.

On **fēnix 8 Pro (47 mm AMOLED)**, the dimmed always-on display shows the time in the original store release. Version **1.0.3** adds date, steps and watch battery to that display when always-on is enabled. On **Enduro 3**, the high-contrast MIP layout keeps the full face visible in low-power mode. Background update availability varies by device.

## Optional glucose (Android)
1. Use a functioning xDrip+ setup on your Android phone. For a follower, ensure the person whose data you view has consented to sharing it with you.
2. Enable the local web service in xDrip+ (consult its documentation). The watch face requests the local service at http://127.0.0.1:17580/sgv.json. It does not expose a server on the internet. Do not expose xDrip's local endpoint to other networks.
3. Optionally install WatchdripSync from Connect IQ and open it once on your watch. Set up WatchDrip+ on Android, turn on Garmin sync, and follow that app's instructions. WatchdripSync publishes the CompWatchdrip complication. The watch face uses the most recent validated sample from either source.
4. In Energy Glucose XL settings enable secondary glucose, set a label (default GLUCOSE), and choose mmol/L or mg/dL. Custom display colours are optional, not clinical targets or alerts; thresholds are expressed in mmol/L multiplied by ten even if mg/dL is selected.
5. Allow background sync time; reading arrival is not guaranteed. Readings older than 10 minutes, absent/invalid/future readings, and status changes are handled explicitly. A reading can still be displayed with OFFLINE and age while it remains within the freshness window. No alerts, forecasts, dosing suggestions or treatment recommendations are provided. Always rely on the primary CGM equipment/app and its alerts. Do not base treatment decisions on this face.
6. Disable the glucose setting to stop requesting/displaying glucose; cached web readings are removed. WatchdripSync is independent and can be disabled or removed separately.

References:
- xDrip+ local service: https://github.com/NightscoutFoundation/xDrip/blob/master/Documentation/technical/Local_Web_Services.md
- WatchdripSync: https://apps.garmin.com/apps/84e4579d-aa4c-48fa-bd66-5021c6076db5

## Optional Homey Pro energy data
This release supports reading a JSON snapshot from one Homey Logic text variable. Homey does not need any special device brands; the mapping must be configured for each home. The Garmin apps cannot control devices, start Flows or write variables.

### Create the snapshot
1. Install HomeyScript if not already present. Create a new text (string) Logic variable, exactly named **Energy XL snapshot**. The script will only write to that named variable and will never control any device.
2. Run [discover_homey_devices.js](homey/discover_homey_devices.js) manually in HomeyScript. Copy the ID of the new text variable and the IDs/capability names of the devices you wish to show. Treat the results as private. No API key is needed for scripts running within HomeyScript.
3. Create a separate script using [energy_xl_snapshot.js](homey/energy_xl_snapshot.js). Enter the variable ID and the selected devices in CONFIG. Adjust each mapping to the real capability ID and its units. Leave unwanted fields blank. Multiple aliases may point at the same device, or define new aliases. The default capability names are examples, not guarantees about your devices.
4. Verify the units and signs by comparing with Homey: W for solar/grid/battery/hot water; positive grid = import, positive battery = charging. Reverse a sign with factor -1, convert kW to W with factor 1000, or combine signs/units in one factor. Price uses minor currency per kWh (e.g. euro cents, Swedish öre or UK pence): if major currency per kWh is supplied, use the appropriate conversion factor (often 100). Negative prices are supported. Temperatures in Celsius; battery and vehicle SOC percentages 0–100; solar forecast in kWh. Vehicle charging power in kW. Mode values may be HEMS codes or omitted. Set hems_health to true/false or OK/ERROR if available. Missing fields are omitted and shown as --, not zero.
5. Optional: enter usable battery capacity in kWh and reserve percentage for a rough constant-load time-to-reserve estimate, not a guarantee. Leave both null to hide the estimate. Vehicles require mapped battery SOC and optional state/power; the adapter does not poll external vehicle services or wake cars directly. Data are reported by Homey, and individual capabilities can themselves be stale.
6. Run manually. Check the dedicated variable contains a recent JSON snapshot, expected fields, and correct values. Schedule this exact script every 2–5 minutes using your own Homey Flow. Nothing else is created or modified by the script.

### Configure read-only access
1. In Homey's web app go to Settings → API Keys. Create a dedicated key with **View variables** (homey.logic.readonly) only, if available for your device/software. Do not grant the parent/full permissions, device control, flow execution, or editing variables. If granular API keys are not supported, leave the integration disabled rather than granting full access.
2. Use Homey's HTTPS local hostname or official remote relay hostname corresponding to your own Homey. Obtain it from your Homey management environment. For local-only use, the local hostname will only work on your home network. For remote use, test the official remote hostname using your own network/mobile data. The accepted formats are:
   - https://YOUR-HOMEY.connect.athom.com/api/manager/logic/variable/YOUR-VARIABLE-UUID
   - https://YOUR-LOCAL-HOST.homey.homeylocal.com/api/manager/logic/variable/YOUR-VARIABLE-UUID
   Replace all placeholders; use lower-case hostname and UUID, no trailing slash, query string or other path. The app deliberately refuses arbitrary hosts, ports, plain HTTP, and invalid UUIDs. Availability of Homey's relay and access via Garmin Connect depend on the Homey model/firmware and network; not all installations are tested.
3. Test a read of that exact URL with an Authorization: Bearer API key in a trusted local tool (never place the key in the URL or share screenshots of it). A successful response is an object containing the text variable's own id and a string in value. 403 means verify permission/API key; 401 means verify credentials. Keep the key private.
4. Enable Homey in Energy Glucose XL's Connect IQ settings, enter your own HTTPS variable URL and dedicated read-only key in the masked password field, set price unit such as ct, p, or öre. Save and allow sync. No .SET file creation is necessary for the supported store installation. Disable Homey to stop fetching. The face refreshes through Garmin background activity roughly every five minutes, not on demand. A snapshot older than 15 minutes is hidden; last values inside that window may be marked offline. This is supplementary information, not an alarm.
5. Optional: install **Energy XL Home** separately, open it once, enable Homey in its own settings, enter the same URL/key/unit. Both apps use their own settings. For two vehicles, enable vehicle fields and enter their display labels; otherwise outdoor temperature is shown. Press START inside the detail app to refresh, or wait about a minute while open. Long-press the home battery field on the watch face to open the companion when available; the app can also be opened from the application list.

If disabling permanently, revoke the API key in Homey, clear URL/key or uninstall the apps, and remove your snapshot Flow/script/variable if no longer needed. Settings changes may clear cached data. Use the public Connect IQ Store versions of both apps to change settings from the phone. The older private beta and USB builds use different app IDs; settings will not transfer automatically.

Reference: https://support.homey.app/hc/en-us/articles/8178797067292-Create-and-use-API-Keys-on-Homey-Pro
