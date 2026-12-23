import type { GridValidRowModel } from "@mui/x-data-grid";
import type { SuperDataGridDataRequest } from "@simplishelf/opscards";
import rawGoogleMapsSeeds from "../data/reachedOutProspectSeeds.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";
import { mockLeadService } from "./mockLeadService";

export interface ContactedProspectRow extends GridValidRowModel {
  id: string;
  prospectId: string | number;
  title: string;
  contactHistory: ContactedProspectHistoryItem[];
  leadRecord?: GridValidRowModel;
  sourceLeadId?: string | number;
}

export interface ContactedProspectHistoryItem {
  prospectContactId?: string | number;
  channel: "EMAIL" | "SMS";
  recipient?: string | null;
  countryCode?: string | null;
  subject?: string | null;
  content?: string | null;
  sentAt?: string | Date | null;
}

export interface ContactedProspectSendRecord {
  prospect: GridValidRowModel;
  channel: "EMAIL" | "SMS";
  recipient: string;
  subject?: string;
  content: string;
  sentAt?: string;
}

export const CONTACTED_PROSPECTS_UPDATED_EVENT = "opscards:contacted-prospects-updated";

type ApifyGoogleMapsRecord = Record<string, unknown>;

const apifySeeds = rawGoogleMapsSeeds as ApifyGoogleMapsRecord[];
const apifyFieldNames = [...new Set(apifySeeds.flatMap((record) => Object.keys(record)))];
const apifyArrayFields = new Set([
  "categories", "hotelAds", "peopleAlsoSearch", "placesTags", "reviewsTags", "gasPrices", "openingHours",
  "tableReservationLinks", "tableReservationProviders", "bookingLinks", "imageCategories", "webResults",
  "ownerUpdates", "emails", "phones", "phonesUncertain", "linkedIns", "twitters", "instagrams", "facebooks",
  "youtubes", "tiktoks", "pinterests", "discords", "facebookProfiles", "instagramProfiles", "tiktokProfiles",
  "twitterProfiles", "youtubeProfiles", "imageUrls", "reviews", "leadsEnrichment",
]);
const apifyObjectFields = new Set([
  "location", "reviewsDistribution", "popularTimesHistogram", "additionalInfo", "orderOnline", "restaurantData",
]);

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

const toText = (value: unknown): string => typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim();

const toSlug = (value: string): string => value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 36) || "demo-business";

const toFullName = (person: Record<string, unknown>, fallback: string): string =>
  toText(person.fullName) || [person.firstName, person.lastName].map(toText).filter(Boolean).join(" ") || fallback;

const makeEnrichedLead = (
  person: Record<string, unknown>,
  company: string,
  companyWebsite: string,
  address: Record<string, unknown>,
  companyPhone: string,
  index: number,
): Record<string, unknown> => {
  const fullName = toFullName(person, `Business contact ${index + 1}`);
  const email = toText(person.email);
  return {
    personId: toText(person.personId) || `mock-person-${index + 1}`,
    firstName: toText(person.firstName) || fullName.split(" ")[0],
    lastName: toText(person.lastName) || fullName.split(" ").slice(1).join(" "),
    fullName,
    linkedinProfile: toText(person.linkedinProfile) || null,
    email: email || null,
    mobileNumber: toText(person.mobileNumber ?? person.phone) || null,
    jobTitle: toText(person.jobTitle ?? person.title) || "Business contact",
    industry: toText(person.industry) || "Retail",
    city: toText(person.city ?? address.city),
    state: toText(person.state ?? address.state),
    country: toText(person.country ?? address.country),
    companyId: toText(person.companyId) || `mock-company-${index + 1}`,
    companyName: toText(person.companyName) || company,
    companyWebsite: toText(person.companyWebsite) || companyWebsite,
    companySize: person.companySize ?? null,
    companyLinkedin: toText(person.companyLinkedin) || null,
    companyCity: toText(person.companyCity ?? address.city),
    companyState: toText(person.companyState ?? address.state),
    companyCountry: toText(person.companyCountry ?? address.country),
    companyPhoneNumber: companyPhone,
    headline: toText(person.headline ?? person.title) || "Business contact",
    departments: Array.isArray(person.departments) ? person.departments : [],
    seniority: toText(person.seniority) || "manager",
    photoUrl: toText(person.photoUrl ?? person.avatarUrl) || null,
    twitter: toText(person.twitter) || null,
    emailVerification: person.emailVerification ?? (email ? {
      email,
      quality: "good",
      result: "ok",
      subResult: "ok",
      free: false,
      role: false,
      error: "",
    } : null),
  };
};

