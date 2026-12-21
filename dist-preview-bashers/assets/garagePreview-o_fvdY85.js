import { bt as carById } from "./config-g9syuZYi.js";
import { F as DirectionalLight, Ht as PerspectiveCamera, Nt as MeshStandardMaterial, Ot as Mesh, Y as Group, Z as HemisphereLight, an as SRGBColorSpace, l as WebGLRenderer, sn as Scene, x as CircleGeometry } from "./index-BBKM3kX_.js";
import { t as buildCar } from "./cars-DMWLS5CO.js";
//#region src/games/iron/garagePreview.ts
/**
* The Garage shop's turntable (Stage 8b): the chosen car with its looks, spinning slowly under two lights. Loaded with
* three.js only when the shop opens. `set` rebuilds the car when its looks change; `stop` frees everything.
*/
function createTurntable(canvas) {
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		alpha: true
	});
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.toneMapping = 4;
	const scene = new Scene();
	const camera = new PerspectiveCamera(32, 1, .1, 100);
	camera.position.set(6.6, 3.1, 6.6);
	camera.lookAt(0, .9, 0);
	scene.add(new HemisphereLight("#ffe2c4", "#2b1055", 1.4));
	const key = new DirectionalLight("#ffffff", 2.2);
	key.position.set(4, 8, 5);
	scene.add(key);
	const floor = new Mesh(new CircleGeometry(3.3, 40), new MeshStandardMaterial({
		color: "#4a3a58",
		metalness: .3,
		roughness: .6
	}));
	floor.rotation.x = -Math.PI / 2;
	scene.add(floor);
	const holder = new Group();
	scene.add(holder);
	let car = null;
	let raf = 0;
	let alive = true;
	const fit = () => {
		const w = canvas.clientWidth || 300;
		const h = canvas.clientHeight || 200;
		if (canvas.width !== Math.round(w * Math.min(2, devicePixelRatio)) || canvas.height !== Math.round(h * Math.min(2, devicePixelRatio))) {
			renderer.setPixelRatio(Math.min(2, devicePixelRatio));
			renderer.setSize(w, h, false);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
		}
	};
	const frame = (t) => {
		if (!alive) return;
		fit();
		holder.rotation.y = t / 2400;
		renderer.render(scene, camera);
		raf = requestAnimationFrame(frame);
	};
	raf = requestAnimationFrame(frame);
	return {
		set(carId, look) {
			if (car) holder.remove(car);
			car = buildCar(carById(carId), look).group;
			holder.add(car);
		},
		stop() {
			alive = false;
			cancelAnimationFrame(raf);
			renderer.dispose();
		}
	};
}
//#endregion
export { createTurntable };
