import type { CartItem, Product, ProductFormat } from '../types';

export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `Rs ${formatted}`;
}

export function formatProductTypeLabel(type: ProductFormat): string {
  switch (type) {
    case 'decant':
      return 'Perfume Decant';
    case 'full_bottle':
      return 'Full Bottle';
    case 'combo':
      return 'Combo Pack';
  }
}

export function sanitizePhoneNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

interface WhatsAppEnquiryParams {
  whatsappNumber: string;
  product: Product;
  selectedSize?: string;
  selectedPrice?: number;
  customNote?: string;
}

export function buildWhatsAppEnquiryUrl({
  whatsappNumber,
  product,
  selectedSize,
  selectedPrice,
  customNote,
}: WhatsAppEnquiryParams): string {
  const cleanNumber = sanitizePhoneNumber(whatsappNumber) || '94770000000';
  const formatLabel = formatProductTypeLabel(product.product_type);

  const lines: string[] = [
    `Hello AUREVIA Concierge,`,
    `I would like to enquire about the following fragrance:`,
    ``,
    `• Product: ${product.name}`,
    `• Brand: ${product.brand}`,
    `• Format: ${formatLabel}`,
  ];

  if (product.product_type === 'decant') {
    lines.push(`• Selected Decant Size: ${selectedSize || product.decant_sizes?.[0]?.size || '5ml'}`);
  } else if (product.product_type === 'full_bottle') {
    lines.push(`• Bottle Size: ${product.bottle_size || '100ml'}`);
  } else if (product.product_type === 'combo') {
    if (product.total_quantity) {
      lines.push(`• Total Quantity: ${product.total_quantity}`);
    }
    if (product.included_items && product.included_items.length > 0) {
      lines.push(`• Included Perfumes: ${product.included_items.join(', ')}`);
    }
  }

  if (typeof selectedPrice === 'number') {
    lines.push(`• Listed Price: ${formatCurrency(selectedPrice)}`);
  }

  if (!product.in_stock) {
    lines.push(`• Status Note: Currently marked out of stock — please let me know restock availability.`);
  }

  if (customNote) {
    lines.push(`• Customer Enquiry: ${customNote}`);
  } else {
    lines.push(`• Enquiry: Please confirm availability and ordering details.`);
  }

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}

export function buildCartWhatsAppUrl(
  whatsappNumber: string,
  items: CartItem[],
  customerNote?: string
): string {
  const cleanNumber = sanitizePhoneNumber(whatsappNumber) || '94770000000';
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const lines: string[] = [
    `Hello AUREVIA Concierge,`,
    `I would like to place an order / confirm availability for the following items:`,
    ``,
  ];

  items.forEach((item, index) => {
    const formatLabel = formatProductTypeLabel(item.product_type);
    const sizeInfo = item.selectedSize
      ? ` (${item.selectedSize})`
      : item.total_quantity
      ? ` (${item.total_quantity})`
      : '';
    const lineTotal = formatCurrency(item.unitPrice * item.quantity);

    lines.push(
      `${index + 1}. ${item.name} — ${item.brand}`,
      `   Format: ${formatLabel}${sizeInfo}`,
      `   Qty: ${item.quantity} × ${formatCurrency(item.unitPrice)} = ${lineTotal}`
    );

    if (item.product_type === 'combo' && item.included_items && item.included_items.length > 0) {
      lines.push(`   Includes: ${item.included_items.join(', ')}`);
    }
  });

  lines.push(``);
  lines.push(`Total Items: ${totalCount}`);
  lines.push(`Order Subtotal: ${formatCurrency(subtotal)}`);

  if (customerNote?.trim()) {
    lines.push(`Customer Note: ${customerNote.trim()}`);
  }

  lines.push(``);
  lines.push(`Please confirm availability and share payment/delivery details.`);

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralWhatsAppUrl(whatsappNumber: string, message: string): string {
  const cleanNumber = sanitizePhoneNumber(whatsappNumber) || '94770000000';
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