const buildMockApifyRecord = (leadValue: GridValidRowModel, index: number): ApifyGoogleMapsRecord => {
  const lead = leadValue as Record<string, unknown>;
  const companyDetails = asRecord(lead.companyDetails);
  const primaryContact = asRecord(lead.contact);
  const additionalLeads = Array.isArray(lead.additionalLeads) ? lead.additionalLeads.map(asRecord) : [];
  const company = toText(lead.company) || `Outdoor Retailer ${index + 1}`;
  const addr = asRecord(Array.isArray(lead.addresses) ? lead.addresses[0] : undefined);
  const city = toText(addr.city) || toText(companyDetails.location).split(",")[0] || "Austin";
  const state = toText(addr.state) || "TX";
  const countryCode = toText(addr.countryCode) || "US";
  const country = toText(addr.country) || (countryCode === "CA" ? "Canada" : countryCode === "GB" ? "United Kingdom" : "United States");
  const street = toText(addr.streetAddress) || `${120 + (index % 780)} Commerce Street`;
  const postalCode = toText(addr.postalCode) || "78701";
  const address = [street, city, state, postalCode, country].filter(Boolean).join(", ");
  const website = toText(companyDetails.website ?? lead.website) || `https://www.${toSlug(company)}.example`;
  const domain = website.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0];
  const email = toText(primaryContact.email ?? lead.email) || `contact@${toSlug(company)}.example`;
  const phone = toText(primaryContact.phone ?? companyDetails.phone) || "+1 (512) 555-0100";
  const socialLinks = asRecord(companyDetails.socialLinks);
  const linkedin = toText(socialLinks.linkedin) || `https://www.linkedin.com/company/${toSlug(company)}`;
  const instagram = toText(socialLinks.instagram) || `https://www.instagram.com/${toSlug(company)}`;
  const facebook = toText(socialLinks.facebook) || `https://www.facebook.com/${toSlug(company)}`;
  const categories = [toText(companyDetails.industry) || "Outdoor clothing and equipment shop", "Clothing store", "Retail store"];
  const companySlug = toSlug(company);
  const placeId = `ChIJMOCK${String(index + 1000).padStart(8, "0")}`;
  const cid = String(9000000000000000000n + BigInt(index));
  const rating = 3.7 + (index % 14) / 10;
  const reviewCount = 28 + ((index * 37) % 1600);
  const reviewDistribution = {
    oneStar: Math.max(0, Math.floor(reviewCount * 0.03)),
    twoStar: Math.max(0, Math.floor(reviewCount * 0.04)),
    threeStar: Math.max(0, Math.floor(reviewCount * 0.1)),
    fourStar: Math.max(0, Math.floor(reviewCount * 0.28)),
    fiveStar: Math.max(0, reviewCount - Math.floor(reviewCount * 0.45)),
  };
  const enrichedLeads = [primaryContact, ...additionalLeads].slice(0, 5).map((person, personIndex) =>
    makeEnrichedLead(person, company, website, { city, state, country }, phone, index * 5 + personIndex));
  const hours = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day, dayIndex) => ({
    day,
    hours: dayIndex === 4 && index % 5 === 0 ? "Closed" : dayIndex === 6 ? "11 AM to 5 PM" : "10 AM to 6 PM",
  }));
  const mockRecord: ApifyGoogleMapsRecord = Object.fromEntries(apifyFieldNames.map((field) => [
    field,
    apifyArrayFields.has(field) ? [] : apifyObjectFields.has(field) ? {} : null,
  ]));

  Object.assign(mockRecord, {
    title: `${company.replace(/ #\d+$/u, "")} · ${city} ${String(index + 1).padStart(3, "0")}`,
    subTitle: toText(companyDetails.industry) || null,
    description: `Outdoor and retail business serving ${city} and nearby communities.`,
    ownerDescription: `Mock Google Maps business profile for ${company} in ${city}. This record is seeded from the OpsCards mock lead service for grid testing.`,
    price: ["$", "$$", "$$$"][index % 3],
    categoryName: categories[0],
    address,
    neighborhood: `${city} business district`,
    street,
    city,
    postalCode,
    state,
    countryCode,
    website,
    phone,
    phoneUnformatted: phone.replace(/\D/g, ""),
    claimThisBusiness: index % 3 === 0,
    location: { lat: 30.2672 + ((index % 20) * 0.004), lng: -97.7431 - ((index % 18) * 0.004) },
    locatedIn: null,
    floor: null,
    plusCode: `${String(7780 + (index % 90))}+${String(index % 100).padStart(2, "0")} ${city}, ${state}`,
    totalScore: Number(rating.toFixed(1)),
    permanentlyClosed: false,
    temporarilyClosed: index % 41 === 0,
    placeId,
    categories,
    fid: `0xmock${String(index + 1).padStart(8, "0")}:0x${String(index + 9000).padStart(8, "0")}`,
    cid,
    reviewsCount: reviewCount,
    reviewsDistribution: reviewDistribution,
    imagesCount: 8 + (index % 184),
    imageCategories: ["All", "Inside", "By owner"],
    scrapedAt: new Date(Date.UTC(2026, 11, 23, 0, index % 60)).toISOString(),
    wasOpenAtScrapeTime: index % 4 !== 0,
    peopleAlsoSearch: ["REI", "Outdoor Research", "Local Outfitters"].map((title, i) => ({
      category: "People also search for",
      title,
      reviewsCount: 100 + index + i * 27,
      totalScore: Number((4.1 + (i % 3) * 0.2).toFixed(1)),
    })),
    placesTags: [{ title: "Outdoor retail", count: 3 + (index % 8) }],
    reviewsTags: [
      { title: "helpful staff", count: 2 + (index % 14) },
      { title: "quality products", count: 1 + (index % 10) },
      { title: "store experience", count: 1 + (index % 7) },
    ],
    additionalInfo: {
      "Service options": [{ "In-store shopping": true }, { "Curbside pickup": index % 2 === 0 }, { Delivery: index % 3 === 0 }],
      Accessibility: [{ "Wheelchair accessible entrance": true }, { "Wheelchair accessible parking lot": index % 2 === 0 }],
      Offerings: [{ "Outdoor clothing": true }, { "Camping equipment": true }],
      Payments: [{ "Credit cards": true }, { "NFC mobile payments": true }],
    },
    searchPageUrl: `https://www.google.com/maps/search/${encodeURIComponent(`outdoor retailers in ${city}`)}?hl=en`,
    searchString: `outdoor retailers in ${city}`,
    language: "en",
    rank: (index % 20) + 1,
    isAdvertisement: index % 19 === 0,
    kgmid: `/g/mock/${companySlug}-${index + 1}`,
    businessProfileId: String(5000000000000000000n + BigInt(index)),
    questionsAndAnswers: [
      {
        question: `Does ${company} offer curbside pickup?`,
        answers: [{ answer: "Please contact the store to confirm current pickup availability.", answerDate: "a month ago", answeredBy: { name: "Store team", url: null } }],
        askDate: "2 months ago",
        askedBy: { name: "Local customer", url: null },
      },
    ],
    updatesFromCustomers: { text: "Seasonal inventory and store information updated recently.", language: "en", postDate: "2 months ago", postedBy: { name: "Local Guide", url: null, title: "Local Guide", totalReviews: 20 + index }, media: [] },
    webResults: [
      { title: `${company} official website`, displayedUrl: website, url: website, description: `Official information for ${company}.` },
      { title: `${company} directions`, displayedUrl: "Google Maps", url: `https://maps.google.com/?q=${encodeURIComponent(address)}`, description: `Directions to ${address}.` },
    ],
    openingHours: hours,
    emails: [
      email,
      `partnerships@${companySlug}.example`,
      `support@${companySlug}.example`,
      ...Array.from({ length: 110 + (index % 50) }, (_, i) => {
        const dept = ["sales", "ops", "billing", "buying", "logistics", "team", "store", "wholesale", "orders", "returns"][i % 10];
        return `${dept}.${i + 1}@${companySlug}.example`;
      }),
    ],
    phones: [
      phone,
      ...additionalLeads.map((person) => toText(person.phone)).filter(Boolean),
      ...Array.from({ length: 110 + (index % 50) }, (_, i) => {
        const line = String(1000 + ((index * 37 + i * 13) % 8999)).padStart(4, "0");
        const mid = String(100 + ((index * 7 + i * 3) % 899)).padStart(3, "0");
        return `+1 (512) ${mid}-${line}`;
      }),
    ],
    phonesUncertain: [phone],
    linkedIns: [linkedin],
    twitters: [`https://x.com/${companySlug}`],
    instagrams: [instagram],
    facebooks: [facebook],
    youtubes: [`https://www.youtube.com/@${companySlug}`],
    tiktoks: [`https://www.tiktok.com/@${companySlug}`],
    pinterests: [],
    discords: [],
    facebookProfiles: [{ profileName: company, username: companySlug, followersCount: 500 + index * 17, externalProfileURL: website, profileURL: facebook, likes: 500 + index * 13, categories }],
    instagramProfiles: [{ profileName: company, username: companySlug, followersCount: 300 + index * 19, followingCount: 80 + (index % 200), externalProfileURL: website, profileURL: instagram, isBusinessAccount: true, postsCount: 80 + (index % 900) }],
    tiktokProfiles: [],
    twitterProfiles: [{ profileName: company, username: companySlug, followersCount: 100 + index * 11, profileURL: `https://x.com/${companySlug}` }],
    youtubeProfiles: [{ profileName: company, username: companySlug, subscribersCount: 50 + index * 7, profileURL: `https://www.youtube.com/@${companySlug}` }],
    domain,
    imageUrl: toText(companyDetails.logoUrl) || null,
    imageUrls: [],
    reviews: [
      { reviewId: `mock-review-${index}-1`, reviewerName: "Taylor M.", stars: 5, text: "Helpful team and a great selection.", publishedAt: "2 months ago", reviewUrl: null },
      { reviewId: `mock-review-${index}-2`, reviewerName: "Jordan R.", stars: 4, text: "Good products and a welcoming store.", publishedAt: "5 months ago", reviewUrl: null },
    ],
    leadsEnrichment: enrichedLeads,
    menu: null,
    servicesLink: null,
    reserveTableUrl: null,
    googleFoodUrl: null,
    hotelStars: null,
    hotelDescription: null,
    checkInDate: null,
    checkOutDate: null,
    hotelAds: [],
    popularTimesLiveText: index % 2 === 0 ? "Usually a little busy" : "Not too busy",
    popularTimesLivePercent: 30 + (index % 65),
    popularTimesHistogram: Object.fromEntries(hours.map(({ day }, i) => [day, [{ hour: 12, occupancyPercent: 25 + ((index + i * 7) % 70) }]])),
    gasPrices: [],
    tableReservationLinks: [],
    tableReservationProviders: [],
    bookingLinks: [],
    orderOnline: { pickUps: [], deliveries: [] },
    restaurantData: { tableReservationProvider: null },
    ownerUpdates: [],
  });
  return mockRecord;
};

