import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				// Three families, loaded once in index.html.
				display: ['Fraunces', 'Georgia', 'serif'],
				sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
				hand: ['Caveat', 'cursive'],
			},
			fontSize: {
				// Keepsake type scale (about 1.25 ratio from a 16px body)
				'display': ['clamp(2.25rem, 1.6rem + 2.6vw, 3.5rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
				'title': ['clamp(1.75rem, 1.4rem + 1.4vw, 2.25rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
				'heading': ['1.375rem', { lineHeight: '1.25' }],
				'eyebrow': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.14em' }],
			},
			colors: {
				// Keepsake-book palette (see src/index.css for values and contrast ratios)
				paper: 'hsl(var(--paper) / <alpha-value>)',
				vellum: 'hsl(var(--vellum) / <alpha-value>)',
				ink: {
					DEFAULT: 'hsl(var(--ink) / <alpha-value>)',
					soft: 'hsl(var(--ink-soft) / <alpha-value>)'
				},
				rule: 'hsl(var(--rule) / <alpha-value>)',
				oxblood: {
					DEFAULT: 'hsl(var(--oxblood) / <alpha-value>)',
					tint: 'hsl(var(--oxblood-tint) / <alpha-value>)'
				},
				sage: {
					DEFAULT: 'hsl(var(--sage) / <alpha-value>)',
					deep: 'hsl(var(--sage-deep) / <alpha-value>)'
				},
				brass: 'hsl(var(--brass) / <alpha-value>)',

				// Semantic aliases (shadcn names) pointing at the palette above
				border: 'hsl(var(--border) / <alpha-value>)',
				input: 'hsl(var(--input) / <alpha-value>)',
				ring: 'hsl(var(--ring) / <alpha-value>)',
				background: 'hsl(var(--background) / <alpha-value>)',
				foreground: 'hsl(var(--foreground) / <alpha-value>)',
				primary: {
					DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
					foreground: 'hsl(var(--primary-foreground) / <alpha-value>)'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary) / <alpha-value>)',
					foreground: 'hsl(var(--secondary-foreground) / <alpha-value>)'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive) / <alpha-value>)',
					foreground: 'hsl(var(--destructive-foreground) / <alpha-value>)'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted) / <alpha-value>)',
					foreground: 'hsl(var(--muted-foreground) / <alpha-value>)'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent) / <alpha-value>)',
					foreground: 'hsl(var(--accent-foreground) / <alpha-value>)'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover) / <alpha-value>)',
					foreground: 'hsl(var(--popover-foreground) / <alpha-value>)'
				},
				card: {
					DEFAULT: 'hsl(var(--card) / <alpha-value>)',
					foreground: 'hsl(var(--card-foreground) / <alpha-value>)'
				},
				success: {
					DEFAULT: 'hsl(var(--success) / <alpha-value>)',
					foreground: 'hsl(var(--success-foreground) / <alpha-value>)'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
