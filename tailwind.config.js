/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./src/**/*.{html,js}"],
  theme: {
    extend: {
      colors: {
        // L'Argo brand palette — earthy, warm, rooted
        olive:    '#6B7645',
        terracotta: '#C4673A',
        cream:    '#F5F0E8',
        bark:     '#3D2B1F',
        stone:    '#9C9080',
        sage:     '#A3B18A',
        wine:     '#722F37',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans:  ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
