import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

// Get server timestamp from Bybit first to sync
async function getServerTime(): Promise<number> {
  try {
    const res = await fetch("https://api-testnet.bybit.com/v5/market/time");
    const data = await res.json();
    return parseInt(data.result.timeSecond) * 1000; // Convert to milliseconds
  } catch {
    return Date.now(); // Fallback to local time
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      method,
      url,
      queryParams,
      requestBody,
      apiKey: clientApiKey,
      apiSecret: clientApiSecret,
      useTestnet = true,
    } = await request.json();

    // Get API credentials from client (localStorage) or environment
    const apiKey = clientApiKey || process.env.BYBIT_API_KEY || "";
    const apiSecret = clientApiSecret || process.env.BYBIT_API_SECRET || "";
    
    // Determine base URL based on environment
    const baseUrl = useTestnet 
      ? "https://api-testnet.bybit.com" 
      : "https://api.bybit.com";

    console.log("🔑 API Credentials Check:");
    console.log("  - Environment:", useTestnet ? "TESTNET" : "MAINNET");
    console.log("  - Base URL:", baseUrl);
    console.log(
      "  - Client API Key:",
      clientApiKey ? `${clientApiKey.substring(0, 8)}...` : "NOT PROVIDED"
    );
    console.log(
      "  - Env API Key:",
      process.env.BYBIT_API_KEY
        ? `${process.env.BYBIT_API_KEY.substring(0, 8)}...`
        : "NOT SET"
    );
    console.log(
      "  - Final API Key:",
      apiKey ? `${apiKey.substring(0, 8)}...` : "EMPTY"
    );
    console.log(
      "  - Final API Secret:",
      apiSecret ? `${apiSecret.substring(0, 8)}...` : "EMPTY"
    );

    // Replace {{url}} with actual Bybit API URL
    let actualUrl = url.replace("{{url}}", baseUrl);

    // Add query parameters if provided
    if (queryParams) {
      const separator = actualUrl.includes("?") ? "&" : "?";
      actualUrl = `${actualUrl}${separator}${queryParams}`;
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    let body: string | undefined;

    // Add authentication if API key and secret are provided
    if (apiKey && apiSecret) {
      // Use server time to avoid timestamp mismatch
      const serverTime = await getServerTime();
      const timestamp = serverTime.toString();
      const recvWindow = "5000";

      // Extract query string from URL
      const urlObj = new URL(actualUrl);
      const queryString = urlObj.search.substring(1); // Remove '?'

      // For POST requests, include body in signature
      let signaturePayload = timestamp + apiKey + recvWindow;

      if (method === "POST" && requestBody) {
        body = JSON.stringify(requestBody);
        signaturePayload += body;
      } else {
        signaturePayload += queryString;
      }

      const signature = crypto
        .createHmac("sha256", apiSecret)
        .update(signaturePayload)
        .digest("hex");

      console.log("🔐 Signature Details:");
      console.log("  - Timestamp:", timestamp);
      console.log("  - Recv Window:", recvWindow);
      console.log("  - Query String:", queryString);
      console.log("  - Signature Payload:", signaturePayload);
      console.log("  - Signature:", signature.substring(0, 16) + "...");

      headers["X-BAPI-API-KEY"] = apiKey;
      headers["X-BAPI-TIMESTAMP"] = timestamp;
      headers["X-BAPI-SIGN"] = signature;
      headers["X-BAPI-RECV-WINDOW"] = recvWindow;
      headers["X-BAPI-SIGN-TYPE"] = "2";
    }

    const fetchOptions: RequestInit = {
      method,
      headers,
    };

    if (body) {
      fetchOptions.body = body;
    }

    console.log("🌐 Making request to:", actualUrl);
    console.log("📋 Headers:", JSON.stringify(headers, null, 2));

    const response = await fetch(actualUrl, fetchOptions);
    const data = await response.json();

    console.log("📥 Response:", JSON.stringify(data, null, 2));

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      {
        error: "Failed to fetch data",
        message: error.message,
        details: error.toString(),
      },
      { status: 500 }
    );
  }
}
