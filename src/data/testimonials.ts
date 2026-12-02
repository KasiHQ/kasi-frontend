export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  business: string;
  city: string;
  avatar: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "folake",
    quote: "I stopped losing customers at midnight. Kasi handles sizing, takes Paystack payments, and arranges delivery while I sleep.",
    author: "Folake Adebayo",
    role: "Founder & Creative Director",
    business: "Lush Looks",
    city: "Lagos",
    avatar: "/images/testimonials/folake.jpg",
  },
  {
    id: "emeka",
    quote: "Selling tech on WhatsApp means constant bargaining. Kasi negotiates within my floor prices and closes before buyers leave.",
    author: "Emeka Obi",
    role: "Managing Director",
    business: "TechHaven",
    city: "Abuja",
    avatar: "/images/testimonials/emeka.jpg",
  },
  {
    id: "arike",
    quote: "Customers always need skincare advice before buying. Kasi recommends the right products, adds bundles, and confirms payment instantly.",
    author: "Arike",
    role: "Founder",
    business: "Skin by Kene",
    city: "Ogun",
    avatar: "/images/testimonials/arike.jpg",
  },
];
