//#region src/games/boostball/engine/game/binds.ts
var KICKS = typeof location !== "undefined" && new URLSearchParams(location.search).get("kicks") === "1";
var HAS_FANTASY = typeof FANTASY !== "undefined" && FANTASY;
[...!HAS_FANTASY ? [] : KICKS ? [{
	title: "Kicks and block (Fantasy mode, in the air)",
	actions: [
		"kickUp",
		"kickDown",
		"kickLeft",
		"kickRight",
		"block"
	]
}] : [{
	title: "Block (Fantasy mode, in the air)",
	actions: ["block"]
}]];
var defaultBinds = () => ({
	keys: {
		forward: ["KeyW", "ArrowUp"],
		reverse: ["KeyS", "ArrowDown"],
		steerLeft: ["KeyA"],
		steerRight: ["KeyD"],
		pitchUp: ["KeyS"],
		pitchDown: ["KeyW"],
		jump: ["KeyK", "Mouse2"],
		boost: ["Mouse0", "KeyJ"],
		powerslide: ["ShiftLeft"],
		airRoll: ["ShiftLeft"],
		airRollLeft: ["KeyQ"],
		airRollRight: ["KeyE"],
		kickUp: ["KeyR"],
		kickDown: ["KeyF"],
		kickLeft: ["KeyZ"],
		kickRight: ["KeyX"],
		block: ["KeyV"],
		ballCam: ["Space"],
		rearView: ["Mouse1", "KeyC"],
		lookLeft: ["ArrowLeft"],
		lookRight: ["ArrowRight"],
		scoreboard: ["Tab"],
		reset: ["Backspace", "Digit3"],
		fpFront: ["Digit1"],
		fpCar: ["Digit2"],
		fpPop: ["Digit4"],
		fpShot: ["Digit5"],
		qc1: ["Digit1"],
		qc2: ["Digit2"],
		qc3: ["Digit3"],
		qc4: ["Digit4"],
		chat: ["KeyT"],
		teamChat: ["KeyY"]
	},
	pad: {
		forward: [7],
		reverse: [6],
		steerLeft: [],
		steerRight: [],
		pitchUp: [],
		pitchDown: [],
		jump: [0],
		boost: [1],
		powerslide: [2],
		airRoll: [6],
		airRollLeft: [4],
		airRollRight: [5],
		kickUp: [12],
		kickDown: [13],
		kickLeft: [14],
		kickRight: [15],
		block: [2],
		ballCam: [3],
		rearView: [11],
		lookLeft: [],
		lookRight: [],
		scoreboard: [10],
		reset: [14, 8],
		fpFront: [13],
		fpCar: [12],
		fpPop: [15],
		fpShot: [],
		qc1: [12],
		qc2: [14],
		qc3: [15],
		qc4: [13],
		chat: [],
		teamChat: []
	}
});
var PAD_RESERVED = /* @__PURE__ */ new Set([9]);
var KEY_RESERVED = /* @__PURE__ */ new Set(["Escape"]);
function mergeBinds(raw) {
	const d = defaultBinds();
	const o = raw;
	if (!o || typeof o !== "object") return d;
	for (const a of Object.keys(d.keys)) {
		const k = o.keys?.[a];
		if (Array.isArray(k) && k.every((x) => typeof x === "string")) d.keys[a] = k.slice(0, 2);
		const p = o.pad?.[a];
		if (Array.isArray(p) && p.every((x) => Number.isInteger(x))) d.pad[a] = p.slice(0, 2);
		if (a === "scoreboard" && Array.isArray(p) && p.length === 1 && p[0] === 8) d.pad[a] = [10];
	}
	return d;
}
var KEY_NAMES = {
	Space: "Space",
	ShiftLeft: "L Shift",
	ShiftRight: "R Shift",
	ControlLeft: "L Ctrl",
	ControlRight: "R Ctrl",
	AltLeft: "L Alt",
	AltRight: "R Alt",
	Tab: "Tab",
	Backspace: "Backspace",
	Enter: "Enter",
	CapsLock: "Caps",
	Backquote: "`",
	Minus: "-",
	Equal: "=",
	BracketLeft: "[",
	BracketRight: "]",
	Backslash: "\\",
	Semicolon: ";",
	Quote: "'",
	Comma: ",",
	Period: ".",
	Slash: "/",
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→",
	Delete: "Del",
	Insert: "Ins",
	Home: "Home",
	End: "End",
	PageUp: "PgUp",
	PageDown: "PgDn",
	Mouse0: "Left mouse",
	Mouse1: "Middle mouse",
	Mouse2: "Right mouse",
	Mouse3: "Mouse 4",
	Mouse4: "Mouse 5"
};
function keyName(code) {
	if (KEY_NAMES[code]) return KEY_NAMES[code];
	if (code.startsWith("Key")) return code.slice(3);
	if (code.startsWith("Digit")) return code.slice(5);
	if (code.startsWith("Numpad")) return "Num " + code.slice(6);
	return code;
}
//#endregion
export { defaultBinds as a, PAD_RESERVED as i, KEY_RESERVED as n, keyName as o, KICKS as r, mergeBinds as s, HAS_FANTASY as t };
