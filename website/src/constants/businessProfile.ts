import { type Money } from "../utils/moneyUtils";
import businessProfileSource from "./businessProfile.json";

interface BusinessProfile {
  address: {
    country: string
    locality: string
    postalCode: string
    region: string
    streetAddress: string
  }
  areaServed: {
    name: string
    type: "AdministrativeArea" | "City" | "Country"
  }[]
  defaultOgImageAlt: string
  defaultOgImagePath: string
  knowsAbout: string[]
  logoPath: string
  ownerAboutPath: string
  ownerAwards: string[]
  ownerCredentials: {
    credentialId: string
    issuer: string
    name: string
  }[]
  ownerEducation: {
    degree: string
    school: string
  }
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
