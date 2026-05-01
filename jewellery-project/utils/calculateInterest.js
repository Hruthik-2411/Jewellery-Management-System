// Calculate accrued interest on a gold loan
// interest = principal × rate% × months elapsed
const calculateAccruedInterest = (loanAmount, interestRate, startDate) => {
  const start    = new Date(startDate);
  const now      = new Date();

  // Calculate months elapsed (including partial months)
  const msPerMonth    = 1000 * 60 * 60 * 24 * 30.44; // avg ms per month
  const monthsElapsed = (now - start) / msPerMonth;

  // Simple interest formula:
  // Interest = Principal × Rate/100 × Time(months)
  const interest = loanAmount * (interestRate / 100) * monthsElapsed;

  return {
    monthsElapsed:   parseFloat(monthsElapsed.toFixed(2)),
    accruedInterest: Math.round(interest),
    totalOutstanding: Math.round(loanAmount + interest),
  };
};

module.exports = { calculateAccruedInterest };