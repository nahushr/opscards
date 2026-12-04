import type { ProductImage, RegionFormat } from "../types";
import type { ProductStockLocation } from "./fulfillmentCenters";

/** Address display fields used by package cards and detail views. */
export interface PackageLocationAddress {
  id?: number | string;
  type?: string;
  nickname?: string;
  primary?: boolean;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

/** Shared package record accepted by PackageCard. */
export interface PackageCardData extends RegionFormat {
  id?: string;
  name: string;
  code?: string;
  quantity?: number;
  dimensions?: { length: number; width: number; height: number; unit?: string };
  weight?: number;
  weightUnit?: string;
  capacity?: number;
  capacityUnit?: string;
  price?: number;
  currency?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  featured?: boolean;
  notes?: string;
  images?: readonly ProductImage[];
  locations?: readonly ProductStockLocation[];
  locationName?: string;
  address?: string | PackageLocationAddress;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  totalProducts?: number;
  totalPackages?: number;
}
