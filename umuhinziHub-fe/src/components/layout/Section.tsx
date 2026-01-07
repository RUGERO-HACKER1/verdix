import React from "react";
import { Container } from "./Container";

type Props = {
  id?: string;
  className?: string;
  children: React.ReactNode;
  background?: "default" | "secondary";
};

export function Section({ id, className = "", children, background = "default" }: Props) {
  const bgClass = background === "secondary" ? "bg-secondary/20" : "";
  
  return (
    <section id={id} className={`scroll-mt-24 py-16 md:py-20 ${bgClass} ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}
