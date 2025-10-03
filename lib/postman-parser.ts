export interface PostmanRequest {
  name: string;
  method: string;
  url: string | { raw: string };
  headers?: Record<string, string>;
  body?: any;
  description?: string;
}

export interface PostmanItem {
  name: string;
  request?: PostmanRequest;
  item?: PostmanItem[];
}

export interface PostmanCollection {
  info: {
    name: string;
    description?: string;
  };
  item: PostmanItem[];
}

export function parsePostmanCollection(collection: PostmanCollection) {
  const endpoints: Array<{
    category: string;
    name: string;
    method: string;
    url: string;
    description?: string;
  }> = [];

  function traverse(items: PostmanItem[], category: string = "") {
    items.forEach((item) => {
      if (item.item) {
        // Nested folder
        traverse(item.item, item.name);
      } else if (item.request) {
        // Actual endpoint
        const url =
          typeof item.request.url === "string"
            ? item.request.url
            : item.request.url?.raw || "";

        endpoints.push({
          category,
          name: item.name,
          method: item.request.method,
          url,
          description: item.request.description,
        });
      }
    });
  }

  traverse(collection.item);
  return endpoints;
}
