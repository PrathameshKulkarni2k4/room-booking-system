/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f1f1fd",
          100: "#e3e2fb",
          200: "#c8c6f7",
          300: "#a6a3ef",
          400: "#8a87e8",
          500: "#7472E0",
          600: "#5e5ccd",
          700: "#4a48a8",
          800: "#3a3982",
          900: "#2c2b61",
        },
        canvas: "#f8f9fc",
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.06), 0 8px 24px rgba(16,24,40,0.08)",
      },
    },
  },
  plugins: [],
};
