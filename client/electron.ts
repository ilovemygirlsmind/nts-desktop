// defined in app/preload.js
interface Electron {
	/** "darwin" on a Mac, "win32" on Windows. */
	platform: string
	once(name: string, callback: (evt: Event, ...args: any[]) => void): void
	addListener(
		name: string,
		callback: (evt: Event, ...args: any[]) => void,
	): () => void
	removeAllListeners(name: string): void
	send(name: string, ...args: any[]): void
	invoke(name: string, ...args: any[]): Promise<any>
	pathForFile(file: File): string
}

// @ts-expect-error
export const electron = window.electron as Electron

export const isWindows = electron.platform === "win32"
