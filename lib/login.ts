/** How logging in went. */
export type LoginResult =
	/** Logged in. Null when it couldn't tell if the account sees live tracks. */
	{ ok: true; supporter: boolean | null } | { ok: false; reason: LoginProblem }

export type LoginProblem =
	/** NTS doesn't know this email and password. */
	| "rejected"
	| "offline"
	/** Too many tries: NTS wants you to wait. */
	| "wait"
	/** This build of the app has no Firebase config. */
	| "unavailable"
	| "unknown"

/** The pages the login screen links to. */
export const loginLinks = {
	password: "https://www.nts.live/forgot-password",
	supporters: "https://www.nts.live/supporters",
}
