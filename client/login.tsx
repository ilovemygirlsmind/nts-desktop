import classnames from "classnames"
import {
	type FormEvent,
	type KeyboardEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react"

import type { LoginProblem, LoginResult, loginLinks } from "~/lib/login"

import { electron } from "./electron"
import { useEvent } from "./lib/use-event"

import css from "./login.module.css"

type LoginProps = {
	show: boolean
	onClose: () => void
}

type State =
	| { step: "form"; problem?: LoginProblem }
	| { step: "busy" }
	| { step: "done"; supporter: boolean | null }

const problems: Record<LoginProblem, string> = {
	rejected: "NTS doesn't know this email and password.",
	offline: "Can't reach NTS. Check your connection and try again.",
	wait: "Too many tries. Wait a few minutes, then try again.",
	unavailable: "This copy of the app was built without live tracklists.",
	unknown: "Something went wrong. Try again in a moment.",
}

export function Login(props: LoginProps) {
	const { show, onClose } = props
	const [state, setState] = useState<State>({ step: "form" })
	const root = useRef<HTMLDivElement | null>(null)
	const form = useRef<HTMLFormElement | null>(null)
	const email = useRef<HTMLInputElement | null>(null)

	useEffect(
		function () {
			// Out of reach of the tab key while it's hidden.
			root.current?.toggleAttribute("inert", !show)
			if (show) {
				setState({ step: "form" })
				email.current?.focus()
			}
		},
		[show],
	)

	// The window also closes on the way to a password manager or a link: keep a
	// login that was started, but don't let an untouched one stay in the way.
	useEvent(
		"close",
		function () {
			const started =
				form.current &&
				[...new FormData(form.current).values()].some((value) => value !== "")
			if (state.step === "done" || !(started || state.step === "busy")) {
				onClose()
			}
		},
		[state, onClose],
	)

	const handleSubmit = useCallback(async function (evt: FormEvent<HTMLFormElement>) {
		evt.preventDefault()
		const target = evt.currentTarget
		const data = new FormData(target)
		const email = data.get("email")?.toString().trim()
		const password = data.get("password")?.toString()
		if (!email || !password) {
			return
		}

		setState({ step: "busy" })
		try {
			const result: LoginResult = await electron.invoke("login-credentials", {
				email,
				password,
			})
			if (result.ok) {
				target.reset()
				setState({ step: "done", supporter: result.supporter })
			} else {
				setState({ step: "form", problem: result.reason })
			}
		} catch (err) {
			console.error(err)
			setState({ step: "form", problem: "unknown" })
		}
	}, [])

	function handleKeyDown(evt: KeyboardEvent) {
		if (evt.key === "Escape") {
			evt.stopPropagation()
			onClose()
		}
	}

	const busy = state.step === "busy"
	const done = state.step === "done"

	return (
		<div
			className={classnames(css.login, show && css.show)}
			ref={root}
			onKeyDown={handleKeyDown}
		>
			<button type="button" className={css.back} onClick={onClose}>
				Back
			</button>

			{done && (
				<div>
					<h1>You're logged in</h1>
					{state.supporter === false ? (
						<p>
							NTS only shares song names and live tracklists with Supporters, and
							this account doesn't have access. Everything else works.
						</p>
					) : (
						<p>
							{state.supporter
								? "Song names and live tracklists for NTS 1 and 2 are on."
								: "Song names and live tracklists will show up if you're an NTS Supporter."}
						</p>
					)}
					<button type="button" className={css.submit} onClick={onClose}>
						Start listening
					</button>
					{state.supporter === false && (
						<div className={css.links}>
							<LinkButton to="supporters">Become a Supporter</LinkButton>
						</div>
					)}
				</div>
			)}

			<form ref={form} onSubmit={handleSubmit} hidden={done}>
				<h1>Log in to NTS</h1>
				<p
					className={classnames(state.step === "form" && state.problem && css.error)}
				>
					{state.step === "form" && state.problem
						? problems[state.problem]
						: "For NTS Supporters: see song names and live tracklists. You can listen without logging in."}
				</p>
				<input
					ref={email}
					name="email"
					type="email"
					required
					disabled={busy}
					placeholder="NTS account email"
					aria-label="NTS account email"
				/>
				<input
					type="password"
					name="password"
					required
					disabled={busy}
					placeholder="Password"
					aria-label="Password"
				/>
				<button type="submit" className={css.submit} disabled={busy}>
					{busy ? "Logging in..." : "Log in"}
				</button>
				<div className={css.links}>
					<LinkButton to="password">Forgot your password?</LinkButton>
					<LinkButton to="supporters">Become a Supporter</LinkButton>
				</div>
			</form>
		</div>
	)
}

/** Opens one of NTS's pages in the browser. */
function LinkButton(props: { to: keyof typeof loginLinks; children: string }) {
	return (
		<button type="button" onClick={() => electron.send("login-link", props.to)}>
			{props.children}
		</button>
	)
}
