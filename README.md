# 🌿 Plant Card

A compact, single-row Lovelace card for Home Assistant that displays your plant's moisture, temperature, and humidity at a glance — with a visual alert when your plant needs watering.

---

## Preview

| Normal | Needs water | Critical battery |
|--------|-------------|-----------------|
| ![Normal state](docs/card-normal.png) | ![Needs water state](docs/card-needs-water.png) | ![Critical battery](docs/card-critical.png) |

The "needs water" state adds a blue left accent stripe and an animated water drop indicator.

---

## Features

- Single-row compact design — fits neatly in any dashboard layout
- Arc gauge for moisture with colour-coded feedback (green → orange → red)
- Temperature and humidity as simple icon + value pairs
- Battery level indicator with automatic icon and low-battery warning
- "Needs water" alert driven by your own problem sensor (e.g. `binary_sensor.plant_moisture_low`)
- Click any sensor to open its more-info dialog
- Full visual editor in the Lovelace UI (no YAML required)
- Supports plant image or emoji icon

---

## Installation

### HACS (recommended)

1. Open **HACS** in your Home Assistant sidebar
2. Click the **⋮** menu (top right) → **Custom repositories**
3. Add `https://github.com/anton-gustafsson/plant-card` with category **Lovelace**
4. Close the dialog, then search for **Plant Card** in HACS → Frontend
5. Click **Download**
6. **Reload your browser**

### Manual

1. Download [`plant-card.js`](https://github.com/anton-gustafsson/plant-card/releases/latest/download/plant-card.js)
2. Copy it to `/config/www/plant-card.js` on your Home Assistant instance
3. Go to **Settings → Dashboards → ⋮ → Resources** and add:
   - **URL:** `/local/plant-card.js`
   - **Type:** JavaScript module
4. **Reload your browser**

---

## Usage

Add a card via the Lovelace UI editor (search for **Plant Card**) or paste YAML manually:

```yaml
type: custom:plant-card
name: Monstera
icon: "🌿"
moisture_entity: sensor.monstera_moisture
temperature_entity: sensor.monstera_temperature
humidity_entity: sensor.monstera_humidity
```

With all options:

```yaml
type: custom:plant-card
name: Monstera
image: /local/plants/monstera.jpg   # optional — overrides icon
icon: "🌿"
moisture_entity: sensor.monstera_moisture
temperature_entity: sensor.monstera_temperature
humidity_entity: sensor.monstera_humidity
battery_entity: sensor.monstera_battery
problem_entity: binary_sensor.monstera_moisture_low
problem_label: Needs water
```

---

## Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `name` | string | **required** | Plant display name |
| `icon` | string | `🌿` | Emoji icon (shown when no `image`) |
| `image` | string | — | URL to a local or external plant photo |
| `moisture_entity` | string | — | Moisture sensor (`sensor.*`) |
| `temperature_entity` | string | — | Temperature sensor (`sensor.*`) |
| `humidity_entity` | string | — | Humidity sensor (`sensor.*`) |
| `battery_entity` | string | — | Battery level sensor (`sensor.*`) |
| `problem_entity` | string | — | Alert sensor — `binary_sensor` "on" or sensor with non-ok state triggers the badge |
| `problem_label` | string | `Needs water` | Label shown in the alert badge |
| `problem_test` | boolean | `false` | Force the alert on — useful for testing the design |
| `moisture_min` | number | `20` | Moisture % below this turns the arc orange/red |
| `moisture_max` | number | `80` | Moisture % above this turns the arc orange/red |

---

## Problem sensor

The `problem_entity` can be any entity:

- **`binary_sensor`** — alert triggers when state is `on`
- **`sensor`** — alert triggers when state is anything other than `ok`, `off`, `normal`, `clear`, or `idle`

Most plant monitors (e.g. Xiaomi Mi Flora via BTHome, Flower Care) expose a `binary_sensor` that goes `on` when moisture is low. Point `problem_entity` at that.

---

## Contributing

Issues and pull requests are welcome. For bugs please include your HA version and a copy of your card config.

---

## License

MIT
