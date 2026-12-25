export function buildWhatsAppUrl(whatsappNumber, { fullName, leadId, service }) {
  const digits = String(whatsappNumber || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return null;
  }

  const message = [
    'Hi Harsh,',
    `I just submitted an enquiry on your portfolio (Ref: ${leadId}).`,
    `Name: ${fullName}`,
    service ? `Service: ${service}` : '',
    'Looking forward to discussing this with you.',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
