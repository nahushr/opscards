export const sampleUser = {
  firstName: "Elena",
  lastName: "Rostova",
  role: "Director of Global Procurement",
  email: "elena.rostova@simplishelf.com",
  phone: "+1 416 555 0184",
  dateOfBirth: "1989-07-16",
  addresses: [
    {
      id: "elena-head-office",
      type: "Head office",
      primary: true,
      recipient: "Elena Rostova",
      streetAddress: "120 King Street West, Suite 1800",
      city: "Toronto",
      state: "ON",
      postalCode: "M5H 1J9",
      country: "Canada",
      email: "elena.rostova@simplishelf.com",
      phone: "+1 416 555 0184",
    },
    {
      id: "elena-billing-address",
      type: "Billing address",
      recipient: "Elena Rostova",
      streetAddress: "80 Coleman Street",
      city: "London",
      postalCode: "EC2R 5BJ",
      country: "United Kingdom",
      email: "elena.rostova@simplishelf.com",
      phone: "+44 20 7946 0958",
    },
    {
      id: "elena-returns-warehouse",
      type: "Returns warehouse",
      recipient: "SimpliShelf Returns Team",
      streetAddress: "18 Marina Gardens Drive",
      city: "Singapore",
      postalCode: "018953",
      country: "Singapore",
      phone: "+65 6123 4567",
    },
  ],
};

export const sampleUserGroup = {
  name: "Warehouse Dispatch Leads",
  description: "Shift managers with authority to release line-haul carrier tenders and approve packaging overrides.",
  memberCount: 8,
  code: "GRP-DISPATCH-LEAD",
};

