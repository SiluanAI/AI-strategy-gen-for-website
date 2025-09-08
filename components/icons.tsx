import React from 'react';

// FIX: Changed the value of "aria-hidden" from the string "true" to the boolean `true`.
// This resolves the TypeScript error where `string` is not assignable to the `Booleanish` type expected by SVG props.
// React correctly renders the boolean `true` as `aria-hidden="true"` in the DOM, so the intended behavior for serialization is preserved.
const iconProps = {
  className: "w-6 h-6 inline-block mr-2 text-slate-500",
  // Using a string "true" for aria-hidden to ensure robust serialization by external libraries like html2canvas.
  "aria-hidden": true,
  "xmlns": "http://www.w3.org/2000/svg",
  "fill": "none",
  "viewBox": "0 0 24 24",
  "strokeWidth": "1.5",
  "stroke": "currentColor",
};

export const BriefcaseIcon: React.FC = () => (
  <svg {...iconProps}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.07a2.25 2.25 0 0 1-2.25 2.25H5.92a2.25 2.25 0 0 1-2.25-2.25v-4.07a2.25 2.25 0 0 1 .42-1.33l3.29-4.6a2.25 2.25 0 0 1 1.8-.83h4.62a2.25 2.25 0 0 1 1.8.83l3.29 4.6c.24.34.37.76.42 1.2V14.15Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a.75.75 0 0 1 .75-.75h6a.75.75 0 0 1 0 1.5h-6a.75.75 0 0 1-.75-.75Zm0-3.75a.75.75 0 0 1 .75-.75h6a.75.75 0 0 1 0 1.5h-6a.75.75 0 0 1-.75-.75Z" />
  </svg>
);

export const ChartBarIcon: React.FC = () => (
  <svg {...iconProps}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
  </svg>
);

export const PuzzlePieceIcon: React.FC = () => (
  <svg {...iconProps}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 6.087c0-.69.56-1.25 1.25-1.25h.01a1.25 1.25 0 0 1 1.25 1.25v.01M14.25 12a1.25 1.25 0 0 0-1.25-1.25h-.01a1.25 1.25 0 0 0-1.25 1.25v.01M10.5 6.087a1.25 1.25 0 0 0-1.25-1.25h-.01a1.25 1.25 0 0 0-1.25 1.25v.01M10.5 12a1.25 1.25 0 0 1 1.25-1.25h.01a1.25 1.25 0 0 1 1.25 1.25v.01M4.138 18.188c1.36-1.36 3.158-2.188 5.112-2.188s3.752.828 5.112 2.188m-10.224 0c1.36-1.36 3.158-2.188 5.112-2.188m-5.112 0a2.25 2.25 0 0 0-2.25 2.25v.01c0 .69.56 1.25 1.25 1.25h.01a1.25 1.25 0 0 0 1.25-1.25v-.01M7.89 15.375a2.25 2.25 0 0 1-2.25 2.25v.01c0 .69.56 1.25 1.25 1.25h.01a1.25 1.25 0 0 1 1.25-1.25v-.01M16.11 15.375a2.25 2.25 0 0 0 2.25 2.25v.01c0 .69-.56 1.25-1.25 1.25h-.01a1.25 1.25 0 0 0-1.25-1.25v-.01m-2.25-4.5a2.25 2.25 0 0 0-2.25 2.25v.01c0 .69.56 1.25 1.25 1.25h.01a1.25 1.25 0 0 0 1.25-1.25v-.01M3 8.25a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 8.25v9.75a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18V8.25Z" />
  </svg>
);

export const LightBulbIcon: React.FC = () => (
    <svg {...iconProps} >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.311a6.01 6.01 0 0 0-3.75 0M3.75 12h16.5M12 3v1.875m-7.5 3.375L4.5 8.25m0 0L6.375 6.375M20.25 12h-1.875m-1.875 3.375L19.5 8.25m0 0L17.625 6.375m-4.125 1.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
    </svg>
);

const reportIconProps = {
  ...iconProps,
  className: "w-8 h-8",
};

export const StarIcon: React.FC = () => (
  <svg {...reportIconProps}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
  </svg>
);

export const MagnifyingGlassIcon: React.FC = () => (
    <svg {...reportIconProps}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

export const WrenchScrewdriverIcon: React.FC = () => (
    <svg {...reportIconProps}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.87-5.87m0 0L11.42 15.17m5.87-5.87-5.87 5.87m0 0L21 11.42m-9.58 3.75a3.003 3.003 0 0 0-4.243-4.243 3.003 3.003 0 0 0-4.243 4.243 3.003 3.003 0 0 0 4.243 4.243 3.003 3.003 0 0 0 4.243-4.243Zm-2.122 2.122a1.5 1.5 0 0 0-2.122-2.122" />
    </svg>
);

export const FlagIcon: React.FC = () => (
    <svg {...reportIconProps}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
    </svg>
);

export const ShieldExclamationIcon: React.FC = () => (
    <svg {...reportIconProps}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
    </svg>
);

export const CheckCircleIcon: React.FC = () => (
    <svg {...reportIconProps}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
);