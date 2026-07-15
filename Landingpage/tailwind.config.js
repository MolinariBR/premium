/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      borderRadius: {
        icon: "12px",
        card: "16px",
        panel: "28px",
      },
      height: {
        btn: "44px",
        "btn-sm": "40px",
        "btn-lg": "48px",
      },
    },
  },
  plugins: [],
}