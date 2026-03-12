/**
 * UPI Deep Link Generator
 * Generates UPI payment links and QR codes for instant farmer payments
 */

export interface UPIPaymentDetails {
  payeeVPA: string       // Virtual Payment Address (e.g., farmer@upi)
  payeeName: string      // Name of the farmer
  amount: number         // Amount in INR
  transactionNote?: string
  merchantCode?: string
  transactionRef?: string
}

export function generateUPILink(details: UPIPaymentDetails): string {
  const params = new URLSearchParams()
  
  params.set('pa', details.payeeVPA)
  params.set('pn', details.payeeName)
  params.set('am', details.amount.toFixed(2))
  params.set('cu', 'INR')
  
  if (details.transactionNote) {
    params.set('tn', details.transactionNote)
  }
  
  if (details.merchantCode) {
    params.set('mc', details.merchantCode)
  }
  
  if (details.transactionRef) {
    params.set('tr', details.transactionRef)
  }
  
  return `upi://pay?${params.toString()}`
}

export function generateQRCodeData(details: UPIPaymentDetails): string {
  return generateUPILink(details)
}

/**
 * Generate USSD fallback string for farmers with no data
 * Format: *99# based USSD for BHIM
 */
export interface USSDCropListing {
  cropName: string
  quantity: number
  unit: string
  pricePerKg: number
  farmerPhone: string
}

export function generateUSSDString(listing: USSDCropListing): string {
  // Format: CROP QTY UNIT PRICE PHONE
  // This would be sent via SMS to a central number
  const message = `KISANSETU ${listing.cropName.toUpperCase()} ${listing.quantity}${listing.unit} RS${listing.pricePerKg}/KG ${listing.farmerPhone}`
  return message
}

export function generateSMSLink(listing: USSDCropListing, serviceNumber: string = '56070'): string {
  const message = generateUSSDString(listing)
  return `sms:${serviceNumber}?body=${encodeURIComponent(message)}`
}

/**
 * Format amount in Indian currency format
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}
