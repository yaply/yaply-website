import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BellRing,
  Palette,
  Settings2,
  Shield,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

export type YaplyFeatureCategory = "Core" | "Customization" | "Moderation" | "Growth";

export interface YaplyFeatureImage {
  src: string;
  alt: string;
}

export interface YaplyFeature {
  id: number;
  slug: string;
  title: string;
  description: string;
  details: string;
  highlights: string[];
  icon: LucideIcon;
  category: YaplyFeatureCategory;
  images?: YaplyFeatureImage[];
  image?: YaplyFeatureImage;
  imageAlt?: string;
  imageLabel?: string;
}

export const coreYaplyFeatures: YaplyFeature[] = [
  {
    id: 1,
    slug: "blazing-fast",
    title: "Lightning Fast",
    description: "Optimized for speed to ensure zero impact on your site's performance.",
    details:
      "Yaply is engineered for minimal script weight and fast interaction so your comment layer feels instant from first load to long threads.",
    highlights: ["Loads in under 2 seconds", "Just 10KB embed script", "Zero performance impact"],
    icon: Zap,
    category: "Core",
    imageAlt: "Blazing fast Yaply performance preview",
    imageLabel: "Performance",
  },
  {
    id: 2,
    slug: "advanced-moderation",
    title: "Advanced Moderation",
    description: "Equipped with robust tools to keep your community safe, clean, and completely spam-free.",
    details:
      "Moderation controls are built in from day one, making it easy to review, remove, and manage discussions at scale without slowing your team down.",
    highlights: ["Bulk moderation actions", "Spam and abuse filtering", "Ban and warning workflows"],
    icon: Shield,
    category: "Moderation",
    images: [
      {
        src: "/preview/mod1.png",
        alt: "Yaply moderation dashboard screenshot one",
      },
      {
        src: "/preview/mod2.png",
        alt: "Yaply moderation dashboard screenshot two",
      },
      {
        src: "/preview/mod3.png",
        alt: "Yaply moderation dashboard screenshot three",
      },
    ],
    imageAlt: "Advanced moderation dashboard preview",
    imageLabel: "Moderation",
  },
  {
    id: 3,
    slug: "in-depth-analytics",
    title: "In-Depth Analytics",
    description: "Gain valuable insights into your community's engagement trends and growth metrics.",
    details:
      "Understand what drives conversations with easy-to-read analytics that highlight engagement patterns, activity peaks, and long-term growth.",
    highlights: ["Engagement and activity trends", "Readable dashboards", "Actionable performance insights"],
    icon: BarChart3,
    category: "Growth",
    images: [
      {
        src: "/preview/analytics1.png",
        alt: "Yaply analytics dashboard screenshot",
      },
    ],
    imageAlt: "In-depth analytics dashboard preview",
    imageLabel: "Analytics",
  },
];

export const additionalYaplyFeatures: YaplyFeature[] = [
  {
    id: 4,
    slug: "custom-name-colors",
    title: "Custom Name Colors",
    description: "Let users choose stylish name colors so personalities stand out in every thread.",
    details:
      "Give your community a stronger identity by letting users personalize how their names appear, making comment sections feel lively and expressive.",
    highlights: ["Per-user name color customization", "Visual identity for power users", "Keeps threads easier to scan"],
    icon: Palette,
    category: "Customization",
  },
  {
    id: 5,
    slug: "powerful-settings",
    title: "Powerful Settings",
    description: "Fine-tune comment behavior, permissions, and UX with flexible site-level controls.",
    details:
      "Tune Yaply to match your site's goals with settings that control user actions, moderation thresholds, and experience preferences.",
    highlights: ["Granular comment controls", "Permission and role tuning", "Simple policy management"],
    icon: Settings2,
    category: "Customization",
  },
  {
    id: 6,
    slug: "smart-notifications",
    title: "Smart Notifications",
    description: "Keep everyone in the loop with real-time alerts for replies, mentions, and moderation actions.",
    details:
      "Notifications help creators and users react faster to important moments, from direct replies to moderation events that need quick attention.",
    highlights: ["Reply and mention alerts", "Faster community response times", "Supports active moderation teams"],
    icon: BellRing,
    category: "Growth",
  },
  {
    id: 7,
    slug: "community-profiles",
    title: "Community Profiles",
    description: "Give your community identity with user profiles, avatars, and recognizable participation history.",
    details:
      "Profiles help people build reputation across discussions by showing who they are and how they contribute over time.",
    highlights: ["Profile-based identity", "Recognizable participation history", "Stronger community continuity"],
    icon: Users,
    category: "Growth",
  },
  {
    id: 8,
    slug: "cleaner-conversations",
    title: "Cleaner Conversations",
    description: "Automatic anti-spam layers and moderation workflows help discussions stay useful and on-topic.",
    details:
      "Built-in quality controls reduce noise and abuse so meaningful comments stay visible and your audience enjoys better conversations.",
    highlights: ["Automatic spam protection", "Cleaner public threads", "Reduced moderation overhead"],
    icon: Shield,
    category: "Moderation",
  },
  {
    id: 9,
    slug: "theme-friendly-embed",
    title: "Theme-Friendly Embed",
    description: "Blend Yaply into your site style with appearance controls that look native, not bolted on.",
    details:
      "The embed is designed to feel at home in your product, with styling flexibility that respects your brand and overall interface.",
    highlights: ["Fits existing visual systems", "Easy appearance customization", "Consistent cross-device presentation"],
    icon: Sparkles,
    category: "Customization",
  },
];

export const yaplyFeatureCategories: YaplyFeatureCategory[] = ["Core", "Customization", "Moderation", "Growth"];

export const allYaplyFeatures: YaplyFeature[] = [...coreYaplyFeatures, ...additionalYaplyFeatures];

export function getYaplyFeatureBySlug(slug: string) {
  return allYaplyFeatures.find(feature => feature.slug === slug);
}
