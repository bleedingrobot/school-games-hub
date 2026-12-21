//#region node_modules/@babylonjs/core/Misc/domManagement.js
/**
* Checks if the window object exists
* @returns true if the window object exists
*/
function IsWindowObjectExist() {
	return typeof window !== "undefined";
}
/**
* Checks if the navigator object exists
* @returns true if the navigator object exists
*/
function IsNavigatorAvailable() {
	return typeof navigator !== "undefined";
}
/**
* Check if the document object exists
* @returns true if the document object exists
*/
function IsDocumentAvailable() {
	return typeof document !== "undefined";
}
/**
* Extracts text content from a DOM element hierarchy
* @param element defines the root element
* @returns a string
*/
function GetDOMTextContent(element) {
	let result = "";
	let child = element.firstChild;
	while (child) {
		if (child.nodeType === 3) result += child.textContent;
		child = child.nextSibling;
	}
	return result;
}
//#endregion
export { IsWindowObjectExist as i, IsDocumentAvailable as n, IsNavigatorAvailable as r, GetDOMTextContent as t };
