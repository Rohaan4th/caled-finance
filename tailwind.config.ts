import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'caled-green': {
          50: '#f0f9f0',
          100: '#dcf2dc',
          200: '#bce5bc',
          300: '#8fd28f',
          400: '#5db75d',
          500: '#3d9c3d',
          600: '#2e7e2e',
          700: '#276427',
          800: '#225022',
          900: '#1e421e',
        }
      },
    },
  },
  plugins: [],
}
export default config