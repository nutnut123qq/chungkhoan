/**
 * Script đơn giản để thử kết nối MongoDB (dùng mongoose, không qua Nest).
 * Chạy từ thư mục tedo-containers:
 *   node scripts/test-mongo-connect.js
 * Hoặc load env từ .env.secret (Node 20+):
 *   node --env-file=.env.secret scripts/test-mongo-connect.js
 */

const mongoose = require('mongoose');

const host = process.env.MONGODB_HOST || 'localhost';
const port = process.env.MONGODB_PORT || 27017;
const username = process.env.MONGODB_USERNAME || '';
const password = process.env.MONGODB_PASSWORD || '';
const dbName = process.env.MONGODB_DB_NAME || 'tedo';

const url = username
  ? `mongodb://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}:${port}/${dbName}?authSource=admin`
  : `mongodb://${host}:${port}/${dbName}`;

console.log('Đang kết nối MongoDB:', url.replace(/:[^:@]+@/, ':***@'));

mongoose
  .connect(url, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000 })
  .then(() => {
    console.log('Kết nối MongoDB thành công.');
    return mongoose.connection.close();
  })
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Lỗi kết nối MongoDB:', err.message);
    process.exit(1);
  });
