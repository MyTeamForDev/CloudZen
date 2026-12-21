/** Ported from the inline `tailwind.config` the Play CDN used in wwwroot/index.html. */
module.exports = {
  content: [
    './App.razor',
    './{Features,Layout,Pages,Common}/**/*.{razor,cs}',
    './wwwroot/**/*.{html,js}',
    './content/**/*.{md,json}',
  ],
    theme: {
        extend: {
            colors: {
                // custome palette
                "teal-cyan-aqua": {
                    50: "#DAF6F9",  // Very light cyan
                    100: "#B8EFF4", // Light cyan
                    200: "#89D6DC", // Medium cyan
                    300: "#78BCC2", // Teal
                    400: "#659FA5", // Darker teal
                    500: "#538488", // Teal-gray
                    600: "#40676B", // Dark teal-gray
                    700: "#2F4E51", // Very dark teal
                    800: "#1F3638", // Almost black teal
                    900: "#0F1E1F", // Nearly black
                    950: "#081314"  // Almost pure black
                },
                // Ember orange — overrides Tailwind default so every orange-* utility follows the brand
                orange: {
                    50: "#FFF3EC",
                    100: "#FFE3D2",
                    200: "#FFC7A6",
                    300: "#F9A47A",
                    400: "#F0642A",  // primary CTA
                    500: "#E25A1F",  // hover
                    600: "#C24A15",
                    700: "#9A3A10",
                },
                // CloudZen brand colors custome pallete
                'cloudzen-teal': '#61C2C8',
                'cloudzen-teal-hover': '#74b7bb',
                'cloudzen-teal-light': '#76cbd2',
                'cloudzen-blue': '#1b6ec2',
                'cloudzen-blue-dark': '#1861ac',
                'cloudzen-blue-focus': '#258cfb',
                'cloudzen-steel': {
                    DEFAULT: '#2c194d',
                    hover: '#4a3270',
                },
            },
            fontFamily: {
                'ibm-plex': ['IBM Plex Sans', 'Arial', 'Helvetica', 'sans-serif'],
                'helvetica': ['Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
            },
            keyframes: {
                'fade-up': {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'none' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                'scale-in': {
                    '0%': { opacity: '0', transform: 'scale(0.94)' },
                    '100%': { opacity: '1', transform: 'none' },
                },
            },
            animation: {
                'fade-up': 'fade-up 0.7s cubic-bezier(0.16,1,0.3,1) forwards',
                'fade-in': 'fade-in 0.6s ease-out forwards',
                'scale-in': 'scale-in 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
            },
        }
    }
};