const toContactHistory = (record: ApifyGoogleMapsRecord, id: string, index: number): ContactedProspectHistoryItem[] => {
  const company = toText(record.title) || "Business";
  const emails = Array.isArray(record.emails) ? record.emails.map(toText).filter(Boolean) : [];
  const phones = Array.isArray(record.phones) ? record.phones.map(toText).filter(Boolean) : [];
  const sentAt = new Date(Date.UTC(2026, 11, 20 + (index % 8), 15 + (index % 6), index % 60)).toISOString();
  return [
    ...(emails.length ? [{ prospectContactId: `${id}-email`, channel: "EMAIL" as const, recipient: emails[0]!, subject: `Following up with ${company}`, content: `<p>Hi ${company} team,</p><p>Thanks for connecting. We would be glad to discuss ways to support your business.</p><p>Best,<br>OpsCards partnerships</p>`, sentAt }] : []),
    ...(phones.length ? [{ prospectContactId: `${id}-sms`, channel: "SMS" as const, recipient: phones[0]!, countryCode: toText(record.countryCode) || null, content: `Hi ${company} team, thanks for connecting with OpsCards. Reply if you would like more information.`, sentAt: new Date(Date.parse(sentAt) + 2 * 60 * 60 * 1000).toISOString() }] : []),
  ];
};

