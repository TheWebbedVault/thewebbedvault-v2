
"use strict";

const STORE_ID = process.env.ECWID_STORE_ID || "138801506";
const TOKEN = process.env.ECWID_API_TOKEN;

async function testEndpoint(name, endpoint) {
    console.log(`\nTesting: ${name}`);

    const response = await fetch(
        `https://app.ecwid.com/api/v3/${STORE_ID}/${endpoint}`,
        {
            headers: {
                Authorization: `Bearer ${TOKEN}`,
                Accept: "application/json"
            }
        }
    );

    const body = await response.text();

    console.log("HTTP status:", response.status);
    console.log("Response:", body || "(empty)");

    return response.status;
}

async function main() {
    if (!TOKEN) {
        throw new Error("Missing ECWID_API_TOKEN.");
    }

    console.log("Ecwid API diagnostic");
    console.log("Store ID:", STORE_ID);
    console.log("Token present:", Boolean(TOKEN));
    console.log("Token starts with secret_:", TOKEN.startsWith("secret_"));

    const profileStatus = await testEndpoint(
        "Store profile",
        "profile"
    );

    const reviewsStatus = await testEndpoint(
        "Review statistics",
        "reviews/filters_data"
    );

    console.log("\nRESULT:");

    if (profileStatus === 200 && reviewsStatus === 200) {
        console.log("Both endpoints work.");
    } else if (profileStatus === 200 && reviewsStatus === 403) {
        console.log("Token works, but review access is being refused.");
    } else if (profileStatus === 403) {
        console.log("General token authorisation is failing.");
    } else {
        console.log("Check the individual HTTP statuses above.");
    }
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
