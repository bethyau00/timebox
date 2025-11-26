// card.jsx
// Shadcn Card components
// Cards are containers with borders, padding, and shadow

import * as React from "react"; // Import React
import { cn } from "../../lib/utils"; // Import our class name helper

// Main Card component - the outer container
const Card = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    // Default Shadcn styling + any custom classes passed in
    className={cn(
      "rounded-xl border bg-card text-card-foreground shadow-sm",
      className
    )}
    {...props}
  />
));
Card.displayName = "Card"; // Name for React DevTools

// Card Header - the top section of the card (usually has title)
const CardHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    // Default padding and spacing
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader"; // Name for React DevTools

// Card Title - the main heading in the header
const CardTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    // Default font size and weight
    className={cn("text-lg font-semibold leading-none tracking-tight", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle"; // Name for React DevTools

// Card Description - subtitle or explanation text in the header
const CardDescription = React.forwardRef(({ className, ...props }, ref) => (
  <p
    ref={ref}
    // Smaller, muted text
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription"; // Name for React DevTools

// Card Content - the main body of the card
const CardContent = React.forwardRef(({ className, ...props }, ref) => (
  <div 
    ref={ref} 
    // Padding for content area
    className={cn("p-6 pt-0", className)} 
    {...props} 
  />
));
CardContent.displayName = "CardContent"; // Name for React DevTools

// Card Footer - bottom section of the card (for actions/buttons)
const CardFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    // Flex layout for buttons, with padding
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter"; // Name for React DevTools

// Export all card components so they can be used in other files
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
