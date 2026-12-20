const QRCode = require("qrcode");

const generateQR = async (payload) => {
  return QRCode.toDataURL(JSON.stringify(payload));
};

module.exports = { generateQR };
