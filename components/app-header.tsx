'use client';

import { useState, useEffect } from 'react';

interface AppHeaderProps {
  defaultApiKey: string;
  defaultApiSecret: string;
}

export default function AppHeader({ defaultApiKey, defaultApiSecret }: AppHeaderProps) {
  const [apiKey, setApiKey] = useState(defaultApiKey);
  const [apiSecret, setApiSecret] = useState(defaultApiSecret);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [useTestnet, setUseTestnet] = useState(false); // Default to Mainnet
  const [canCancel, setCanCancel] = useState(false);

  useEffect(() => {
    // Load from localStorage if available
    const savedKey = localStorage.getItem('bybit_api_key');
    const savedSecret = localStorage.getItem('bybit_api_secret');
    const savedTestnet = localStorage.getItem('bybit_use_testnet');
    
    if (savedKey) setApiKey(savedKey);
    if (savedSecret) setApiSecret(savedSecret);
    if (savedTestnet !== null) setUseTestnet(savedTestnet === 'true');
    
    // Check if can cancel (has existing credentials)
    setCanCancel(!!(savedKey && savedSecret));
    
    // Auto-open settings if no credentials
    if (!savedKey || !savedSecret) {
      setIsEditing(true);
    }
  }, []);

  const handleSave = async () => {
    try {
      // Validate key first
      const validateRes = await fetch('/api/validate-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey, apiSecret, useTestnet })
      });
      
      if (!validateRes.ok) {
        alert(`❌ Validation failed!\n\nHTTP ${validateRes.status}: ${validateRes.statusText}`);
        return;
      }

      const validation = await validateRes.json();

      if (!validation.valid) {
        const env = useTestnet ? 'TESTNET' : 'MAINNET';
        alert(`❌ API Key Invalid for ${env}!\n\n${validation.details}\n\nPlease check:\n- Key is for ${env} (${useTestnet ? 'testnet.bybit.com' : 'bybit.com'})\n- Key has correct permissions (Read + Trade)\n- IP whitelist includes your IP or "*"\n\nError: ${validation.retMsg || validation.error}`);
        // Don't close settings if validation fails
        return;
      }

      // Only save and close if validation succeeds
      localStorage.setItem('bybit_api_key', apiKey);
      localStorage.setItem('bybit_api_secret', apiSecret);
      localStorage.setItem('bybit_use_testnet', useTestnet.toString());
      
      // Now can cancel after first successful save
      setCanCancel(true);
      
      // Emit event to notify other components
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('credentials-updated'));
      }
      
      setIsEditing(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    } catch (error: any) {
      alert(`❌ Error saving settings!\n\n${error.message}`);
      console.error('Save error:', error);
      // Don't close settings on error
    }
  };

  const handleReset = () => {
    setApiKey(defaultApiKey);
    setApiSecret(defaultApiSecret);
    localStorage.setItem('bybit_api_key', defaultApiKey);
    localStorage.setItem('bybit_api_secret', defaultApiSecret);
    setIsEditing(false);
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Bybit API Tester</h1>
            <p className="text-blue-100 text-sm">Test and explore Bybit API endpoints</p>
          </div>

          <div className="flex items-center gap-4">
            {!isEditing ? (
              <>
                <div className="text-right">
                  <div className="text-xs text-blue-200">API Key</div>
                  <div className="font-mono text-sm">
                    {apiKey ? `${apiKey.substring(0, 8)}...` : 'Not configured'}
                  </div>
                  <div className="text-xs text-blue-300 mt-1">
                    {useTestnet ? '🧪 Testnet' : '🚀 Mainnet'}
                  </div>
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-white text-blue-600 rounded hover:bg-blue-50 transition text-sm font-medium"
                >
                  ⚙️ Settings
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                {/* Only show Cancel if credentials already exist */}
                {canCancel && (
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-2 bg-blue-700 rounded hover:bg-blue-600 transition text-sm"
                  >
                    ✕ Cancel
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Settings Panel */}
        {isEditing && (
          <div className="mt-4 bg-white text-gray-800 rounded-lg p-4 shadow-xl">
            <h3 className="font-semibold mb-3">API Configuration</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Environment</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setUseTestnet(false)}
                    className={`flex-1 px-4 py-2 rounded text-sm font-medium ${
                      !useTestnet 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    🚀 Mainnet
                  </button>
                  <button
                    onClick={() => setUseTestnet(true)}
                    className={`flex-1 px-4 py-2 rounded text-sm font-medium ${
                      useTestnet 
                        ? 'bg-orange-600 text-white' 
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    🧪 Testnet
                  </button>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {useTestnet 
                    ? '⚠️ Using Testnet (api-testnet.bybit.com)' 
                    : '💰 Using REAL Mainnet (api.bybit.com)'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">API Key</label>
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full px-3 py-2 border rounded text-sm font-mono"
                  placeholder="Enter your Bybit API Key"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">API Secret</label>
                <input
                  type="password"
                  value={apiSecret}
                  onChange={(e) => setApiSecret(e.target.value)}
                  className="w-full px-3 py-2 border rounded text-sm font-mono"
                  placeholder="Enter your Bybit API Secret"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
                >
                  💾 Save
                </button>
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 text-sm font-medium"
                >
                  🔄 Reset to .env
                </button>
              </div>
              <p className="text-xs text-gray-600">
                💡 Credentials are saved in browser localStorage. Default values from .env file.
              </p>
            </div>
          </div>
        )}

        {/* Success Message */}
        {isSaved && (
          <div className="mt-2 bg-green-500 text-white px-4 py-2 rounded text-sm">
            ✅ Settings saved successfully!
          </div>
        )}
      </div>
    </header>
  );
}