const buildInitialContactedRows = (): ContactedProspectRow[] => {
  const leadRows = mockLeadService.getAllRowsSnapshot() as GridValidRowModel[];
  const seededRows: ContactedProspectRow[] = apifySeeds.map((record, index) => {
    const id = `contacted-prospect-real-${index + 1}`;
    return {
      ...record,
      id,
      prospectId: record.placeId as string ?? id,
      prospectFindId: record.placeId as string ?? id,
      title: toText(record.title) || "Google Maps business",
      searchQuery: record.searchString,
      metadata: record,
      emailSentOut: true,
      smsSentOut: true,
      contactHistory: toContactHistory(record, id, index),
      isDeleted: false,
    } as ContactedProspectRow;
  });
  const mockRows = leadRows.slice(2, 500).map((lead, index) => {
    const sourceLead = lead as GridValidRowModel;
    const sourceLeadId = String(sourceLead.id ?? sourceLead.leadId ?? `lead-${index + 1}`);
    const record = buildMockApifyRecord(sourceLead, index);
    const id = `contacted-prospect-${sourceLeadId}`;
    return {
      ...record,
      id,
      title: toText(record.title) || "Mock Google Maps business",
      prospectId: sourceLead.leadId ?? sourceLead.id ?? index + 3,
      prospectFindId: `mock-prospect-${sourceLeadId}`,
      searchQuery: record.searchString,
      metadata: record,
      emailSentOut: true,
      smsSentOut: true,
      contactHistory: toContactHistory(record, id, index + seededRows.length),
      leadRecord: sourceLead,
      sourceLeadId,
      isDeleted: false,
    } as ContactedProspectRow;
  });
  return [...seededRows, ...mockRows].map((row, rowIndex) => {
    const existingEmails = Array.isArray(row.emails) ? row.emails.map(toText).filter(Boolean) : [];
    const existingPhones = Array.isArray(row.phones) ? row.phones.map(toText).filter(Boolean) : [];
    const targetCount = 120 + (rowIndex % 50);
    const domain = toText(row.domain) || "example.com";
    const extraEmails = existingEmails.length >= targetCount
      ? []
      : Array.from({ length: targetCount - existingEmails.length }, (_, i) => {
          const dept = ["sales", "ops", "billing", "buying", "logistics", "team", "store", "wholesale", "orders", "returns"][i % 10];
          return `${dept}.${i + 1}@${domain}`;
        });
    const extraPhones = existingPhones.length >= targetCount
      ? []
      : Array.from({ length: targetCount - existingPhones.length }, (_, i) => {
          const line = String(1000 + ((rowIndex * 37 + i * 13) % 8999)).padStart(4, "0");
          const mid = String(100 + ((rowIndex * 7 + i * 3) % 899)).padStart(3, "0");
          return `+1 (512) ${mid}-${line}`;
        });
    const existingLeads = Array.isArray(row.leadsEnrichment) ? row.leadsEnrichment : [];
    const targetLeadCount = 110 + (rowIndex % 40);
    const firstNames = ["Jordan", "Avery", "Maya", "Noah", "Olivia", "Ethan", "Chloe", "Liam", "Zoe", "Lucas", "Hannah", "Mason", "Aria", "Logan", "Nora", "Caleb"];
    const lastNames = ["Rivera", "Chen", "Patel", "Walker", "Brooks", "Garcia", "Hayes", "Carter", "Kim", "Foster", "Bennett", "Wright", "Lopez", "Reed", "Ward", "Morgan"];
    const jobTitles = [
      "VP of Retail Operations",
      "Director of Merchandising",
      "Head of Procurement",
      "Supply Chain Manager",
      "Store Operations Lead",
      "Warehouse Manager",
      "E-Commerce Director",
      "Inventory Planning Lead",
      "Regional Branch Manager",
      "Fulfillment Supervisor",
    ];
    const extraLeads = existingLeads.length >= targetLeadCount
      ? []
      : Array.from({ length: targetLeadCount - existingLeads.length }, (_, i) => {
          const fn = firstNames[(rowIndex * 3 + i) % firstNames.length]!;
          const ln = lastNames[(rowIndex * 5 + i * 2) % lastNames.length]!;
          const jt = jobTitles[(rowIndex + i) % jobTitles.length]!;
          const line = String(2000 + ((rowIndex * 41 + i * 19) % 7999)).padStart(4, "0");
          const mid = String(200 + ((rowIndex * 11 + i * 7) % 799)).padStart(3, "0");
          return {
            personId: `mock-lead-${rowIndex}-${i + 1}`,
            firstName: fn,
            lastName: ln,
            fullName: `${fn} ${ln}`,
            jobTitle: jt,
            email: `${fn.toLowerCase()}.${ln.toLowerCase()}.${i + 1}@${domain}`,
            mobileNumber: `+1 (512) ${mid}-${line}`,
            countryCode: "US",
          };
        });
    const existingHistory = Array.isArray(row.contactHistory) ? row.contactHistory : [];
    const baseEmails = [...existingEmails, ...extraEmails];
    const basePhones = [...existingPhones, ...extraPhones];
    const companyName = toText(row.title) || "Partner";
    const emailStatuses = ["Delivered", "Opened", "Replied", "Sent"];
    const smsStatuses = ["Delivered", "Read", "Sent", "Queued"];
    const richEmails = Array.from({ length: 12 }, (_, i) => {
      const to = baseEmails[i % baseEmails.length] || `team@${domain}`;
      const isQuote = i % 2 === 0;
      const quoteNo = `QT-2026-${300 + rowIndex * 10 + i}`;
      return {
        prospectContactId: `${String(row.id)}-rich-email-${i + 1}`,
        channel: "EMAIL",
        recipient: to,
        status: emailStatuses[(rowIndex + i) % emailStatuses.length],
        subject: isQuote
          ? `Enterprise Quote #${quoteNo} for ${companyName}`
          : `Weekly Fulfillment Snapshot #${i + 1} · ${companyName}`,
        content: isQuote
          ? `<div style="font-family:sans-serif;color:#173e2c;"><div style="background:#087d70;color:#fff;padding:10px 14px;border-radius:8px 8px 0 0;"><strong>Quote #${quoteNo}</strong></div><div style="border:1px solid #dce9df;border-top:0;padding:12px 14px;background:#fff;border-radius:0 0 8px 8px;"><p style="margin:0 0 10px;">Hi <strong>${companyName}</strong>,</p><table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:10px;"><tr style="background:#eaf5ef;"><th style="padding:6px 8px;border:1px solid #dce9df;text-align:left;">Item</th><th style="padding:6px 8px;border:1px solid #dce9df;text-align:right;">Qty</th><th style="padding:6px 8px;border:1px solid #dce9df;text-align:right;">Total</th></tr><tr><td style="padding:6px 8px;border:1px solid #e6eee8;">Eco Mailers</td><td style="padding:6px 8px;border:1px solid #e6eee8;text-align:right;">2,500</td><td style="padding:6px 8px;border:1px solid #e6eee8;text-align:right;">$1,200.00</td></tr><tr><td style="padding:6px 8px;border:1px solid #e6eee8;">Shippo Rate Sync</td><td style="padding:6px 8px;border:1px solid #e6eee8;text-align:right;">1</td><td style="padding:6px 8px;border:1px solid #e6eee8;text-align:right;">$480.00</td></tr></table><a href="https://simplishelf.com/q/${quoteNo}" style="display:inline-block;background:#087d70;color:#fff;padding:7px 14px;border-radius:6px;text-decoration:none;font-weight:700;font-size:12.5px;">Review Quote →</a></div></div>`
          : `<p>Hi <strong>${companyName}</strong> team,</p><ul style="margin:8px 0;padding-left:18px;"><li><strong>Orders shipped:</strong> ${800 + i * 37}</li><li><strong>On-time SLA:</strong> 99.${i % 9}%</li><li><strong>Avg carrier savings:</strong> $${(0.65 + (i % 5) * 0.14).toFixed(2)}/parcel</li></ul><p>Reply anytime to review next quarter's forecast.</p>`,
        sentAt: new Date(Date.now() - (i + 1) * 8 * 3600 * 1000).toISOString(),
      };
    });
    const richSms = Array.from({ length: 14 }, (_, i) => {
      const to = basePhones[i % basePhones.length] || "+15125550199";
      const msgs = [
        `Hi ${companyName}, quote #QT-2026-${300 + i} is ready. Reply YES to approve.`,
        `Reminder: ${companyName} carrier pickup closes at 4:30 PM today.`,
        `Shippo update: tracking #1Z999AA10123${1000 + i} is out for delivery.`,
        `Thanks for connecting! We sent updated packaging tiers to your inbox.`,
      ];
      return {
        prospectContactId: `${String(row.id)}-rich-sms-${i + 1}`,
        channel: "SMS",
        recipient: to,
        countryCode: toText(row.countryCode) || "US",
        status: smsStatuses[(rowIndex + i) % smsStatuses.length],
        content: msgs[i % msgs.length],
        sentAt: new Date(Date.now() - (i + 1) * 5 * 3600 * 1000).toISOString(),
      };
    });
    return {
      ...row,
      neighborhood: row.neighborhood ?? (row.city ? `Downtown ${String(row.city)}` : "Central District"),
      locatedIn: row.locatedIn ?? (row.street ? `${String(row.street)} Retail District` : "Main Commercial Corridor"),
      floor: row.floor ?? "Ground floor",
      plusCode: row.plusCode ?? "7784+9F",
      wasOpenAtScrapeTime: typeof row.wasOpenAtScrapeTime === "boolean" ? row.wasOpenAtScrapeTime : rowIndex % 4 !== 3,
      popularTimesLiveText: row.popularTimesLiveText ?? (rowIndex % 2 === 0 ? "Busy period" : "Usually not too busy"),
      popularTimesLivePercent: row.popularTimesLivePercent ?? (35 + ((rowIndex * 13) % 55)),
      popularTimesHistogram: row.popularTimesHistogram ?? {
        weekdays: "Peak visits from 12 PM to 3 PM",
        weekend: "Steady traffic from 11 AM to 4 PM",
      },
      additionalInfo: row.additionalInfo ?? {
        services: {
          "Curbside pickup": true,
          "In-store pickup": true,
          "In-store shopping": true,
          Delivery: rowIndex % 2 === 0,
        },
        accessibility: {
          "Wheelchair accessible entrance": true,
          "Wheelchair accessible parking": true,
        },
        offerings: {
          "Apparel & gear": true,
          "Outdoor equipment": true,
        },
        amenities: {
          Restroom: true,
        },
        payments: {
          "Credit cards": true,
          "NFC mobile payments": true,
        },
        parking: {
          "Paid street parking": true,
        },
      },
      emails: baseEmails,
      phones: basePhones,
      leadsEnrichment: [...existingLeads, ...extraLeads],
      contactHistory: [...existingHistory, ...richEmails, ...richSms],
    };
  });
};

