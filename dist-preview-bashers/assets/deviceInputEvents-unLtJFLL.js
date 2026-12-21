//#region node_modules/@babylonjs/core/Events/deviceInputEvents.js
/**
* Event Types
*/
var DeviceInputEventType;
(function(DeviceInputEventType) {
	/** PointerMove */
	DeviceInputEventType[DeviceInputEventType["PointerMove"] = 0] = "PointerMove";
	/** PointerDown */
	DeviceInputEventType[DeviceInputEventType["PointerDown"] = 1] = "PointerDown";
	/** PointerUp */
	DeviceInputEventType[DeviceInputEventType["PointerUp"] = 2] = "PointerUp";
})(DeviceInputEventType || (DeviceInputEventType = {}));
/**
* Constants used for Events
*/
var EventConstants = class {};
/**
* Pixel delta for Wheel Events (Default)
*/
EventConstants.DOM_DELTA_PIXEL = 0;
/**
* Line delta for Wheel Events
*/
EventConstants.DOM_DELTA_LINE = 1;
/**
* Page delta for Wheel Events
*/
EventConstants.DOM_DELTA_PAGE = 2;
//#endregion
export { EventConstants as t };
