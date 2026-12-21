import { t as Observable } from "./observable.pure-BWIYtjZV.js";
import { a as Vector2, i as TmpVectors, o as Vector3, t as Matrix } from "./math.vector.pure-DS8aX5Sb.js";
import { b as __esDecorate, h as serializeAsVector3, i as serialize, x as __runInitializers } from "./decorators-Dnd3Vmqw.js";
import { n as _MissingSideEffect } from "./devTools-CGEJIhrn.js";
import { t as SerializationHelper } from "./decorators.serialization-3k3vGl4R.js";
import { t as Logger } from "./logger-BcrUU1RW.js";
import { r as Tools } from "./tools.pure-BYA49613.js";
import { t as AbstractEngine } from "./abstractEngine.pure-BnoX2oRG.js";
import { t as PointerEventTypes } from "./pointerEvents-zh44lnSN.js";
import { t as KeyboardEventTypes } from "./keyboardEvents-krnh_uvT.js";
import { t as EventConstants } from "./deviceInputEvents-unLtJFLL.js";
import { c as Camera } from "./mesh.pure-C34y_Lqc.js";
import { y as TargetCamera } from "./start-CnEkkjqC.js";
//#region node_modules/@babylonjs/core/Cameras/cameraInputsManager.js
/**
* @ignore
* This is a list of all the different input types that are available in the application.
* Fo instance: ArcRotateCameraGamepadInput...
*/
var CameraInputTypes = {};
/**
* This represents the input manager used within a camera.
* It helps dealing with all the different kind of input attached to a camera.
* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
*/
var CameraInputsManager = class {
	/**
	* Instantiate a new Camera Input Manager.
	* @param camera Defines the camera the input manager belongs to
	*/
	constructor(camera) {
		/**
		* Defines the dom element the camera is collecting inputs from.
		* This is null if the controls have not been attached.
		*/
		this.attachedToElement = false;
		this.attached = {};
		this.camera = camera;
		this.checkInputs = () => {};
	}
	/**
	* Add an input method to a camera
	* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
	* @param input Camera input method
	*/
	add(input) {
		const type = input.getSimpleName();
		if (this.attached[type]) {
			Logger.Warn("camera input of type " + type + " already exists on camera");
			return;
		}
		this.attached[type] = input;
		input.camera = this.camera;
		if (input.checkInputs) this.checkInputs = this._addCheckInputs(input.checkInputs.bind(input));
		if (this.attachedToElement) input.attachControl(this.noPreventDefault);
	}
	/**
	* Remove a specific input method from a camera
	* example: camera.inputs.remove(camera.inputs.attached.mouse);
	* @param inputToRemove camera input method
	*/
	remove(inputToRemove) {
		for (const cam in this.attached) {
			const input = this.attached[cam];
			if (input === inputToRemove) {
				input.detachControl();
				input.camera = null;
				delete this.attached[cam];
				this.rebuildInputCheck();
				return;
			}
		}
	}
	/**
	* Remove a specific input type from a camera
	* example: camera.inputs.remove("ArcRotateCameraGamepadInput");
	* @param inputType the type of the input to remove
	*/
	removeByType(inputType) {
		for (const cam in this.attached) {
			const input = this.attached[cam];
			if (input.getClassName() === inputType) {
				input.detachControl();
				input.camera = null;
				delete this.attached[cam];
				this.rebuildInputCheck();
			}
		}
	}
	_addCheckInputs(fn) {
		const current = this.checkInputs;
		return () => {
			current();
			fn();
		};
	}
	/**
	* Attach the input controls to the currently attached dom element to listen the events from.
	* @param input Defines the input to attach
	*/
	attachInput(input) {
		if (this.attachedToElement) input.attachControl(this.noPreventDefault);
	}
	/**
	* Attach the current manager inputs controls to a specific dom element to listen the events from.
	* @param noPreventDefault Defines whether event caught by the controls should call preventdefault() (https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)
	*/
	attachElement(noPreventDefault = false) {
		if (this.attachedToElement) return;
		noPreventDefault = Camera.ForceAttachControlToAlwaysPreventDefault ? false : noPreventDefault;
		this.attachedToElement = true;
		this.noPreventDefault = noPreventDefault;
		for (const cam in this.attached) this.attached[cam].attachControl(noPreventDefault);
	}
	/**
	* Detach the current manager inputs controls from a specific dom element.
	* @param disconnect Defines whether the input should be removed from the current list of attached inputs
	*/
	detachElement(disconnect = false) {
		for (const cam in this.attached) {
			this.attached[cam].detachControl();
			if (disconnect) this.attached[cam].camera = null;
		}
		this.attachedToElement = false;
	}
	/**
	* Rebuild the dynamic inputCheck function from the current list of
	* defined inputs in the manager.
	*/
	rebuildInputCheck() {
		this.checkInputs = () => {};
		for (const cam in this.attached) {
			const input = this.attached[cam];
			if (input.checkInputs) this.checkInputs = this._addCheckInputs(input.checkInputs.bind(input));
		}
	}
	/**
	* Remove all attached input methods from a camera
	*/
	clear() {
		if (this.attachedToElement) this.detachElement(true);
		this.attached = {};
		this.attachedToElement = false;
		this.checkInputs = () => {};
	}
	/**
	* Serialize the current input manager attached to a camera.
	* This ensures than once parsed,
	* the input associated to the camera will be identical to the current ones
	* @param serializedCamera Defines the camera serialization JSON the input serialization should write to
	*/
	serialize(serializedCamera) {
		const inputs = {};
		for (const cam in this.attached) {
			const input = this.attached[cam];
			const res = SerializationHelper.Serialize(input);
			inputs[input.getClassName()] = res;
		}
		serializedCamera.inputsmgr = inputs;
	}
	/**
	* Parses an input manager serialized JSON to restore the previous list of inputs
	* and states associated to a camera.
	* @param parsedCamera Defines the JSON to parse
	*/
	parse(parsedCamera) {
		const parsedInputs = parsedCamera.inputsmgr;
		if (parsedInputs) {
			this.clear();
			for (const n in parsedInputs) {
				const construct = CameraInputTypes[n];
				if (construct) {
					const parsedinput = parsedInputs[n];
					const input = SerializationHelper.Parse(() => {
						return new construct();
					}, parsedinput, null);
					this.add(input);
				}
			}
		} else for (const n in this.attached) {
			const construct = CameraInputTypes[this.attached[n].getClassName()];
			if (construct) {
				const input = SerializationHelper.Parse(() => {
					return new construct();
				}, parsedCamera, null);
				this.remove(this.attached[n]);
				this.add(input);
			}
		}
	}
};
//#endregion
//#region node_modules/@babylonjs/core/Cameras/Inputs/freeCameraKeyboardMoveInput.js
/**
* Manage the keyboard inputs to control the movement of a free camera.
* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
*/
var FreeCameraKeyboardMoveInput = (() => {
	var _a;
	let _keysUp_decorators;
	let _keysUp_initializers = [];
	let _keysUp_extraInitializers = [];
	let _keysUpward_decorators;
	let _keysUpward_initializers = [];
	let _keysUpward_extraInitializers = [];
	let _keysDown_decorators;
	let _keysDown_initializers = [];
	let _keysDown_extraInitializers = [];
	let _keysDownward_decorators;
	let _keysDownward_initializers = [];
	let _keysDownward_extraInitializers = [];
	let _keysLeft_decorators;
	let _keysLeft_initializers = [];
	let _keysLeft_extraInitializers = [];
	let _keysRight_decorators;
	let _keysRight_initializers = [];
	let _keysRight_extraInitializers = [];
	let _rotationSpeed_decorators;
	let _rotationSpeed_initializers = [];
	let _rotationSpeed_extraInitializers = [];
	let _keysRotateLeft_decorators;
	let _keysRotateLeft_initializers = [];
	let _keysRotateLeft_extraInitializers = [];
	let _keysRotateRight_decorators;
	let _keysRotateRight_initializers = [];
	let _keysRotateRight_extraInitializers = [];
	let _keysRotateUp_decorators;
	let _keysRotateUp_initializers = [];
	let _keysRotateUp_extraInitializers = [];
	let _keysRotateDown_decorators;
	let _keysRotateDown_initializers = [];
	let _keysRotateDown_extraInitializers = [];
	return _a = class FreeCameraKeyboardMoveInput {
		constructor() {
			/**
			* Gets or Set the list of keyboard keys used to control the forward move of the camera.
			*/
			this.keysUp = __runInitializers(this, _keysUp_initializers, [38]);
			/**
			* Gets or Set the list of keyboard keys used to control the upward move of the camera.
			*/
			this.keysUpward = (__runInitializers(this, _keysUp_extraInitializers), __runInitializers(this, _keysUpward_initializers, [33]));
			/**
			* Gets or Set the list of keyboard keys used to control the backward move of the camera.
			*/
			this.keysDown = (__runInitializers(this, _keysUpward_extraInitializers), __runInitializers(this, _keysDown_initializers, [40]));
			/**
			* Gets or Set the list of keyboard keys used to control the downward move of the camera.
			*/
			this.keysDownward = (__runInitializers(this, _keysDown_extraInitializers), __runInitializers(this, _keysDownward_initializers, [34]));
			/**
			* Gets or Set the list of keyboard keys used to control the left strafe move of the camera.
			*/
			this.keysLeft = (__runInitializers(this, _keysDownward_extraInitializers), __runInitializers(this, _keysLeft_initializers, [37]));
			/**
			* Gets or Set the list of keyboard keys used to control the right strafe move of the camera.
			*/
			this.keysRight = (__runInitializers(this, _keysLeft_extraInitializers), __runInitializers(this, _keysRight_initializers, [39]));
			/**
			* Defines the pointer angular sensibility  along the X and Y axis or how fast is the camera rotating.
			*/
			this.rotationSpeed = (__runInitializers(this, _keysRight_extraInitializers), __runInitializers(this, _rotationSpeed_initializers, .5));
			/**
			* Gets or Set the list of keyboard keys used to control the left rotation move of the camera.
			*/
			this.keysRotateLeft = (__runInitializers(this, _rotationSpeed_extraInitializers), __runInitializers(this, _keysRotateLeft_initializers, []));
			/**
			* Gets or Set the list of keyboard keys used to control the right rotation move of the camera.
			*/
			this.keysRotateRight = (__runInitializers(this, _keysRotateLeft_extraInitializers), __runInitializers(this, _keysRotateRight_initializers, []));
			/**
			* Gets or Set the list of keyboard keys used to control the up rotation move of the camera.
			*/
			this.keysRotateUp = (__runInitializers(this, _keysRotateRight_extraInitializers), __runInitializers(this, _keysRotateUp_initializers, []));
			/**
			* Gets or Set the list of keyboard keys used to control the down rotation move of the camera.
			*/
			this.keysRotateDown = (__runInitializers(this, _keysRotateUp_extraInitializers), __runInitializers(this, _keysRotateDown_initializers, []));
			this._keys = (__runInitializers(this, _keysRotateDown_extraInitializers), new Array());
		}
		/**
		* Attach the input controls to a specific dom element to get the input from.
		* @param noPreventDefault Defines whether event caught by the controls should call preventdefault() (https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)
		*/
		attachControl(noPreventDefault) {
			noPreventDefault = Tools.BackCompatCameraNoPreventDefault(arguments);
			if (this._onCanvasBlurObserver) return;
			this._scene = this.camera.getScene();
			this._engine = this._scene.getEngine();
			this._onCanvasBlurObserver = this._engine.onCanvasBlurObservable.add(() => {
				this._keys.length = 0;
			});
			this._onKeyboardObserver = this._scene.onKeyboardObservable.add((info) => {
				const evt = info.event;
				if (!evt.metaKey) {
					if (info.type === KeyboardEventTypes.KEYDOWN) {
						if (this.keysUp.indexOf(evt.keyCode) !== -1 || this.keysDown.indexOf(evt.keyCode) !== -1 || this.keysLeft.indexOf(evt.keyCode) !== -1 || this.keysRight.indexOf(evt.keyCode) !== -1 || this.keysUpward.indexOf(evt.keyCode) !== -1 || this.keysDownward.indexOf(evt.keyCode) !== -1 || this.keysRotateLeft.indexOf(evt.keyCode) !== -1 || this.keysRotateRight.indexOf(evt.keyCode) !== -1 || this.keysRotateUp.indexOf(evt.keyCode) !== -1 || this.keysRotateDown.indexOf(evt.keyCode) !== -1) {
							if (this._keys.indexOf(evt.keyCode) === -1) this._keys.push(evt.keyCode);
							if (!noPreventDefault) evt.preventDefault();
						}
					} else if (this.keysUp.indexOf(evt.keyCode) !== -1 || this.keysDown.indexOf(evt.keyCode) !== -1 || this.keysLeft.indexOf(evt.keyCode) !== -1 || this.keysRight.indexOf(evt.keyCode) !== -1 || this.keysUpward.indexOf(evt.keyCode) !== -1 || this.keysDownward.indexOf(evt.keyCode) !== -1 || this.keysRotateLeft.indexOf(evt.keyCode) !== -1 || this.keysRotateRight.indexOf(evt.keyCode) !== -1 || this.keysRotateUp.indexOf(evt.keyCode) !== -1 || this.keysRotateDown.indexOf(evt.keyCode) !== -1) {
						const index = this._keys.indexOf(evt.keyCode);
						if (index >= 0) this._keys.splice(index, 1);
						if (!noPreventDefault) evt.preventDefault();
					}
				}
			});
		}
		/**
		* Detach the current controls from the specified dom element.
		*/
		detachControl() {
			if (this._scene) {
				if (this._onKeyboardObserver) this._scene.onKeyboardObservable.remove(this._onKeyboardObserver);
				if (this._onCanvasBlurObserver) this._engine.onCanvasBlurObservable.remove(this._onCanvasBlurObserver);
				this._onKeyboardObserver = null;
				this._onCanvasBlurObserver = null;
			}
			this._keys.length = 0;
		}
		/**
		* Update the current camera state depending on the inputs that have been used this frame.
		* This is a dynamically created lambda to avoid the performance penalty of looping for inputs in the render loop.
		*/
		checkInputs() {
			if (this._onKeyboardObserver) {
				const camera = this.camera;
				const input = camera.movement.input;
				const translateEntry = input.getEntry("keyboard", "translate");
				const rotateEntry = input.getEntry("keyboard", "rotate");
				const rotateGain = rotateEntry?.sensitivity ?? 1;
				const localDirection = camera._localDirection.copyFromFloats(0, 0, 0);
				for (let index = 0; index < this._keys.length; index++) {
					const keyCode = this._keys[index];
					if (this.keysLeft.indexOf(keyCode) !== -1) localDirection.x -= 1;
					else if (this.keysUp.indexOf(keyCode) !== -1) localDirection.z += 1;
					else if (this.keysRight.indexOf(keyCode) !== -1) localDirection.x += 1;
					else if (this.keysDown.indexOf(keyCode) !== -1) localDirection.z -= 1;
					else if (this.keysUpward.indexOf(keyCode) !== -1) localDirection.y += 1;
					else if (this.keysDownward.indexOf(keyCode) !== -1) localDirection.y -= 1;
					else if (this.keysRotateLeft.indexOf(keyCode) !== -1) {
						if (rotateEntry) camera.cameraRotation.y -= this._getLocalRotation() * rotateGain;
					} else if (this.keysRotateRight.indexOf(keyCode) !== -1) {
						if (rotateEntry) camera.cameraRotation.y += this._getLocalRotation() * rotateGain;
					} else if (this.keysRotateUp.indexOf(keyCode) !== -1) {
						if (rotateEntry) camera.cameraRotation.x -= this._getLocalRotation() * rotateGain;
					} else if (this.keysRotateDown.indexOf(keyCode) !== -1) {
						if (rotateEntry) camera.cameraRotation.x += this._getLocalRotation() * rotateGain;
					}
				}
				if (translateEntry && (localDirection.x !== 0 || localDirection.y !== 0 || localDirection.z !== 0)) {
					const speed = camera._computeLocalCameraSpeed() * (translateEntry.sensitivity ?? 1);
					localDirection.normalize().scaleInPlace(speed);
					if (camera.getScene().useRightHandedSystem) localDirection.z *= -1;
					camera.getViewMatrix().invertToRef(camera._cameraTransformMatrix);
					Vector3.TransformNormalToRef(localDirection, camera._cameraTransformMatrix, camera._transformedDirection);
					camera.cameraDirection.addInPlace(camera._transformedDirection);
				}
			}
		}
		/**
		* Gets the class name of the current input.
		* @returns the class name
		*/
		getClassName() {
			return "FreeCameraKeyboardMoveInput";
		}
		/** @internal */
		_onLostFocus() {
			this._keys.length = 0;
		}
		/**
		* Get the friendly name associated with the input class.
		* @returns the input friendly name
		*/
		getSimpleName() {
			return "keyboard";
		}
		_getLocalRotation() {
			const handednessMultiplier = this.camera._calculateHandednessMultiplier();
			return this.rotationSpeed * this._engine.getDeltaTime() / 1e3 * handednessMultiplier;
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
		_keysUp_decorators = [serialize()];
		_keysUpward_decorators = [serialize()];
		_keysDown_decorators = [serialize()];
		_keysDownward_decorators = [serialize()];
		_keysLeft_decorators = [serialize()];
		_keysRight_decorators = [serialize()];
		_rotationSpeed_decorators = [serialize()];
		_keysRotateLeft_decorators = [serialize()];
		_keysRotateRight_decorators = [serialize()];
		_keysRotateUp_decorators = [serialize()];
		_keysRotateDown_decorators = [serialize()];
		__esDecorate(null, null, _keysUp_decorators, {
			kind: "field",
			name: "keysUp",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysUp" in obj,
				get: (obj) => obj.keysUp,
				set: (obj, value) => {
					obj.keysUp = value;
				}
			},
			metadata: _metadata
		}, _keysUp_initializers, _keysUp_extraInitializers);
		__esDecorate(null, null, _keysUpward_decorators, {
			kind: "field",
			name: "keysUpward",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysUpward" in obj,
				get: (obj) => obj.keysUpward,
				set: (obj, value) => {
					obj.keysUpward = value;
				}
			},
			metadata: _metadata
		}, _keysUpward_initializers, _keysUpward_extraInitializers);
		__esDecorate(null, null, _keysDown_decorators, {
			kind: "field",
			name: "keysDown",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysDown" in obj,
				get: (obj) => obj.keysDown,
				set: (obj, value) => {
					obj.keysDown = value;
				}
			},
			metadata: _metadata
		}, _keysDown_initializers, _keysDown_extraInitializers);
		__esDecorate(null, null, _keysDownward_decorators, {
			kind: "field",
			name: "keysDownward",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysDownward" in obj,
				get: (obj) => obj.keysDownward,
				set: (obj, value) => {
					obj.keysDownward = value;
				}
			},
			metadata: _metadata
		}, _keysDownward_initializers, _keysDownward_extraInitializers);
		__esDecorate(null, null, _keysLeft_decorators, {
			kind: "field",
			name: "keysLeft",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysLeft" in obj,
				get: (obj) => obj.keysLeft,
				set: (obj, value) => {
					obj.keysLeft = value;
				}
			},
			metadata: _metadata
		}, _keysLeft_initializers, _keysLeft_extraInitializers);
		__esDecorate(null, null, _keysRight_decorators, {
			kind: "field",
			name: "keysRight",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysRight" in obj,
				get: (obj) => obj.keysRight,
				set: (obj, value) => {
					obj.keysRight = value;
				}
			},
			metadata: _metadata
		}, _keysRight_initializers, _keysRight_extraInitializers);
		__esDecorate(null, null, _rotationSpeed_decorators, {
			kind: "field",
			name: "rotationSpeed",
			static: false,
			private: false,
			access: {
				has: (obj) => "rotationSpeed" in obj,
				get: (obj) => obj.rotationSpeed,
				set: (obj, value) => {
					obj.rotationSpeed = value;
				}
			},
			metadata: _metadata
		}, _rotationSpeed_initializers, _rotationSpeed_extraInitializers);
		__esDecorate(null, null, _keysRotateLeft_decorators, {
			kind: "field",
			name: "keysRotateLeft",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysRotateLeft" in obj,
				get: (obj) => obj.keysRotateLeft,
				set: (obj, value) => {
					obj.keysRotateLeft = value;
				}
			},
			metadata: _metadata
		}, _keysRotateLeft_initializers, _keysRotateLeft_extraInitializers);
		__esDecorate(null, null, _keysRotateRight_decorators, {
			kind: "field",
			name: "keysRotateRight",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysRotateRight" in obj,
				get: (obj) => obj.keysRotateRight,
				set: (obj, value) => {
					obj.keysRotateRight = value;
				}
			},
			metadata: _metadata
		}, _keysRotateRight_initializers, _keysRotateRight_extraInitializers);
		__esDecorate(null, null, _keysRotateUp_decorators, {
			kind: "field",
			name: "keysRotateUp",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysRotateUp" in obj,
				get: (obj) => obj.keysRotateUp,
				set: (obj, value) => {
					obj.keysRotateUp = value;
				}
			},
			metadata: _metadata
		}, _keysRotateUp_initializers, _keysRotateUp_extraInitializers);
		__esDecorate(null, null, _keysRotateDown_decorators, {
			kind: "field",
			name: "keysRotateDown",
			static: false,
			private: false,
			access: {
				has: (obj) => "keysRotateDown" in obj,
				get: (obj) => obj.keysRotateDown,
				set: (obj, value) => {
					obj.keysRotateDown = value;
				}
			},
			metadata: _metadata
		}, _keysRotateDown_initializers, _keysRotateDown_extraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
CameraInputTypes["FreeCameraKeyboardMoveInput"] = FreeCameraKeyboardMoveInput;
//#endregion
//#region node_modules/@babylonjs/core/Cameras/Inputs/freeCameraMouseInput.js
/**
* Manage the mouse inputs to control the movement of a free camera.
* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
*/
var FreeCameraMouseInput = (() => {
	var _a;
	let _buttons_decorators;
	let _buttons_initializers = [];
	let _buttons_extraInitializers = [];
	let _angularSensibility_decorators;
	let _angularSensibility_initializers = [];
	let _angularSensibility_extraInitializers = [];
	return _a = class FreeCameraMouseInput {
		/**
		* Applies a pointer-drag delta as camera rotation, but only if the camera's configurable
		* input map resolves the current pointer interaction to "rotate". The map is consulted with
		* the currently active mouse button so consumers can remap or disable pointer-driven rotation.
		* The applied scale comes from the resolved entry's `sensitivity`/`sensitivityX`/`sensitivityY`,
		* falling back to the legacy `angularSensibility` for backward compatibility. The rotation is
		* still written to `camera.cameraRotation` (not the movement accumulators) so existing code that
		* reads `cameraRotation` immediately after a pointer event keeps working.
		* @param offsetX Horizontal pointer delta (already handedness-adjusted).
		* @param offsetY Vertical pointer delta (already handedness-adjusted).
		*/
		_applyPointerRotation(offsetX, offsetY) {
			this._pointerConditions.button = this._currentActiveButton;
			const entry = this.camera.movement.input.resolveInteraction("pointer", this._pointerConditions);
			if (!entry || entry.interaction !== "rotate") return;
			const sensitivityX = entry.sensitivityX ?? entry.sensitivity ?? 1 / this.angularSensibility;
			const sensitivityY = entry.sensitivityY ?? entry.sensitivity ?? 1 / this.angularSensibility;
			this.camera.cameraRotation.y += offsetX * sensitivityX;
			this.camera.cameraRotation.x += offsetY * sensitivityY;
		}
		/**
		* Manage the mouse inputs to control the movement of a free camera.
		* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
		* @param touchEnabled Defines if touch is enabled or not
		*/
		constructor(touchEnabled = true) {
			this.touchEnabled = touchEnabled;
			/**
			* Defines the buttons associated with the input to handle camera move.
			*/
			this.buttons = __runInitializers(this, _buttons_initializers, [
				0,
				1,
				2
			]);
			/**
			* Defines the pointer angular sensibility  along the X and Y axis or how fast is the camera rotating.
			*/
			this.angularSensibility = (__runInitializers(this, _buttons_extraInitializers), __runInitializers(this, _angularSensibility_initializers, 2e3));
			this._pointerInput = __runInitializers(this, _angularSensibility_extraInitializers);
			this._previousPosition = null;
			/**
			* Observable for when a pointer move event occurs containing the move offset
			*/
			this.onPointerMovedObservable = new Observable();
			/**
			* @internal
			* If the camera should be rotated automatically based on pointer movement
			*/
			this._allowCameraRotation = true;
			this._currentActiveButton = -1;
			this._activePointerId = -1;
			/** Reused conditions object for `resolveInteraction` to avoid per-move allocations. */
			this._pointerConditions = {};
		}
		/**
		* Attach the input controls to a specific dom element to get the input from.
		* @param noPreventDefault Defines whether event caught by the controls should call preventdefault() (https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)
		*/
		attachControl(noPreventDefault) {
			noPreventDefault = Tools.BackCompatCameraNoPreventDefault(arguments);
			const engine = this.camera.getEngine();
			const element = engine.getInputElement();
			if (!this._pointerInput) this._pointerInput = (p) => {
				const evt = p.event;
				const isTouch = evt.pointerType === "touch";
				if (!this.touchEnabled && isTouch) return;
				if (p.type !== PointerEventTypes.POINTERMOVE && this.buttons.indexOf(evt.button) === -1) return;
				const srcElement = evt.target;
				if (p.type === PointerEventTypes.POINTERDOWN) {
					if (isTouch && this._activePointerId !== -1 || !isTouch && this._currentActiveButton !== -1) return;
					this._activePointerId = evt.pointerId;
					try {
						srcElement?.setPointerCapture(evt.pointerId);
					} catch (e) {}
					if (this._currentActiveButton === -1) this._currentActiveButton = evt.button;
					this._previousPosition = {
						x: evt.clientX,
						y: evt.clientY
					};
					if (!noPreventDefault) {
						evt.preventDefault();
						if (element) element.focus();
					}
					if (engine.isPointerLock && this._onMouseMove) this._onMouseMove(p.event);
				} else if (p.type === PointerEventTypes.POINTERUP) {
					if (isTouch && this._activePointerId !== evt.pointerId || !isTouch && this._currentActiveButton !== evt.button) return;
					try {
						srcElement?.releasePointerCapture(evt.pointerId);
					} catch (e) {}
					this._currentActiveButton = -1;
					this._previousPosition = null;
					if (!noPreventDefault) evt.preventDefault();
					this._activePointerId = -1;
				} else if (p.type === PointerEventTypes.POINTERMOVE && (this._activePointerId === evt.pointerId || !isTouch)) {
					if (engine.isPointerLock && this._onMouseMove) this._onMouseMove(p.event);
					else if (this._previousPosition) {
						const handednessMultiplier = this.camera._calculateHandednessMultiplier();
						const offsetX = (evt.clientX - this._previousPosition.x) * handednessMultiplier;
						const offsetY = (evt.clientY - this._previousPosition.y) * handednessMultiplier;
						if (this._allowCameraRotation) this._applyPointerRotation(offsetX, offsetY);
						this.onPointerMovedObservable.notifyObservers({
							offsetX,
							offsetY
						});
						this._previousPosition = {
							x: evt.clientX,
							y: evt.clientY
						};
						if (!noPreventDefault) evt.preventDefault();
					}
				}
			};
			this._onMouseMove = (evt) => {
				if (!engine.isPointerLock) return;
				const handednessMultiplier = this.camera._calculateHandednessMultiplier();
				this._applyPointerRotation(evt.movementX * handednessMultiplier, evt.movementY * handednessMultiplier);
				this._previousPosition = null;
				if (!noPreventDefault) evt.preventDefault();
			};
			this._observer = this.camera.getScene()._inputManager._addCameraPointerObserver(this._pointerInput, PointerEventTypes.POINTERDOWN | PointerEventTypes.POINTERUP | PointerEventTypes.POINTERMOVE);
			if (element) {
				this._contextMenuBind = (evt) => this.onContextMenu(evt);
				element.addEventListener("contextmenu", this._contextMenuBind, false);
			}
		}
		/**
		* Called on JS contextmenu event.
		* Override this method to provide functionality.
		* @param evt the context menu event
		*/
		onContextMenu(evt) {
			evt.preventDefault();
		}
		/**
		* Detach the current controls from the specified dom element.
		*/
		detachControl() {
			if (this._observer) {
				this.camera.getScene()._inputManager._removeCameraPointerObserver(this._observer);
				if (this._contextMenuBind) {
					const element = this.camera.getEngine().getInputElement();
					if (element) element.removeEventListener("contextmenu", this._contextMenuBind);
				}
				if (this.onPointerMovedObservable) this.onPointerMovedObservable.clear();
				this._observer = null;
				this._onMouseMove = null;
				this._previousPosition = null;
			}
			this._activePointerId = -1;
			this._currentActiveButton = -1;
		}
		/**
		* Gets the class name of the current input.
		* @returns the class name
		*/
		getClassName() {
			return "FreeCameraMouseInput";
		}
		/**
		* Get the friendly name associated with the input class.
		* @returns the input friendly name
		*/
		getSimpleName() {
			return "mouse";
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
		_buttons_decorators = [serialize()];
		_angularSensibility_decorators = [serialize()];
		__esDecorate(null, null, _buttons_decorators, {
			kind: "field",
			name: "buttons",
			static: false,
			private: false,
			access: {
				has: (obj) => "buttons" in obj,
				get: (obj) => obj.buttons,
				set: (obj, value) => {
					obj.buttons = value;
				}
			},
			metadata: _metadata
		}, _buttons_initializers, _buttons_extraInitializers);
		__esDecorate(null, null, _angularSensibility_decorators, {
			kind: "field",
			name: "angularSensibility",
			static: false,
			private: false,
			access: {
				has: (obj) => "angularSensibility" in obj,
				get: (obj) => obj.angularSensibility,
				set: (obj, value) => {
					obj.angularSensibility = value;
				}
			},
			metadata: _metadata
		}, _angularSensibility_initializers, _angularSensibility_extraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
CameraInputTypes["FreeCameraMouseInput"] = FreeCameraMouseInput;
//#endregion
//#region node_modules/@babylonjs/core/Cameras/Inputs/BaseCameraMouseWheelInput.js
/**
* Base class for mouse wheel input..
* See FollowCameraMouseWheelInput in src/Cameras/Inputs/freeCameraMouseWheelInput.ts
* for example usage.
*/
var BaseCameraMouseWheelInput = (() => {
	var _a;
	let _wheelPrecisionX_decorators;
	let _wheelPrecisionX_initializers = [];
	let _wheelPrecisionX_extraInitializers = [];
	let _wheelPrecisionY_decorators;
	let _wheelPrecisionY_initializers = [];
	let _wheelPrecisionY_extraInitializers = [];
	let _wheelPrecisionZ_decorators;
	let _wheelPrecisionZ_initializers = [];
	let _wheelPrecisionZ_extraInitializers = [];
	return _a = class BaseCameraMouseWheelInput {
		constructor() {
			/**
			* How fast is the camera moves in relation to X axis mouseWheel events.
			* Use negative value to reverse direction.
			*/
			this.wheelPrecisionX = __runInitializers(this, _wheelPrecisionX_initializers, 3);
			/**
			* How fast is the camera moves in relation to Y axis mouseWheel events.
			* Use negative value to reverse direction.
			*/
			this.wheelPrecisionY = (__runInitializers(this, _wheelPrecisionX_extraInitializers), __runInitializers(this, _wheelPrecisionY_initializers, 3));
			/**
			* How fast is the camera moves in relation to Z axis mouseWheel events.
			* Use negative value to reverse direction.
			*/
			this.wheelPrecisionZ = (__runInitializers(this, _wheelPrecisionY_extraInitializers), __runInitializers(this, _wheelPrecisionZ_initializers, 3));
			/**
			* Observable for when a mouse wheel move event occurs.
			*/
			this.onChangedObservable = (__runInitializers(this, _wheelPrecisionZ_extraInitializers), new Observable());
			/**
			* Incremental value of multiple mouse wheel movements of the X axis.
			* Should be zero-ed when read.
			*/
			this._wheelDeltaX = 0;
			/**
			* Incremental value of multiple mouse wheel movements of the Y axis.
			* Should be zero-ed when read.
			*/
			this._wheelDeltaY = 0;
			/**
			* Incremental value of multiple mouse wheel movements of the Z axis.
			* Should be zero-ed when read.
			*/
			this._wheelDeltaZ = 0;
			/**
			* Firefox uses a different scheme to report scroll distances to other
			* browsers. Rather than use complicated methods to calculate the exact
			* multiple we need to apply, let's just cheat and use a constant.
			* https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaMode
			* https://stackoverflow.com/questions/20110224/what-is-the-height-of-a-line-in-a-wheel-event-deltamode-dom-delta-line
			*/
			this._ffMultiplier = 12;
			/**
			* Different event attributes for wheel data fall into a few set ranges.
			* Some relevant but dated date here:
			* https://stackoverflow.com/questions/5527601/normalizing-mousewheel-speed-across-browsers
			*/
			this._normalize = 120;
		}
		/**
		* Attach the input controls to a specific dom element to get the input from.
		* @param noPreventDefault Defines whether event caught by the controls
		*   should call preventdefault().
		*   (https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)
		*/
		attachControl(noPreventDefault) {
			noPreventDefault = Tools.BackCompatCameraNoPreventDefault(arguments);
			this._wheel = (pointer) => {
				if (pointer.type !== PointerEventTypes.POINTERWHEEL) return;
				const event = pointer.event;
				const platformScale = event.deltaMode === EventConstants.DOM_DELTA_LINE ? this._ffMultiplier : 1;
				this._wheelDeltaX += this.wheelPrecisionX * platformScale * event.deltaX / this._normalize;
				this._wheelDeltaY -= this.wheelPrecisionY * platformScale * event.deltaY / this._normalize;
				this._wheelDeltaZ += this.wheelPrecisionZ * platformScale * event.deltaZ / this._normalize;
				if (event.preventDefault) {
					if (!noPreventDefault) event.preventDefault();
				}
			};
			this._observer = this.camera.getScene()._inputManager._addCameraPointerObserver(this._wheel, PointerEventTypes.POINTERWHEEL);
		}
		/**
		* Detach the current controls from the specified dom element.
		*/
		detachControl() {
			if (this._observer) {
				this.camera.getScene()._inputManager._removeCameraPointerObserver(this._observer);
				this._observer = null;
				this._wheel = null;
			}
			if (this.onChangedObservable) this.onChangedObservable.clear();
		}
		/**
		* Called for each rendered frame.
		*/
		checkInputs() {
			this.onChangedObservable.notifyObservers({
				wheelDeltaX: this._wheelDeltaX,
				wheelDeltaY: this._wheelDeltaY,
				wheelDeltaZ: this._wheelDeltaZ
			});
			this._wheelDeltaX = 0;
			this._wheelDeltaY = 0;
			this._wheelDeltaZ = 0;
		}
		/**
		* Gets the class name of the current input.
		* @returns the class name
		*/
		getClassName() {
			return "BaseCameraMouseWheelInput";
		}
		/**
		* Get the friendly name associated with the input class.
		* @returns the input friendly name
		*/
		getSimpleName() {
			return "mousewheel";
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
		_wheelPrecisionX_decorators = [serialize()];
		_wheelPrecisionY_decorators = [serialize()];
		_wheelPrecisionZ_decorators = [serialize()];
		__esDecorate(null, null, _wheelPrecisionX_decorators, {
			kind: "field",
			name: "wheelPrecisionX",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelPrecisionX" in obj,
				get: (obj) => obj.wheelPrecisionX,
				set: (obj, value) => {
					obj.wheelPrecisionX = value;
				}
			},
			metadata: _metadata
		}, _wheelPrecisionX_initializers, _wheelPrecisionX_extraInitializers);
		__esDecorate(null, null, _wheelPrecisionY_decorators, {
			kind: "field",
			name: "wheelPrecisionY",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelPrecisionY" in obj,
				get: (obj) => obj.wheelPrecisionY,
				set: (obj, value) => {
					obj.wheelPrecisionY = value;
				}
			},
			metadata: _metadata
		}, _wheelPrecisionY_initializers, _wheelPrecisionY_extraInitializers);
		__esDecorate(null, null, _wheelPrecisionZ_decorators, {
			kind: "field",
			name: "wheelPrecisionZ",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelPrecisionZ" in obj,
				get: (obj) => obj.wheelPrecisionZ,
				set: (obj, value) => {
					obj.wheelPrecisionZ = value;
				}
			},
			metadata: _metadata
		}, _wheelPrecisionZ_initializers, _wheelPrecisionZ_extraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
//#endregion
//#region node_modules/@babylonjs/core/Cameras/Inputs/freeCameraMouseWheelInput.js
var _CameraProperty;
(function(_CameraProperty) {
	_CameraProperty[_CameraProperty["MoveRelative"] = 0] = "MoveRelative";
	_CameraProperty[_CameraProperty["RotateRelative"] = 1] = "RotateRelative";
	_CameraProperty[_CameraProperty["MoveScene"] = 2] = "MoveScene";
})(_CameraProperty || (_CameraProperty = {}));
/**
* Manage the mouse wheel inputs to control a free camera.
* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
*/
var FreeCameraMouseWheelInput = (() => {
	var _a;
	let _classSuper = BaseCameraMouseWheelInput;
	let _instanceExtraInitializers = [];
	let _set_wheelXMoveRelative_decorators;
	let _set_wheelYMoveRelative_decorators;
	let _set_wheelZMoveRelative_decorators;
	let _set_wheelXRotateRelative_decorators;
	let _set_wheelYRotateRelative_decorators;
	let _set_wheelZRotateRelative_decorators;
	let _set_wheelXMoveScene_decorators;
	let _set_wheelYMoveScene_decorators;
	let _set_wheelZMoveScene_decorators;
	return _a = class FreeCameraMouseWheelInput extends _classSuper {
		constructor() {
			super(...arguments);
			/**
			* Defines the camera the input is attached to.
			*/
			this.camera = __runInitializers(this, _instanceExtraInitializers);
			this._moveRelative = Vector3.Zero();
			this._rotateRelative = Vector3.Zero();
			this._moveScene = Vector3.Zero();
			/**
			* These are set to the desired default behaviour.
			*/
			this._wheelXAction = _CameraProperty.MoveRelative;
			this._wheelXActionCoordinate = 0;
			this._wheelYAction = _CameraProperty.MoveRelative;
			this._wheelYActionCoordinate = 2;
			this._wheelZAction = null;
			this._wheelZActionCoordinate = null;
		}
		/**
		* Gets the class name of the current input.
		* @returns the class name
		*/
		getClassName() {
			return "FreeCameraMouseWheelInput";
		}
		/**
		* Set which movement axis (relative to camera's orientation) the mouse
		* wheel's X axis controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelXMoveRelative(axis) {
			if (axis === null && this._wheelXAction !== _CameraProperty.MoveRelative) return;
			this._wheelXAction = _CameraProperty.MoveRelative;
			this._wheelXActionCoordinate = axis;
		}
		/**
		* Get the configured movement axis (relative to camera's orientation) the
		* mouse wheel's X axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelXMoveRelative() {
			if (this._wheelXAction !== _CameraProperty.MoveRelative) return null;
			return this._wheelXActionCoordinate;
		}
		/**
		* Set which movement axis (relative to camera's orientation) the mouse
		* wheel's Y axis controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelYMoveRelative(axis) {
			if (axis === null && this._wheelYAction !== _CameraProperty.MoveRelative) return;
			this._wheelYAction = _CameraProperty.MoveRelative;
			this._wheelYActionCoordinate = axis;
		}
		/**
		* Get the configured movement axis (relative to camera's orientation) the
		* mouse wheel's Y axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelYMoveRelative() {
			if (this._wheelYAction !== _CameraProperty.MoveRelative) return null;
			return this._wheelYActionCoordinate;
		}
		/**
		* Set which movement axis (relative to camera's orientation) the mouse
		* wheel's Z axis controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelZMoveRelative(axis) {
			if (axis === null && this._wheelZAction !== _CameraProperty.MoveRelative) return;
			this._wheelZAction = _CameraProperty.MoveRelative;
			this._wheelZActionCoordinate = axis;
		}
		/**
		* Get the configured movement axis (relative to camera's orientation) the
		* mouse wheel's Z axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelZMoveRelative() {
			if (this._wheelZAction !== _CameraProperty.MoveRelative) return null;
			return this._wheelZActionCoordinate;
		}
		/**
		* Set which rotation axis (relative to camera's orientation) the mouse
		* wheel's X axis controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelXRotateRelative(axis) {
			if (axis === null && this._wheelXAction !== _CameraProperty.RotateRelative) return;
			this._wheelXAction = _CameraProperty.RotateRelative;
			this._wheelXActionCoordinate = axis;
		}
		/**
		* Get the configured rotation axis (relative to camera's orientation) the
		* mouse wheel's X axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelXRotateRelative() {
			if (this._wheelXAction !== _CameraProperty.RotateRelative) return null;
			return this._wheelXActionCoordinate;
		}
		/**
		* Set which rotation axis (relative to camera's orientation) the mouse
		* wheel's Y axis controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelYRotateRelative(axis) {
			if (axis === null && this._wheelYAction !== _CameraProperty.RotateRelative) return;
			this._wheelYAction = _CameraProperty.RotateRelative;
			this._wheelYActionCoordinate = axis;
		}
		/**
		* Get the configured rotation axis (relative to camera's orientation) the
		* mouse wheel's Y axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelYRotateRelative() {
			if (this._wheelYAction !== _CameraProperty.RotateRelative) return null;
			return this._wheelYActionCoordinate;
		}
		/**
		* Set which rotation axis (relative to camera's orientation) the mouse
		* wheel's Z axis controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelZRotateRelative(axis) {
			if (axis === null && this._wheelZAction !== _CameraProperty.RotateRelative) return;
			this._wheelZAction = _CameraProperty.RotateRelative;
			this._wheelZActionCoordinate = axis;
		}
		/**
		* Get the configured rotation axis (relative to camera's orientation) the
		* mouse wheel's Z axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelZRotateRelative() {
			if (this._wheelZAction !== _CameraProperty.RotateRelative) return null;
			return this._wheelZActionCoordinate;
		}
		/**
		* Set which movement axis (relative to the scene) the mouse wheel's X axis
		* controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelXMoveScene(axis) {
			if (axis === null && this._wheelXAction !== _CameraProperty.MoveScene) return;
			this._wheelXAction = _CameraProperty.MoveScene;
			this._wheelXActionCoordinate = axis;
		}
		/**
		* Get the configured movement axis (relative to the scene) the mouse wheel's
		* X axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelXMoveScene() {
			if (this._wheelXAction !== _CameraProperty.MoveScene) return null;
			return this._wheelXActionCoordinate;
		}
		/**
		* Set which movement axis (relative to the scene) the mouse wheel's Y axis
		* controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelYMoveScene(axis) {
			if (axis === null && this._wheelYAction !== _CameraProperty.MoveScene) return;
			this._wheelYAction = _CameraProperty.MoveScene;
			this._wheelYActionCoordinate = axis;
		}
		/**
		* Get the configured movement axis (relative to the scene) the mouse wheel's
		* Y axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelYMoveScene() {
			if (this._wheelYAction !== _CameraProperty.MoveScene) return null;
			return this._wheelYActionCoordinate;
		}
		/**
		* Set which movement axis (relative to the scene) the mouse wheel's Z axis
		* controls.
		* @param axis The axis to be moved. Set null to clear.
		*/
		set wheelZMoveScene(axis) {
			if (axis === null && this._wheelZAction !== _CameraProperty.MoveScene) return;
			this._wheelZAction = _CameraProperty.MoveScene;
			this._wheelZActionCoordinate = axis;
		}
		/**
		* Get the configured movement axis (relative to the scene) the mouse wheel's
		* Z axis controls.
		* @returns The configured axis or null if none.
		*/
		get wheelZMoveScene() {
			if (this._wheelZAction !== _CameraProperty.MoveScene) return null;
			return this._wheelZActionCoordinate;
		}
		/**
		* Called for each rendered frame.
		*/
		checkInputs() {
			if (this._wheelDeltaX === 0 && this._wheelDeltaY === 0 && this._wheelDeltaZ == 0) return;
			this._moveRelative.setAll(0);
			this._rotateRelative.setAll(0);
			this._moveScene.setAll(0);
			this._updateCamera();
			if (this.camera.getScene().useRightHandedSystem) this._moveRelative.z *= -1;
			const cameraTransformMatrix = Matrix.Zero();
			this.camera.getViewMatrix().invertToRef(cameraTransformMatrix);
			const transformedDirection = Vector3.Zero();
			Vector3.TransformNormalToRef(this._moveRelative, cameraTransformMatrix, transformedDirection);
			this.camera.cameraRotation.x += this._rotateRelative.x / 200;
			this.camera.cameraRotation.y += this._rotateRelative.y / 200;
			this.camera.cameraDirection.addInPlace(transformedDirection);
			this.camera.cameraDirection.addInPlace(this._moveScene);
			super.checkInputs();
		}
		/**
		* Update the camera according to any configured properties for the 3
		* mouse-wheel axis.
		*/
		_updateCamera() {
			this._updateCameraProperty(this._wheelDeltaX, this._wheelXAction, this._wheelXActionCoordinate);
			this._updateCameraProperty(this._wheelDeltaY, this._wheelYAction, this._wheelYActionCoordinate);
			this._updateCameraProperty(this._wheelDeltaZ, this._wheelZAction, this._wheelZActionCoordinate);
		}
		/**
		* Update one property of the camera.
		* @param value
		* @param cameraProperty
		* @param coordinate
		*/
		_updateCameraProperty(value, cameraProperty, coordinate) {
			if (value === 0) return;
			if (cameraProperty === null || coordinate === null) return;
			let action = null;
			switch (cameraProperty) {
				case _CameraProperty.MoveRelative:
					action = this._moveRelative;
					break;
				case _CameraProperty.RotateRelative:
					action = this._rotateRelative;
					break;
				case _CameraProperty.MoveScene: action = this._moveScene;
			}
			switch (coordinate) {
				case 0:
					action.set(value, 0, 0);
					break;
				case 1:
					action.set(0, value, 0);
					break;
				case 2: action.set(0, 0, value);
			}
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
		_set_wheelXMoveRelative_decorators = [serialize()];
		_set_wheelYMoveRelative_decorators = [serialize()];
		_set_wheelZMoveRelative_decorators = [serialize()];
		_set_wheelXRotateRelative_decorators = [serialize()];
		_set_wheelYRotateRelative_decorators = [serialize()];
		_set_wheelZRotateRelative_decorators = [serialize()];
		_set_wheelXMoveScene_decorators = [serialize()];
		_set_wheelYMoveScene_decorators = [serialize()];
		_set_wheelZMoveScene_decorators = [serialize()];
		__esDecorate(_a, null, _set_wheelXMoveRelative_decorators, {
			kind: "setter",
			name: "wheelXMoveRelative",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelXMoveRelative" in obj,
				set: (obj, value) => {
					obj.wheelXMoveRelative = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _set_wheelYMoveRelative_decorators, {
			kind: "setter",
			name: "wheelYMoveRelative",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelYMoveRelative" in obj,
				set: (obj, value) => {
					obj.wheelYMoveRelative = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _set_wheelZMoveRelative_decorators, {
			kind: "setter",
			name: "wheelZMoveRelative",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelZMoveRelative" in obj,
				set: (obj, value) => {
					obj.wheelZMoveRelative = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _set_wheelXRotateRelative_decorators, {
			kind: "setter",
			name: "wheelXRotateRelative",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelXRotateRelative" in obj,
				set: (obj, value) => {
					obj.wheelXRotateRelative = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _set_wheelYRotateRelative_decorators, {
			kind: "setter",
			name: "wheelYRotateRelative",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelYRotateRelative" in obj,
				set: (obj, value) => {
					obj.wheelYRotateRelative = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _set_wheelZRotateRelative_decorators, {
			kind: "setter",
			name: "wheelZRotateRelative",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelZRotateRelative" in obj,
				set: (obj, value) => {
					obj.wheelZRotateRelative = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _set_wheelXMoveScene_decorators, {
			kind: "setter",
			name: "wheelXMoveScene",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelXMoveScene" in obj,
				set: (obj, value) => {
					obj.wheelXMoveScene = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _set_wheelYMoveScene_decorators, {
			kind: "setter",
			name: "wheelYMoveScene",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelYMoveScene" in obj,
				set: (obj, value) => {
					obj.wheelYMoveScene = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _set_wheelZMoveScene_decorators, {
			kind: "setter",
			name: "wheelZMoveScene",
			static: false,
			private: false,
			access: {
				has: (obj) => "wheelZMoveScene" in obj,
				set: (obj, value) => {
					obj.wheelZMoveScene = value;
				}
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
CameraInputTypes["FreeCameraMouseWheelInput"] = FreeCameraMouseWheelInput;
//#endregion
//#region node_modules/@babylonjs/core/Cameras/Inputs/freeCameraTouchInput.js
/**
* Manage the touch inputs to control the movement of a free camera.
* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
*/
var FreeCameraTouchInput = (() => {
	var _a;
	let _touchAngularSensibility_decorators;
	let _touchAngularSensibility_initializers = [];
	let _touchAngularSensibility_extraInitializers = [];
	let _touchMoveSensibility_decorators;
	let _touchMoveSensibility_initializers = [];
	let _touchMoveSensibility_extraInitializers = [];
	return _a = class FreeCameraTouchInput {
		/**
		* Manage the touch inputs to control the movement of a free camera.
		* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
		* @param allowMouse Defines if mouse events can be treated as touch events
		*/
		constructor(allowMouse = false) {
			this.allowMouse = allowMouse;
			/**
			* Defines the touch sensibility for rotation.
			* The lower the faster.
			*/
			this.touchAngularSensibility = __runInitializers(this, _touchAngularSensibility_initializers, 2e5);
			/**
			* Defines the touch sensibility for move.
			* The lower the faster.
			*/
			this.touchMoveSensibility = (__runInitializers(this, _touchAngularSensibility_extraInitializers), __runInitializers(this, _touchMoveSensibility_initializers, 250));
			/**
			* Swap touch actions so that one touch is used for rotation and multiple for movement
			*/
			this.singleFingerRotate = (__runInitializers(this, _touchMoveSensibility_extraInitializers), false);
			this._offsetX = null;
			this._offsetY = null;
			this._pointerPressed = new Array();
			this._isSafari = Tools.IsSafari();
		}
		/**
		* Attach the input controls to a specific dom element to get the input from.
		* @param noPreventDefault Defines whether event caught by the controls should call preventdefault() (https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)
		*/
		attachControl(noPreventDefault) {
			noPreventDefault = Tools.BackCompatCameraNoPreventDefault(arguments);
			let previousPosition = null;
			if (this._pointerInput === void 0) {
				this._onLostFocus = () => {
					this._offsetX = null;
					this._offsetY = null;
				};
				this._pointerInput = (p) => {
					const evt = p.event;
					const isMouseEvent = evt.pointerType === "mouse" || this._isSafari && typeof evt.pointerType === "undefined";
					if (!this.allowMouse && isMouseEvent) return;
					if (p.type === PointerEventTypes.POINTERDOWN) {
						if (!noPreventDefault) evt.preventDefault();
						this._pointerPressed.push(evt.pointerId);
						if (this._pointerPressed.length !== 1) return;
						previousPosition = {
							x: evt.clientX,
							y: evt.clientY
						};
					} else if (p.type === PointerEventTypes.POINTERUP) {
						if (!noPreventDefault) evt.preventDefault();
						const index = this._pointerPressed.indexOf(evt.pointerId);
						if (index === -1) return;
						this._pointerPressed.splice(index, 1);
						if (index != 0) return;
						previousPosition = null;
						this._offsetX = null;
						this._offsetY = null;
					} else if (p.type === PointerEventTypes.POINTERMOVE) {
						if (!noPreventDefault) evt.preventDefault();
						if (!previousPosition) return;
						if (this._pointerPressed.indexOf(evt.pointerId) != 0) return;
						this._offsetX = evt.clientX - previousPosition.x;
						this._offsetY = -(evt.clientY - previousPosition.y);
					}
				};
			}
			this._observer = this.camera.getScene()._inputManager._addCameraPointerObserver(this._pointerInput, PointerEventTypes.POINTERDOWN | PointerEventTypes.POINTERUP | PointerEventTypes.POINTERMOVE);
			if (this._onLostFocus) {
				const element = this.camera.getEngine().getInputElement();
				if (element) element.addEventListener("blur", this._onLostFocus);
			}
		}
		/**
		* Detach the current controls from the specified dom element.
		*/
		detachControl() {
			if (this._pointerInput) {
				if (this._observer) {
					this.camera.getScene()._inputManager._removeCameraPointerObserver(this._observer);
					this._observer = null;
				}
				if (this._onLostFocus) {
					const element = this.camera.getEngine().getInputElement();
					if (element) element.removeEventListener("blur", this._onLostFocus);
					this._onLostFocus = null;
				}
				this._pointerPressed.length = 0;
				this._offsetX = null;
				this._offsetY = null;
			}
		}
		/**
		* Update the current camera state depending on the inputs that have been used this frame.
		* This is a dynamically created lambda to avoid the performance penalty of looping for inputs in the render loop.
		*/
		checkInputs() {
			if (this._offsetX === null || this._offsetY === null) return;
			if (this._offsetX === 0 && this._offsetY === 0) return;
			const camera = this.camera;
			const input = camera.movement.input;
			const rotateEntry = input.getEntry("touch", "rotate");
			const translateEntry = input.getEntry("touch", "translate");
			const handednessMultiplier = camera._calculateHandednessMultiplier();
			const rotateCamera = this.singleFingerRotate && this._pointerPressed.length === 1 || !this.singleFingerRotate && this._pointerPressed.length > 1;
			if (rotateEntry) {
				const rotateSensitivity = rotateEntry.sensitivity ?? 1 / this.touchAngularSensibility;
				camera.cameraRotation.y = this._offsetX * handednessMultiplier * rotateSensitivity;
				if (rotateCamera) camera.cameraRotation.x = -(this._offsetY * handednessMultiplier) * rotateSensitivity;
			}
			if (!rotateCamera && translateEntry) {
				const speed = camera._computeLocalCameraSpeed();
				const moveSensitivity = translateEntry.sensitivity ?? (this.touchMoveSensibility !== 0 ? 1 / this.touchMoveSensibility : 0);
				const direction = TmpVectors.Vector3[0];
				direction.copyFromFloats(0, 0, speed * this._offsetY * moveSensitivity);
				Matrix.RotationYawPitchRollToRef(camera.rotation.y, camera.rotation.x, 0, camera._cameraRotationMatrix);
				Vector3.TransformCoordinatesToRef(direction, camera._cameraRotationMatrix, direction);
				camera.cameraDirection.addInPlace(direction);
			}
		}
		/**
		* Gets the class name of the current input.
		* @returns the class name
		*/
		getClassName() {
			return "FreeCameraTouchInput";
		}
		/**
		* Get the friendly name associated with the input class.
		* @returns the input friendly name
		*/
		getSimpleName() {
			return "touch";
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
		_touchAngularSensibility_decorators = [serialize()];
		_touchMoveSensibility_decorators = [serialize()];
		__esDecorate(null, null, _touchAngularSensibility_decorators, {
			kind: "field",
			name: "touchAngularSensibility",
			static: false,
			private: false,
			access: {
				has: (obj) => "touchAngularSensibility" in obj,
				get: (obj) => obj.touchAngularSensibility,
				set: (obj, value) => {
					obj.touchAngularSensibility = value;
				}
			},
			metadata: _metadata
		}, _touchAngularSensibility_initializers, _touchAngularSensibility_extraInitializers);
		__esDecorate(null, null, _touchMoveSensibility_decorators, {
			kind: "field",
			name: "touchMoveSensibility",
			static: false,
			private: false,
			access: {
				has: (obj) => "touchMoveSensibility" in obj,
				get: (obj) => obj.touchMoveSensibility,
				set: (obj, value) => {
					obj.touchMoveSensibility = value;
				}
			},
			metadata: _metadata
		}, _touchMoveSensibility_initializers, _touchMoveSensibility_extraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
CameraInputTypes["FreeCameraTouchInput"] = FreeCameraTouchInput;
//#endregion
//#region node_modules/@babylonjs/core/Cameras/freeCameraInputsManager.pure.js
/** This file must only contain pure code and pure imports */
var _a;
var _b;
var _c;
/**
* Default Inputs manager for the FreeCamera.
* It groups all the default supported inputs for ease of use.
* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs
*/
var FreeCameraInputsManager = class extends CameraInputsManager {
	/**
	* Instantiates a new FreeCameraInputsManager.
	* @param camera Defines the camera the inputs belong to
	*/
	constructor(camera) {
		super(camera);
		/**
		* @internal
		*/
		this._mouseInput = null;
		/**
		* @internal
		*/
		this._mouseWheelInput = null;
	}
	/**
	* Add keyboard input support to the input manager.
	* @returns the current input manager
	*/
	addKeyboard() {
		this.add(new FreeCameraKeyboardMoveInput());
		return this;
	}
	/**
	* Add mouse input support to the input manager.
	* @param touchEnabled if the FreeCameraMouseInput should support touch (default: true)
	* @returns the current input manager
	*/
	addMouse(touchEnabled = true) {
		if (!this._mouseInput) {
			this._mouseInput = new FreeCameraMouseInput(touchEnabled);
			this.add(this._mouseInput);
		}
		return this;
	}
	/**
	* Removes the mouse input support from the manager
	* @returns the current input manager
	*/
	removeMouse() {
		if (this._mouseInput) this.remove(this._mouseInput);
		return this;
	}
	/**
	* Add mouse wheel input support to the input manager.
	* @returns the current input manager
	*/
	addMouseWheel() {
		if (!this._mouseWheelInput) {
			this._mouseWheelInput = new FreeCameraMouseWheelInput();
			this.add(this._mouseWheelInput);
		}
		return this;
	}
	/**
	* Removes the mouse wheel input support from the manager
	* @returns the current input manager
	*/
	removeMouseWheel() {
		if (this._mouseWheelInput) this.remove(this._mouseWheelInput);
		return this;
	}
	/**
	* Add touch input support to the input manager.
	* @returns the current input manager
	*/
	addTouch() {
		this.add(new FreeCameraTouchInput());
		return this;
	}
	/**
	* Remove all attached input methods from a camera
	*/
	clear() {
		super.clear();
		this._mouseInput = null;
	}
};
(_a = FreeCameraInputsManager.prototype).addDeviceOrientation ?? (_a.addDeviceOrientation = _MissingSideEffect("FreeCameraInputsManager", "addDeviceOrientation"));
(_b = FreeCameraInputsManager.prototype).addVirtualJoystick ?? (_b.addVirtualJoystick = _MissingSideEffect("FreeCameraInputsManager", "addVirtualJoystick"));
(_c = FreeCameraInputsManager.prototype).addGamepad ?? (_c.addGamepad = _MissingSideEffect("FreeCameraInputsManager", "addGamepad"));
//#endregion
//#region node_modules/@babylonjs/core/Cameras/freeCamera.pure.js
/** This file must only contain pure code and pure imports */
/**
* This represents a free type of camera. It can be useful in First Person Shooter game for instance.
* Please consider using the new UniversalCamera instead as it adds more functionality like the gamepad.
* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/camera_introduction#universal-camera
*/
var FreeCamera = (() => {
	var _a;
	let _classSuper = TargetCamera;
	let _ellipsoid_decorators;
	let _ellipsoid_initializers = [];
	let _ellipsoid_extraInitializers = [];
	let _ellipsoidOffset_decorators;
	let _ellipsoidOffset_initializers = [];
	let _ellipsoidOffset_extraInitializers = [];
	let _checkCollisions_decorators;
	let _checkCollisions_initializers = [];
	let _checkCollisions_extraInitializers = [];
	let _applyGravity_decorators;
	let _applyGravity_initializers = [];
	let _applyGravity_extraInitializers = [];
	return _a = class FreeCamera extends _classSuper {
		/**
		* Gets the input sensibility for a mouse input. (default is 2000.0)
		* Higher values reduce sensitivity.
		*/
		get angularSensibility() {
			const mouse = this.inputs.attached["mouse"];
			if (mouse) return mouse.angularSensibility;
			return 0;
		}
		/**
		* Sets the input sensibility for a mouse input. (default is 2000.0)
		* Higher values reduce sensitivity.
		*/
		set angularSensibility(value) {
			const mouse = this.inputs.attached["mouse"];
			if (mouse) mouse.angularSensibility = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the forward move of the camera.
		*/
		get keysUp() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysUp;
			return [];
		}
		set keysUp(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysUp = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the upward move of the camera.
		*/
		get keysUpward() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysUpward;
			return [];
		}
		set keysUpward(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysUpward = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the backward move of the camera.
		*/
		get keysDown() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysDown;
			return [];
		}
		set keysDown(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysDown = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the downward move of the camera.
		*/
		get keysDownward() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysDownward;
			return [];
		}
		set keysDownward(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysDownward = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the left strafe move of the camera.
		*/
		get keysLeft() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysLeft;
			return [];
		}
		set keysLeft(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysLeft = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the right strafe move of the camera.
		*/
		get keysRight() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysRight;
			return [];
		}
		set keysRight(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysRight = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the left rotation move of the camera.
		*/
		get keysRotateLeft() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysRotateLeft;
			return [];
		}
		set keysRotateLeft(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysRotateLeft = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the right rotation move of the camera.
		*/
		get keysRotateRight() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysRotateRight;
			return [];
		}
		set keysRotateRight(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysRotateRight = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the up rotation move of the camera.
		*/
		get keysRotateUp() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysRotateUp;
			return [];
		}
		set keysRotateUp(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysRotateUp = value;
		}
		/**
		* Gets or Set the list of keyboard keys used to control the down rotation move of the camera.
		*/
		get keysRotateDown() {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) return keyboard.keysRotateDown;
			return [];
		}
		set keysRotateDown(value) {
			const keyboard = this.inputs.attached["keyboard"];
			if (keyboard) keyboard.keysRotateDown = value;
		}
		/**
		* Instantiates a Free Camera.
		* This represents a free type of camera. It can be useful in First Person Shooter game for instance.
		* Please consider using the new UniversalCamera instead as it adds more functionality like touch to this camera.
		* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/camera_introduction#universal-camera
		* @param name Define the name of the camera in the scene
		* @param position Define the start position of the camera in the scene
		* @param scene Define the scene the camera belongs to
		* @param setActiveOnSceneIfNoneActive Defines whether the camera should be marked as active if not other active cameras have been defined
		*/
		constructor(name, position, scene, setActiveOnSceneIfNoneActive = true) {
			super(name, position, scene, setActiveOnSceneIfNoneActive);
			/**
			* Define the collision ellipsoid of the camera.
			* This is helpful to simulate a camera body like the player body around the camera
			* @see https://doc.babylonjs.com/features/featuresDeepDive/cameras/camera_collisions#arcrotatecamera
			*/
			this.ellipsoid = __runInitializers(this, _ellipsoid_initializers, new Vector3(.5, 1, .5));
			/**
			* Define an offset for the position of the ellipsoid around the camera.
			* This can be helpful to determine the center of the body near the gravity center of the body
			* instead of its head.
			*/
			this.ellipsoidOffset = (__runInitializers(this, _ellipsoid_extraInitializers), __runInitializers(this, _ellipsoidOffset_initializers, new Vector3(0, 0, 0)));
			/**
			* Enable or disable collisions of the camera with the rest of the scene objects.
			*/
			this.checkCollisions = (__runInitializers(this, _ellipsoidOffset_extraInitializers), __runInitializers(this, _checkCollisions_initializers, false));
			/**
			* Enable or disable gravity on the camera.
			*/
			this.applyGravity = (__runInitializers(this, _checkCollisions_extraInitializers), __runInitializers(this, _applyGravity_initializers, false));
			/**
			* Define the input manager associated to the camera.
			*/
			this.inputs = __runInitializers(this, _applyGravity_extraInitializers);
			this._needMoveForGravity = false;
			this._oldPosition = Vector3.Zero();
			this._diffPosition = Vector3.Zero();
			this._newPosition = Vector3.Zero();
			this._collisionMask = -1;
			this._onCollisionPositionChange = (collisionId, newPosition, collidedMesh = null) => {
				this._newPosition.copyFrom(newPosition);
				this._newPosition.subtractToRef(this._oldPosition, this._diffPosition);
				if (this._diffPosition.length() > AbstractEngine.CollisionsEpsilon) {
					this.position.addToRef(this._diffPosition, this._deferredPositionUpdate);
					if (!this._deferOnly) this.position.copyFrom(this._deferredPositionUpdate);
					else this._deferredUpdated = true;
					if (this.onCollide && collidedMesh) this.onCollide(collidedMesh);
				}
			};
			this.inputs = new FreeCameraInputsManager(this);
			this.inputs.addKeyboard().addMouse();
		}
		/**
		* Attached controls to the current camera.
		* @param ignored defines an ignored parameter kept for backward compatibility.
		* @param noPreventDefault Defines whether event caught by the controls should call preventdefault() (https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)
		*/
		attachControl(ignored, noPreventDefault) {
			noPreventDefault = Tools.BackCompatCameraNoPreventDefault(arguments);
			this.inputs.attachElement(noPreventDefault);
		}
		/**
		* Detach the current controls from the specified dom element.
		*/
		detachControl() {
			this.inputs.detachElement();
			this.cameraDirection = new Vector3(0, 0, 0);
			this.cameraRotation = new Vector2(0, 0);
		}
		/**
		* Define a collision mask to limit the list of object the camera can collide with
		*/
		get collisionMask() {
			return this._collisionMask;
		}
		set collisionMask(mask) {
			this._collisionMask = !isNaN(mask) ? mask : -1;
		}
		/**
		* @internal
		*/
		_collideWithWorld(displacement) {
			let globalPosition;
			if (this.parent) globalPosition = Vector3.TransformCoordinates(this.position, this.parent.getWorldMatrix());
			else globalPosition = this.position;
			globalPosition.subtractFromFloatsToRef(0, this.ellipsoid.y, 0, this._oldPosition);
			this._oldPosition.addInPlace(this.ellipsoidOffset);
			const coordinator = this.getScene().collisionCoordinator;
			if (!this._collider) this._collider = coordinator.createCollider();
			this._collider._radius = this.ellipsoid;
			this._collider.collisionMask = this._collisionMask;
			let actualDisplacement = displacement;
			if (this.applyGravity) actualDisplacement = displacement.add(this.getScene().gravity);
			coordinator.getNewPosition(this._oldPosition, actualDisplacement, this._collider, 3, null, this._onCollisionPositionChange, this.uniqueId);
		}
		/** @internal */
		_checkInputs() {
			if (!this._localDirection) {
				this._localDirection = Vector3.Zero();
				this._transformedDirection = Vector3.Zero();
			}
			this.inputs.checkInputs();
			super._checkInputs();
		}
		/**
		* Enable movement without a user input. This allows gravity to always be applied.
		*/
		set needMoveForGravity(value) {
			this._needMoveForGravity = value;
		}
		/**
		* When true, gravity is applied whether there is user input or not.
		*/
		get needMoveForGravity() {
			return this._needMoveForGravity;
		}
		/** @internal */
		_decideIfNeedsToMove() {
			return this._needMoveForGravity || Math.abs(this.cameraDirection.x) > 0 || Math.abs(this.cameraDirection.y) > 0 || Math.abs(this.cameraDirection.z) > 0;
		}
		/** @internal */
		_updatePosition() {
			if (this.checkCollisions && this.getScene().collisionsEnabled) this._collideWithWorld(this.cameraDirection);
			else super._updatePosition();
		}
		/**
		* Destroy the camera and release the current resources hold by it.
		*/
		dispose() {
			this.inputs.clear();
			super.dispose();
		}
		/**
		* Gets the current object class name.
		* @returns the class name
		*/
		getClassName() {
			return "FreeCamera";
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
		_ellipsoid_decorators = [serializeAsVector3()];
		_ellipsoidOffset_decorators = [serializeAsVector3()];
		_checkCollisions_decorators = [serialize()];
		_applyGravity_decorators = [serialize()];
		__esDecorate(null, null, _ellipsoid_decorators, {
			kind: "field",
			name: "ellipsoid",
			static: false,
			private: false,
			access: {
				has: (obj) => "ellipsoid" in obj,
				get: (obj) => obj.ellipsoid,
				set: (obj, value) => {
					obj.ellipsoid = value;
				}
			},
			metadata: _metadata
		}, _ellipsoid_initializers, _ellipsoid_extraInitializers);
		__esDecorate(null, null, _ellipsoidOffset_decorators, {
			kind: "field",
			name: "ellipsoidOffset",
			static: false,
			private: false,
			access: {
				has: (obj) => "ellipsoidOffset" in obj,
				get: (obj) => obj.ellipsoidOffset,
				set: (obj, value) => {
					obj.ellipsoidOffset = value;
				}
			},
			metadata: _metadata
		}, _ellipsoidOffset_initializers, _ellipsoidOffset_extraInitializers);
		__esDecorate(null, null, _checkCollisions_decorators, {
			kind: "field",
			name: "checkCollisions",
			static: false,
			private: false,
			access: {
				has: (obj) => "checkCollisions" in obj,
				get: (obj) => obj.checkCollisions,
				set: (obj, value) => {
					obj.checkCollisions = value;
				}
			},
			metadata: _metadata
		}, _checkCollisions_initializers, _checkCollisions_extraInitializers);
		__esDecorate(null, null, _applyGravity_decorators, {
			kind: "field",
			name: "applyGravity",
			static: false,
			private: false,
			access: {
				has: (obj) => "applyGravity" in obj,
				get: (obj) => obj.applyGravity,
				set: (obj, value) => {
					obj.applyGravity = value;
				}
			},
			metadata: _metadata
		}, _applyGravity_initializers, _applyGravity_extraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
//#endregion
export { FreeCamera as t };
