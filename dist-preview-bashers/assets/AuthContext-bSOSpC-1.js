import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import "./supabase-DvvZNEBB.js";
import "./profile-Cd519782.js";
//#region src/data/legacy.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
require_jsx_runtime();
var AuthContext = (0, import_react.createContext)(null);
function useAuth() {
	const auth = (0, import_react.useContext)(AuthContext);
	if (!auth) throw new Error("useAuth must be used inside AuthProvider");
	return auth;
}
//#endregion
export { useAuth as n, AuthContext as t };
