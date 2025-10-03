import ApiExplorer from '@/components/api-explorer';
import AppHeader from '@/components/app-header';
import { parsePostmanCollection } from '@/lib/postman-parser';
import postmanCollection from '@/data-postman/open_API_V5_english_postman_collection.json';

export default function Home() {
  const endpoints = parsePostmanCollection(postmanCollection as any);
  
  // Get API credentials from environment variables
  const apiKey = process.env.BYBIT_API_KEY || '';
  const apiSecret = process.env.BYBIT_API_SECRET || '';

  return (
    <div className="h-screen flex flex-col">
      <AppHeader defaultApiKey={apiKey} defaultApiSecret={apiSecret} />
      <main className="flex-1">
        <ApiExplorer 
          endpoints={endpoints} 
          defaultApiKey={apiKey}
          defaultApiSecret={apiSecret}
        />
      </main>
    </div>
  );
}
