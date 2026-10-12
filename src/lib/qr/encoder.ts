// Use the browser build explicitly so Metro never includes Node's fs/PNG renderer.
const QRCode = require('qrcode/lib/browser') as Pick<typeof import('qrcode'), 'create' | 'toDataURL'>;
export default QRCode;
