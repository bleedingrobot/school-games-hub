import { an as SRGBColorSpace, mn as SphereGeometry, rn as RepeatWrapping, xn as TextureLoader } from "./index-BBKM3kX_.js";
import { S as ASSETS } from "./mount-BbIUjQ6O.js";
//#region src/games/boostball/engine/render/ball.ts
async function dressBall(ball, renderer) {
	const loader = new TextureLoader();
	const [map, normal, rough] = await Promise.all([
		loader.loadAsync(`${ASSETS}ball/ball_albedo.jpg`),
		loader.loadAsync(`${ASSETS}ball/ball_normal.webp`),
		loader.loadAsync(`${ASSETS}ball/ball_rough.jpg`)
	]);
	const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
	map.colorSpace = SRGBColorSpace;
	for (const t of [
		map,
		normal,
		rough
	]) {
		t.anisotropy = aniso;
		t.wrapS = RepeatWrapping;
	}
	const m = ball.material;
	m.map = map;
	m.normalMap = normal;
	m.normalScale.set(1, 1);
	m.roughnessMap = rough;
	m.roughness = 1;
	m.metalness = 0;
	m.color.set("#ffffff");
	m.needsUpdate = true;
	const r = ball.geometry.parameters?.radius;
	if (r) {
		ball.geometry.dispose();
		ball.geometry = new SphereGeometry(r, 64, 40);
	}
}
//#endregion
export { dressBall };
