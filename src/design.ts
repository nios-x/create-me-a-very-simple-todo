/**
 * The design schema for this site, written by rwaft from the build plan.
 * Its colours and fonts are also Tailwind tokens in src/index.css: style with
 * those utilities (bg-primary, text-muted-foreground, font-heading) rather than
 * reading the raw values here.
 */
export const site = {
	"name": "Plain List",
	"tagline": "Unstyled, brutally functional task checklist in raw semantic HTML",
	"kind": "tool",
	"layout": "bare",
	"pages": [
		{
			"name": "Checklist",
			"path": "/"
		}
	],
	"design": {
		"mood": "raw barebones browser default unstyled",
		"mode": "light",
		"palette": {
			"background": "#ffffff",
			"foreground": "#000000",
			"card": "#ffffff",
			"cardForeground": "#000000",
			"primary": "#0000ee",
			"primaryForeground": "#ffffff",
			"secondary": "#f0f0f0",
			"secondaryForeground": "#000000",
			"muted": "#767676",
			"mutedForeground": "#000000",
			"accent": "#551a8b",
			"accentForeground": "#ffffff",
			"border": "#000000",
			"ring": "#0000ee"
		},
		"fonts": {
			"heading": "IBM Plex Sans",
			"body": "IBM Plex Sans"
		},
		"radius": "none"
	},
	"photoCredit": false
} as const
