/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        matte: {
          950: '#171717', // ChatGPT deepest dark (sidebar/page background)
          900: '#212121', // ChatGPT main container surface
          850: '#262626', // ChatGPT subtle elevated surface
          800: '#2f2f2f', // ChatGPT card / prompt bubble background
          750: '#383838', // ChatGPT border / secondary hover
          700: '#424242', // ChatGPT hover state
          600: '#565656',
          500: '#8e8e8e', // ChatGPT muted metadata
          400: '#b4b4b4', // ChatGPT secondary text
          300: '#d1d1d1',
          200: '#e3e3e3',
          100: '#f3f3f3', // ChatGPT crisp primary text
        },
        chatgpt: {
          teal: '#10a37f', // Signature ChatGPT green
          tealHover: '#0e8b6d',
          dark: '#171717',
          card: '#212121',
          bubble: '#2f2f2f',
          border: '#383838',
          text: '#ececec',
          muted: '#8e8e8e',
        },
        accent: {
          blue: '#3b82f6',
          indigo: '#6366f1',
          emerald: '#10a37f',
          amber: '#eab308',
          rose: '#ef4444',
        }
      },
      fontFamily: {
        sans: ['Söhne', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'monospace']
      }
    },
  },
  plugins: [],
}
