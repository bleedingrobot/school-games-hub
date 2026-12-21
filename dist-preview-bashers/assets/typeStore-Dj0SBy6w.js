//#region node_modules/@babylonjs/core/Misc/typeStore.js
/** @internal */
var RegisteredTypes = {};
/**
* @internal
*/
function RegisterClass(className, type) {
	RegisteredTypes[className] = type;
}
/**
* @internal
*/
function GetClass(fqdn) {
	return RegisteredTypes[fqdn];
}
//#endregion
export { RegisterClass as n, GetClass as t };
