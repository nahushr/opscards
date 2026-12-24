import type { SVGProps } from "react";

export interface IntegrationLogoProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
}

export const BrevoLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#002D3A" />
    <path
      d="M14 12H26.5C30.6421 12 34 15.3579 34 19.5C34 22.4287 32.3168 24.9645 29.8706 26.1774C32.9097 27.2798 35 30.1581 35 33.5C35 37.6421 31.6421 41 27.5 41H14V12Z"
      fill="#0B996F"
    />
    <path d="M20 18H25.5C27.433 18 29 19.567 29 21.5C29 23.433 27.433 25 25.5 25H20V18Z" fill="#FFFFFF" />
    <path d="M20 28H26.5C28.433 28 30 29.567 30 31.5C30 33.433 28.433 35 26.5 35H20V28Z" fill="#FFFFFF" />
  </svg>
);

export const RazorpayLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#02042B" />
    <path d="M33.4 12L24.3 26.6H31.7L18.4 42L22.2 29.4H15L33.4 12Z" fill="#3395FF" />
    <path d="M15 12H28.5L25 17.5H15V12Z" fill="#0C2340" opacity="0.8" />
  </svg>
);

export const StripeLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#635BFF" />
    <path
      d="M27.2 21.5C27.2 19.8 25.7 19.2 23.4 19.2C20 19.2 17.5 20.3 17.5 20.3L16.5 15.8C16.5 15.8 19.6 14.5 23.7 14.5C29.6 14.5 33.5 17.5 33.5 22.3C33.5 29.8 23.2 28.8 23.2 32.2C23.2 34.3 25.1 35 27.7 35C31.6 35 34.4 33.6 34.4 33.6L35.4 38.2C35.4 38.2 32 39.7 27.3 39.7C21.1 39.7 16.9 36.6 16.9 31.7C16.9 23.7 27.2 25 27.2 21.5Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const PayPalLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#001833" />
    <path
      d="M17.5 37L20.2 20.2C20.4 18.9 21.5 17.9 22.8 17.9H28.8C32.7 17.9 35.5 19.5 34.8 23.7C34.3 26.6 32.3 28.8 29.5 28.8H26.3C25.7 28.8 25.2 29.2 25.1 29.8L23.9 37.4C23.8 37.8 23.5 38.1 23.1 38.1H18.7C18.1 38.1 17.6 37.6 17.5 37Z"
      fill="#0079C1"
    />
    <path
      d="M14.5 34L17.2 13.5C17.4 12.2 18.5 11.2 19.8 11.2H27.5C31.5 11.2 34.5 13 33.8 17.4C33.3 20.5 31.1 22.8 28.1 22.8H24.7C24.1 22.8 23.6 23.2 23.5 23.8L21.8 34.4C21.7 34.8 21.4 35.1 21 35.1H15.7C15.1 35.1 14.6 34.6 14.5 34Z"
      fill="#00457C"
    />
    <path
      d="M23.5 23.8L21.8 34.4C21.7 34.8 21.4 35.1 21 35.1H18.7L20.2 25.6C20.3 24.8 21.1 24.1 21.9 24.1H23.3C23.4 24 23.5 23.9 23.5 23.8Z"
      fill="#002F56"
      opacity="0.5"
    />
  </svg>
);

export const CloudinaryLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#0A1833" />
    <path
      d="M33.6 20.2C32.8 15.6 28.8 12 24 12C20.3 12 17.1 14.2 15.5 17.4C11.3 18.3 8 22.1 8 26.7C8 31.8 12.2 36 17.3 36H33.3C37.6 36 41 32.6 41 28.3C41 24.3 37.8 20.9 33.6 20.2Z"
      fill="#3448C5"
    />
    <path
      d="M32.5 24C32.1 21.8 30.2 20.1 27.9 20.1C26.1 20.1 24.6 21.1 23.8 22.6C21.8 23 20.2 24.8 20.2 27C20.2 29.5 22.2 31.5 24.7 31.5H32.4C34.4 31.5 36 29.9 36 27.9C36 26 34.5 24.4 32.5 24Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const ApifyLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#141E28" />
    <path d="M24 11L35 17.4V30.2L24 36.6L13 30.2V17.4L24 11Z" fill="#00A699" />
    <path d="M24 11L35 17.4L24 23.8L13 17.4L24 11Z" fill="#00BFA5" opacity="0.8" />
    <path d="M24 23.8L35 17.4V30.2L24 36.6V23.8Z" fill="#008374" />
    <circle cx="24" cy="23.8" r="3.5" fill="#FFFFFF" />
  </svg>
);

