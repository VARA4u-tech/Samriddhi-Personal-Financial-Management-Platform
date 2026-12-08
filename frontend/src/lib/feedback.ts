import { z } from "zod";

export const GITHUB_ISSUES_URL =
  "https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform/issues/new";
export const SUPPORT_EMAIL = "hello@samriddhi.app";
export const OPEN_FEEDBACK_EVENT = "samriddhi:open-feedback";

export type FeedbackTopicId = "bug" | "idea" | "ux" | "general";
export type FeedbackSentimentId = "frustrated" | "okay" | "good" | "love";

export const feedbackSchema = z.object({
  topic: z.enum(["bug", "idea", "ux", "general"]),
  sentiment: z.enum(["frustrated", "okay", "good", "love"]).optional(),
  message: z
    .string()
    .trim()
    .min(5, "Please write at least 5 characters so we know how to help.")
    .max(2000, "Please keep feedback under 2,000 characters."),
  includeContext: z.boolean(),
});

export interface FeedbackTopicConfig {
  id: FeedbackTopicId;
  label: string;
  githubLabel: string;
  accentClass: string;
  placeholder: string;
}

export const FEEDBACK_TOPICS: readonly FeedbackTopicConfig[] = [
  {
    id: "idea",
    label: "Feature Idea",
    githubLabel: "enhancement",
    accentClass: "text-flux-lime",
    placeholder: "Describe a feature or workflow that would make Samriddhi more useful...",
  },
  {
    id: "bug",
    label: "Bug",
    githubLabel: "bug",
    accentClass: "text-flux-pink",
    placeholder: "What went wrong, and what steps caused it?",
  },
  {
    id: "ux",
    label: "UI / UX",
    githubLabel: "design",
    accentClass: "text-flux-orange",
    placeholder: "Share anything that felt confusing, cramped, or hard to read...",
  },
  {
    id: "general",
    label: "General",
    githubLabel: "feedback",
    accentClass: "text-flux-violet",
    placeholder: "Tell us what you think about Samriddhi so far...",
  },
];

export interface FeedbackSentimentConfig {
  id: FeedbackSentimentId;
  emoji: string;
  label: string;
}

export const FEEDBACK_SENTIMENTS: readonly FeedbackSentimentConfig[] = [
  { id: "frustrated", emoji: "😣", label: "Frustrated" },
  { id: "okay", emoji: "😐", label: "Okay" },
  { id: "good", emoji: "🙂", label: "Good" },
  { id: "love", emoji: "🤩", label: "Loving it" },
];

export interface BuildFeedbackPayloadInput {
  topic: FeedbackTopicId;
  sentiment?: FeedbackSentimentId | undefined;
  message: string;
  includeContext: boolean;
  pathname: string;
  viewport: string;
}

export interface FeedbackPayload {
  title: string;
  markdownBody: string;
  plainText: string;
  githubUrl: string;
  mailtoUrl: string;
}

export function buildFeedbackPayload({
  topic,
  sentiment,
  message,
  includeContext,
  pathname,
  viewport,
}: BuildFeedbackPayloadInput): FeedbackPayload {
  const topicConfig = FEEDBACK_TOPICS.find((item) => item.id === topic) ?? FEEDBACK_TOPICS[0]!;
  const sentimentConfig = sentiment
    ? FEEDBACK_SENTIMENTS.find((item) => item.id === sentiment)
    : undefined;

  const trimmedMessage = message.trim();
  const firstLine = trimmedMessage.split(/\r?\n/)[0]?.trim() ?? "";
  const summary = firstLine.length > 64 ? `${firstLine.slice(0, 61)}...` : firstLine;
  const title = `[${topicConfig.label}] ${summary || "User Feedback"}`;

  const markdownSections = [
    `### Category\n${topicConfig.label}`,
    ...(sentimentConfig
      ? [`### Experience\n${sentimentConfig.emoji} ${sentimentConfig.label}`]
      : []),
    `### Details\n${trimmedMessage}`,
    ...(includeContext
      ? [
          `### App Context (No financial data included)\n- **Page:** \`${pathname}\`\n- **Viewport:** ${viewport}`,
        ]
      : []),
  ];

  const markdownBody = markdownSections.join("\n\n");

  const plainLines = [
    `Category: ${topicConfig.label}`,
    ...(sentimentConfig ? [`Experience: ${sentimentConfig.label}`] : []),
    "",
    trimmedMessage,
    ...(includeContext
      ? ["", "---", `Page: ${pathname}`, `Viewport: ${viewport}`, "(No financial data included)"]
      : []),
  ];

  const plainText = plainLines.join("\n");

  const githubParams = new URLSearchParams({
    title,
    labels: topicConfig.githubLabel,
    body: markdownBody,
  });

  const githubUrl = `${GITHUB_ISSUES_URL}?${githubParams.toString()}`;
  const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(plainText)}`;

  return {
    title,
    markdownBody,
    plainText,
    githubUrl,
    mailtoUrl,
  };
}

export function openFeedbackDialog(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_FEEDBACK_EVENT));
  }
}
