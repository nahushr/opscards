import type { ClientCardProps } from "@simplishelf/opscards";

export const businessDetailsCardProps: ClientCardProps = {
  data: {
    id: "business-details-example-1",
    name: "Whole Earth Provision Co.",
    location: "1014 N Lamar Blvd, Austin, TX 78703, United States",
    website: "https://wholeearthprovision.com",
    logoUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200&h=200&fit=crop",
    logoAlt: "Whole Earth Provision Co.",
    description:
      "Retailer stocking outdoor apparel, gear & accessories, books, shoes & nature-oriented gifts.",
    ownerDescription:
      "Independent Texas outfitter serving hikers, travelers, and families since 1970 with curated outdoor gear and apparel.",
    categories: [
      "Outdoor clothing and equipment shop",
      "Book store",
      "Camping store",
      "Clothing store",
      "Luggage store",
      "Shoe store",
      "Toy store",
    ],
    socialLinks: {
      linkedin: "https://linkedin.com/company/whole-earth-provision-co",
      instagram: "https://instagram.com/wholeearthprovision",
      facebook: "https://facebook.com/wholeearthprovision",
      youtube: "https://youtube.com/@wholeearthprovision",
    },
    businessProfile: {
      subTitle: "Outdoor & Lifestyle Retailer",
      categoryName: "Outdoor clothing and equipment shop",
      price: "$$",
      claimThisBusiness: false,
      permanentlyClosed: false,
      temporarilyClosed: false,
      isAdvertisement: false,
      rank: 1,
      domain: "wholeearthprovision.com",
      businessProfileId: "2352053187419600393",
      kgmid: "/g/1tdcxgy5",
      fid: "0x8644b50842cb6301:0x914a12d0c6194b65",
      searchPageUrl: "https://www.google.com/maps/search/outdoor+retailers+in+Austin",
      language: "en",
    },
  },
  layout: "vertical",
  websiteAsIcon: true,
  testId: "business-details-card-example",
  style: { width: "100%", minWidth: 0, boxShadow: "none", background: "#fff" },
};