export const GroqLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#121316" />
    <circle cx="24" cy="24" r="14" fill="#F55036" />
    <path
      d="M24 16C19.58 16 16 19.58 16 24C16 28.42 19.58 32 24 32C28.42 32 32 28.42 32 24H24V21H35.8C35.93 21.98 36 22.98 36 24C36 30.63 30.63 36 24 36C17.37 36 12 30.63 12 24C12 17.37 17.37 12 24 12C27.32 12 30.32 13.35 32.48 15.52L29.65 18.35C28.2 16.9 26.2 16 24 16Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const GeminiLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="gemini-grad" x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4285F4" />
        <stop offset="50%" stopColor="#9B72CB" />
        <stop offset="100%" stopColor="#D96570" />
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="#101828" />
    <path
      d="M24 9C24.8 18.2 29.8 23.2 39 24C29.8 24.8 24.8 29.8 24 39C23.2 29.8 18.2 24.8 9 24C18.2 23.2 23.2 18.2 24 9Z"
      fill="url(#gemini-grad)"
    />
  </svg>
);

export const ShipRocketLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#3D1466" />
    <path
      d="M34.5 13.5C34.5 13.5 28.5 14 23.5 19C18.5 24 18 30 18 30C18 30 24 29.5 29 24.5C34 19.5 34.5 13.5 34.5 13.5Z"
      fill="#FF4B72"
    />
    <circle cx="27.5" cy="20.5" r="2.5" fill="#FFFFFF" />
    <path
      d="M17.5 30.5L14 34L18 34.5L20 38.5L23.5 35"
      stroke="#FF8A00"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M20 22L15 23L18 26" stroke="#9B51E0" strokeWidth="2" strokeLinecap="round" />
    <path d="M26 28L25 33L22 30" stroke="#9B51E0" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const ShippoLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#003527" />
    <path d="M24 11L36 17.5V30.5L24 37L12 30.5V17.5L24 11Z" fill="#2ECC71" />
    <path d="M24 11L36 17.5L24 24L12 17.5L24 11Z" fill="#27AE60" />
    <path d="M24 24V37L12 30.5V17.5L24 24Z" fill="#20B26C" />
    <path d="M24 24V37L36 30.5V17.5L24 24Z" fill="#1E824C" opacity="0.85" />
    <path d="M20 18.5L24 20.5L28 18.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const FiguralLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#091829" />
    <path d="M24 11L35 15.5V25C35 32 29.5 37.5 24 39C18.5 37.5 13 32 13 25V15.5L24 11Z" fill="#1E40AF" />
    <path d="M24 14L32 17.5V24.5C32 29.5 28 34 24 35.5C20 34 16 29.5 16 24.5V17.5L24 14Z" fill="#3B82F6" />
    <path d="M21 21H28V24H24V26H27V29H24V33H21V21Z" fill="#FFFFFF" />
  </svg>
);

export const PingramLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#042F2E" />
    <path
      d="M24 12C16.82 12 11 17.15 11 23.5C11 27.18 12.98 30.43 16.08 32.55L14.7 37L19.45 35.25C20.89 35.73 22.42 36 24 36C31.18 36 37 30.85 37 23.5C37 17.15 31.18 12 24 12Z"
      fill="#10B981"
    />
    <circle cx="18" cy="23.5" r="2" fill="#FFFFFF" />
    <circle cx="24" cy="23.5" r="2" fill="#FFFFFF" />
    <circle cx="30" cy="23.5" r="2" fill="#FFFFFF" />
  </svg>
);

