# Bybit API Tester 🚀

Một công cụ test API Bybit tự động render từ Postman Collection với giao diện đẹp và dễ sử dụng.

## ✨ Tính năng

- 🎯 **Tự động render** từ Postman Collection JSON
- 🔐 **Authentication** tự động với API Key/Secret từ .env
- 📝 **Custom payload** cho mỗi endpoint (query params + request body)
- 🎨 **UI responsive** với sidebar cố định và response scrollable
- 💾 **LocalStorage** để lưu credentials
- 🔄 **Real-time testing** với Bybit Testnet

## 🚀 Cài đặt

```bash
npm install
```

## ⚙️ Cấu hình

Tạo file `.env.local` với API credentials:

```env
BYBIT_API_KEY=your_api_key_here
BYBIT_API_SECRET=your_api_secret_here
```

## 🏃 Chạy

```bash
npm run dev
```

Mở http://localhost:3000

## 📖 Cách sử dụng

### 1. Cấu hình API Key (Header)
- Click nút **⚙️ Settings** ở góc phải header
- Nhập API Key và Secret (hoặc dùng mặc định từ .env)
- Click **💾 Save** để lưu vào localStorage

### 2. Test API
- **Chọn endpoint** từ sidebar trái (group theo category)
- **Nhập parameters**:
  - **Query Parameters**: `symbol=BTCUSDT&limit=10`
  - **Request Body** (POST): JSON payload
- Click **▶️ Execute**
- Xem response ở panel bên phải

## 📁 Cấu trúc

```
├── app/
│   ├── api/proxy/route.ts      # API proxy với authentication
│   └── page.tsx                 # Main page
├── components/
│   ├── app-header.tsx           # Header với settings
│   └── api-explorer.tsx         # Main UI component
├── lib/
│   └── postman-parser.ts        # Parser Postman collection
├── data-postman/
│   └── open_API_V5_english_postman_collection.json
└── .env.local                   # API credentials
```

## 🔧 Thêm Postman Collection mới

1. Export collection từ Postman (JSON format)
2. Đặt vào folder `data-postman/`
3. Import trong `app/page.tsx`:

```typescript
import newCollection from '@/data-postman/your_collection.json';
const endpoints = parsePostmanCollection(newCollection as any);
```

## 🎯 API Signature

Tự động tạo signature theo Bybit V5:
```
signature = HMAC_SHA256(timestamp + apiKey + recvWindow + queryString/body, apiSecret)
```

## 🐛 Troubleshooting

### Lỗi "Cannot read properties of undefined (reading 'sigBytes')"
- Kiểm tra API Key/Secret đã đúng chưa
- Đảm bảo `.env.local` đã được load (restart dev server)

### Response trống
- Kiểm tra query parameters format
- Xem console để debug request

## 📝 License

MIT
