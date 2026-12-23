# Star Pavilion · 观星阁

**English** · [简体中文](README.zh-CN.md)　|　[Open Star Pavilion](https://guanxingge-ai.netlify.app/) · [Try a combined reading](https://guanxingge-ai.netlify.app/#ai)

Star Pavilion lets you explore Chinese BaZi and Western astrology using the same birth details. Rotate a brass orrery, draw a tarot card or compare how two traditions interpret the same question. You can switch between English and Chinese without losing your place.

[![The Obsidian Orrery with engraved brass rings, a dark celestial globe and six tools](docs/images/star-pavilion.jpg)](https://guanxingge-ai.netlify.app/?edition=onyx#home)

## Try it without entering personal details

1. Open [Combined Reading](https://guanxingge-ai.netlify.app/#ai) and select **Try an example**.
2. Compare the Four Pillars with the Sun, Moon and Ascendant. Pick a topic such as **Career**.
3. Expand **View evidence** under a reading. Each pair of references points to a specific BaZi detail (`B`) and Western chart detail (`W`). Follow-up questions can refer back to those details.

The charts use calendar and astronomical calculations. The interpretations are symbolic and intended for reflection.

## Explore the collection

| Tool | What you can do |
| --- | --- |
| [Plum Blossom](https://guanxingge-ai.netlify.app/#meihua) and [Six Lines](https://guanxingge-ai.netlify.app/#yi) | Cast an I Ching hexagram from numbers, time or coin tosses and examine the changing lines. |
| [Birth Chart](https://guanxingge-ai.netlify.app/#astro) and [Astro Dice](https://guanxingge-ai.netlify.app/#dice) | Inspect planetary positions, houses and aspects, or roll a planet, sign and house together. |
| [Tarot](https://guanxingge-ai.netlify.app/#tarot) | Draw one or three cards from a 78-card deck and enlarge each illustration. |
| [Qi Men](https://guanxingge-ai.netlify.app/#qimen) | Build a nine-palace chart for a chosen time and place. |

### Three views of the same sky

Drag to rotate the **Obsidian Orrery**, zoom in to see the engraved rings or pause its motion. The other two themes reinterpret the instruments in ink and lacquer. Theme links change the preference saved in your browser.

| [Celestial Folio](https://guanxingge-ai.netlify.app/?edition=paper#home) | [Vermilion Night](https://guanxingge-ai.netlify.app/?edition=lacquer#home) |
| --- | --- |
| [![Brass armillary sphere on a paper chart](docs/images/celestial-folio.jpg)](https://guanxingge-ai.netlify.app/?edition=paper#home) | [![Vermilion globe against black lacquer](docs/images/vermilion-night.jpg)](https://guanxingge-ai.netlify.app/?edition=lacquer#home) |

## Run locally

Use Node.js 22 or newer and npm. The deployable browser files are checked into [dist/](dist/). You can serve them directly with any static HTTP server.

```sh
git clone https://github.com/edwardxcj/guanxingge-ai.git
cd guanxingge-ai
npm ci
npm test
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [localhost:8080](http://localhost:8080/). The last command uses Python 3. The static site supports chart calculations, local readings and the interactive tools. The test suite uses simulated responses for paid AI calls.

- **Rebuild the scene** with `npm run build:scene`. The [Three.js source](src/) includes the geometry, lighting, engraving and a Canvas fallback for browsers without WebGL 2. The bundle is written to `dist/orrery.js`.
- **Create a standalone copy** with `npm run offline -- star-pavilion.html`. Open the resulting file directly for charts and rule-based readings. Online follow-ups and model downloads require the hosted app.

## Reading modes and privacy

| Mode | Where it runs |
| --- | --- |
| Rule-based | The browser calculates both charts and pairs their details locally. No account or API key is required. |
| On-device AI | On supported WebGPU devices, WebLLM runs Qwen3 1.7B after an optional first download of roughly 1–2 GB. |
| Semantic retrieval | A Netlify Function ranks chart details with [multilingual embeddings](server/semantic/NOTICE.md) and retrieves relevant passages without an external model call. |
| GPT reports and follow-ups | An access-controlled function sends chart details to OpenAI and checks returned references against the selected topic. Provider charges may apply. |

Saved readings are stored unencrypted in the current browser. Online follow-ups send the question, year, chart details and up to six recent exchanges to the function. GPT mode also shares this context with OpenAI. Chart details can reveal birth information. Avoid personal identifiers in questions.

## Deploy on Netlify

Deploy from the repository root. [netlify.toml](netlify.toml) publishes `dist/` and bundles [netlify/functions/reading.mjs](netlify/functions/reading.mjs). A static upload of `dist/` leaves out the function.

For optional GPT features, set **both** of the following in the function environment and redeploy.

- `GX_ACCESS_CODE` — a private, randomly generated access code of at least 20 characters.
- `GX_CUSTOM_OPENAI_KEY` — your own OpenAI key. The function also supports an environment with `OPENAI_API_KEY` and an optional `OPENAI_BASE_URL`.

Keep these values out of browser files and version control. Without both settings, GPT access stays disabled. A GET request to `/.netlify/functions/reading` reports configuration status without making a paid request.

## Credits

The chart calculations use [Astronomy Engine](dist/astronomy.js) and [lunar-javascript](dist/lunar-LICENSE.txt). See the [place data sources](dist/places-SOURCES.txt) for AreaCity and GeoNames attribution, the [artwork notes](ARTWORK.md) for the visual design, and the notices in [dist/](dist/) for Three.js, WebLLM, OpenCC and the bundled fonts.
