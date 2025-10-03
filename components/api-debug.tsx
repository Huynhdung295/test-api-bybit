'use client';

import { useState } from 'react';

export default function ApiDebug() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    try {
      // Test 1: Public endpoint (no auth)
      const publicRes = await fetch('/api/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: 'GET',
          url: '{{url}}/v5/market/time',
          queryParams: '',
        })
      });
      const publicData = await publicRes.json();

      // Test 2: Get server time
      const timeRes = await fetch('https://api-testnet.bybit.com/v5/market/time');
      const timeData = await timeRes.json();

      // Test 3: Check localStorage
      const apiKey = localStorage.getItem('bybit_api_key');
      const apiSecret = localStorage.getItem('bybit_api_secret');

      setResult({
        publicEndpoint: publicData,
        serverTime: timeData,
        localStorage: {
          hasKey: !!apiKey,
          hasSecret: !!apiSecret,
          keyPreview: apiKey ? `${apiKey.substring(0, 10)}...` : 'NOT SET',
          keyLength: apiKey?.length || 0,
        }
      });
    } catch (error: any) {
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
      <h3 className="font-bold mb-2">🔧 Debug Tools</h3>
      <button
        onClick={testConnection}
        disabled={loading}
        className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test Connection'}
      </button>

      {result && (
        <pre className="mt-3 p-3 bg-gray-900 text-green-400 text-xs overflow-auto max-h-96 rounded">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}

      <div className="mt-3 text-sm text-gray-700">
        <p className="font-semibold mb-1">Common Issues:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>API Key phải là <strong>Testnet</strong> key (tạo tại testnet.bybit.com)</li>
          <li>Key phải có quyền <strong>Read</strong> và <strong>Trade</strong></li>
          <li>IP whitelist phải bao gồm IP hiện tại hoặc để rỗng </li>
        </ul>
      </div>
    </div>
  );
}
