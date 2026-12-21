//#region src/games/boostball/engine/sim/vec.ts
var v3 = (x = 0, y = 0, z = 0) => ({
	x,
	y,
	z
});
var add = (a, b) => ({
	x: a.x + b.x,
	y: a.y + b.y,
	z: a.z + b.z
});
var sub = (a, b) => ({
	x: a.x - b.x,
	y: a.y - b.y,
	z: a.z - b.z
});
var scale = (a, s) => ({
	x: a.x * s,
	y: a.y * s,
	z: a.z * s
});
var addScaled = (a, b, s) => ({
	x: a.x + b.x * s,
	y: a.y + b.y * s,
	z: a.z + b.z * s
});
var dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
var cross = (a, b) => ({
	x: a.y * b.z - a.z * b.y,
	y: a.z * b.x - a.x * b.z,
	z: a.x * b.y - a.y * b.x
});
var len2 = (a) => a.x * a.x + a.y * a.y + a.z * a.z;
var len = (a) => Math.sqrt(len2(a));
var norm = (a) => {
	const l = len(a);
	return l > 1e-12 ? {
		x: a.x / l,
		y: a.y / l,
		z: a.z / l
	} : {
		x: 0,
		y: 0,
		z: 0
	};
};
var lerp = (a, b, t) => a + (b - a) * t;
var clamp = (x, lo, hi) => x < lo ? lo : x > hi ? hi : x;
var sgn = (x) => x > 0 ? 1 : x < 0 ? -1 : 0;
var m3Identity = () => [
	1,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	1
];
var m3Col = (m, c) => ({
	x: m[c],
	y: m[3 + c],
	z: m[6 + c]
});
var m3MulV = (m, v) => ({
	x: m[0] * v.x + m[1] * v.y + m[2] * v.z,
	y: m[3] * v.x + m[4] * v.y + m[5] * v.z,
	z: m[6] * v.x + m[7] * v.y + m[8] * v.z
});
var m3TMulV = (m, v) => ({
	x: m[0] * v.x + m[3] * v.y + m[6] * v.z,
	y: m[1] * v.x + m[4] * v.y + m[7] * v.z,
	z: m[2] * v.x + m[5] * v.y + m[8] * v.z
});
var quatIdentity = () => ({
	x: 0,
	y: 0,
	z: 0,
	w: 1
});
var quatMul = (a, b) => ({
	x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
	y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
	z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
	w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z
});
var quatNorm = (q) => {
	const l = Math.sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w) || 1;
	return {
		x: q.x / l,
		y: q.y / l,
		z: q.z / l,
		w: q.w / l
	};
};
var quatFromAxisAngle = (axis, angle) => {
	const h = angle * .5;
	const s = Math.sin(h);
	return {
		x: axis.x * s,
		y: axis.y * s,
		z: axis.z * s,
		w: Math.cos(h)
	};
};
var quatToM3 = (q) => {
	const { x, y, z, w } = q;
	const xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, wx = w * x, wy = w * y, wz = w * z;
	return [
		1 - 2 * (yy + zz),
		2 * (xy - wz),
		2 * (xz + wy),
		2 * (xy + wz),
		1 - 2 * (xx + zz),
		2 * (yz - wx),
		2 * (xz - wy),
		2 * (yz + wx),
		1 - 2 * (xx + yy)
	];
};
var quatFromYawPitchRoll = (yaw, pitch, roll) => {
	const qy = quatFromAxisAngle({
		x: 0,
		y: 0,
		z: 1
	}, yaw);
	const qp = quatFromAxisAngle({
		x: 0,
		y: 1,
		z: 0
	}, -pitch);
	const qr = quatFromAxisAngle({
		x: 1,
		y: 0,
		z: 0
	}, roll);
	return quatNorm(quatMul(quatMul(qy, qp), qr));
};
var quatIntegrate = (q, w, dt) => {
	const a = len(w) * dt;
	if (a < 1e-9) return q;
	return quatNorm(quatMul(quatFromAxisAngle(norm(w), a), q));
};
var curve = (c, x, fallback = 1) => {
	if (c.length === 0) return fallback;
	if (x <= c[0][0]) return c[0][1];
	for (let i = 1; i < c.length; i++) if (x <= c[i][0]) {
		const [x0, y0] = c[i - 1];
		const [x1, y1] = c[i];
		return y0 + (x - x0) / (x1 - x0) * (y1 - y0);
	}
	return c[c.length - 1][1];
};
//#endregion
export { v3 as S, quatIntegrate as _, curve as a, sgn as b, len2 as c, m3Identity as d, m3MulV as f, quatIdentity as g, quatFromYawPitchRoll as h, cross as i, lerp as l, norm as m, addScaled as n, dot as o, m3TMulV as p, clamp as r, len as s, add as t, m3Col as u, quatToM3 as v, sub as x, scale as y };
