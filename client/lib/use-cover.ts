import { useEffect, useState } from "react"

import { electron } from "~/client/electron"

/** The song's cover, once it's found. Null without one, or when not wanted. */
export function useCover(artist: string, title: string, wanted: boolean) {
	const [cover, setCover] = useState<string | null>(null)

	useEffect(
		function () {
			setCover(null)
			if (!wanted) {
				return
			}
			let current = true
			electron.invoke("cover", { artist, title }).then((found: string | null) => {
				if (current) {
					setCover(found)
				}
			})
			return () => {
				current = false
			}
		},
		[artist, title, wanted],
	)

	return cover
}