export const CountryStateCityLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#0F2E28" />
    <circle cx="24" cy="24" r="13" stroke="#10B981" strokeWidth="2.5" />
    <ellipse cx="24" cy="24" rx="6" ry="13" stroke="#34D399" strokeWidth="2" />
    <path d="M11.5 24H36.5" stroke="#34D399" strokeWidth="2" />
    <path d="M14 17.5H34" stroke="#6EE7B7" strokeWidth="1.5" strokeOpacity="0.8" />
    <path d="M14 30.5H34" stroke="#6EE7B7" strokeWidth="1.5" strokeOpacity="0.8" />
  </svg>
);

export const GiphyLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#121212" />
    <rect x="14" y="10" width="20" height="28" fill="#121212" />
    <rect x="13" y="10" width="3" height="28" fill="#00FF99" />
    <rect x="13" y="35" width="22" height="3" fill="#00CCFF" />
    <rect x="32" y="17" width="3" height="21" fill="#9933FF" />
    <rect x="13" y="10" width="14" height="3" fill="#FFF35C" />
    <rect x="27" y="10" width="3" height="5" fill="#FF6666" />
    <rect x="27" y="14" width="8" height="3" fill="#FF6666" />
  </svg>
);

export const OpenAiLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#10A37F" />
    <g stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="24" cy="24" r="5" />
      <path d="M24 12a6 6 0 0 1 5.2 9l-5.2-3" />
      <path d="M34.4 18a6 6 0 0 1 0 10.4l-5.2-3" />
      <path d="M34.4 30a6 6 0 0 1-10.4 0v-6" />
      <path d="M24 36a6 6 0 0 1-5.2-9l5.2 3" />
      <path d="M13.6 30a6 6 0 0 1 0-10.4l5.2 3" />
      <path d="M13.6 18a6 6 0 0 1 10.4 0v6" />
    </g>
  </svg>
);

export const ClaudeLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#2A1E17" />
    <g stroke="#D97757" strokeWidth="2.8" strokeLinecap="round">
      <line x1="24" y1="11" x2="24" y2="37" />
      <line x1="11" y1="24" x2="37" y2="24" />
      <line x1="14.8" y1="14.8" x2="33.2" y2="33.2" />
      <line x1="33.2" y1="14.8" x2="14.8" y2="33.2" />
      <line x1="19" y1="12" x2="29" y2="36" />
      <line x1="29" y1="12" x2="19" y2="36" />
    </g>
    <circle cx="24" cy="24" r="3.5" fill="#F4A282" />
  </svg>
);

export const GrokLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#0B0D10" />
    <path d="M13 35L35 13M13 13L22 22M26 26L35 35" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
    <circle cx="33" cy="15" r="2.2" fill="#FFFFFF" />
  </svg>
);

export const GitHubLogo = ({ size = 34, ...props }: IntegrationLogoProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="48" height="48" rx="10" fill="#181717" />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M24 11C16.82 11 11 16.82 11 24C11 29.75 14.72 34.62 19.89 36.34C20.54 36.46 20.78 36.06 20.78 35.72C20.78 35.41 20.77 34.59 20.76 33.5C17.14 34.29 16.38 31.76 16.38 31.76C15.79 30.26 14.94 29.86 14.94 29.86C13.76 29.05 15.03 29.07 15.03 29.07C16.33 29.16 17.02 30.41 17.02 30.41C18.18 32.4 20.06 31.83 20.81 31.49C20.93 30.65 21.26 30.08 21.63 29.76C18.74 29.43 15.71 28.31 15.71 23.33C15.71 21.91 16.22 20.75 17.05 19.84C16.92 19.51 16.47 18.19 17.18 16.4C17.18 16.4 18.27 16.05 20.75 17.73C21.79 17.44 22.9 17.3 24 17.29C25.1 17.3 26.21 17.44 27.25 17.73C29.73 16.05 30.82 16.4 30.82 16.4C31.53 18.19 31.08 19.51 30.95 19.84C31.78 20.75 32.29 21.91 32.29 23.33C32.29 28.32 29.25 29.42 26.35 29.75C26.82 30.15 27.24 30.94 27.24 32.15C27.24 33.89 27.22 35.29 27.22 35.72C27.22 36.07 27.45 36.47 28.12 36.34C33.28 34.62 37 29.75 37 24C37 16.82 31.18 11 24 11Z"
      fill="#FFFFFF"
    />
  </svg>
);
