import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const inputBase =
  "w-full px-3 py-2 border border-theme-border bg-theme-elevated text-theme-text";

const inputFocus =
  "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent";

const buttonBase =
  "px-4 py-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

export const inputStyles = `${inputBase} ${inputFocus}`;

export const selectTriggerStyles = `${inputBase} ${inputFocus} text-left flex items-center justify-between`;

export const buttonPrimary = `${buttonBase} bg-primary-500 text-white hover:bg-primary-600`;

export const buttonSecondary = `${buttonBase} border border-theme-border text-theme-text hover:bg-theme-elevated`;

export const modalOverlay =
  "fixed inset-0 z-50 flex items-center justify-center";

export const modalBackdrop = "absolute inset-0 bg-black/50";

export const modalHeader =
  "flex items-center justify-between p-4 border-b border-theme-border";

export const modalTitle = "text-lg font-semibold text-theme-text";

export const errorAlert =
  "bg-red-900/30 border border-red-500/30 p-3 text-red-400 text-sm";

export const labelStyles =
  "block text-sm font-medium text-theme-text-muted mb-1";

export const dropdownMenu =
  "absolute z-10 mt-1 w-full bg-theme-surface border border-theme-border shadow-lg max-h-60 overflow-auto";

export const dropdownItem =
  "w-full px-3 py-2 text-left hover:bg-theme-elevated text-theme-text";

export const skeleton = "animate-pulse bg-theme-elevated rounded";

const badgeBase =
  "inline-flex items-center px-2 py-0.5 text-xs font-medium border";
export const badge = `${badgeBase} bg-theme-elevated text-theme-text-muted border-theme-border`;
export const badgeRounded = `${badge} rounded`;
export const badgePrimary = `${badgeBase} bg-primary-900/30 text-primary-300 border-primary-500/30`;
export const badgePrimaryHover = `${badgePrimary} hover:bg-primary-900/50 hover:border-primary-500/50 transition-colors`;

export const badgeSupervisor = `${badgeBase} bg-purple-900/30 text-purple-300 border-purple-500/30`;
export const badgeAdmin = `${badgeBase} bg-amber-900/30 text-amber-300 border-amber-500/30`;
export const badgeEmployee = `${badgePrimary}`;

export const pillBase =
  "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium";
export const pillSupervisor = `${pillBase} bg-purple-900/30 text-purple-300 border border-purple-500/30`;
export const pillAdmin = `${pillBase} bg-amber-900/30 text-amber-300 border border-amber-500/30`;
export const pillEmployee = `${pillBase} bg-primary-900/30 text-primary-300 border border-primary-500/30`;

export const iconContainer =
  "flex items-center justify-center rounded flex-shrink-0";
export const iconContainerSm = `${iconContainer} w-7 h-7 sm:w-8 sm:h-8 bg-theme-elevated transition-colors`;
export const iconContainerHover = `${iconContainerSm} group-hover:bg-primary-900/30`;

export const dropdownItemButton =
  "w-full flex items-center gap-2 px-4 py-2.5 text-sm text-theme-text hover:bg-theme-elevated transition-colors";

export const cardBase = "bg-theme-surface border border-theme-border";
export const cardHover = `${cardBase} hover:border-primary-500/50 hover:shadow-lg transition-all`;
export const cardInteractive = `${cardHover} hover:scale-[1.02] duration-300`;

export const tableHeader =
  "text-left px-4 py-3 text-xs font-semibold text-theme-text-muted uppercase tracking-wider";
export const tableHeaderSortable = `${tableHeader} cursor-pointer hover:bg-theme-surface/50 transition-colors`;

export const widgetContainer =
  "bg-theme-surface border border-theme-border overflow-hidden flex flex-col";
export const widgetHeader =
  "px-6 py-4 border-b border-theme-border flex items-center justify-between";
export const widgetFooter =
  "px-6 py-3 bg-theme-elevated border-t border-theme-border mt-auto";

export const pageHeader =
  "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8";
export const pageTitle = "text-2xl font-bold text-theme-text";
export const pageSubtitle = "text-theme-text-muted mt-1";

export const sectionContainer = `${cardBase} p-4 sm:p-6`;
export const sectionHeader =
  "px-6 py-4 border-b border-theme-border flex items-center justify-between";

export const iconBox =
  "w-10 h-10 bg-theme-elevated flex items-center justify-center flex-shrink-0";
export const iconBoxLg =
  "w-12 h-12 bg-theme-elevated flex items-center justify-center flex-shrink-0";

const alertBase = "p-4 flex items-start gap-3 text-sm";
export const alertInfo = `${alertBase} bg-blue-900/30 border border-blue-500/30 text-blue-300`;
export const alertWarning = `${alertBase} bg-yellow-900/30 border border-yellow-500/30 text-yellow-300`;
export const alertSuccess = `${alertBase} bg-green-900/30 border border-green-500/30 text-green-300`;
export const alertError = `${alertBase} bg-red-900/30 border border-red-500/30 text-red-400`;

export const emptyState = "text-center py-12 text-theme-text-muted";
export const emptyStateCompact = "text-center py-8 text-theme-text-muted";