const contactedColumnDbMap: DbColumnMappingTable = {
  title: { dbColumn: "prospects.title", recordPaths: ["title"] },
  categoryName: { dbColumn: "prospects.category_name", recordPaths: ["categoryName"] },
  city: { dbColumn: "prospects.city", recordPaths: ["city"] },
  state: { dbColumn: "prospects.state", recordPaths: ["state"] },
  countryCode: { dbColumn: "prospects.country_code", recordPaths: ["countryCode"] },
  totalScore: { dbColumn: "prospects.total_score", recordPaths: ["totalScore"], type: "number" },
  reviewsCount: { dbColumn: "prospects.reviews_count", recordPaths: ["reviewsCount"], type: "number" },
  searchQuery: { dbColumn: "prospects.search_query", recordPaths: ["searchQuery"] },
  emails: { dbColumn: "prospects.emails", recordPaths: ["emails"] },
  phones: { dbColumn: "prospects.phones", recordPaths: ["phones"] },
};

const gridService = createMockEntityGridService<ContactedProspectRow>({
  entityName: "reached-out-prospects",
  gridType: "reachedOutProspects",
  initialRows: buildInitialContactedRows(),
  columnDbMap: contactedColumnDbMap,
});

const toContactedRow = (prospect: GridValidRowModel): ContactedProspectRow => ({
  ...prospect,
  id: String(prospect.id ?? prospect.prospectId ?? `contacted-${Date.now()}`),
  prospectId: prospect.prospectId ?? prospect.id,
  title: String(prospect.title ?? "Unknown business"),
  contactHistory: Array.isArray(prospect.contactHistory) ? [...prospect.contactHistory as ContactedProspectHistoryItem[]] : [],
});

export const mockContactedProspectService = {
  ...gridService,
  fetchData: (request: SuperDataGridDataRequest) => gridService.fetchData(request),
  recordContacts(records: readonly ContactedProspectSendRecord[]): number {
    if (records.length === 0) return 0;
    const rows = gridService.getAllRowsSnapshot();
    const rowById = new Map(rows.map((row) => [String(row.id), row]));
    const now = new Date().toISOString();
    for (const record of records) {
      const base = toContactedRow(record.prospect);
      const id = String(base.id);
      const existing = rowById.get(id) ?? base;
      const history = [...(existing.contactHistory ?? []), {
        prospectContactId: `${id}-${record.channel.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        channel: record.channel,
        recipient: record.recipient,
        subject: record.subject ?? null,
        content: record.content,
        sentAt: record.sentAt ?? now,
      }];
      const updated: ContactedProspectRow = { ...existing, ...base, contactHistory: history };
      rowById.set(id, updated);
    }
    gridService.replaceRows([...rowById.values()]);
    return records.length;
  },
};
