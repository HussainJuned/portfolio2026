import { z } from 'zod'
import {
  PROJECT_STATUSES,
  SOCIAL_PLATFORMS,
  THEME_MODES,
  THEME_PRESET_IDS,
  type ContactInfo,
  type Profile,
  type ThemeSettings,
} from '../../shared/content.ts'

/** Request body validation. Anything that reaches the database has passed one of these. */

const text = (max: number) => z.string().trim().max(max)
const required = (max: number) => text(max).min(1, 'Required')

const httpUrl = z
  .url({ protocol: /^https?$/, error: 'Must be an http(s) URL' })
  .max(500)

/** http(s) URL, or empty to mean "none". */
const optionalUrl = z.union([z.literal(''), httpUrl])

/** Path returned by the upload endpoint. */
const uploadPath = z
  .string()
  .regex(/^\/uploads\/[a-f0-9]{32}\.[a-z]+$/, 'Invalid image')
const optionalUpload = z.union([z.literal(''), uploadPath])

export const profileSchema = z.object({
  name: required(100),
  brand: required(40),
  role: required(100),
  location: text(100),
  intro: text(1000),
  about: z.array(required(2000)).max(10),
  photoUrl: optionalUpload,
}) satisfies z.ZodType<Profile>

export const contactSchema = z.object({
  email: z.union([z.literal(''), z.email().max(200)]),
  phone: text(40),
  message: text(1000),
  socials: z
    .array(
      z.object({
        platform: z.enum(SOCIAL_PLATFORMS),
        label: required(40),
        url: httpUrl,
      }),
    )
    .max(12),
}) satisfies z.ZodType<ContactInfo>

export const themeSchema = z.object({
  preset: z.enum(THEME_PRESET_IDS),
  defaultMode: z.enum(THEME_MODES),
}) satisfies z.ZodType<ThemeSettings>

export const skillsSchema = z
  .array(
    z.object({
      title: required(60),
      items: z.array(required(60)).max(40),
    }),
  )
  .max(20)

export const experienceSchema = z
  .array(
    z.object({
      role: required(100),
      company: required(100),
      companyUrl: optionalUrl,
      location: text(100),
      employmentType: text(40),
      startDate: text(40),
      endDate: text(40),
      highlights: z.array(required(500)).max(15),
      tags: z.array(required(40)).max(20),
    }),
  )
  .max(30)

export type ExperienceInput = z.infer<typeof experienceSchema>

export const projectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, 'Required')
    .max(80)
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      'Lowercase letters, numbers and dashes only',
    ),
  title: required(120),
  summary: text(1000),
  body: text(50_000),
  tags: z.array(required(40)).max(20),
  status: z.enum(PROJECT_STATUSES),
  role: text(120),
  startDate: text(40),
  endDate: text(40),
  coverImage: optionalUpload,
  gallery: z.array(uploadPath).max(20),
  liveUrl: optionalUrl,
  repoUrl: optionalUrl,
})

export type ProjectInput = z.infer<typeof projectInputSchema>

export const orderSchema = z.object({
  ids: z.array(z.number().int().positive()),
})

export const loginSchema = z.object({
  username: required(60),
  password: z.string().min(1).max(200),
})

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10, 'Use at least 10 characters').max(200),
})
