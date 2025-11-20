type OutletCategory = {
  id: number;
  l1: string;
  l2: string[];
};

export type MyOutletprops = {
  id: number;
  name: string;
  icon: string;
  iconHover?: string;
};

export type MyFloorprops = {
  id: string | number;
  name: string;
};

export const MyOutletAddressData: MyOutletprops[] = [
  {
    id: 1,
    name: "Home",
    icon: "/onboard/blackHome.svg",
    iconHover: "/onboard/whiteHome.svg",
  },
  {
    id: 2,
    name: "Office",
    icon: "/onboard/black_office.svg",
    iconHover: "/onboard/white_office.svg",
  },
  {
    id: 3,
    name: "Other",
    icon: "/myOutlet/blackLocationIcon.svg",
    iconHover: "/myOutlet/whiteLocationIcon.svg",
  },
];

export const MyFloorData: MyFloorprops[] = [
  { id: 1, name: "Basement" },
  { id: 2, name: "Ground Floor" },
  { id: 3, name: "1st Floor" },
  { id: 4, name: "2nd Floor" },
  { id: 5, name: "3rd Floor or above" },
];

export const OutletCategories: OutletCategory[] = [
  {
    id: 1,
    l1: "Hotel",
    l2: ["Budget Hotel (1-3 stars)", "Hotel 4 star & above"],
  },
  { id: 2, l1: "Resort", l2: [] },
  {
    id: 3,
    l1: "Restaurant",
    l2: [
      "Quick Service Restaurant",
      "Online Food Services",
      "Multi Cuisine Restaurant",
      "Speciality Restaurant",
      "Street Food Shop",
    ],
  },
  { id: 4, l1: "Bakery", l2: [] },
  { id: 5, l1: "Sweet Shop", l2: [] },
  {
    id: 6,
    l1: "Catering Business",
    l2: [
      "Catering Business - Institution",
      "Catering Business - Marriage & Events",
    ],
  },
  {
    id: 7,
    l1: "Other HoReCa",
    l2: ["Pub & Bar", "Manufacturer", "Other HO"],
  },
  { id: 8, l1: "Paan Shop", l2: ["Road Side shop", "Market Shop"] },
  { id: 9, l1: "Grocery Store", l2: ["Big", "Medium", "Large"] },
];

export const MyOutletBusinessData: MyOutletprops[] = [
  {
    id: 1,
    name: "Hotel",
    icon: "/onboard/blackHotel.svg",
    iconHover: "/onboard/Hotel.svg",
  },
  {
    id: 2,
    name: "Resort",
    icon: "/onboard/blackResort.svg",
    iconHover: "/onboard/Resort.svg",
  },
  {
    id: 3,
    name: "Restaurant",
    icon: "/myOutlet/blackRestaurantIcon.svg",
    iconHover: "/myOutlet/whiteRestaurantIcon.svg",
  },
  {
    id: 4,
    name: "Bakery",
    icon: "/onboard/blackBakery.svg",
    iconHover: "/onboard/bakery.svg",
  },
  {
    id: 5,
    name: "Sweet Shop",
    icon: "/onboard/blackKirana.svg",
    iconHover: "/onboard/whiteKirana.svg",
  },
  {
    id: 6,
    name: "Catering Business",
    icon: "/onboard/blackCatering.svg",
    iconHover: "/onboard/Catering.svg",
  },
  {
    id: 7,
    name: "Other HoReCa",
    icon: "/onboard/blackHoReCa.svg",
    iconHover: "/onboard/OtherHoReCa.svg",
  },
  {
    id: 8,
    name: "Paan Shop",
    icon: "/onboard/blackPan.svg",
    iconHover: "/onboard/whitePan.svg",
  },
  {
    id: 9,
    name: "Grocery Store",
    icon: "/onboard/blackGrocery.svg",
    iconHover: "/onboard/Grocery Store.svg",
  },
];

export const cuisineOptions = [
  "south indian",
  "north indian",
  "chinese",
  "thai",
  "japanese",
];
