import { An as Vector3, Nt as MeshStandardMaterial, Ot as Mesh, S as ClampToEdgeWrapping, Wt as PlaneGeometry, Y as Group, an as SRGBColorSpace, g as BufferAttribute, h as BoxGeometry, k as CylinderGeometry, kt as MeshBasicMaterial, n as mergeGeometries, rn as RepeatWrapping, w as Color, xn as TextureLoader } from "./index-BBKM3kX_.js";
//#region src/games/iron/art/paint/skins/chrome.webp?url
var chrome_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/iron/art/paint/skins/dark.webp?url
var dark_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/iron/art/paint/skins/glass.webp?url
var glass_default = "data:image/webp;base64,UklGRnIEAABXRUJQVlA4IGYEAACQRgCdASoAAgACPmEwlkikIqIhIAgAgAwJaW78fHuRjHWxezjui9rt1kBcfQfX9//byd9AE9gHv7mch77ZOQ+Qt+D3UDOsrWH07IFM3k5Fh1V6QErg3Q4B3ssurgs6lNukdmhNH4S44uRy9iMQL955PVhuzW3wlM4OECxT6fR7sl2lQLJiOYcVURkrkzbbtCqNcqBZLteLk8KHk3i55SPpQM3k5D38GcIeihQE9p7urnxitPasoNvEi4RxRQGddxomF5wjXnv7VkS32Cw52p1rcLr4d9tCYK/SuVgjpTaVBSNdFvGE9m/T3FBUl2lKNXmWGK2hv6e54P6nviap3URdjkzhq70Sq14uTj/P+g9+/xyiBZPRBnA7XTBNv+iCxPXj1oD06sHRYBv+6q/Ys/A/lJf3yJtLteLWUQM7xe0h6agzkDoRDM8nIe+2VmXrVESLN6jKVh33Ge7Vxrjpz4mBrZOQ+F/i9eiDWaolcyqngc4L4Syo3i6ETCcZE0f6tzYVtvF2MZtQDtQDtKnG4z3QPerel2vMzOuJOQ9apGK7IM/a+Q96aSub2Zv09snIm3T8B1uB2CYezMhBQVGxb+bYOMgIEB32el2YBxHWvFyeruXIA3yYkDgndkDJ0Fu0qBZLtdyH5nbTfZJS1C3YG5vZPLbcy24wReFwJAfDGvO88nIfw1O/af3U/2DYXzBWLc1yoKCoFjxWdW5uSOWCvSkcvjlLT2ych8Nz0/EA2MxlT9TCRWS7Xi5McAA9YgAA/slvj3EXrG7wkvbxPLGbYLh6FqGVsLFNeL3VF2ndhcxNexRasXtwS+C+PrM2anBzZna3VFoDAInV3Qxw3J30gXy3ITGotMvLROhe5ypM4RoYi/lfnyDmJff5Lk90U7N0eXzuQEugE7E/fi63TGHPP8SaSNmYz+r90WjbTJCZ4IsdBJdapRk4TjgoawUuXttaH7iKBNpIV/Se4qn7lehKwL/jl6lZ2lcptsMVvIFzl+aPMkfNQjBJGWWH8zb5ElHJ+zWGU+jLqnjD1ICPBfmn2/SFn/5w2xBrTQN1nVmgVJLQnVZgeQmrTEY7PNeogdUc+de9aFeQWfeumet4kBlxf0hAthoMYCrLmJsNGNvgwyEsCXnHdNkARF/XXtkJ6SzGPqtFgVa8qbsW0iR47AxIYCDQxkcfMfuA45WiK7/nM27b1qekbFJ2q1aCUxzCsq/8VAtkDGbc62J0avebYNCLS8IQUgRZgLU/lzbi2PZ9nwqByI+MTRBAPGTAaLX7DNLazIM/G69RO1nr+gPBKw1uDzx5XLMrbK6QUQfe86D81/yEjBARPuS4x04Z52fSPRxJQp5MNZbi1VJxtd6M1cxtpz+feZAQq52JAG1QZTFQpkNDMe7GZ78xghRKWPKlqgxZsa+aSDlFkuZbYiKx82Mdci1pdjmStozgFYY+R/tE0U6OymC8EPXB02PZuIhDgZ9dUmh3Pz4hMHIoD4nTLJCB1VuF2aKxzAAA";
//#endregion
//#region src/games/iron/art/paint/skins/heavy.webp?url
var heavy_default = new URL("heavy-17QMwt-x.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/skins/muscle.webp?url
var muscle_default = "data:image/webp;base64,UklGRiQDAABXRUJQVlA4IBgDAABwPgCdASoAAgACPmEwlkikIyIhIAgAgAwJaW7gwe/3/8QCe+f/hVXp8v1N8m2H3/8fQfb0+gBPX+b1DxcnIe+2TkPfbJyHvUDPJyHvtkxlLtf42wXaVAsmA2EQXaVAs48IEkpaVAsl2vFych77ib7Y5wYB77ZOQ99snIe+2TkPfbJ6VAsl2vnWvF1OUQLJdrxcrMvfbJyHvtk5D32yyvXhBdKbSoF+88nIe+2WVYJhLtLpbUJr/bQiXQiZDuyXaVAslMO4QdFvFych77ZOF8h789p7ZOQ99snC+Q99snIe+2TkPfbJyHvu3vQ55OQ99snIe+2TkPhitPbJ1xJyHvu3tLsy0u14uTlV4QXaVAsmBD8Np7ZORXdURcnIe+2TkPfbJy3sIMEDi5OQ+G83fbJyHvtXHJyHvtk5Oiv/0HvtllV77ZOQ99snIgKkwQOMJvtk5D39zOQ99q45OQ99snIgmEu0qBZLteLk5E2l2vFych77ZZVe+2TkTaXa8XJyLuxwtdPxHtKgWS7Xi5ORg/w/Zoa7JyHvtk5D32ych+zfp7ZOQ99snIe+2TkP4b+p356XexS0qBZLteLk5D32ych77Y5wYCCrqlpUCyXa8XJyHvtk5D32ych77ZOQ99snIe+2TkPfnrqd/u/p7ZOQ99smM0iCvSnlECyXbvLAAP7PUSxW6Ymk5OYMZIBcYuSmjzuKMqY1I8upsB1jPG0htABUkbr2XUgMiTYyfT5lrkewUP5QFKm6KOvPyQhCk13RNT0exDoFVM93HBJ0aKxWMZV8p12GR9JkjyL5gofcUJRaAxbmQ5MQxuC3j1eu/XuvPepAFlJRv+QGgLLmzy6UQxP8Jy2k1zkDIjjrM49IcZBTvELLGgVkz5LTLFsXgGEcEklTGJBCCVtSYfZzWvUtBN707lJCJYUzjPs0KKfAGnXFVeG1SH5Wizmgd+saErAjGrYhmWDtsMq+/YknrPIKWZY9s1qa1x27dz3HEwxSSRR7D62VqAQtA2on3rGBJwmGqIIW1KI38S9i/Cm1V/hZXPe05hi4ZR4AAAA=";
//#endregion
//#region src/games/iron/art/paint/skins/sprint.webp?url
var sprint_default = "data:image/webp;base64,UklGRsgHAABXRUJQVlA4ILwHAABwTgCdASoAAgACPmEwlkikIqIhIAgAgAwJaW78eF0Yn3Nunf3fP+sWog9+tkXQYOX9r/2fZ8lIz4H///btjAf+QCewD32yyq99snIe+2TkN/3U7/p7Y5wUZ+KxZqfp7ZTHhVWvFyYlGQREvZxa7SoDyAzfDJP8SK1Xk4Xx/t4HdO6i/kOfou4PvtGpUOeit6XKUmJadhAp1COvMQoIsIn2M/qeZdMa2PuOOJ7LrOcumT6KzVam8v+88mJES3+n0acScLS8ACMiLjn5QhSwhmlKGb3ZL3gR3p1GvTrrtwETooDbh6QzKHDqz15wkUcHAmvmlfHTfSABOihEkdRiCcKhGO1ACT4Lv9LbcJCEv+6ztj5nWmyQJ9qov6mKGxUtvK9TN5WTxpEQicavtXTFkwM4dPaKLfGEBcgWJSM6z55FXd7UBcgUZEknbLOlYaSKRckQWp5F+IID9fruZE0x7hFyBx3TzSZWHuWWDTv+jJIkSJ5qlK26XGA1FgUgPouVBIIsoO4yMMQGU083V15HiU9IED3sMFtPbQiBAXE3xwrSwIgMsR6MOdpXXQeRMQqbfbc7BUEDsgBEmJ+Dlz/pUc2rmGyBlEMgHbxjiEsi3lehrjOS/e8D94mkV5o41J2L3tZedv+uGsw50iKIgRcBIi2S2TwqDV7UJTPiPrYXfPae2OacRnWwlCnJYKiLXHPATvROCghBohs0jbCaNbIJ/kSQOcibmpainZTvlogu0pQNYJwqcAQfJtUoq1xALnbJyHxd3MruQZ1xyY4AKo/dRR8xKo6uQAHv36YkR2JLObKSlmU4KCifRcujfU7lSiR0FQAT2LbnVGUx4bT1iAAA/tqmI3j1PertSw+gQARNJLHtnsRXBtVaP2N/VVrFq2oaaPdv15svvp16Xipfenz0kskhxH/JSbB3flWsSIaBqh1FNpGO5f2szi31+WU7iv9qm+0JsdWucUWqpwYxda59wnpKHDO9ofY9HK6ft4Ws7IZDbDY1jUcBqhHt9q0OEU/aSYoZguTU97YQtwTZlP1ztHBH8H7Tum1U7DbhvoH8zb8qMQgXfVEadBo1EJK/lMUOGu5YsD45xabkURie65QarJQAnqkQw154Jzcga77bmEoFDGmGQOLVWrom/oxjg6EDBkVnnv7m89UHxcMc8eg+ibNvGeYjsKbDghNYXZYSMXMInZe3sX9hN5LfMusO4rH17c7RvTDqkSBirOhJwNlrnUMtTtxeCiwOX0htSuSHROfTtCL2quVpx286fezflhsQCjMH+C5TkrWFoenE4Bk55yz+dF+VS3TmHU5p1RwFzVLhKMFaiQo+tZWT/u4zuwTdE3YpRpMOaWkAiPw9He4xtHmnBRp+vEJOZQH0z62+lJr4bnxl5c0ZPWd2EYHbWhn2g2bdaFYUjoVum0o4VUyYPFhz5RoK5zR6Q+wOuaec7xXcNwm5wlko0UpRQIp64+AqZVwv9fPx+EJ72CX7hnspxjPRpwVYmOk8r91xZMA5vbQqsSuTjq2+mqDMUATICEXsG+VKDyoiJUTqyVVw3Pk2WYTpnwdwdjCivrh6sR5yIAMlQpgNg3YMdPtrQg0EarUHycPb9NZs9epidCbvGda08iJTtqO3NP11A0vfjkl3vHD7XrbZnNW4w3V+8+hmS5kmIKTMrmfToVavlJpS5zyaazoJHF+gIdeCXa+IwChmQjS0dB1Ldlz+A+pjXOUEFS6t2kVmndwlCcOCNRm76Z8pldtzXZD+ydD55dDpXPwFK9iunUIfCd765sU/hrGe6hNsMAiUJ0xGRwJKLFS1Wx5C7WMbtgnYCHizUrcovHk0XtZA6VVYSnaszep0CEg36O9UqhwAXU0Tnq8NJIJ56uJCdGj8Jzwabbfat6WH1+gCrRtC2dOgwfYHvCwnYTAabPDCGWWZcaaE8PnInUJLE0Fyaz8PC6DzQLGqxFytHx++FEf9iZxbiuGamUSLSfQMNr/oL9nkYkTJOmGQcte8cVJNRwWCnsmQRpO5oLIyHcnc54tEhH8A4Ih80mGlHt/6OxpY5HQBhzN/6XQUVqChz25xdO8KKoLSZn2tnTRwbt8FdWxwD+ipigCNyxo+05p/++36npelZIg9sR9fKE9QMdncLLHPUvdZo80EjhOS0KX/lpOJw5h5llVo5/CEz9zON867Td9nIBWgqDc9kBk0y161+MW7Ir+2aD5axj4+pbdZ3gxtf8J0KaTE5a5eOtJBFfLDMhUj3aL2HDwJB7OpgnlsAgutj+n45SB+nZHoKF7QiX3v5y3qIdJm3P4RwB20wVY8TkOMl6SgGDbAD5aKMiKablkXTzLmN9Jn8CQKhwnPVQzxogu3XSZT9XmcLrmF8Xcw05qHBK8YPngoLt07SJ8wb73JwF1U3jI6z7BRDmgi/qEwGbBqu4kMps2SeP/9u1ARExjgZozO58nHxF0AVsVu4ddnizKRSqgcxvA5PUDZdlWccU5cy2D3c/tSQVZB1BGKZuFZ4JcpocX+PbdHe9U8f3AIdsTuCCTkpfq3ohVBAAFvUFad5KnCikSD1no38cM5AmV7NldPfcv7HZPu51m3yDIU7wlxpodTcGOubxABvHpTXt0bb3NKP7I5nDdjDSORZWaYrFvdm/7r/2KAAAA=";
//#endregion
//#region src/games/iron/art/paint/skins/tread.webp?url
var tread_default = new URL("tread-CHC7ezdG.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/barebones.webp?url
var barebones_default = new URL("barebones-C1DcwM_R.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/bigstomp.webp?url
var bigstomp_default = new URL("bigstomp-BGP3ccZi.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/chromedome.webp?url
var chromedome_default = new URL("chromedome-i0Kdeci_.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/hookjaw.webp?url
var hookjaw_default = new URL("hookjaw-UGN9CxaN.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/inferno.webp?url
var inferno_default = new URL("inferno-Q9gWho0N.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/mudlark.webp?url
var mudlark_default = new URL("mudlark-G6iLF9bL.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/nighthawk.webp?url
var nighthawk_default = new URL("nighthawk-C3rnjBRJ.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/roadtitan.webp?url
var roadtitan_default = new URL("roadtitan-DW_eB4KV.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/emblems/sandflea.webp?url
var sandflea_default = new URL("sandflea-CwMYvP1K.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/cars.ts
var SKINS = /* #__PURE__ */ Object.assign({
	"./art/paint/skins/chrome.webp": chrome_default,
	"./art/paint/skins/dark.webp": dark_default,
	"./art/paint/skins/glass.webp": glass_default,
	"./art/paint/skins/heavy.webp": heavy_default,
	"./art/paint/skins/muscle.webp": muscle_default,
	"./art/paint/skins/sprint.webp": sprint_default,
	"./art/paint/skins/tread.webp": tread_default
});
var EMBLEMS = /* #__PURE__ */ Object.assign({
	"./art/paint/emblems/barebones.webp": barebones_default,
	"./art/paint/emblems/bigstomp.webp": bigstomp_default,
	"./art/paint/emblems/chromedome.webp": chromedome_default,
	"./art/paint/emblems/hookjaw.webp": hookjaw_default,
	"./art/paint/emblems/inferno.webp": inferno_default,
	"./art/paint/emblems/mudlark.webp": mudlark_default,
	"./art/paint/emblems/nighthawk.webp": nighthawk_default,
	"./art/paint/emblems/roadtitan.webp": roadtitan_default,
	"./art/paint/emblems/sandflea.webp": sandflea_default
});
var loader = new TextureLoader();
var textures = /* @__PURE__ */ new Map();
/** A painted texture by file (fetched once, shared by every car); null when there is no painting. */
function textureOf(url, repeat = [1, 1]) {
	if (!url) return null;
	let t = textures.get(url);
	if (t === void 0) {
		t = loader.load(url);
		t.colorSpace = SRGBColorSpace;
		t.wrapS = t.wrapT = RepeatWrapping;
		t.repeat.set(...repeat);
		t.anisotropy = 4;
		textures.set(url, t);
	}
	return t;
}
var skinUrl = (name) => SKINS[`./art/paint/skins/${name}.webp`];
var SKIN_LOOK = {
	sprint: {
		metalness: .3,
		roughness: .55
	},
	muscle: {
		metalness: .4,
		roughness: .35
	},
	heavy: {
		metalness: .35,
		roughness: .6
	},
	dark: {
		metalness: .5,
		roughness: .6
	},
	chrome: {
		metalness: .85,
		roughness: .25
	},
	glass: {
		metalness: .6,
		roughness: .15
	}
};
var skinMats = /* @__PURE__ */ new Map();
function skinMat(k) {
	let m = skinMats.get(k);
	if (!m) {
		m = new MeshStandardMaterial({
			vertexColors: true,
			flatShading: true,
			...SKIN_LOOK[k],
			map: textureOf(skinUrl(k))
		});
		skinMats.set(k, m);
	}
	return m;
}
var glowMat = new MeshBasicMaterial({
	vertexColors: true,
	toneMapped: false
});
var sidewallMat = new MeshStandardMaterial({
	color: "#202124",
	roughness: .9,
	flatShading: true
});
var treadMat = new MeshStandardMaterial({
	color: "#4a4c50",
	roughness: .95,
	flatShading: true,
	map: textureOf(skinUrl("tread"), [4, 1])
});
if (!treadMat.map) treadMat.color.set("#202124");
/** Tyre: the tread round the outside, plain rubber on the two faces. */
var tyreMats = [
	treadMat,
	sidewallMat,
	sidewallMat
];
var hubMat = new MeshStandardMaterial({
	color: "#c9ccd1",
	metalness: .8,
	roughness: .3,
	flatShading: true
});
/** Metres of car per repeat of a skin. */
var SKIN_SPAN = 2.4;
/** Wraps a part's faces in its skin: each face takes the texture flat across it, by its size in metres. */
function boxUv(g) {
	const pos = g.attributes.position;
	const nor = g.attributes.normal;
	const uv = new Float32Array(pos.count * 2);
	for (let i = 0; i < pos.count; i++) {
		const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i));
		const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
		const [u, v] = ax >= ay && ax >= az ? [z, y] : ay >= az ? [x, z] : [x, y];
		uv[i * 2] = u / SKIN_SPAN;
		uv[i * 2 + 1] = v / SKIN_SPAN;
	}
	g.setAttribute("uv", new BufferAttribute(uv, 2));
}
function partGeometry(p) {
	const g = new BoxGeometry(...p.size);
	if (p.taper !== void 0 && p.taper !== 1) {
		const pos = g.attributes.position;
		for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0) {
			pos.setX(i, pos.getX(i) * p.taper);
			pos.setZ(i, pos.getZ(i) * (.5 + p.taper / 2));
		}
	}
	if (p.tilt) g.rotateZ(p.tilt);
	g.translate(...p.at);
	const c = new Color(p.colour);
	const pos = g.attributes.position;
	const colours = new Float32Array(pos.count * 3);
	const lo = p.at[1] - p.size[1] / 2;
	for (let i = 0; i < pos.count; i++) {
		const k = p.glow ? 1 : .7 + .3 * Math.min(1, Math.max(0, (pos.getY(i) - lo) / p.size[1]));
		colours[i * 3] = c.r * k;
		colours[i * 3 + 1] = c.g * k;
		colours[i * 3 + 2] = c.b * k;
	}
	g.setAttribute("color", new BufferAttribute(colours, 3));
	boxUv(g);
	return g;
}
var DARK = "#1d1f23";
var CHROME = "#d9dde3";
var GLASS = "#26364a";
var HEAD = "#fff6c8";
var TAIL = "#ff3030";
/** The same part again on the other side (z mirrored). */
var pair = (p) => [p, {
	...p,
	at: [
		p.at[0],
		p.at[1],
		-p.at[2]
	]
}];
function shape(def) {
	const P = def.paint;
	const T = def.trim;
	switch (def.body) {
		case "hatch": return {
			wheelR: .4,
			wheelW: .32,
			axle: [1.2, -1.15],
			track: .85,
			exhausts: [[
				-1.85,
				.42,
				.55
			]],
			parts: [
				{
					size: [
						3.6,
						.62,
						1.8
					],
					at: [
						0,
						.62,
						0
					],
					colour: P
				},
				{
					size: [
						2,
						.66,
						1.62
					],
					at: [
						-.25,
						1.25,
						0
					],
					colour: P,
					taper: .78
				},
				{
					size: [
						1.4,
						.5,
						1.64
					],
					at: [
						-.25,
						1.24,
						0
					],
					colour: GLASS,
					taper: .8
				},
				{
					size: [
						3.7,
						.18,
						1.86
					],
					at: [
						0,
						.32,
						0
					],
					colour: T
				},
				{
					size: [
						.5,
						.12,
						1.4
					],
					at: [
						.15,
						1.62,
						0
					],
					colour: DARK
				},
				...[
					-.45,
					-.15,
					.15,
					.45
				].map((z) => ({
					size: [
						.18,
						.2,
						.22
					],
					at: [
						.3,
						1.74,
						z
					],
					colour: HEAD,
					glow: true
				})),
				...pair({
					size: [
						.06,
						.16,
						.36
					],
					at: [
						1.81,
						.72,
						.6
					],
					colour: HEAD,
					glow: true
				}),
				...pair({
					size: [
						.06,
						.16,
						.3
					],
					at: [
						-1.81,
						.78,
						.65
					],
					colour: TAIL,
					glow: true
				}),
				...pair({
					size: [
						.08,
						.4,
						.34
					],
					at: [
						-1.6,
						.25,
						.7
					],
					colour: DARK
				}),
				{
					size: [
						.9,
						.1,
						.5
					],
					at: [
						-.9,
						.95,
						.5
					],
					colour: "#7a4a1e"
				},
				{
					size: [
						.7,
						.1,
						.4
					],
					at: [
						.9,
						.94,
						-.45
					],
					colour: "#7a4a1e"
				}
			]
		};
		case "buggy": return {
			wheelR: .42,
			rearR: .56,
			wheelW: .42,
			axle: [1.25, -1.1],
			track: .95,
			exhausts: [[
				-1.75,
				1.05,
				.25
			], [
				-1.75,
				1.05,
				-.25
			]],
			parts: [
				{
					size: [
						3.2,
						.24,
						1.4
					],
					at: [
						0,
						.55,
						0
					],
					colour: DARK
				},
				{
					size: [
						1.4,
						.3,
						1.5
					],
					at: [
						.85,
						.75,
						0
					],
					colour: P,
					taper: .7,
					tilt: -.12
				},
				{
					size: [
						.9,
						.7,
						1.2
					],
					at: [
						-1.3,
						.95,
						0
					],
					colour: "#5c5f66"
				},
				{
					size: [
						.5,
						.8,
						.6
					],
					at: [
						-.25,
						.95,
						0
					],
					colour: T
				},
				...pair({
					size: [
						1.9,
						.08,
						.08
					],
					at: [
						-.25,
						1.65,
						.6
					],
					colour: P
				}),
				...pair({
					size: [
						.08,
						1.1,
						.08
					],
					at: [
						.55,
						1.15,
						.62
					],
					colour: P,
					tilt: -.35
				}),
				...pair({
					size: [
						.08,
						1.1,
						.08
					],
					at: [
						-1.05,
						1.15,
						.62
					],
					colour: P,
					tilt: .25
				}),
				{
					size: [
						.08,
						.08,
						1.24
					],
					at: [
						-.25,
						1.65,
						0
					],
					colour: P
				},
				...pair({
					size: [
						.08,
						.08,
						.6
					],
					at: [
						-1.75,
						1.05,
						.25
					],
					colour: CHROME
				}),
				...pair({
					size: [
						.1,
						.18,
						.18
					],
					at: [
						1.62,
						.95,
						.4
					],
					colour: HEAD,
					glow: true
				}),
				{
					size: [
						.25,
						.25,
						1.9
					],
					at: [
						1.5,
						.55,
						0
					],
					colour: T
				}
			]
		};
		case "street": return {
			wheelR: .37,
			wheelW: .36,
			axle: [1.3, -1.3],
			track: .9,
			exhausts: [[
				-2.02,
				.38,
				.35
			], [
				-2.02,
				.38,
				-.35
			]],
			parts: [
				{
					size: [
						3.95,
						.46,
						1.86
					],
					at: [
						0,
						.5,
						0
					],
					colour: P
				},
				{
					size: [
						1,
						.16,
						1.7
					],
					at: [
						1.25,
						.8,
						0
					],
					colour: P,
					taper: .9,
					tilt: -.08
				},
				{
					size: [
						1.6,
						.48,
						1.5
					],
					at: [
						-.35,
						.97,
						0
					],
					colour: GLASS,
					taper: .62
				},
				{
					size: [
						.5,
						.06,
						1.9
					],
					at: [
						-1.75,
						1.35,
						0
					],
					colour: T
				},
				...pair({
					size: [
						.1,
						.5,
						.08
					],
					at: [
						-1.75,
						1.08,
						.7
					],
					colour: DARK
				}),
				{
					size: [
						4,
						.12,
						.12
					],
					at: [
						0,
						.76,
						0
					],
					colour: T
				},
				...pair({
					size: [
						.06,
						.1,
						.5
					],
					at: [
						1.98,
						.6,
						.55
					],
					colour: HEAD,
					glow: true
				}),
				{
					size: [
						.06,
						.1,
						1.5
					],
					at: [
						-1.98,
						.66,
						0
					],
					colour: TAIL,
					glow: true
				}
			]
		};
		case "coupe": return {
			wheelR: .42,
			wheelW: .4,
			axle: [1.4, -1.35],
			track: .92,
			exhausts: [[
				-2.25,
				.4,
				.5
			], [
				-2.25,
				.4,
				-.5
			]],
			parts: [
				{
					size: [
						4.4,
						.66,
						1.96
					],
					at: [
						0,
						.65,
						0
					],
					colour: P
				},
				{
					size: [
						1.7,
						.56,
						1.66
					],
					at: [
						-.5,
						1.24,
						0
					],
					colour: GLASS,
					taper: .72
				},
				{
					size: [
						1.75,
						.08,
						1.4
					],
					at: [
						-.5,
						1.53,
						0
					],
					colour: P,
					taper: .9
				},
				{
					size: [
						.9,
						.24,
						.6
					],
					at: [
						1,
						1.08,
						0
					],
					colour: DARK
				},
				...pair({
					size: [
						2.4,
						.18,
						.04
					],
					at: [
						.6,
						.74,
						.99
					],
					colour: T
				}),
				...pair({
					size: [
						1.2,
						.12,
						.04
					],
					at: [
						1.2,
						.94,
						.99
					],
					colour: "#ffd43b"
				}),
				...pair({
					size: [
						.06,
						.16,
						.42
					],
					at: [
						2.21,
						.75,
						.6
					],
					colour: HEAD,
					glow: true
				}),
				...pair({
					size: [
						.06,
						.14,
						.5
					],
					at: [
						-2.21,
						.8,
						.55
					],
					colour: TAIL,
					glow: true
				}),
				{
					size: [
						.3,
						.06,
						1.9
					],
					at: [
						-2.1,
						1.05,
						0
					],
					colour: DARK
				},
				...pair({
					size: [
						.3,
						.12,
						.12
					],
					at: [
						-2.25,
						.4,
						.5
					],
					colour: CHROME
				})
			]
		};
		case "hotrod": return {
			wheelR: .38,
			rearR: .55,
			wheelW: .42,
			axle: [1.45, -1.25],
			track: .95,
			exhausts: [[
				.3,
				.85,
				.95
			], [
				.3,
				.85,
				-.95
			]],
			parts: [
				{
					size: [
						4,
						.5,
						1.4
					],
					at: [
						0,
						.68,
						0
					],
					colour: P
				},
				{
					size: [
						1.5,
						.72,
						.95
					],
					at: [
						1,
						1.22,
						0
					],
					colour: CHROME
				},
				{
					size: [
						.5,
						.25,
						.7
					],
					at: [
						1,
						1.7,
						0
					],
					colour: DARK
				},
				{
					size: [
						.3,
						.35,
						.35
					],
					at: [
						1,
						1.95,
						0
					],
					colour: CHROME
				},
				{
					size: [
						1.3,
						.9,
						1.4
					],
					at: [
						-.75,
						1.35,
						0
					],
					colour: P,
					taper: .8
				},
				{
					size: [
						.95,
						.5,
						1.42
					],
					at: [
						-.7,
						1.45,
						0
					],
					colour: GLASS,
					taper: .8
				},
				...pair({
					size: [
						1.6,
						.1,
						.1
					],
					at: [
						.9,
						.85,
						.85
					],
					colour: CHROME,
					tilt: .12
				}),
				...pair({
					size: [
						.4,
						.06,
						.04
					],
					at: [
						-.75,
						.95,
						.72
					],
					colour: T
				}),
				{
					size: [
						.12,
						.45,
						1
					],
					at: [
						1.95,
						.9,
						0
					],
					colour: CHROME
				},
				...pair({
					size: [
						.18,
						.24,
						.24
					],
					at: [
						1.85,
						1.15,
						.6
					],
					colour: HEAD,
					glow: true
				}),
				...pair({
					size: [
						.06,
						.14,
						.2
					],
					at: [
						-2.02,
						.75,
						.5
					],
					colour: TAIL,
					glow: true
				})
			]
		};
		case "pursuit": return {
			wheelR: .41,
			wheelW: .38,
			axle: [1.4, -1.35],
			track: .92,
			exhausts: [[
				-2.25,
				.38,
				.55
			], [
				-2.25,
				.38,
				-.55
			]],
			parts: [
				{
					size: [
						4.4,
						.56,
						1.96
					],
					at: [
						0,
						.58,
						0
					],
					colour: P
				},
				{
					size: [
						1.9,
						.5,
						1.7
					],
					at: [
						-.35,
						1.1,
						0
					],
					colour: GLASS,
					taper: .66
				},
				{
					size: [
						1.95,
						.06,
						1.3
					],
					at: [
						-.35,
						1.36,
						0
					],
					colour: P,
					taper: .9
				},
				{
					size: [
						.24,
						.12,
						.5
					],
					at: [
						-.35,
						1.45,
						.3
					],
					colour: "#ff2d2d",
					glow: true
				},
				{
					size: [
						.24,
						.12,
						.5
					],
					at: [
						-.35,
						1.45,
						-.3
					],
					colour: "#3b6dff",
					glow: true
				},
				{
					size: [
						.2,
						.5,
						1.6
					],
					at: [
						2.3,
						.55,
						0
					],
					colour: DARK
				},
				...pair({
					size: [
						4.4,
						.06,
						.04
					],
					at: [
						0,
						.68,
						.99
					],
					colour: T
				}),
				...pair({
					size: [
						.06,
						.08,
						.5
					],
					at: [
						2.21,
						.72,
						.6
					],
					colour: HEAD,
					glow: true
				}),
				{
					size: [
						.06,
						.08,
						1.6
					],
					at: [
						-2.21,
						.74,
						0
					],
					colour: TAIL,
					glow: true
				}
			]
		};
		case "monster": return {
			wheelR: .95,
			wheelW: .75,
			axle: [1.35, -1.35],
			track: 1.3,
			exhausts: [[
				-1.2,
				2.6,
				.45
			], [
				-1.2,
				2.6,
				-.45
			]],
			parts: [
				{
					size: [
						3,
						.3,
						1.2
					],
					at: [
						0,
						1,
						0
					],
					colour: DARK
				},
				...pair({
					size: [
						.14,
						.9,
						.14
					],
					at: [
						1.35,
						1.2,
						.85
					],
					colour: "#fcc419",
					tilt: .2
				}),
				...pair({
					size: [
						.14,
						.9,
						.14
					],
					at: [
						-1.35,
						1.2,
						.85
					],
					colour: "#fcc419",
					tilt: -.2
				}),
				{
					size: [
						3.8,
						.75,
						2.1
					],
					at: [
						0,
						1.85,
						0
					],
					colour: P
				},
				{
					size: [
						1.8,
						.8,
						1.9
					],
					at: [
						-.35,
						2.55,
						0
					],
					colour: P,
					taper: .8
				},
				{
					size: [
						1.3,
						.55,
						1.92
					],
					at: [
						-.25,
						2.6,
						0
					],
					colour: GLASS,
					taper: .8
				},
				...pair({
					size: [
						3.6,
						.14,
						.06
					],
					at: [
						0,
						1.85,
						1.06
					],
					colour: T
				}),
				...pair({
					size: [
						.1,
						.9,
						.12
					],
					at: [
						-1.2,
						2.15,
						.45
					],
					colour: CHROME
				}),
				...[
					-.6,
					-.2,
					.2,
					.6
				].map((z) => ({
					size: [
						.16,
						.18,
						.2
					],
					at: [
						-.15,
						3.03,
						z
					],
					colour: HEAD,
					glow: true
				})),
				...pair({
					size: [
						.06,
						.18,
						.4
					],
					at: [
						1.91,
						1.95,
						.65
					],
					colour: HEAD,
					glow: true
				}),
				{
					size: [
						.25,
						.35,
						2.2
					],
					at: [
						2,
						1.55,
						0
					],
					colour: CHROME
				}
			]
		};
		case "rig": return {
			wheelR: .55,
			wheelW: .5,
			axle: [1.6, -1.4],
			track: 1,
			exhausts: [[
				.1,
				3.4,
				1.05
			], [
				.1,
				3.4,
				-1.05
			]],
			parts: [
				{
					size: [
						4.6,
						.5,
						1.6
					],
					at: [
						-.2,
						.75,
						0
					],
					colour: DARK
				},
				{
					size: [
						1.9,
						1.9,
						2.2
					],
					at: [
						1.05,
						1.95,
						0
					],
					colour: P
				},
				{
					size: [
						.4,
						1.25,
						2.24
					],
					at: [
						1.95,
						1.5,
						0
					],
					colour: CHROME
				},
				{
					size: [
						.3,
						.7,
						2.1
					],
					at: [
						1.9,
						2.45,
						0
					],
					colour: GLASS,
					tilt: .12
				},
				{
					size: [
						1.1,
						2.1,
						2
					],
					at: [
						-.3,
						2.05,
						0
					],
					colour: P,
					taper: .92
				},
				{
					size: [
						.6,
						.35,
						2
					],
					at: [
						.4,
						3.08,
						0
					],
					colour: T,
					taper: .7
				},
				...pair({
					size: [
						.16,
						2,
						.16
					],
					at: [
						.1,
						2.4,
						1.05
					],
					colour: CHROME
				}),
				...pair({
					size: [
						1.2,
						.5,
						.3
					],
					at: [
						-1.6,
						1,
						.95
					],
					colour: T
				}),
				...pair({
					size: [
						.06,
						.2,
						.4
					],
					at: [
						2.16,
						1,
						.75
					],
					colour: HEAD,
					glow: true
				}),
				...[
					-.75,
					-.25,
					.25,
					.75
				].map((z) => ({
					size: [
						.1,
						.12,
						.2
					],
					at: [
						1.5,
						3.02,
						z
					],
					colour: "#ffb300",
					glow: true
				})),
				...pair({
					size: [
						.06,
						.2,
						.25
					],
					at: [
						-2.52,
						.95,
						.6
					],
					colour: TAIL,
					glow: true
				})
			]
		};
		default: return {
			wheelR: .55,
			wheelW: .48,
			axle: [1.45, -1.35],
			track: 1,
			exhausts: [[
				-.2,
				2.75,
				.9
			]],
			parts: [
				{
					size: [
						4.4,
						.55,
						1.7
					],
					at: [
						0,
						.8,
						0
					],
					colour: DARK
				},
				{
					size: [
						1.7,
						1.5,
						2.1
					],
					at: [
						1.15,
						1.75,
						0
					],
					colour: P,
					taper: .88
				},
				{
					size: [
						.3,
						.6,
						2
					],
					at: [
						1.95,
						1.95,
						0
					],
					colour: GLASS,
					tilt: .15
				},
				{
					size: [
						2.3,
						.4,
						2.1
					],
					at: [
						-1,
						1.25,
						0
					],
					colour: T
				},
				{
					size: [
						.5,
						.7,
						.5
					],
					at: [
						-.6,
						1.75,
						0
					],
					colour: "#fab005"
				},
				{
					size: [
						2.2,
						.22,
						.22
					],
					at: [
						-1.45,
						2.35,
						0
					],
					colour: "#fab005",
					tilt: .42
				},
				{
					size: [
						.1,
						.8,
						.1
					],
					at: [
						-2.45,
						2.4,
						0
					],
					colour: DARK
				},
				{
					size: [
						.3,
						.3,
						.12
					],
					at: [
						-2.45,
						1.95,
						0
					],
					colour: CHROME
				},
				{
					size: [
						.35,
						.5,
						2.3
					],
					at: [
						2.25,
						.85,
						0
					],
					colour: "#495057"
				},
				...pair({
					size: [
						1.6,
						.6,
						.06
					],
					at: [
						1.15,
						1.5,
						1.08
					],
					colour: "#495057"
				}),
				{
					size: [
						.12,
						2,
						.12
					],
					at: [
						-.2,
						1.9,
						.9
					],
					colour: CHROME
				},
				{
					size: [
						.3,
						.15,
						1.4
					],
					at: [
						1.25,
						2.58,
						0
					],
					colour: "#ff922b",
					glow: true
				},
				...pair({
					size: [
						.06,
						.2,
						.35
					],
					at: [
						2.43,
						1,
						.8
					],
					colour: HEAD,
					glow: true
				}),
				...pair({
					size: [
						.06,
						.18,
						.25
					],
					at: [
						-2.21,
						1,
						.75
					],
					colour: TAIL,
					glow: true
				})
			]
		};
	}
}
var wheelGeo = new CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2);
var hubGeo = new CylinderGeometry(.55, .55, 1.04, 6).rotateX(Math.PI / 2);
/** A Garage decal (garage.ts) on both sides of the car's biggest painted box: flat strips in the side's plane. */
function decalParts(parts, paint, d) {
	const body = parts.filter((p) => p.colour === paint).sort((a, b) => b.size[0] * b.size[1] * b.size[2] - a.size[0] * a.size[1] * a.size[2])[0];
	if (!body) return [];
	const [len, h, wide] = body.size;
	const [x0, y0, z0] = body.at;
	const z = z0 + wide / 2 + .015;
	const strip = (x, y, l, t, tilt = 0) => pair({
		size: [
			l,
			t,
			.02
		],
		at: [
			x,
			y,
			z
		],
		colour: d.colour,
		...tilt ? { tilt } : {}
	});
	switch (d.kind) {
		case "stripe": return strip(x0, y0, len * .86, Math.min(.16, h * .3));
		case "twin": return [...strip(x0, y0 + h * .18, len * .86, .07), ...strip(x0, y0 - h * .18, len * .86, .07)];
		case "checks": {
			const out = [];
			const n = 8;
			const sq = Math.min(len * .8 / n, h * .4);
			for (let i = 0; i < n; i++) out.push(...strip(x0 - len * .8 / 2 + sq * (i + .5), y0 + (i % 2 ? sq / 2 : -sq / 2), sq, sq));
			return out;
		}
		case "bolts": {
			const seg = len * .18;
			return [
				-1,
				0,
				1
			].flatMap((i) => strip(x0 + i * seg, y0 + (i === 0 ? -.04 : .04), seg * 1.1, .07, i === 0 ? .5 : -.5));
		}
		case "ladder": {
			const rail = Math.min(.06, h * .08);
			const gap = Math.min(.34, h * .4);
			const l = len * .86;
			const out = [...strip(x0, y0 + gap / 2, l, rail), ...strip(x0, y0 - gap / 2, l, rail)];
			const n = 9;
			for (let i = 0; i < n; i++) out.push(...pair({
				size: [
					rail,
					gap,
					.02
				],
				at: [
					x0 - l / 2 + l * (i + .5) / n,
					y0,
					z
				],
				colour: d.colour
			}));
			return out;
		}
		case "stars": return [
			-1,
			0,
			1
		].flatMap((i) => [...strip(x0 + i * len * .25, y0, .18, .18, Math.PI / 4), ...strip(x0 + i * len * .25, y0, .06, .26)]);
	}
}
var hubMats = /* @__PURE__ */ new Map();
var hubMatOf = (c) => {
	if (!c) return hubMat;
	let m = hubMats.get(c);
	if (!m) hubMats.set(c, m = new MeshStandardMaterial({
		color: c,
		metalness: .7,
		roughness: .3,
		flatShading: true
	}));
	return m;
};
var DARKS = /* @__PURE__ */ new Set([
	DARK,
	"#495057",
	"#5c5f66"
]);
var skinOf = (p, cls) => p.colour === GLASS ? "glass" : p.colour === CHROME ? "chrome" : DARKS.has(p.colour) ? "dark" : cls;
var badgeGeo = new PlaneGeometry(1, 1);
var badgeMats = /* @__PURE__ */ new Map();
function badgeMat(id) {
	let m = badgeMats.get(id);
	if (m === void 0) {
		const map = textureOf(EMBLEMS[`./art/paint/emblems/${id}.webp`]);
		if (map) map.wrapS = map.wrapT = ClampToEdgeWrapping;
		m = map ? new MeshStandardMaterial({
			map,
			transparent: true,
			alphaTest: .4,
			metalness: .2,
			roughness: .5,
			polygonOffset: true,
			polygonOffsetFactor: -2
		}) : null;
		badgeMats.set(id, m);
	}
	return m;
}
/** The car's painted door badge on both sides of its biggest painted box (over any Garage decal). */
function badges(def, parts, paint) {
	const mat = badgeMat(def.id);
	const body = parts.filter((p) => p.colour === paint && !p.glow).sort((a, b) => b.size[0] * b.size[1] - a.size[0] * a.size[1])[0];
	if (!mat || !body) return [];
	const [len, h, wide] = body.size;
	const size = Math.min(h * .92, len * .3, .8);
	const x = body.at[0] + len * .1;
	const y = body.at[1];
	const over = (a, half, at, sz) => Math.abs(a - at) < half + sz / 2;
	const out = Math.max(body.at[2] + wide / 2, ...parts.filter((p) => !p.glow && p.at[2] >= 0 && over(x, size / 2, p.at[0], p.size[0]) && over(y, size / 2, p.at[1], p.size[1])).map((p) => p.at[2] + p.size[2] / 2));
	return [1, -1].map((side) => {
		const b = new Mesh(badgeGeo, mat);
		b.scale.set(size, size, 1);
		b.position.set(x, y, side * (out + .03));
		if (side < 0) b.rotation.y = Math.PI;
		return b;
	});
}
function buildCar(base, look = {}) {
	const def = look.paint ? {
		...base,
		paint: look.paint[0],
		trim: look.paint[1] ?? base.trim
	} : base;
	const s = shape(def);
	if (look.decal) s.parts.push(...decalParts(s.parts, def.paint, look.decal));
	const group = new Group();
	const body = new Group();
	group.add(body);
	const bySkin = /* @__PURE__ */ new Map();
	for (const p of s.parts) {
		if (p.glow) continue;
		const k = skinOf(p, def.cls);
		bySkin.set(k, [...bySkin.get(k) ?? [], partGeometry(p)]);
	}
	for (const [k, geos] of bySkin) body.add(new Mesh(mergeGeometries(geos), skinMat(k)));
	const glow = s.parts.filter((p) => p.glow).map(partGeometry);
	if (glow.length) body.add(new Mesh(mergeGeometries(glow), glowMat));
	for (const b of badges(def, s.parts, def.paint)) body.add(b);
	const wheels = [];
	const front = [];
	for (const [ax, isFront] of [[s.axle[0], true], [s.axle[1], false]]) {
		const r = isFront ? s.wheelR : s.rearR ?? s.wheelR;
		for (const side of [1, -1]) {
			const w = new Mesh(wheelGeo, tyreMats);
			w.scale.set(r, r, s.wheelW);
			w.add(new Mesh(hubGeo, hubMatOf(look.hub)));
			w.position.set(ax, r, side * s.track);
			group.add(w);
			wheels.push(w);
			if (isFront) front.push(w);
		}
	}
	if (def.body === "rig") for (const side of [1, -1]) {
		const w = new Mesh(wheelGeo, tyreMats);
		w.scale.set(s.wheelR, s.wheelR, s.wheelW);
		w.add(new Mesh(hubGeo, hubMatOf(look.hub)));
		w.position.set(s.axle[1] - 1.2, s.wheelR, side * s.track);
		group.add(w);
		wheels.push(w);
	}
	return {
		group,
		body,
		wheels,
		front,
		exhausts: s.exhausts.map(([x, y, z]) => new Vector3(x, y, z)),
		wheelR: s.wheelR
	};
}
//#endregion
export { buildCar as t };
