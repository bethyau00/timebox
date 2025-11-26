// utils.js
// This merges Tailwind classes and prevents conflicts

import { clsx } from "clsx"; // Import clsx - helps combine class names
import { twMerge } from "tailwind-merge"; // Import twMerge - merges Tailwind classes properly

// This function combines multiple class names and handles Tailwind conflicts
// Example: cn("text-red-500", "text-blue-500") → "text-blue-500" (last one wins)
export function cn(...inputs) {
  return twMerge(clsx(inputs)); // Combine and merge the class names
}