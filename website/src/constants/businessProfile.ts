import { type Money } from "../utils/moneyUtils";
import businessProfileSource from "./businessProfile.json";

interface BusinessProfile {
  address: {
    country: string
    locality: string
    postalCode: string
    region: string
  }
  areaServed: {
    name: string
    type: "City" | "Country"
  }[]
  defaultOgImagePath: string
  knowsAbout: string[]
  ownerAboutPath: string
  ownerImagePath: string
  priceRange: {
    max: Money
    min: Money
  }
  serviceName: string
  siteName: string
  taxId: string
  vatId: string
}

const businessProfile = businessProfileSource as BusinessProfile;

export { businessProfile, type BusinessProfile };
