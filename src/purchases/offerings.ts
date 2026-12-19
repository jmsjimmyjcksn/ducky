import { DEFAULT_OFFERING } from './config';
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

export function pickMonthlyPackage(offering: OfferingLike): PackageLike | null {
  if (offering.monthly) {
    return offering.monthly;
  }
  const packages = offering.availablePackages ?? [];
  return (
    packages.find((item) => item.packageType === 'MONTHLY' || item.identifier === '$rc_monthly') ?? null
  );
}

export function pickPackPackage(offering: OfferingLike): PackageLike | null {
  const packages = offering.availablePackages ?? [];
  const monthly = pickMonthlyPackage(offering);
  const rest = packages.filter((item) => item !== monthly && item.identifier !== monthly?.identifier);
  return (
    rest.find((item) => item.identifier.toLowerCase().includes('pack')) ??
    rest.find((item) => item.product?.productCategory === 'NON_SUBSCRIPTION') ??
    rest.find((item) => item.packageType === 'CUSTOM') ??
    rest[0] ??
    null
  );
}
