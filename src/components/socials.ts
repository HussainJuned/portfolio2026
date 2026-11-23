import type { IconType } from 'react-icons'
import {
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import { FiGlobe, FiLink } from 'react-icons/fi'
import type { SocialPlatform } from '../../shared/content'

export const socialIcons: Record<SocialPlatform, IconType> = {
  github: FaGithub,
  linkedin: FaLinkedin,
  x: FaXTwitter,
  instagram: FaInstagram,
  facebook: FaFacebook,
  youtube: FaYoutube,
  website: FiGlobe,
  other: FiLink,
}

export const socialPlatformNames: Record<SocialPlatform, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  x: 'X (Twitter)',
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
  website: 'Website',
  other: 'Other',
}
