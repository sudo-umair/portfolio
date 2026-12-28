import { z } from "zod";

export const platformSchema = z.enum(["web", "ios", "android", "android-tv", "api"]);

export const skillAreaSchema = z.enum([
  "languages",
  "frontend",
  "mobile",
  "backend",
  "databases",
  "cloud",
  "ui",
  "testing",
  "devops",
]);

export const linkSchema = z.object({
  label: z.string(),
  href: z.url(),
});

/**
 * System diagram as left-to-right tiers (clients → services → data →
 * third parties). Simple on purpose: it renders as columns, not a graph.
 */
export const architectureSchema = z.object({
  summary: z.string(),
  tiers: z
    .array(
      z.object({
        label: z.string(),
        nodes: z.array(z.object({ name: z.string(), detail: z.string() })).min(1),
      }),
    )
    .min(2),
});

export const flowSchema = z
  .object({
    title: z.string(),
    summary: z.string(),
    lanes: z.array(z.string()).min(2),
    steps: z
      .array(
        z.object({
          lane: z.number().int().nonnegative(),
          title: z.string(),
          detail: z.string(),
        }),
      )
      .min(2),
  })
  .refine((flow) => flow.steps.every((step) => step.lane < flow.lanes.length), {
    message: "Every step's lane must index into lanes",
  });

/** An engineering decision told as problem → solution. */
export const decisionSchema = z.object({
  title: z.string(),
  problem: z.string(),
  solution: z.string(),
});

/**
 * Screenshot or recording shown in a device frame. Files live in
 * apps/web/public; a .mp4 or .webm `src` plays as a muted loop.
 */
export const mediaSchema = z.object({
  src: z.string().regex(/^\/.+\.(png|jpe?g|webp|avif|mp4|webm)$/),
  alt: z.string(),
  device: z.enum(["phone", "tv", "tv-portrait", "browser"]),
  /** Intrinsic size of the file, for the aspect ratio. */
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: z.string().optional(),
  /** First frame for a recording, shown while it loads. */
  poster: z.string().startsWith("/").optional(),
});

export function isVideo(media: { src: string }) {
  return /\.(mp4|webm)$/.test(media.src);
}

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  /** One line shown in the homepage index. */
  tagline: z.string(),
  /** Short paragraph for previews, OG images and the API. */
  summary: z.string(),
  /** Also decides which device frames a case study uses. */
  platforms: z.array(platformSchema).min(1),
  client: z.string().optional(),
  /** Agency or employer the work was done through, e.g. "Codejunkie". */
  via: z.string().optional(),
  role: z.string(),
  /** When I worked on it. Omitted `end` means "present". */
  period: z
    .object({
      start: z.string().regex(/^\d{4}-\d{2}$/),
      end: z.string().regex(/^\d{4}-\d{2}$/).optional(),
    })
    .optional(),
  stack: z.array(z.string()).min(1),
  highlights: z.array(z.string()).min(1),
  links: z.array(linkSchema).default([]),
  architecture: architectureSchema.optional(),
  flow: flowSchema.optional(),
  decisions: z.array(decisionSchema).default([]),
  media: z.array(mediaSchema).default([]),
  /**
   * The product's Open Graph image (1200×630), shown in the homepage hover
   * preview. Falls back to the case study's generated OG image.
   */
  preview: z.object({ src: z.string() }).optional(),
  featured: z.boolean().default(false),
  /** Lower comes first. */
  order: z.number().int(),
});

export const experienceSchema = z.object({
  title: z.string(),
  org: z.string(),
  location: z.string(),
  start: z.string().regex(/^\d{4}-\d{2}$/),
  /** Omitted means "present". */
  end: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  highlights: z.array(z.string()).min(1),
  projects: z.array(z.string()).default([]),
});

export const educationSchema = z.object({
  institution: z.string(),
  studyType: z.string(),
  area: z.string(),
  location: z.string(),
  start: z.string().regex(/^\d{4}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  highlights: z.array(z.string()).default([]),
});

export const profileSchema = z.object({
  name: z.string(),
  title: z.string(),
  headline: z.string(),
  bio: z.string(),
  location: z.string(),
  /** ISO 3166-1 alpha-2, used by the JSON Resume export. */
  countryCode: z.string().length(2),
  timezone: z.string(),
  yearsExperience: z.number().int().positive(),
  openToWork: z.boolean(),
  links: z.array(linkSchema),
  skills: z.record(skillAreaSchema, z.array(z.string())),
});

export type Platform = z.infer<typeof platformSchema>;
export type SkillArea = z.infer<typeof skillAreaSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Architecture = z.infer<typeof architectureSchema>;
export type Decision = z.infer<typeof decisionSchema>;
export type Flow = z.infer<typeof flowSchema>;
export type Media = z.infer<typeof mediaSchema>;
export type Device = Media["device"];
