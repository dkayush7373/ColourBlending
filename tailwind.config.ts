import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: token("surface"),
        card: token("card"),
        strong: token("strong"),
        ink: token("ink"),
        "ink-soft": token("ink-soft"),
        accent: token("accent"),
        "accent-soft": token("accent-soft"),
        success: token("success"),
        warn: token("warn"),
        danger: token("danger"),
      },
      fontFamily: { sans: ["var(--inter)", "sans-serif"] },
      fontSize: {
        display: "36px",
        h1: "30px",
        h2: "24px",
        body: "16px",
        caption: "12px",
      },
      borderRadius: { chip: "20px" },
      boxShadow: {
        soft: "0 10px 30px -12px rgb(0 0 0/.18)",
        pressed: "inset 0 3px 6px rgb(0 0 0/.15)",
      },
      transitionDuration: { micro: "120ms", standard: "220ms" },
      transitionTimingFunction: { standard: "cubic-bezier(.2,.8,.2,1)" },
    },
  },
} satisfies Config;
