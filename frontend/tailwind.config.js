/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#FFFFFF",
        surface: "#FFFFFF",
        ink: "#0B0B0B",
        muted: "#6B6F66",
        border: "#E7E8E2",
        // Design palette: olive primary, sage panels, lime pill, sand accent
        brand: {
          50: "#F3F6EA",
          100: "#E0EAC6",
          300: "#8E9C78",
          500: "#5E7A1A",
          700: "#485C11",
          900: "#2C3A0A",
        },
        sage: "#8E9C78",
        lime: "#E0EAC6",
        sand: "#C9B898",
        risk: {
          low: "#5E7A1A",
          medium: "#DB9A2C",
          high: "#C3452E",
        },
        mango: "#F2A65A",
      },
      fontFamily: {
        display: ["Newsreader", "EB Garamond", "Georgia", "serif"],
        sans: ["DM Sans", "system-ui", "sans-serif"],
        mono: ["Roboto Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,30,5,0.05), 0 1px 1px rgba(20,30,5,0.03)",
        pop: "0 12px 32px rgba(20,30,5,0.10)",
      },
      borderRadius: {
        xl: "16px",
        "2xl": "24px",
        "3xl": "32px",
      },
    },
  },
  plugins: [],
};
