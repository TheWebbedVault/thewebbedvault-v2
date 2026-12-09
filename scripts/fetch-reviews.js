
"use strict";

const fs = require("fs");
const path = require("path");

const STORE_ID = process.env.ECWID_STORE_ID || "138801506";
const TOKEN = process.env.ECWID_API_TOKEN;

if (!TOKEN) {
    throw new Error("Missing ECWID_API_TOKEN GitHub secret.");
}

async function fetchReviews() {
    const reviews = [];
    let offset = 0;
    const limit = 100;

    while (true) {
        const url = new URL(
            `https://app.ecwid.com/api/v3/${STORE_ID}/reviews`
        );

        url.searchParams.set("status", "published");
        url.searchParams.set("limit", String(limit));
        url.searchParams.set("offset", String(offset));
        url.searchParams.set("sortBy", "DATE_CREATED_DESC");

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${TOKEN}`,
                Accept: "application/json"
            }
        });

       if (!response.ok) {
    const errorBody = await response.text();

    console.error("Ecwid HTTP status:", response.status);
    console.error("Ecwid response:", errorBody);
    console.error("Store ID:", STORE_ID);
    console.error("Token present:", Boolean(TOKEN));

    throw new Error(`Ecwid API error ${response.status}`);
}

        const data = await response.json();
        const items = data.items || [];

        reviews.push(
            ...items
                .filter(review => review.status === "published")
                .map(review => ({
                    id: review.id,
                    productId: review.productId,
                    rating: review.rating,
                    review: review.review,
                    reviewerName:
                        review.reviewerInfo?.name || "Verified customer",
                    date: review.createDate
                }))
        );

        offset += items.length;

        if (
            items.length === 0 ||
            offset >= data.total ||
            items.length < limit
        ) {
            break;
        }
    }

    const output = {
        updatedAt: new Date().toISOString(),
        reviews
    };

    const outputPath = path.join(
        process.cwd(),
        "data",
        "reviews.json"
    );

    fs.mkdirSync(path.dirname(outputPath), {
        recursive: true
    });

    fs.writeFileSync(
        outputPath,
        JSON.stringify(output, null, 2) + "\n"
    );

    console.log(`Saved ${reviews.length} published reviews.`);
}

fetchReviews().catch(error => {
    console.error(error);
    process.exit(1);
});
