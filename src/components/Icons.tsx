type P = { size?: number };
const s = (size = 20) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const SearchIcon = ({ size }: P) => (<svg {...s(size)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const UserIcon = ({ size }: P) => (<svg {...s(size)}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>);
export const HeartIcon = ({ size, filled }: P & { filled?: boolean }) => (<svg {...s(size)} fill={filled ? "currentColor" : "none"}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>);
export const BagIcon = ({ size }: P) => (<svg {...s(size)}><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const MenuIcon = ({ size }: P) => (<svg {...s(size)}><path d="M3 6h18M3 12h18M3 18h18" /></svg>);
export const CloseIcon = ({ size }: P) => (<svg {...s(size)}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const ChatIcon = ({ size }: P) => (<svg {...s(size)}><path d="M4 5h16v11H9l-5 4V5Z" /></svg>);
export const TruckIcon = ({ size }: P) => (<svg {...s(size)}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" /></svg>);
export const RulerIcon = ({ size }: P) => (<svg {...s(size)}><path d="M3 17 17 3l4 4L7 21l-4-4Z" /><path d="m7 13 2 2M10 10l2 2M13 7l2 2" /></svg>);
export const ShieldIcon = ({ size }: P) => (<svg {...s(size)}><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" /></svg>);
export const GiftIcon = ({ size }: P) => (<svg {...s(size)}><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14" /><path d="M12 7S10 3 7.5 4 9 7 12 7Zm0 0s2-4 4.5-3S15 7 12 7Z" /></svg>);
export const ArrowL = ({ size }: P) => (<svg {...s(size)}><path d="M15 6l-6 6 6 6" /></svg>);
export const ArrowR = ({ size }: P) => (<svg {...s(size)}><path d="M9 6l6 6-6 6" /></svg>);
export const SendIcon = ({ size }: P) => (<svg {...s(size)}><path d="M4 12 20 4l-6 16-3-7-7-1Z" /></svg>);
export const CheckIcon = ({ size }: P) => (<svg {...s(size)}><path d="M5 12.5 10 17l9-10" /></svg>);
export const PenIcon = ({ size }: P) => (<svg {...s(size)}><path d="M4 20l4-1 11-11-3-3L5 16l-1 4Z" /><path d="m14 7 3 3" /></svg>);
export const PinIcon = ({ size }: P) => (<svg {...s(size)}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>);
export const WhatsAppIcon = ({ size = 22 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path fillRule="evenodd" d="M12 2.4a9.6 9.6 0 0 0-8.3 14.4L2.4 21.6l4.9-1.3A9.6 9.6 0 1 0 12 2.4Zm0 1.8a7.8 7.8 0 1 1-4 14.5l-.3-.2-2.9.8.8-2.8-.2-.3A7.8 7.8 0 0 1 12 4.2Z" />
    <path d="M9.1 7.5c-.2-.4-.4-.4-.6-.4H8c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.2-.7-.7-1.2-1.5-1.4-1.7-.1-.3 0-.4.1-.5l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2Z" />
  </svg>
);
export const TelegramIcon = ({ size = 22 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M21.4 4.3 3 11.4c-1 .4-1 1.3-.1 1.6l4.7 1.5 1.8 5.4c.2.7.7.8 1.2.4l2.6-2.1 4.9 3.6c.7.5 1.4.2 1.6-.7l3.1-14.9c.3-1.3-.5-1.9-1.4-1.6Zm-3.6 3.6-8.4 7.6-.3 3.4-1.4-4.5 9.8-6.8c.4-.3.7.1.3.3Z" />
  </svg>
);
