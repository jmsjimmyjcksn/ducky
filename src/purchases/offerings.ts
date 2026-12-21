import { DEFAULT_OFFERING, MONTHLY_PACKAGE_ID, MONTHLY_PRODUCT_ID, PACK_PACKAGE_ID, PACK_PRODUCT_ID } from './config';
import type { OfferingLike, OfferingsLike, PackageLike } from './types';

export function pickOffering(offerings: OfferingsLike, identifier = DEFAULT_OFFERING): OfferingLike | null {
  const named = offerings.all?.[identifier];
  if (named) {
    return named;
  }
  if (offerings.current?.identifier === identifier) {
    return offerings.current;
  }
  return offerings.current ?? null;
}

function productId(item: PackageLike): string {
  return item.product?.identifier ?? '';
}

export function pickMonthlyPackage(offering: OfferingLike): PackageLike | null {
  const packages = offering.availablePackages ?? [];
  return (
    packages.find((item) => productId(item) === MONTHLY_PRODUCT_ID) ??
    offering.monthly ??
    packages.find((item) => item.packageType === 'MONTHLY' || item.identifier === MONTHLY_PACKAGE_ID) ??
    null
  );
}

export function pickPackPackage(offering: OfferingLike): PackageLike | null {
  const packages = offering.availablePackages ?? [];
  const monthly = pickMonthlyPackage(offering);
  const rest = packages.filter((item) => item !== monthly && item.identifier !== monthly?.identifier);
  return (
    rest.find((item) => productId(item) === PACK_PRODUCT_ID) ??
    rest.find((item) => item.identifier === PACK_PACKAGE_ID) ??
    rest.find((item) => item.identifier.toLowerCase().includes('pack')) ??
    rest.find((item) => item.product?.productCategory === 'NON_SUBSCRIPTION') ??
    rest.find((item) => item.packageType === 'CUSTOM') ??
    rest[0] ??
    null
  );
}
