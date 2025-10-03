import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

// Get server timestamp from Bybit first to sync
async function getServerTime(useTestnet: boolean): Promise<number> {
  try {
    const baseUrl = useTestnet 
      ? 'https://api-testnet.bybit.com' 
      : 'https://api.bybit.com';
    const res = await fetch(`${baseUrl}/v5/market/time`);
    const data = await res.json();
    return parseInt(data.result.timeSecond) * 1000;
  } catch {
    return Date.now();
  }
}

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { apiKey, apiSecret, useTestnet = true } = await request.json();

    if (!apiKey || !apiSecret) {
      return NextResponse.json({
        valid: false,
        error: 'API Key and Secret are required'
      });
    }

    // Get server time to avoid timestamp mismatch
    const serverTime = await getServerTime(useTestnet);
    const timestamp = serverTime.toString();
    const recvWindow = '5000';
    const queryString = 'accountType=UNIFIED';
    
    const signaturePayload = timestamp + apiKey + recvWindow + queryString;
    const signature = crypto
      .createHmac('sha256', apiSecret)
      .update(signaturePayload)
      .digest('hex');

    const baseUrl = useTestnet 
      ? 'https://api-testnet.bybit.com' 
      : 'https://api.bybit.com';
    const url = `${baseUrl}/v5/account/wallet-balance?${queryString}`;
    
    console.log('🔍 Validating API Key:');
    console.log('  - Environment:', useTestnet ? 'TESTNET' : 'MAINNET');
    console.log('  - URL:', url);
    console.log('  - Timestamp:', timestamp);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-BAPI-API-KEY': apiKey,
        'X-BAPI-TIMESTAMP': timestamp,
        'X-BAPI-SIGN': signature,
        'X-BAPI-RECV-WINDOW': recvWindow,
        'X-BAPI-SIGN-TYPE': '2',
      },
    });

    if (!response.ok) {
      console.log('❌ Response not OK:', response.status, response.statusText);
      return NextResponse.json({
        valid: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        details: 'Failed to connect to Bybit API'
      });
    }

    const text = await response.text();
    console.log('📥 Raw response:', text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      console.log('❌ JSON parse error:', parseError);
      return NextResponse.json({
        valid: false,
        error: 'Invalid JSON response from Bybit',
        details: text.substring(0, 100)
      });
    }

    console.log('✅ Parsed data:', data);

    return NextResponse.json({
      valid: data.retCode === 0,
      retCode: data.retCode,
      retMsg: data.retMsg,
      details: data.retCode === 0 ? '✅ API Key is valid!' : data.retMsg,
      isTestnet: useTestnet,
    });
  } catch (error: any) {
    console.log('❌ Validation error:', error);
    return NextResponse.json({
      valid: false,
      error: error.message,
      details: error.toString()
    });
  }
}
