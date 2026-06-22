"use client";

import { useToast } from "@/components/ui/ToastProvider";

export function NewsletterForm() {
  const toast = useToast();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        toast("Subscrição confirmada! Bem-vindo ao Padel4um.");
        (e.target as HTMLFormElement).reset();
      }}
    >
      <input type="email" required placeholder="O teu email" aria-label="Email" />
      <button className="btn btn--dark" type="submit">
        Subscrever
      </button>
    </form>
  );
}
