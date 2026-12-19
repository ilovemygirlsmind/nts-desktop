import { type NativeImage, Tray, systemPreferences } from "electron"

/** The app's items in the menu bar. */
type Item = "logo" | "1" | "2" | "song" | "cover"

const PLACES = "MenuBarPlaces"
const isMac = process.platform === "darwin"

/** Where macOS keeps the place an item was dragged to. */
const placeKey = (number: number) => `NSStatusItem Preferred Position Item-${number}`

/**
 * Keeps menu bar items where they were dragged to, also when they come and go.
 *
 * macOS forgets an item's place when it's removed, like the cover's between two
 * songs. It also only knows items by number, the lowest one free, so an item can
 * end up with another's place. This keeps the places by name, and puts an item's
 * place back right before the item itself.
 */
class MenuBarPlaces {
	items = new Map<Item, { tray: Tray; number: number }>()
	/** The first time, macOS has the places by number, in the usual order. */
	firstTime: boolean | null = null

	add(name: Item, image: NativeImage): Tray {
		if (!isMac) {
			return new Tray(image)
		}
		this.firstTime ??= Object.keys(this.read()).length === 0
		this.save()
		const taken = [...this.items.values()].map((item) => item.number)
		let number = 0
		while (taken.includes(number)) {
			number++
		}
		const place = this.read()[name]
		if (place) {
			systemPreferences.setUserDefault(placeKey(number), "double", place)
		} else if (!this.firstTime) {
			// What's there was another item's.
			systemPreferences.removeUserDefault(placeKey(number))
		}
		const tray = new Tray(image)
		this.items.set(name, { tray, number })
		return tray
	}

	remove(name: Item, tray: Tray) {
		this.save()
		this.items.delete(name)
		tray.destroy()
	}

	/** Takes over the places of the items that are in the menu bar now. */
	save() {
		if (!isMac || this.items.size === 0) {
			return
		}
		const places = this.read()
		for (const [name, { number }] of this.items) {
			const place = systemPreferences.getUserDefault(placeKey(number), "double")
			if (place) {
				places[name] = place
			}
		}
		systemPreferences.setUserDefault(PLACES, "dictionary", places)
	}

	read(): Partial<Record<Item, number>> {
		return { ...systemPreferences.getUserDefault(PLACES, "dictionary") }
	}
}

export const menuBarPlaces = new MenuBarPlaces()
