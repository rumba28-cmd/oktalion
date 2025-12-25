export function centsToEur(cents: number) {
  return (cents / 100).toFixed(2);
}

export function splitGrossIntoNetVat(grossCents: number, vatRate: number) {
  // gross = net * (1 + vatRate)
  const net = Math.round(grossCents / (1 + vatRate));
  const vat = grossCents - net;
  return { netCents: net, vatCents: vat, grossCents };
}