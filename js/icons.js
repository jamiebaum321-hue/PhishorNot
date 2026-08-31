/* ============================================================
   PHISH OR LEGIT — inline SVG icons and product logos.
   Two dialects: M = filled (Gmailer), F = stroked (Outlooker).
   Everything ships inline so the expo floor never waits on a CDN.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Material-style filled paths (24x24) ---------- */
  const M = {
    menu: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
    search: "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
    tune: "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z",
    help: "M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z",
    settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
    apps: "M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z",
    edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
    inbox: "M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z",
    star: "M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z",
    starFill: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    schedule: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
    send: "M2.01 21L23 12 2.01 3 2 10l15 2-15 2z",
    draft: "M6 2c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6H6zm7 7V3.5L18.5 9H13z",
    expandMore: "M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z",
    expandLess: "M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z",
    label: "M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z",
    add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
    refresh: "M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
    moreVert: "M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
    back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
    archive: "M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z",
    report: "M15.73 3H8.27L3 8.27v7.46L8.27 21h7.46L21 15.73V8.27L15.73 3zM12 17.3c-.72 0-1.3-.58-1.3-1.3 0-.72.58-1.3 1.3-1.3.72 0 1.3.58 1.3 1.3 0 .72-.58 1.3-1.3 1.3zm1-4.3h-2V7h2v6z",
    trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
    mail: "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z",
    reply: "M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z",
    forward: "M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z",
    tag: "M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z",
    people: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
    checkbox: "M19 5v14H5V5h14zm0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z",
    chevronLeft: "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z",
    chevronRight: "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
    close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    openInNew: "M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
    markUnread: "M20 6H10l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 2v.51l-8 4.99-8-4.99V8h.51L12 12.5 19.49 8H20z",
    warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
  };

  /* ---------- Fluent-style stroked icons (20x20, stroke 1.5) ---------- */
  const F = {
    waffle: '<circle cx="4" cy="4" r="1.6"/><circle cx="10" cy="4" r="1.6"/><circle cx="16" cy="4" r="1.6"/><circle cx="4" cy="10" r="1.6"/><circle cx="10" cy="10" r="1.6"/><circle cx="16" cy="10" r="1.6"/><circle cx="4" cy="16" r="1.6"/><circle cx="10" cy="16" r="1.6"/><circle cx="16" cy="16" r="1.6"/>',
    search: '<circle cx="8.5" cy="8.5" r="5.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12.8 12.8L17 17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    bell: '<path d="M10 3a5 5 0 0 1 5 5v3l1.4 2.6a.7.7 0 0 1-.62 1.03H4.22a.7.7 0 0 1-.62-1.03L5 11V8a5 5 0 0 1 5-5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.2 16.5a1.9 1.9 0 0 0 3.6 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    gear: '<circle cx="10" cy="10" r="2.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 2.8l.9 2 2.1-.6 1.3 1.8-1.5 1.6.8 2-1.5 1.7.2 2.2-2.1.6-.9 2-2.2-.2-1.4-1.7-2.1.3-.9-2 1.4-1.7-.7-2.1 1.6-1.5-.1-2.2 2.1-.5L10 2.8z" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".85"/>',
    help: '<circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 7.8c.2-1 1-1.7 2-1.7 1.16 0 2 .8 2 1.8 0 1.5-2 1.6-2 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="10" cy="13.7" r=".9" fill="currentColor"/>',
    video: '<rect x="2" y="5" width="10.5" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12.5 9l4.6-2.6v7.2L12.5 11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
    mailAdd: '<rect x="2" y="4" width="16" height="12.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2.5 6.5L10 11l7.5-4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    del: '<path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5 5.5l.9 10.6A1.5 1.5 0 0 0 7.4 17.5h5.2a1.5 1.5 0 0 0 1.5-1.4L15 5.5M8.2 8.5v6M11.8 8.5v6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    archive: '<rect x="3" y="3.5" width="14" height="3.6" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4.4 7.1v7.9a1.6 1.6 0 0 0 1.6 1.6h8a1.6 1.6 0 0 0 1.6-1.6V7.1M8 10.4h4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    shield: '<path d="M10 2.5l6.5 2.2v4.6c0 4-2.7 6.9-6.5 8.2-3.8-1.3-6.5-4.2-6.5-8.2V4.7L10 2.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 6.4v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="10" cy="12.7" r=".9" fill="currentColor"/>',
    sweep: '<path d="M12.5 2.8l1.8 1.8-4.4 4.4-1.8-1.8 4.4-4.4zM7.2 8.2L3 17l1 .9 8.7-4.3-5.5-5.4z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    folderArrow: '<path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h3.4l1.8 1.8H16a1.5 1.5 0 0 1 1.5 1.5v3.2M2.5 5.5v9A1.5 1.5 0 0 0 4 16h6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M13.5 14h5M16.2 11.7l2.3 2.3-2.3 2.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    reply: '<path d="M8 4.5L3 9l5 4.5M3.2 9h8.3a5 5 0 0 1 5 5v1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    replyAll: '<path d="M6.6 5.5L3 9l3.6 3.5M10.4 4.5L5.5 9l4.9 4.5M5.8 9h6.2a5 5 0 0 1 5 5v1.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    forward: '<path d="M12 4.5L17 9l-5 4.5M16.8 9H8.5a5 5 0 0 0-5 5v1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    flag: '<path d="M5 17.5V3.5M5 4h9.5l-2.4 3.5L14.5 11H5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    read: '<rect x="2.5" y="5" width="15" height="11" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3 6l7 5 7-5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    more: '<circle cx="4.5" cy="10" r="1.4" fill="currentColor"/><circle cx="10" cy="10" r="1.4" fill="currentColor"/><circle cx="15.5" cy="10" r="1.4" fill="currentColor"/>',
    folder: '<path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h3.4l1.8 1.8H16a1.5 1.5 0 0 1 1.5 1.5v7.2A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5v-9z" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    inbox: '<path d="M3.5 4h13l1 7.5v4A1.5 1.5 0 0 1 16 17H4a1.5 1.5 0 0 1-1.5-1.5v-4L3.5 4z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M2.7 11.5h4.1a3.2 3.2 0 0 0 6.4 0h4.1" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    junk: '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.2 5.2l9.6 9.6" stroke="currentColor" stroke-width="1.4"/>',
    sent: '<path d="M17.5 3L3 8.7l5.3 2.6 1.6 5.7 3-4.2 4.6-9.8z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8.3 11.3L17.5 3" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    note: '<path d="M4 3.5h12a.5.5 0 0 1 .5.5v9l-4 4H4a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12.5 17V13h4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    filter: '<path d="M3 5.5h14M5.5 10h9M8 14.5h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    chevDown: '<path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    back: '<path d="M11.5 4L5.5 10l6 6M6 10h9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    star: '<path d="M10 3l2 4.4 4.8.5-3.6 3.2 1 4.7L10 13.4l-4.2 2.4 1-4.7L3.2 7.9 8 7.4 10 3z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
    close: '<path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    send: '<path d="M17.5 3L3 8.7l5.3 2.6 1.6 5.7 3-4.2 4.6-9.8z" fill="currentColor" opacity=".9"/>',
  };

  function mi(name, size, cls) {
    return `<svg class="${cls || ""}" viewBox="0 0 24 24" width="${size || 20}" height="${size || 20}" fill="currentColor" aria-hidden="true"><path d="${M[name]}"/></svg>`;
  }
  function fi(name, size, cls) {
    return `<svg class="${cls || ""}" viewBox="0 0 20 20" width="${size || 20}" height="${size || 20}" fill="currentColor" aria-hidden="true">${F[name]}</svg>`;
  }

  /* ---------- Product logos ---------- */

  /* Gmailer: the four-color envelope M */
  function gmailerMark(h) {
    const w = Math.round((h || 24) * 1.333);
    return `<svg width="${w}" height="${h || 24}" viewBox="0 0 64 48" aria-hidden="true">
      <path fill="#4285F4" d="M4.36 48H14.5V23.36L0 12.5v31.14C0 46.05 1.95 48 4.36 48z"/>
      <path fill="#34A853" d="M49.5 48h10.14C62.05 48 64 46.05 64 43.64V12.5L49.5 23.36V48z"/>
      <path fill="#FBBC04" d="M0 12.5L14.5 23.36V9.75L6.98 4.11C3.62 1.59 0 3.98 0 8.18v4.32z"/>
      <path fill="#C5221F" d="M64 12.5L49.5 23.36V9.75l7.52-5.64C60.38 1.59 64 3.98 64 8.18v4.32z"/>
      <path fill="#EA4335" d="M14.5 9.75L32 22.86 49.5 9.75V23.36L32 36.5 14.5 23.36V9.75z"/>
    </svg>`;
  }
  function gmailerLogo(h) {
    return `<span class="logo-lockup" style="display:inline-flex;align-items:center;gap:8px">${gmailerMark(h || 26)}<span class="gm-wordmark" style="font-size:${Math.round((h || 26) * 0.85)}px">Gmailer</span></span>`;
  }

  /* Outlooker: blue tile with envelope bars + bold O */
  function outlookerMark(h) {
    const s = h || 24;
    return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="olg1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#35B2E8"/><stop offset="1" stop-color="#0F6CBD"/>
        </linearGradient>
        <linearGradient id="olg2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#116BBF"/><stop offset="1" stop-color="#0A4D8C"/>
        </linearGradient>
      </defs>
      <path fill="url(#olg1)" d="M14 4h26a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H14V4z"/>
      <path fill="#fff" opacity=".92" d="M18 12h22v6.2L29 25.4 18 18.2V12z"/>
      <path fill="#fff" opacity=".55" d="M18 20.4l11 7 11-7V34H18V20.4z"/>
      <rect x="4" y="10" width="24" height="28" rx="4" fill="url(#olg2)"/>
      <circle cx="16" cy="24" r="8.4" fill="none" stroke="#fff" stroke-width="4.6"/>
    </svg>`;
  }
  function outlookerLogo(h) {
    return `<span class="logo-lockup" style="display:inline-flex;align-items:center;gap:8px">${outlookerMark(h || 24)}<span class="ol-wordmark" style="font-size:${Math.round((h || 24) * 0.72)}px">Outlooker</span></span>`;
  }

  /* Phish or Legit: hook-through-envelope mark */
  function polMark(s, stroke) {
    return `<svg width="${s || 28}" height="${s || 28}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="4" y="10" width="40" height="30" rx="5" stroke="${stroke || "#6FD3C7"}" stroke-width="3"/>
      <path d="M5.5 13.5L24 27l18.5-13.5" stroke="${stroke || "#6FD3C7"}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M24 27v9.5a6 6 0 1 0 12 0v-1.8" stroke="#FF6B52" stroke-width="3" stroke-linecap="round"/>
      <path d="M33.4 36.2l2.6-1.7 2.6 1.7" stroke="#FF6B52" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  POL.icon = { m: mi, f: fi, gmailerMark, gmailerLogo, outlookerMark, outlookerLogo, polMark };
})();
