import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        carbon: "#07090d",
        graphite: "#11151d",
        fog: "#d7dde8",
        ember: "#ffb86b",
        signal: "#7cf7d4",
        violet: "#b7a6ff",
        ink: "#0b0d12",
      },
      boxShadow: {
        command: "0 28px 90px rgba(0, 0, 0, 0.5)",
        insetLine: "inset 0 1px 0 rgba(255,255,255,0.08)",
      },
      fontFamily: {
        sans: [
          "Aptos",
          "Satoshi",
          "Avenir Next",
          "Segoe UI",
          "Helvetica Neue",
          "sans-serif",
        ],
        mono: [
          "SFMono-Regular",
          "Cascadia Code",
          "Roboto Mono",
          "Menlo",
          "monospace",
        ],
      },
      backgroundImage: {
        "radial-signal":
          "linear-gradient(135deg, rgba(124,247,212,0.12) 0%, transparent 26%), linear-gradient(230deg, rgba(255,184,107,0.12) 0%, transparent 32%), linear-gradient(135deg, #07090d 0%, #0d1018 48%, #090a0f 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
