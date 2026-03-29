import type { ComponentProps } from "react";
import { Toaster as SonnerToaster } from "sonner";

type ToasterProps = ComponentProps<typeof SonnerToaster>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <SonnerToaster
      theme="light"
      position="top-right"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast border border-line/70 bg-surface text-primary-text shadow-floating",
          description: "text-muted-text",
          actionButton: "bg-primary text-inverse",
          cancelButton: "bg-surface-muted text-primary-text",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
