import React from 'react';

function Icon({ children, size = 24, strokeWidth = 1.8, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{children}</svg>;
}
const make = (children) => (props) => <Icon {...props}>{children}</Icon>;

export const Activity = make(<><path d="M3 12h4l3-8 4 16 3-8h4" /></>);
export const ArrowDownLeft = make(<><path d="M17 7 7 17M7 8v9h9" /></>);
export const ArrowLeft = make(<><path d="m14 18-6-6 6-6M8 12h12" /></>);
export const ArrowRight = make(<><path d="M5 12h14m-6-6 6 6-6 6" /></>);
export const ArrowUpRight = make(<><path d="M7 17 17 7M8 7h9v9" /></>);
export const BadgeCheck = make(<><path d="M12 3 15 4l3.5-.2.7 3.4 2.2 2.7-1.8 3 0 3.5-3.4.9L14 20l-3-1.7-3.5.1-.8-3.4L4.5 12l1.8-3 0-3.5 3.4-.8L12 3Z"/><path d="m9 12 2 2 4-4"/></>);
export const Bell = make(<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>);
export const Boxes = make(<><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4.5 7.5 7.5 4 7.5-4M12 12v8.5"/><path d="m8 5.2 8 4.4"/></>);
export const Building2 = make(<><path d="M4 21V5l8-3v19M4 21h16M12 8h8v13M7 7h2m-2 4h2m-2 4h2m7-3h1m-1 4h1"/></>);
export const Check = make(<><path d="m5 12 4 4L19 6" /></>);
export const CheckCheck = make(<><path d="m2 12 4 4 8-8M10 12l4 4 8-8" /></>);
export const ChevronDown = make(<><path d="m6 9 6 6 6-6" /></>);
export const ChevronLeft = make(<><path d="m15 18-6-6 6-6" /></>);
export const ChevronRight = make(<><path d="m9 18 6-6-6-6" /></>);
export const CircleHelp = make(<><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.6 1.4c-.9 1.1-2.2 1.3-2.2 3M12 17h.01"/></>);
export const Clock3 = make(<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>);
export const Command = make(<><path d="M9 7V5a2 2 0 1 0-2 2h10a2 2 0 1 0-2-2v14a2 2 0 1 0 2-2H7a2 2 0 1 0 2 2V7Z"/></>);
export const FileText = make(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/></>);
export const Eye = make(<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>);
export const EyeOff = make(<><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3.3 4.3M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.4 0 2.6-.4 3.7-.9"/></>);
export const Filter = make(<><path d="M4 6h16M7 12h10m-7 6h4"/></>);
export const Gauge = make(<><path d="M4.9 19a9 9 0 1 1 14.2 0M12 13l4-4M12 17h.01"/><path d="M5 17h.01M19 17h.01"/></>);
export const Inbox = make(<><path d="M4 4h16l2 11v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4L4 4Z"/><path d="M2 15h5l2 3h6l2-3h5"/></>);
export const LayoutDashboard = make(<><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></>);
export const LogOut = make(<><path d="M10 17l5-5-5-5m5 5H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>);
export const Menu = make(<><path d="M4 6h16M4 12h16M4 18h16"/></>);
export const MoreHorizontal = make(<><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>);
export const Package = make(<><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></>);
export const Plus = make(<><path d="M12 5v14m-7-7h14"/></>);
export const Search = make(<><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>);
export const Send = make(<><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/></>);
export const Settings2 = make(<><path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></>);
export const ShieldCheck = make(<><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>);
export const Sparkles = make(<><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14ZM5 3l.7 1.3L7 5l-1.3.7L5 7l-.7-1.3L3 5l1.3-.7L5 3Z"/></>);
export const Tags = make(<><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-7.2-7.2A2 2 0 0 1 2.8 12V4a2 2 0 0 1 2-2h8a2 2 0 0 1 1.4.6l6.4 8a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1"/></>);
export const Trash2 = make(<><path d="M3 6h18m-2 0-1 14H6L5 6m3 0V4h8v2m-7 4v7m4-7v7"/></>);
export const Users = make(<><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7.8a4 4 0 0 1 0 7.6m6 10v-2a4 4 0 0 0-3-3.9"/></>);
export const X = make(<><path d="m18 6-12 12M6 6l12 12"/></>);
export const XCircle = make(<><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6m0-6 6 6"/></>);
