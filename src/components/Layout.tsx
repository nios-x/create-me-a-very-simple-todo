import type { ReactNode } from "react"
import { site } from "../design"

/** No chrome: the page owns the whole screen. */
export default function Layout({ children }: { children: ReactNode }) {
	return (
		<main className="min-h-dvh bg-background text-foreground">
			{children}
			{site.photoCredit && (
				<p className="pointer-events-none fixed bottom-2 right-3 text-[11px] text-muted-foreground">
					Photos from <a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="pointer-events-auto underline underline-offset-2">Pexels</a>
				</p>
			)}
		</main>
	)
}
