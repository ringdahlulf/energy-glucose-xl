# Energy Glucose XL

A high-contrast Garmin watch face with large, easy-to-read numbers, everyday watch information, and optional glucose and Homey Pro energy data.

[Install from the Garmin Connect IQ Store](https://apps.garmin.com/en-US/apps/eaca2f0f-b37c-4076-be89-7808847560a7) · [Setup and troubleshooting guide](setup.md) · [Privacy policy](https://ringdahlulf.github.io/energy-glucose-xl/)

## Publication status

**Released on Garmin Connect IQ.** Garmin approved Energy Glucose XL on **21 December 2026**. The public store listing shows **version 1.0.0**, with both the initial and latest release dated 21 December 2026.

The public listing was checked on **25 December 2026** and lists the watch face as **free**. Installation is through the Connect IQ mobile app; the public listing check does not verify installation on every listed device.

## Features

- Large digital clock that follows the watch's 12/24-hour setting.
- Date, step count and watch battery level.
- Yellow smart-notification counter, hidden when the count is zero. Only the count is used, not notification contents.
- Customizable accent colours.
- Minimal, time-only always-on display on AMOLED.
- High-contrast MIP layout for Enduro 3, with the full face visible in low-power mode.
- Optional Android glucose display through xDrip+ and/or WatchdripSync: mmol/L or mg/dL, trend arrows, glucose change, reading age and data-status indications.
- Optional Homey Pro display for home battery charge, solar production, energy consumption, electricity price, hot-water temperature and outdoor temperature, depending on the fields you configure.

**Both integrations are independent and disabled by default.** Normal watch-face use requires no integration credentials or developer account.

**Energy XL Home** is a separate optional companion app for detailed energy and electric-vehicle battery information. It has its own installation and settings. See the [companion setup instructions](setup.md#configure-read-only-access).

## Compatible watches

Garmin's **Compatible Devices** tab listed the following on 25 December 2026:

| Watch | Display |
| --- | --- |
| Enduro 3 | MIP |
| fēnix 8 Pro — 47 mm | AMOLED |
| fēnix 8 Pro — 51 mm | AMOLED |
| fēnix 8 Pro — 51 mm | MicroLED |
| quatix 8 Pro — 47 mm | AMOLED |
| quatix 8 Pro — 51 mm | AMOLED |

Garmin groups the fēnix 8 Pro and quatix 8 Pro variants under one compatibility entry. The project's current setup guide specifically describes **fēnix 8 Pro 47 mm AMOLED** and **Enduro 3**; the wider store list does not establish that each variant has been individually tested. Check the store's compatibility tab for your exact watch before installing. Display behaviour and background-update availability can vary by device.

## Installation

1. Pair your compatible watch with your phone in Garmin Connect and ensure it is connected.
2. Open the [Energy Glucose XL store listing](https://apps.garmin.com/en-US/apps/eaca2f0f-b37c-4076-be89-7808847560a7) on your phone in the **Connect IQ** app.
3. Select your watch, install the watch face and allow synchronization to finish.
4. Select **Energy Glucose XL** in the watch's watch-face menu.
5. In Connect IQ, open the installed watch face's **Settings**, choose your accent colour and always-on display preference, then save and sync.

The watch face is ready for ordinary use. Glucose and Homey are optional additional setup steps.

If you previously used a private beta or USB build, install the public store version. Those older builds use different app IDs, so their settings do not transfer automatically. No manual `.SET` file is needed for the store installation.

## Optional glucose setup — Android

1. Start with a working **xDrip+** installation on your Android phone. Obtain explicit consent if you are viewing another person's readings.
2. Enable xDrip+'s local web service as described in the [setup guide](setup.md#optional-glucose-android). The watch face requests `http://127.0.0.1:17580/sgv.json` through the phone. Keep this service local; do not expose it to other networks or the internet.
3. Optionally configure **WatchDrip+** on Android and **WatchdripSync** on the watch for the compatible complication source. Follow the linked guide and open WatchdripSync once after installation.
4. In Energy Glucose XL settings, enable secondary glucose, choose **mmol/L** or **mg/dL**, and optionally set the field label and display colours. Save and sync.

The watch face uses the most recent validated sample from the available sources. Updates are not guaranteed: readings can be missing, delayed, offline or outdated. Readings older than 10 minutes are treated as stale; a cached reading within that window can still show **OFFLINE** and its age. Display colours are cosmetic, not clinical targets or alerts. If you customize their thresholds, follow the guide's units carefully.

Disabling glucose stops requests and display and removes cached web readings. WatchdripSync is independent and must be disabled or removed separately if no longer wanted.

> **Health and safety:** Glucose information is a supplementary convenience display only. Energy Glucose XL is not a medical device or an alarm system. It provides no alerts, forecasts, dosing suggestions or treatment recommendations. Do not use it to calculate medication doses, make treatment decisions or replace primary glucose monitoring equipment or alerts. Always rely on your primary CGM equipment/app and its alerts.

## Optional Homey Pro setup

The Garmin integration reads a JSON snapshot from one Homey Logic text variable. It cannot control devices, start Flows or write variables.

1. Follow the [Homey setup guide](setup.md#optional-homey-pro-energy-data). Create a text variable named exactly **Energy XL snapshot**.
2. Use [discover_homey_devices.js](homey/discover_homey_devices.js) to identify your variable, devices and capabilities. Configure [energy_xl_snapshot.js](homey/energy_xl_snapshot.js) with your own mappings, units and signs; leave unwanted fields blank. The snapshot script writes only its dedicated variable and never controls devices.
3. Run the snapshot script manually, compare its values with Homey, then schedule it every **2–5 minutes** in your own Homey Flow. A recent snapshot timestamp does not guarantee every underlying device value is fresh.
4. Create a dedicated API key with **View variables** (`homey.logic.readonly`) only. If your Homey cannot provide that granular permission, leave the integration disabled rather than granting full access.
5. Obtain your Homey's supported HTTPS variable URL. Use only its official `connect.athom.com` remote hostname or `homey.homeylocal.com` local hostname, with the exact variable path and UUID described in the guide. Local access requires the home network; remote availability depends on your Homey and network.
6. Enable Homey in Energy Glucose XL settings, enter the URL and read-only key, select your price unit, then save and sync. Keep the key out of URLs, screenshots and support requests.

The face refreshes through Garmin background activity roughly every **five minutes**, not on demand. Snapshots older than **15 minutes** are hidden; cached values within that window may be marked offline. Missing fields appear as `--`. Treat energy information and any battery-runtime estimate as supplementary information, not an alarm or guarantee.

To stop requests, disable Homey. To remove access permanently, revoke the dedicated key in Homey and clear the URL/key in each installed app, or uninstall the apps. Remove the snapshot Flow, script and variable separately if no longer needed.

## Privacy and security

- No developer-operated server collects your readings, Homey credentials or energy data. There is no developer analytics or advertising.
- Optional health, household and vehicle data are processed for the display you enable. Obtain explicit consent before displaying another person's glucose data and stop if consent is withdrawn.
- Settings and limited cached data are stored on the Garmin device. Garmin's platform and the independent services you configure may handle settings, synchronization and network traffic under their own privacy practices.
- The apps do not read notification messages, request geographic location or send glucose data to Homey.
- Use only the dedicated read-only Homey key and supported HTTPS endpoint. Keep API keys, device-discovery output and identifiable glucose readings private.
- Uninstalling the Garmin apps removes their local app storage; it does not delete data held by independent phone or Homey services.

Read the [full privacy policy](https://ringdahlulf.github.io/energy-glucose-xl/) for data handling, storage, deletion, consent, privacy rights and contact information.

## Troubleshooting and support

- **Not offered for your watch:** check the store's Compatible Devices tab and that the correct watch is selected in Connect IQ.
- **Settings unavailable after a beta:** install the public store version and configure it again.
- **Glucose missing or outdated:** check the phone connection and xDrip+/WatchdripSync source, allow background sync, and check the reading age. Use your primary monitoring equipment for current readings and alerts.
- **Homey shows `--` or offline:** check the snapshot variable, mappings, timestamp, HTTPS URL and API permissions. A `403` response calls for checking key permissions; a `401` calls for checking credentials.

See the [full setup and troubleshooting guide](setup.md) for detailed instructions and references. For support, use **Contact Developer** on the [Connect IQ listing](https://apps.garmin.com/en-US/apps/eaca2f0f-b37c-4076-be89-7808847560a7) or email [Ulf Ringdahl](mailto:ulf.ringdahl@gmail.com). Include your watch model, watch-face version and a description of the problem. Do not include API keys or identifiable glucose readings.
