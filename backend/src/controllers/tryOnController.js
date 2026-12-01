const fs = require('node:fs/promises');
const path = require('node:path');
const Product = require('../models/Product');

const MAX_IMAGE = 4 * 1024 * 1024;
const publicRoot = path.resolve(__dirname, '../../../public');
function imageMime(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}
function decodePhoto(value) {
  if (typeof value !== 'string' || value.length > Math.ceil(MAX_IMAGE * 4 / 3) + 100) return null;
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return null;
  const data = Buffer.from(match[2], 'base64');
  if (!data.length || data.length > MAX_IMAGE || imageMime(data) !== match[1]) return null;
  return { mime: match[1], data: data.toString('base64') };
}
async function productImage(image) {
  if (typeof image !== 'string' || !/^\/(?:images|product-images)\//.test(image) || image.includes('\\') || image.includes('\0')) return null;
  const root = await fs.realpath(publicRoot);
  const filename = path.resolve(root, `.${image}`);
  if (!filename.startsWith(root + path.sep)) return null;
  const real = await fs.realpath(filename);
  if (!real.startsWith(root + path.sep)) return null;
  const stat = await fs.stat(real);
  if (!stat.isFile() || stat.size > MAX_IMAGE) return null;
  const buffer = await fs.readFile(real);
  const mime = imageMime(buffer);
  return mime ? { mime, data: buffer.toString('base64') } : null;
}
async function generateTryOn(req, res) {
  res.set('Cache-Control', 'no-store');
  const photo = decodePhoto(req.body?.photo);
  const id = typeof req.body?.productId === 'string' ? req.body.productId.trim() : '';
  if (!photo || !id || id.length > 100 || req.body?.consent !== true) return res.status(400).json({ message: 'Choose a JPG, PNG or WebP photo under 4 MB, select a product and consent to image processing.' });
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ message: 'AI preview generation is temporarily unavailable on this environment.' });
  try {
    const product = await Product.findOne({ id }).lean();
    if (!product || product.stock <= 0) return res.status(404).json({ message: 'This product is unavailable.' });
    const reference = await productImage(product.image);
    if (!reference) return res.status(422).json({ message: 'A compatible local product image is not available.' });
    const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-2.1';
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY, 'Api-Revision': '2026-05-20' },
      body: JSON.stringify({ model, store: false, input: [
        { type: 'text', text: 'Create a tasteful ecommerce virtual try-on preview. The first image is the customer; preserve their identity, face, body, pose and background. The second image is the product reference. Show the customer wearing the product naturally. Do not change their age or body shape. This is a visual approximation, not an exact fit. Do not add text, logos or other products.' },
        { type: 'image', mime_type: photo.mime, data: photo.data },
        { type: 'image', mime_type: reference.mime, data: reference.data }
      ], response_format: { type: 'image' } }), signal: AbortSignal.timeout(90000)
    });
    if (!response.ok) return res.status(503).json({ message: 'AI preview generation is temporarily unavailable on this environment.' });
    const result = await response.json();
    const output = result.output_image || (result.steps || []).flatMap((step) => step.content || []).find((part) => part.type === 'image' && part.data);
    const mime = output?.mime_type || 'image/png';
    const preview = decodePhoto(`data:${mime};base64,${output?.data || ''}`);
    if (!preview) return res.status(502).json({ message: 'The AI provider did not return a usable preview. Please retry.' });
    return res.json({ productId: product.id, image: `data:${preview.mime};base64,${preview.data}` });
  } catch (_error) {
    return res.status(503).json({ message: 'AI preview generation is temporarily unavailable on this environment.' });
  }
}
module.exports = { generateTryOn, decodePhoto, imageMime, productImage };
