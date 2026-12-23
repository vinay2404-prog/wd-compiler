import { toast } from "sonner";

export const handleError = (error: unknown) => {
  const err = error as {
    data?: { message?: string };
    error?: string;
    message?: string;
    status?: number | string;
  };

  const message =
    err?.data?.message ||
    err?.error ||
    err?.message ||
    "Something went wrong. If the server was sleeping, please try again in a few seconds.";

  console.error("API Error:", error);
  toast.error("Error: " + message);
};
