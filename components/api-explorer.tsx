'use client';

import { useState, useEffect } from 'react';
import ParamBuilder from './param-builder';
import ApiDebug from './api-debug';
import { getEndpointSchema } from '@/lib/endpoint-schemas';

interface Endpoint {
  category: string;
  name: string;
  method: string;
  url: string;
  description?: string;
}

interface ApiExplorerProps {
  endpoints: Endpoint[];
  defaultApiKey: string;
  defaultApiSecret: string;
}

export default function ApiExplorer({ endpoints }: ApiExplorerProps) {
  const [selectedEndpoint, setSelectedEndpoint] = useState<Endpoint | null>(null);
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [queryParams, setQueryParams] = useState('');
  const [requestBody, setRequestBody] = useState('');
  const [useFormBuilder, setUseFormBuilder] = useState(true);
  const [formParams, setFormParams] = useState<Record<string, any>>({});
  const [endpointSchema, setEndpointSchema] = useState<any>(null);
  const [hasCredentials, setHasCredentials] = useState(true); // Default true to avoid flash

  // Check credentials on mount and when updated
  useEffect(() => {
    const checkCredentials = () => {
      const apiKey = localStorage.getItem('bybit_api_key');
      const apiSecret = localStorage.getItem('bybit_api_secret');
      setHasCredentials(!!(apiKey && apiSecret));
    };

    checkCredentials();

    // Listen for credential updates
    window.addEventListener('credentials-updated', checkCredentials);
    return () => {
      window.removeEventListener('credentials-updated', checkCredentials);
    };
  }, []);

  // Group endpoints by category
  const groupedEndpoints = endpoints.reduce((acc, endpoint) => {
    if (!acc[endpoint.category]) {
      acc[endpoint.category] = [];
    }
    acc[endpoint.category].push(endpoint);
    return acc;
  }, {} as Record<string, Endpoint[]>);

  const handleExecute = async () => {
    if (!selectedEndpoint) return;

    setLoading(true);
    setResponse(null);
    try {
      let finalQueryParams = queryParams;
      let finalRequestBody = requestBody ? JSON.parse(requestBody) : undefined;

      // Use form builder values if enabled
      if (useFormBuilder && Object.keys(formParams).length > 0) {
        if (selectedEndpoint.method === 'GET') {
          // Convert form params to query string
          const params = new URLSearchParams();
          Object.entries(formParams).forEach(([key, value]) => {
            if (value !== '' && value !== undefined && value !== null) {
              params.append(key, String(value));
            }
          });
          finalQueryParams = params.toString();
        } else {
          // Use form params as body
          finalRequestBody = formParams;
        }
      }

      // Get API credentials from localStorage
      const apiKey = localStorage.getItem('bybit_api_key') || '';
      const apiSecret = localStorage.getItem('bybit_api_secret') || '';
      const useTestnet = localStorage.getItem('bybit_use_testnet') !== 'false';

      console.log('📤 Sending to proxy:');
      console.log('  - Environment:', useTestnet ? 'TESTNET' : 'MAINNET');
      console.log('  - API Key:', apiKey ? `${apiKey.substring(0, 8)}...` : 'EMPTY');
      console.log('  - API Secret:', apiSecret ? `${apiSecret.substring(0, 8)}...` : 'EMPTY');

      const res = await fetch('/api/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: selectedEndpoint.method,
          url: selectedEndpoint.url,
          queryParams: finalQueryParams,
          requestBody: finalRequestBody,
          apiKey,
          apiSecret,
          useTestnet
        })
      });
      const data = await res.json();
      setResponse(data);
    } catch (error: any) {
      setResponse({ error: error.message || String(error) });
    } finally {
      setLoading(false);
    }
  };

  const handleEndpointSelect = (endpoint: Endpoint) => {
    setSelectedEndpoint(endpoint);
    setResponse(null);
    setQueryParams('');
    setRequestBody('');
    setFormParams({});

    // Get schema for this endpoint
    const schema = getEndpointSchema(endpoint.name);
    setEndpointSchema(schema);

    // Auto-populate example based on URL
    if (!schema && endpoint.url.includes('?')) {
      const urlParts = endpoint.url.split('?');
      if (urlParts[1]) {
        setQueryParams(urlParts[1].replace(/{{.*?}}/g, ''));
      }
    }
  };

  return (
    <div className="flex h-screen">
      {/* Left Sidebar - Fixed width with scroll */}
      <div className="w-80 flex-shrink-0 border-r overflow-y-auto p-4 bg-gray-50">
        <h2 className="text-xl font-bold mb-4 sticky top-0 bg-gray-50 pb-2">API Endpoints</h2>
        {Object.entries(groupedEndpoints).map(([category, items]) => (
          <div key={category} className="mb-6">
            <h3 className="font-semibold text-lg mb-2 text-blue-600">{category}</h3>
            <div className="space-y-1">
              {items.map((endpoint, idx) => (
                <button
                  key={idx}
                  onClick={() => handleEndpointSelect(endpoint)}
                  className={`w-full text-left p-2 rounded hover:bg-blue-100 transition ${selectedEndpoint === endpoint ? 'bg-blue-200' : ''
                    }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs font-bold rounded flex-shrink-0 ${endpoint.method === 'GET' ? 'bg-green-500 text-white' :
                      endpoint.method === 'POST' ? 'bg-blue-500 text-white' :
                        'bg-gray-500 text-white'
                      }`}>
                      {endpoint.method}
                    </span>
                    <span className="text-sm truncate">{endpoint.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Right Panel - Flexible with scroll */}
      <div className="flex-1 flex flex-col min-w-0">
        {!selectedEndpoint && (
          <div className="p-4 space-y-4">
            {/* Warning if no credentials */}
            {!hasCredentials && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      <strong>⚠️ API Credentials Required</strong>
                      <br />
                      Please configure your API Key and Secret in Settings to test endpoints.
                    </p>
                  </div>
                </div>
              </div>
            )}
            <ApiDebug />
          </div>
        )}
        {selectedEndpoint ? (
          <>
            {/* Header - Scrollable if content is long */}
            <div className="flex-shrink-0 p-4 border-b bg-white overflow-y-auto" style={{ maxHeight: '60vh' }}>
              <h2 className="text-2xl font-bold mb-3">{selectedEndpoint.name}</h2>

              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className={`px-3 py-1 font-bold rounded flex-shrink-0 ${selectedEndpoint.method === 'GET' ? 'bg-green-500 text-white' :
                  selectedEndpoint.method === 'POST' ? 'bg-blue-500 text-white' :
                    'bg-gray-500 text-white'
                  }`}>
                  {selectedEndpoint.method}
                </span>
                <code className="text-sm bg-gray-100 px-2 py-1 rounded flex-1 min-w-0 break-all">
                  {selectedEndpoint.url}
                </code>
              </div>

              {selectedEndpoint.description && (
                <p className="text-gray-600 text-sm mb-3">{selectedEndpoint.description}</p>
              )}

              {/* Toggle between Form Builder and Raw */}
              {endpointSchema && (
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={() => setUseFormBuilder(true)}
                    className={`px-3 py-1 rounded text-sm ${useFormBuilder ? 'bg-blue-600 text-white' : 'bg-gray-200'
                      }`}
                  >
                    📝 Form Builder
                  </button>
                  <button
                    onClick={() => setUseFormBuilder(false)}
                    className={`px-3 py-1 rounded text-sm ${!useFormBuilder ? 'bg-blue-600 text-white' : 'bg-gray-200'
                      }`}
                  >
                    🔧 Raw JSON
                  </button>
                </div>
              )}

              {/* Request Parameters */}
              <div className="space-y-3 mb-3">
                {useFormBuilder && endpointSchema ? (
                  <>
                    {/* Form Builder Mode */}
                    {selectedEndpoint.method === 'GET' && endpointSchema.queryParams && (
                      <div>
                        <h3 className="font-semibold mb-2">Query Parameters</h3>
                        <ParamBuilder
                          fields={endpointSchema.queryParams}
                          onChange={setFormParams}
                        />
                      </div>
                    )}
                    {selectedEndpoint.method === 'POST' && endpointSchema.body && (
                      <div>
                        <h3 className="font-semibold mb-2">Request Body</h3>
                        <ParamBuilder
                          fields={endpointSchema.body}
                          onChange={setFormParams}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {/* Raw Mode */}
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Query Parameters
                        <span className="text-gray-500 font-normal ml-1">(e.g., symbol=BTCUSDT&limit=10)</span>
                      </label>
                      <input
                        type="text"
                        value={queryParams}
                        onChange={(e) => setQueryParams(e.target.value)}
                        placeholder="symbol=BTCUSDT&category=linear"
                        className="w-full px-3 py-2 border rounded text-sm font-mono"
                      />
                    </div>

                    {selectedEndpoint.method === 'POST' && (
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Request Body (JSON)
                        </label>
                        <textarea
                          value={requestBody}
                          onChange={(e) => setRequestBody(e.target.value)}
                          placeholder={'{\n  "category": "linear",\n  "symbol": "BTCUSDT",\n  "side": "Buy",\n  "orderType": "Market",\n  "qty": "0.001"\n}'}
                          className="w-full px-3 py-2 border rounded text-sm font-mono"
                          rows={8}
                        />
                      </div>
                    )}
                  </>
                )}
              </div>

              <button
                onClick={handleExecute}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '⏳ Loading...' : '▶️ Execute'}
              </button>
            </div>

            {/* Response - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-900 min-h-0">
              <div className="sticky top-0 bg-gray-900 pb-2 mb-2 border-b border-gray-700">
                <h3 className="text-white font-semibold">Response:</h3>
                {response && (
                  <div className="text-xs text-gray-400 mt-1">
                    Status: {response.retCode === 0 ? '✅ Success' : '❌ Error'}
                    {response.retCode !== undefined && ` (Code: ${response.retCode})`}
                  </div>
                )}
              </div>
              <pre className="text-green-400 text-sm whitespace-pre-wrap break-words">
                {response ? JSON.stringify(response, null, 2) : 'No response yet. Click Execute to test the API.'}
              </pre>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <p className="text-xl mb-2">👈 Select an endpoint to get started</p>
              <p className="text-sm">Choose from {endpoints.length} available endpoints</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
