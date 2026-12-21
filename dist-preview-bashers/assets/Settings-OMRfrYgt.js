import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import "./useSetting-BROqE9cY.js";
//#region src/teacher/settings.css
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
//#endregion
//#region src/teacher/Settings.tsx
/**
* The shared setting controls for every teacher page (docs/TEACHER-VIEW-PLAN.md, section 5), so every switch looks and behaves the
* same: it shows its state, saves the moment it changes, says "Saved ✓" for 2 seconds, and if the save fails it goes back and
* says why. Only DangerAction is red, because red means "can't undo"; every other control here is reversible and never is.
*
* Each control is given the loaded value (null while loading) and a save function; useSetting() does the loading.
*/
var import_jsx_runtime = require_jsx_runtime();
var SAVED_MS = 2e3;
var SAVED_LONG_MS = 3e3;
var settingErrorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
/** The one-line status every control shows: Saving…, Saved ✓ (gone after 2 s), or what went wrong. */
function useStatus(loadFailed, savedText) {
	const [status, setStatus] = (0, import_react.useState)(null);
	const timer = (0, import_react.useRef)(void 0);
	(0, import_react.useEffect)(() => () => clearTimeout(timer.current), []);
	const set = (next) => {
		clearTimeout(timer.current);
		setStatus(next);
		if (next?.kind === "saved") timer.current = setTimeout(() => setStatus(null), savedText ? SAVED_LONG_MS : SAVED_MS);
	};
	return {
		status: status ?? (loadFailed ? {
			kind: "error",
			text: "We couldn’t load this setting."
		} : null),
		saving: () => set({
			kind: "saving",
			text: "Saving…"
		}),
		saved: () => set({
			kind: "saved",
			text: savedText ?? "Saved ✓"
		}),
		failed: (error) => set({
			kind: "error",
			text: settingErrorText(error)
		}),
		say: (text) => set({
			kind: "error",
			text
		})
	};
}
/** A value shown at once (optimistic), put back if the save fails. Follows `value` when it is reloaded. */
function useSaving(value, loadFailed, savedText) {
	const [shown, setShown] = (0, import_react.useState)(value);
	const busy = (0, import_react.useRef)(false);
	const status = useStatus(loadFailed, savedText);
	(0, import_react.useEffect)(() => setShown(value), [value]);
	async function change(next, save, onSaved) {
		if (busy.current || shown === null) return;
		const before = shown;
		busy.current = true;
		setShown(next);
		status.saving();
		try {
			await save(next);
			status.saved();
			onSaved?.(next);
		} catch (error) {
			setShown(before);
			status.failed(error);
		} finally {
			busy.current = false;
		}
	}
	return {
		shown,
		change,
		...status
	};
}
/** Longer than this, a string `about` shows its first sentence and a More button for the rest. */
var ABOUT_SHORT = 140;
/** The text behind a "?": short ones and elements as they are; a long string shows its first sentence, then More. */
function AboutText({ about }) {
	const [more, setMore] = (0, import_react.useState)(false);
	if (typeof about !== "string" || about.length <= ABOUT_SHORT) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: about });
	const end = about.search(/[.!?](\s|$)/);
	if (end < 0 || end + 1 >= about.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: about });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		about.slice(0, end + 1),
		" ",
		more ? about.slice(end + 1).trim() : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "setting__more",
			onClick: () => setMore(true),
			children: "More"
		})
	] });
}
/** The label row: the name and, if there is one, the "?" that opens the about line. */
function Label({ id, label, about, aboutId, open, onToggle, hidden = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "setting__name",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			id,
			className: hidden ? "setting__label sr-only" : "setting__label",
			children: label
		}), about && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "setting__about-button",
			"aria-expanded": open,
			"aria-controls": aboutId,
			"aria-label": `About ${label}`,
			onClick: onToggle,
			children: "?"
		})]
	});
}
function Shell({ className, label, about, detail, status, compact = false, changed, children }) {
	const id = (0, import_react.useId)();
	const [open, setOpen] = (0, import_react.useState)(false);
	const labelId = `${id}-label`;
	const aboutId = `${id}-about`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `setting ${className}${compact ? " setting--compact" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				id: labelId,
				label,
				about,
				aboutId,
				open,
				onToggle: () => setOpen((o) => !o),
				hidden: compact
			}),
			children({
				label: labelId,
				about: about && open ? aboutId : void 0
			}),
			detail && !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "setting__detail",
				children: detail
			}),
			about && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				id: aboutId,
				className: "setting__about",
				hidden: !open,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AboutText, { about })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `setting__status${status?.kind === "error" ? " setting__status--error" : ""}`,
				role: "status",
				children: status?.text
			}),
			changed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "setting__changed",
				children: changed
			})
		]
	});
}
/** A real on/off switch. */
function SettingToggle({ label, about, value, loadFailed = false, compact, savedText, changed, save, onSaved }) {
	const s = useSaving(value, loadFailed, savedText);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		className: "setting--toggle",
		label,
		about,
		status: s.status,
		compact,
		changed,
		children: (ids) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			role: "switch",
			className: "setting-switch",
			"aria-checked": s.shown ?? false,
			"aria-labelledby": ids.label,
			"aria-describedby": ids.about,
			disabled: s.shown === null,
			onClick: () => s.shown !== null && void s.change(!s.shown, save, onSaved),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "setting-switch__track",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "setting-switch__knob" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "setting-switch__state",
				"aria-hidden": "true",
				children: s.shown === null ? "…" : s.shown ? "On" : "Off"
			})]
		})
	});
}
/**
* A segmented control of 2–4 choices. Arrow keys move between them and Space or Enter picks one, so moving along never saves
* a choice the teacher didn't mean.
*/
function SettingChoice({ label, about, options, value, loadFailed = false, compact, savedText, changed, save, onSaved }) {
	const s = useSaving(value, loadFailed, savedText);
	const buttons = (0, import_react.useRef)([]);
	const [focusAt, setFocusAt] = (0, import_react.useState)(null);
	const picked = options.findIndex((o) => o.value === s.shown);
	const tabStop = focusAt ?? Math.max(picked, 0);
	function onKeyDown(e, i) {
		const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
		const to = e.key === "Home" ? 0 : e.key === "End" ? options.length - 1 : step ? (i + step + options.length) % options.length : null;
		if (to === null) return;
		e.preventDefault();
		setFocusAt(to);
		buttons.current[to]?.focus();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		className: "setting--choice",
		label,
		about,
		status: s.status,
		compact,
		changed,
		detail: picked >= 0 ? options[picked].detail : void 0,
		children: (ids) => s.shown === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "setting__loading",
			"aria-hidden": "true",
			children: "…"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "setting-choice",
			role: "radiogroup",
			"aria-labelledby": ids.label,
			"aria-describedby": ids.about,
			children: options.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				ref: (el) => {
					buttons.current[i] = el;
				},
				type: "button",
				role: "radio",
				"aria-checked": s.shown === o.value,
				tabIndex: i === tabStop ? 0 : -1,
				className: "setting-choice__option",
				onKeyDown: (e) => onKeyDown(e, i),
				onFocus: () => setFocusAt(i),
				onClick: () => o.value !== s.shown && void s.change(o.value, save, onSaved),
				children: o.label
			}, o.value))
		})
	});
}
/** Multi-select chips (topics, tables). At least `min` (1) must stay ticked: unticking the last one is refused, with a word. */
function SettingChips({ label, about, options, value, min = 1, loadFailed = false, save, onSaved }) {
	const s = useSaving(value, loadFailed);
	const id = (0, import_react.useId)();
	const [open, setOpen] = (0, import_react.useState)(false);
	function flip(v) {
		if (!s.shown) return;
		const on = s.shown.includes(v);
		if (on && s.shown.length <= min) return s.say(min === 1 ? "Leave at least one ticked." : `Leave at least ${min} ticked.`);
		const next = options.map((o) => o.value).filter((x) => x === v ? !on : s.shown.includes(x));
		s.change(next, (n) => save([...n]), onSaved && ((n) => onSaved([...n])));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "setting setting--chips",
		"aria-labelledby": `${id}-label`,
		"aria-describedby": about && open ? `${id}-about` : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				id: `${id}-label`,
				label,
				about,
				aboutId: `${id}-about`,
				open,
				onToggle: () => setOpen((o) => !o)
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "choice-group__chips",
				children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "chip",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: s.shown?.includes(o.value) ?? false,
						disabled: !s.shown,
						onChange: () => flip(o.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: o.label })]
				}, String(o.value)))
			}),
			about && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				id: `${id}-about`,
				className: "setting__about",
				hidden: !open,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AboutText, { about })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `setting__status${s.status?.kind === "error" ? " setting__status--error" : ""}`,
				role: "status",
				children: s.status?.text
			})
		]
	});
}
/**
* A typed field that saves on Enter or when the teacher moves away (no Save button). Escape puts back the saved value. `check`
* turns the typed text into a value, or returns a sentence saying what's wrong.
*/
function SettingField({ label, about, value, loadFailed = false, save, onSaved, check, show, input, suffix }) {
	const [saved, setSaved] = (0, import_react.useState)(value);
	const [typed, setTyped] = (0, import_react.useState)(value === null ? "" : show(value));
	const busy = (0, import_react.useRef)(false);
	const status = useStatus(loadFailed);
	(0, import_react.useEffect)(() => {
		setSaved(value);
		setTyped(value === null ? "" : show(value));
	}, [value]);
	async function commit() {
		if (busy.current || saved === null) return;
		const checked = check(typed.trim());
		if ("wrong" in checked) {
			setTyped(show(saved));
			return status.say(checked.wrong);
		}
		const next = checked.ok;
		if (next === saved) return setTyped(show(saved));
		busy.current = true;
		status.saving();
		try {
			await save(next);
			setSaved(next);
			setTyped(show(next));
			status.saved();
			onSaved?.(next);
		} catch (error) {
			setTyped(show(saved));
			status.failed(error);
		} finally {
			busy.current = false;
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		className: "setting--field",
		label,
		about,
		status: status.status,
		children: (ids) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "setting-field",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				...input,
				className: "setting-field__input",
				"aria-labelledby": ids.label,
				"aria-describedby": ids.about,
				value: typed,
				disabled: saved === null,
				onChange: (e) => setTyped(e.target.value),
				onBlur: () => void commit(),
				onKeyDown: (e) => {
					if (e.key === "Enter") {
						e.preventDefault();
						commit();
					} else if (e.key === "Escape" && saved !== null) setTyped(show(saved));
				}
			}), suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "setting-field__suffix",
				children: suffix
			})]
		})
	});
}
/** A whole number, saved on Enter or blur. Out of range is refused with a word and the old number comes back. */
function SettingNumber({ min, max, suffix, ...rest }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingField, {
		...rest,
		suffix,
		input: {
			type: "number",
			inputMode: "numeric",
			min,
			max,
			step: 1
		},
		show: String,
		check: (t) => {
			const n = Number(t);
			return t !== "" && Number.isInteger(n) && n >= min && n <= max ? { ok: n } : { wrong: `Pick a whole number from ${min} to ${max}.` };
		}
	});
}
/** A date (YYYY-MM-DD), saved on Enter or blur. */
function SettingDate({ min, max, ...rest }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingField, {
		...rest,
		input: {
			type: "date",
			min,
			max
		},
		show: (d) => d,
		check: (t) => /^\d{4}-\d{2}-\d{2}$/.test(t) && (!min || t >= min) && (!max || t <= max) ? { ok: t } : { wrong: "Pick a date." }
	});
}
//#endregion
export { SettingToggle as a, SettingNumber as i, SettingChoice as n, SettingDate as r, SettingChips as t };
