const express = require("express");
const cheerio = require("cheerio");

const app = express();
const PORT = 3000;
const TARGET = "https://codapes.weblium.site"; // target site

app.use(async (req, res) => {
	try {
		const response = await fetch(TARGET + req.originalUrl, {
			headers: {
				"User-Agent": req.headers["user-agent"] || "Mozilla/5.0",
			},
		});

		const contentType = response.headers.get("content-type");
		if (contentType) res.set("content-type", contentType);

		// If it's HTML, modify it
		if (contentType && contentType.includes("text/html")) {
			let body = await response.text();

			// Load HTML into Cheerio
			const $ = cheerio.load(body);

			// Remove the .w-banner element completely
			$(".w-banner").remove();

			// Send modified HTML
			res.send($.html());
		} else {
			// For assets (CSS, JS, images), stream directly
			const buffer = await response.arrayBuffer();
			res.send(Buffer.from(buffer));
		}
	} catch (err) {
		res.status(500).send("Error fetching target site: " + err.message);
	}
});

app.listen(PORT, () => {
	console.log(`🚀 Proxy server running at http://localhost:${PORT}`);
});
