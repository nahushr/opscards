import type { ProspectReviewsDiscoveryCardProps } from "@simplishelf/opscards";

export const prospectReviewsDiscoveryCardProps: ProspectReviewsDiscoveryCardProps = {
  data: {
    totalScore: 4.5,
    reviewsCount: 313,
    reviewsDistribution: {
      fiveStar: 228,
      fourStar: 52,
      threeStar: 18,
      twoStar: 2,
      oneStar: 13,
    },
    reviewsTags: [
      { title: "Helpful staff", count: 42 },
      { title: "Quality gear", count: 38 },
      { title: "Outdoor apparel", count: 29 },
      { title: "Warranty repair", count: 16 },
      { title: "Downtown location", count: 14 },
      { title: "Parking", count: 9 },
    ],
    placesTags: ["Flagship store", "Eco-certified", "Repair hub"],
    imageCategories: ["Storefront", "Interior", "Apparel", "Gear", "Displays", "Team"],
    peopleAlsoSearch: [
      { title: "Whole Earth Provision Co.", category: "Outdoor store", totalScore: 4.6 },
      { title: "REI Austin", category: "Camping store", totalScore: 4.5 },
      { title: "Tyler's Austin", category: "Clothing store", totalScore: 4.4 },
      { title: "Stag Provisions", category: "Apparel store", totalScore: 4.7 },
    ],
    reviews: [
      { reviewerName: "Taylor M.", stars: 5, text: "Super knowledgeable staff and an awesome selection of technical outerwear.", publishedAt: "2 weeks ago" },
      { reviewerName: "Jordan R.", stars: 4, text: "Great store layout and quick pickup experience right on Congress Ave.", publishedAt: "1 month ago" },
      { reviewerName: "Sam K.", stars: 5, text: "Dropped off a jacket for warranty repair—seamless and friendly team.", publishedAt: "2 months ago" },
    ],
    questionsAndAnswers: [
      {
        question: "Do you offer in-store pickup for online orders?",
        answers: [{ answer: "Yes, free same-day pickup is available when items are in stock at Austin." }],
        askDate: "1 month ago",
      },
      {
        question: "Can I bring worn gear in for repairs?",
        answers: [{ answer: "Yes, our team can help process Worn Wear repairs and exchanges." }],
        askDate: "2 months ago",
      },
    ],
    updatesFromCustomers: [
      {
        text: "Fall & winter outerwear line is now stocked with full sizing in men's and women's shells.",
        postDate: "3 weeks ago",
        postedBy: { name: "Local Guide" },
      },
    ],
    webResults: [
      { title: "Patagonia Austin Store", url: "https://www.patagonia.com/store-locator/austin", description: "Store hours, events, and local outdoor community programs in downtown Austin." },
      { title: "Google Maps Directions", url: "https://maps.google.com/?q=316+Congress+Ave+Austin+TX", description: "Turn-by-turn directions and live traffic to 316 Congress Ave." },
    ],
    socialProfiles: [
      { profileName: "Instagram · @patagoniaaustin", profileURL: "https://instagram.com/patagoniaaustin", followersCount: 18400 },
      { profileName: "Facebook · Patagonia Austin", profileURL: "https://facebook.com/patagoniaaustin", followersCount: 9200 },
    ],
    imagesCount: 171,
    scrapedAt: "2026-12-23T00:50:50.951Z",
  },
  layout: "showcase",
  testId: "prospect-reviews-discovery-card-example",
};
