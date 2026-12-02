const cloudinary = require('cloudinary').v2;
const multer = require('multer');
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
// file lives only in memory, streamed to Cloudinary; only the URL is stored
exports.upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5e6 } });
exports.toCloudinary = (buf) => new Promise((ok, fail) =>
  cloudinary.uploader.upload_stream({ folder: 'shop' }, (e, r) => (e ? fail(e) : ok(r.secure_url))).end(buf));
