import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        plum: "#362417",
        lavender: "#EAD8C7",
        cream: "#FDF8EF",
        gold: "#B28A4E",
      },
    },
  },
  plugins: [],
};

export default config;
