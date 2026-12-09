
"use strict";

const STORE_ID = process.env.ECWID_STORE_ID || "138801506";
const TOKEN = process.env.ECWID_API_TOKEN;

async function testEcwidReviews() {
    if (!TOKEN) {
        throw new Error("ECWID_API_TOKEN is missing from GitHub Secrets.");
    }

    console.log("Testing Ecwid review API...");
    console.log("Store ID:", STORE_ID);
    console.log("Token present:", Boolean(TOKEN));

    const url =
        `https://app.ecwid.com/api/v3/${STORE_ID}/reviews/filters_data`;

    const response = await fetch(url, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${TOKEN}`,
            "Accept": "application/json"
        }
    });

    const responseText = await response.text();

    console.log("HTTP status:", response.status);
    console.log("Ecwid response:", responseText || "(empty response)");

    if (!response.ok) {
        throw new Error(
            `Ecwid review API test failed: HTTP ${response.status}`
        );
    }

    const data = JSON.parse(responseText);

    console.log("Review API access successful!");
    console.log("Total reviews:", data.allCount);
    console.log("Published reviews:", data.publishedCount);
    console.log("Awaiting moderation:", data.moderatedCount);
}

testEcwidReviews().catch(error => {
    console.error(error.message);
    process.exit(1);
});
