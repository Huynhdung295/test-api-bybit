// Define schemas for common endpoints
export const endpointSchemas: Record<string, any> = {
  // Market endpoints
  'kline': {
    queryParams: [
      { name: 'category', type: 'select', options: ['spot', 'linear', 'inverse'], required: true, defaultValue: 'linear' },
      { name: 'symbol', type: 'string', required: true, defaultValue: 'BTCUSDT', description: 'Trading pair' },
      { name: 'interval', type: 'select', options: ['1', '3', '5', '15', '30', '60', '120', '240', '360', '720', 'D', 'W', 'M'], required: true, defaultValue: '5' },
      { name: 'limit', type: 'number', defaultValue: 10, description: 'Number of results' },
    ]
  },
  
  'orderbook': {
    queryParams: [
      { name: 'category', type: 'select', options: ['spot', 'linear', 'inverse', 'option'], required: true, defaultValue: 'linear' },
      { name: 'symbol', type: 'string', required: true, defaultValue: 'BTCUSDT' },
      { name: 'limit', type: 'number', defaultValue: 25, description: 'Depth: 1-200' },
    ]
  },

  'tickers': {
    queryParams: [
      { name: 'category', type: 'select', options: ['spot', 'linear', 'inverse', 'option'], required: true, defaultValue: 'linear' },
      { name: 'symbol', type: 'string', defaultValue: 'BTCUSDT', description: 'Leave empty for all' },
    ]
  },

  // Account endpoints
  'wallet-balance': {
    queryParams: [
      { name: 'accountType', type: 'select', options: ['UNIFIED', 'CONTRACT', 'SPOT'], required: true, defaultValue: 'UNIFIED' },
      { name: 'coin', type: 'string', description: 'Specific coin (optional)' },
    ]
  },

  // Order endpoints
  'create': {
    body: [
      { name: 'category', type: 'select', options: ['spot', 'linear', 'inverse', 'option'], required: true, defaultValue: 'linear' },
      { name: 'symbol', type: 'string', required: true, defaultValue: 'BTCUSDT' },
      { name: 'side', type: 'select', options: ['Buy', 'Sell'], required: true, defaultValue: 'Buy' },
      { name: 'orderType', type: 'select', options: ['Market', 'Limit'], required: true, defaultValue: 'Market' },
      { name: 'qty', type: 'string', required: true, defaultValue: '0.001', description: 'Order quantity' },
      { name: 'price', type: 'string', description: 'Required for Limit orders' },
      { name: 'timeInForce', type: 'select', options: ['GTC', 'IOC', 'FOK', 'PostOnly'], defaultValue: 'GTC' },
    ]
  },

  'realtime': {
    queryParams: [
      { name: 'category', type: 'select', options: ['spot', 'linear', 'inverse', 'option'], required: true, defaultValue: 'linear' },
      { name: 'symbol', type: 'string', description: 'Trading pair' },
      { name: 'orderId', type: 'string', description: 'Order ID' },
      { name: 'orderLinkId', type: 'string', description: 'User custom ID' },
      { name: 'limit', type: 'number', defaultValue: 20 },
    ]
  },

  'history': {
    queryParams: [
      { name: 'category', type: 'select', options: ['spot', 'linear', 'inverse', 'option'], required: true, defaultValue: 'linear' },
      { name: 'symbol', type: 'string', description: 'Trading pair' },
      { name: 'orderId', type: 'string', description: 'Order ID' },
      { name: 'limit', type: 'number', defaultValue: 20 },
    ]
  },

  // Position endpoints
  'list': {
    queryParams: [
      { name: 'category', type: 'select', options: ['linear', 'inverse'], required: true, defaultValue: 'linear' },
      { name: 'symbol', type: 'string', description: 'Trading pair' },
      { name: 'settleCoin', type: 'string', description: 'Settle coin' },
    ]
  },

  'set-leverage': {
    body: [
      { name: 'category', type: 'select', options: ['linear', 'inverse'], required: true, defaultValue: 'linear' },
      { name: 'symbol', type: 'string', required: true, defaultValue: 'BTCUSDT' },
      { name: 'buyLeverage', type: 'string', required: true, defaultValue: '10', description: 'Buy leverage' },
      { name: 'sellLeverage', type: 'string', required: true, defaultValue: '10', description: 'Sell leverage' },
    ]
  },
};

// Helper to get schema by endpoint name
export function getEndpointSchema(endpointName: string) {
  // Try exact match first
  if (endpointSchemas[endpointName]) {
    return endpointSchemas[endpointName];
  }
  
  // Try partial match
  const key = Object.keys(endpointSchemas).find(k => 
    endpointName.toLowerCase().includes(k.toLowerCase())
  );
  
  return key ? endpointSchemas[key] : null;
}
