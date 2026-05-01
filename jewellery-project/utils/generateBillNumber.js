const Sale = require('../models/Sale');

const generateBillNumber = async () => {
  const year = new Date().getFullYear();

  // Count how many sales exist this year
  const startOfYear = new Date(`${year}-01-01T00:00:00.000Z`);
  const endOfYear   = new Date(`${year}-12-31T23:59:59.999Z`);

  const count = await Sale.countDocuments({
    createdAt: { $gte: startOfYear, $lte: endOfYear },
  });

  // Pad with zeros so it looks like 0001, 0042, 0100
  const padded = String(count + 1).padStart(4, '0');

  return `BILL-${year}-${padded}`;
  // e.g. BILL-2024-0001, BILL-2024-0002 ...
};

module.exports = generateBillNumber;