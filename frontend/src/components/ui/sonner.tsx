"use client";

import { useTheme } from "next-themes@0.4.6";
import { Toaster as Sonner, ToasterProps } from "sonner@2.0.3";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        style: {
          background: theme === 'dark' ? '#2d2420' : '#fef8f3',
          border: '2px solid',
          borderColor: theme === 'dark' ? '#3d342f' : '#e8d5c4',
          color: theme === 'dark' ? '#f8ede3' : '#3d2817',
          borderRadius: '1rem',
          padding: '1rem',
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
