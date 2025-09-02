const express = require("express");
const cheerio = require("cheerio");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;
const TARGET = "https://codapes.weblium.site"; // target site

app.use(async (req, res) => {
	try {
		// Use Axios instead of fetch
		const response = await axios.get(TARGET + req.originalUrl, {
			headers: {
				"User-Agent": req.headers["user-agent"] || "Mozilla/5.0",
			},
			responseType: "arraybuffer", // handles text + binary
		});

		const contentType = response.headers["content-type"];
		if (contentType) res.set("content-type", contentType);

		if (contentType && contentType.includes("text/html")) {
			// Convert buffer to string
			let body = response.data.toString("utf-8");

			// Load HTML into Cheerio
			const $ = cheerio.load(body);

			// Remove the .w-banner element completely
			$(".w-banner").remove();

			// Send modified HTML
			res.send($.html());
		} else {
			// For CSS, JS, images → return directly
			res.send(response.data);
		}
	} catch (err) {
		res.status(500).send("Error fetching target site: " + err.message);
	}
});

app.listen(PORT, () => {
	console.log(`🚀 Proxy server running at http://localhost:${PORT}`);
});
