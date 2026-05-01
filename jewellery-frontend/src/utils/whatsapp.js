// Build WhatsApp redirect URL for product enquiries
export const buildWhatsAppLink = (productName, purity, metalType) => {
  const phone   = process.env.REACT_APP_SHOP_WHATSAPP || '919876543210';
  const message = encodeURIComponent(
    `నమస్కారం! 🙏\nI am interested in: *${productName}*\nMetal: ${metalType} | Purity: ${purity}\nPlease share the current price and availability.\nThank you!`
  );
  return `https://wa.me/${phone}?text=${message}`;
};