import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// A turbofan, built from code: no model file. It has four controls.
//   build (0 to 1): the parts fly in one after another, drawn as a CAD model: white, with inked edges.
//   texture (0 to 1): a sweep from intake to exhaust turns the drawing into metal, paint and shadow.
//   alive (0 to 1): the shafts spin, the combustor glows and air streams through.
//   drag: the visitor can turn it.
// The engine's axis is X, with the intake at -X.

export type EngineLabel = { id: string; x: number; y: number; visible: boolean };

export type Engine = {
	setBuild(v: number): void;
	/** 0 to 1: a sweep along the engine that turns the CAD drawing into the finished, textured model. */
	setTexture(v: number): void;
	setAlive(v: number): void;
	/** 0 to 1: pull the finished engine apart along its shaft. */
	setExplode(v: number): void;
	/** Where to look from: turn (radians, 0 is the usual three-quarter view) and tilt. */
	setView(yaw: number, pitch: number): void;
	setAir(on: boolean): void;
	setPaint(color: string): void;
	/** Reduced motion: no sway, no bob. It only moves when the visitor moves it. */
	setCalm(on: boolean): void;
	/** A flash of light, for the moment it ships. */
	pulse(): void;
	resize(cssWidth: number, cssHeight: number, scale: number): void;
	setRunning(on: boolean): void;
	onFrame(cb: (labels: EngineLabel[]) => void): void;
	dispose(): void;
};

type Part = {
	group: THREE.Group;
	off: THREE.Vector3;
	ex: THREE.Vector3; // where it sits in the exploded view
	spin: number; // extra turn (radians) it unwinds while arriving
	mats: THREE.Material[];
	lines: THREE.LineBasicMaterial[];
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
	const t = clamp((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};
const backOut = (t: number) => {
	const c = 1.4;
	return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

export function createEngine(canvas: HTMLCanvasElement, accent = '#d93b12'): Engine {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
	renderer.setClearColor(0x000000, 0);
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.shadowMap.enabled = true;

	const scene = new THREE.Scene();
	const pmrem = new THREE.PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

	const camera = new THREE.PerspectiveCamera(26, 1.45, 0.1, 100);
	camera.position.set(0, 1.0, 11.9);
	camera.lookAt(-0.15, -0.05, 0);

	const key = new THREE.DirectionalLight(0xffffff, 2.2);
	key.position.set(-4, 6, 8);
	// The key light casts real shadows: blades on blades, the fan on the liner, the engine on the floor.
	key.castShadow = true;
	key.shadow.mapSize.set(2048, 2048);
	key.shadow.camera.left = key.shadow.camera.bottom = -5.5;
	key.shadow.camera.right = key.shadow.camera.top = 5.5;
	key.shadow.camera.near = 1;
	key.shadow.camera.far = 26;
	key.shadow.bias = -0.0006;
	key.shadow.normalBias = 0.03;
	key.shadow.radius = 5;
	scene.add(key);
	scene.add(new THREE.HemisphereLight(0xffffff, 0xcfd5e2, 0.55));
	const rim = new THREE.DirectionalLight(0x9fc4ff, 1.4);
	rim.position.set(6, 2, -6);
	scene.add(rim);

	/* ---------- materials ---------- */
	const M = {
		paint: () => new THREE.MeshPhysicalMaterial({ color: 0xf3f4f6, roughness: 0.32, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.25, side: THREE.DoubleSide }),
		liner: () => new THREE.MeshStandardMaterial({ color: 0x3a3e46, roughness: 0.55, metalness: 0.6, side: THREE.DoubleSide }),
		titanium: () => new THREE.MeshStandardMaterial({ color: 0xb4bac3, roughness: 0.3, metalness: 1 }),
		steel: () => new THREE.MeshStandardMaterial({ color: 0x868c96, roughness: 0.38, metalness: 1 }),
		dark: () => new THREE.MeshStandardMaterial({ color: 0x2b2e35, roughness: 0.45, metalness: 0.9, side: THREE.DoubleSide }),
		bronze: () => new THREE.MeshStandardMaterial({ color: 0xc19350, roughness: 0.34, metalness: 1 }),
		copper: () => new THREE.MeshStandardMaterial({ color: 0xcf7f3c, roughness: 0.3, metalness: 1 }),
		// metal that has been very hot; its heat colours are painted on per vertex, see the combustor
		hot: () => new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.34, metalness: 1, emissive: 0xff7a2a, emissiveIntensity: 0, side: THREE.DoubleSide }),
	};
	/* ---------- the CAD drawing ----------
	   Every surface carries a second look: a white model with inked edges, like a CAD view.
	   One number, the sweep, is a position along the engine's axis. Ahead of it a fragment is
	   drawn as CAD; behind it, as the finished material. Moving the sweep from the intake to the
	   exhaust morphs the drawing into the textured engine, with a bright line where they meet. */
	const cad = {
		sweep: { value: -99 },
		toEngine: { value: new THREE.Matrix4() },
		glow: { value: new THREE.Vector3() },
	};
	const CAD_VERT_HEAD = '#include <common>\nuniform mat4 uToEngine;\nvarying float vEngX;';
	const CAD_VERT_BODY = `#include <begin_vertex>
		vec4 cadPos = vec4(transformed, 1.0);
		#ifdef USE_INSTANCING
			cadPos = instanceMatrix * cadPos;
		#endif
		vEngX = (uToEngine * modelMatrix * cadPos).x;`;
	const CAD_FRAG_HEAD = '#include <common>\nuniform float uSweep;\nuniform vec3 uCadTint;\nuniform vec3 uGlow;\nvarying float vEngX;';
	const displayRGB = (c: THREE.Color) => {
		const o = { r: 0, g: 0, b: 0 };
		c.getRGB(o, THREE.SRGBColorSpace);
		return new THREE.Vector3(o.r, o.g, o.b);
	};
	cad.glow.value.copy(displayRGB(new THREE.Color(accent)));
	const CAD_WHITE = new THREE.Vector3(0.965, 0.968, 0.975);
	// Gives a surface material its CAD look. Accent parts keep their colour in the drawing.
	function drawn<T extends THREE.Material>(mat: T): T {
		if (mat.userData.cad) return mat;
		mat.userData.cad = true;
		const tint = mat.userData.accent ? displayRGB((mat as unknown as THREE.MeshStandardMaterial).color).multiplyScalar(1.14) : CAD_WHITE;
		mat.onBeforeCompile = (sh) => {
			sh.uniforms.uSweep = cad.sweep;
			sh.uniforms.uToEngine = cad.toEngine;
			sh.uniforms.uGlow = cad.glow;
			sh.uniforms.uCadTint = { value: tint };
			sh.vertexShader = sh.vertexShader.replace('#include <common>', CAD_VERT_HEAD).replace('#include <begin_vertex>', CAD_VERT_BODY);
			sh.fragmentShader = sh.fragmentShader.replace('#include <common>', CAD_FRAG_HEAD).replace(
				'#include <premultiplied_alpha_fragment>',
				`float cadDone = 1.0 - smoothstep(uSweep - 0.22, uSweep + 0.22, vEngX);
				float cadShade = 0.76 + 0.24 * dot(normalize(normal), normalize(vec3(-0.35, 0.6, 0.72)));
				// where a surface turns away from the eye it is inked, which draws the silhouette
				float cadRim = smoothstep(0.62, 0.97, 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))));
				vec3 cadCol = mix(uCadTint * cadShade, vec3(0.34, 0.38, 0.44), cadRim * 0.85);
				float cadEdge = 1.0 - smoothstep(0.0, 0.13, abs(vEngX - uSweep));
				gl_FragColor.rgb = mix(cadCol, gl_FragColor.rgb, cadDone) + uGlow * cadEdge * 0.6;
				#include <premultiplied_alpha_fragment>`,
			);
		};
		mat.customProgramCacheKey = () => 'cad-surface';
		return mat;
	}
	// The inked edges of the drawing. They are wiped away by the same sweep.
	const inks: THREE.LineSegments[] = [];
	function ink() {
		const lm = new THREE.LineBasicMaterial({ color: 0x3f4753, transparent: true, opacity: 0 });
		lm.onBeforeCompile = (sh) => {
			sh.uniforms.uSweep = cad.sweep;
			sh.uniforms.uToEngine = cad.toEngine;
			sh.vertexShader = sh.vertexShader.replace('#include <common>', CAD_VERT_HEAD).replace('#include <begin_vertex>', CAD_VERT_BODY);
			sh.fragmentShader = sh.fragmentShader
				.replace('#include <common>', '#include <common>\nuniform float uSweep;\nvarying float vEngX;')
				.replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.a *= smoothstep(uSweep - 0.22, uSweep + 0.22, vEngX);\n#include <premultiplied_alpha_fragment>');
		};
		lm.customProgramCacheKey = () => 'cad-ink';
		return lm;
	}

	const engine = new THREE.Group();
	const rig = new THREE.Group(); // turned by the pointer
	rig.add(engine);
	scene.add(rig);

	const parts: Part[] = [];
	const spinners: { obj: THREE.Object3D; speed: number }[] = [];

	function part(off: [number, number, number], ex: [number, number, number], spin = 0): Part {
		const p: Part = { group: new THREE.Group(), off: new THREE.Vector3(...off), ex: new THREE.Vector3(...ex).multiplyScalar(0.8), spin, mats: [], lines: [] };
		engine.add(p.group);
		parts.push(p);
		return p;
	}
	// Adds a mesh to a part, with its blueprint outline.
	function add(p: Part, geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = p.group, outline = true) {
		const mesh = new THREE.Mesh(geo, mat);
		mesh.castShadow = mesh.receiveShadow = true;
		parent.add(mesh);
		drawn(mat);
		if (!p.mats.includes(mat)) p.mats.push(mat);
		if (outline) {
			const lm = ink();
			const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), lm);
			mesh.add(lines);
			p.lines.push(lm);
			inks.push(lines);
		}
		return mesh;
	}
	// A shape turned around the engine's axis. Points are [radius, x]. `open` cuts a window so the inside shows.
	function lathe(points: [number, number][], open = 0, segments = 72) {
		const geo = new THREE.LatheGeometry(
			points.map(([r, x]) => new THREE.Vector2(r, x)),
			segments,
			open ? CUT_FROM : 0,
			open ? Math.PI * 2 - open : Math.PI * 2,
		);
		geo.rotateZ(-Math.PI / 2);
		return geo;
	}
	// Where a shell is cut open, the cut itself is painted, the way a technical cutaway shows it.
	const CUT_FROM = Math.PI * 0.62;
	function cutFaces(p: Part, loop: [number, number][], open: number) {
		const shape = new THREE.Shape(loop.map(([r, x]) => new THREE.Vector2(x, r)));
		const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(accent), roughness: 0.6, metalness: 0.05, side: THREE.DoubleSide });
		mat.userData.accent = true;
		[CUT_FROM, CUT_FROM + Math.PI * 2 - open].forEach((phi) => {
			const geo = new THREE.ShapeGeometry(shape);
			geo.rotateX(phi + Math.PI / 2);
			add(p, geo, mat, p.group, false);
		});
	}
	function disc(radius: number, thickness: number, x: number) {
		const geo = new THREE.CylinderGeometry(radius, radius, thickness, 48);
		geo.rotateZ(-Math.PI / 2);
		geo.translate(x, 0, 0);
		return geo;
	}
	// A ring of blades on one disc.
	function bladeRing(p: Part, parent: THREE.Object3D, mat: THREE.Material, x: number, rIn: number, rOut: number, count: number, chord: number, pitch: number, twist: number) {
		const len = rOut - rIn;
		const geo = new THREE.BoxGeometry(chord, len, chord * 0.06, 6, 12, 1);
		const pos = geo.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			const y = pos.getY(i);
			const span = y / len + 0.5; // 0 at the root, 1 at the tip
			const a = pitch + (span - 0.5) * twist;
			// wider in the middle, narrower at the tip, and swept back a little
			const px = pos.getX(i) * (0.8 + 0.5 * Math.sin(span * Math.PI * 0.85)) + chord * 0.22 * span * span;
			// curved across its width, like a wing, and thinner toward the tip
			const across = pos.getX(i) / (chord / 2);
			const pz = pos.getZ(i) * (1.4 - span * 0.8) + chord * 0.13 * (1 - across * across);
			pos.setXYZ(i, px * Math.cos(a) - pz * Math.sin(a), y + rIn + len / 2, px * Math.sin(a) + pz * Math.cos(a));
		}
		geo.computeVertexNormals();
		const mesh = new THREE.InstancedMesh(geo, mat, count);
		mesh.castShadow = mesh.receiveShadow = true;
		const m = new THREE.Matrix4();
		for (let i = 0; i < count; i++) {
			m.makeRotationX((i / count) * Math.PI * 2);
			m.setPosition(x, 0, 0);
			mesh.setMatrixAt(i, m);
		}
		parent.add(mesh);
		drawn(mat);
		if (!p.mats.includes(mat)) p.mats.push(mat);
		// the drawn outline of every blade in the ring, as one set of lines
		const one = new THREE.EdgesGeometry(geo, 40).attributes.position;
		const all = new Float32Array(one.count * 3 * count);
		const v = new THREE.Vector3();
		for (let i = 0; i < count; i++) {
			m.makeRotationX((i / count) * Math.PI * 2);
			m.setPosition(x, 0, 0);
			for (let j = 0; j < one.count; j++) {
				v.fromBufferAttribute(one, j).applyMatrix4(m);
				all[(i * one.count + j) * 3] = v.x;
				all[(i * one.count + j) * 3 + 1] = v.y;
				all[(i * one.count + j) * 3 + 2] = v.z;
			}
		}
		const lg = new THREE.BufferGeometry();
		lg.setAttribute('position', new THREE.BufferAttribute(all, 3));
		const lm = ink();
		const lines = new THREE.LineSegments(lg, lm);
		parent.add(lines);
		p.lines.push(lm);
		inks.push(lines);
		return mesh;
	}

	/* ---------- the parts, in the order they arrive ---------- */

	// 1. Shaft
	const shaft = part([0, 0, 0], [0, 0, 0]);
	const shaftGeo = new THREE.CylinderGeometry(0.085, 0.085, 5.2, 24);
	shaftGeo.rotateZ(-Math.PI / 2);
	shaftGeo.translate(0.35, 0, 0);
	add(shaft, shaftGeo, M.steel());

	// 2. Turbine (hot end)
	const turbine = part([3.4, 0, 0], [1.55, 0, 0], Math.PI);
	const turbineSpin = new THREE.Group();
	turbine.group.add(turbineSpin);
	const tm = M.bronze();
	const tmDisc = M.steel();
	[
		[1.55, 0.3, 0.78],
		[1.9, 0.34, 0.9],
		[2.25, 0.38, 1.02],
	].forEach(([x, rIn, rOut]) => {
		add(turbine, disc(rIn, 0.14, x), tmDisc, turbineSpin);
		bladeRing(turbine, turbineSpin, tm, x, rIn, rOut, 44, 0.16, 0.9, -0.5);
	});
	add(
		turbine,
		lathe([
			[0.2, 1.42],
			[0.3, 1.5],
			[0.36, 2.3],
			[0.2, 2.38],
		]),
		tmDisc,
		turbineSpin,
		false,
	);
	spinners.push({ obj: turbineSpin, speed: 1 });

	// 3. Combustor
	const combustor = part([0, 2.6, 0], [0.8, 0, 0]);
	const hot = M.hot();
	const chamber = lathe(
		[
			[0.38, 0.64],
			[0.52, 0.66],
			[0.62, 0.74],
			[0.66, 0.9],
			[0.66, 1.12],
			[0.6, 1.28],
			[0.46, 1.36],
			[0.38, 1.36],
		],
		0,
		48,
	);
	{
		// Heat tint: steel at the cool end, then straw, then the blue-violet of metal that has run hot.
		const ramp = [new THREE.Color(0x8d9096), new THREE.Color(0xb9995c), new THREE.Color(0x7a6a8c), new THREE.Color(0x565f86), new THREE.Color(0x7f838b)];
		const cp = chamber.attributes.position;
		const cols = new Float32Array(cp.count * 3);
		const c = new THREE.Color();
		for (let i = 0; i < cp.count; i++) {
			const t = clamp((cp.getX(i) - 0.64) / 0.72) * (ramp.length - 1);
			const k = Math.min(ramp.length - 2, Math.floor(t));
			c.copy(ramp[k]).lerp(ramp[k + 1], t - k);
			cols.set([c.r, c.g, c.b], i * 3);
		}
		chamber.setAttribute('color', new THREE.BufferAttribute(cols, 3));
	}
	add(combustor, chamber, hot);
	const nozzleMat = M.copper();
	for (let i = 0; i < 14; i++) {
		const g = new THREE.CylinderGeometry(0.035, 0.035, 0.26, 10);
		g.rotateZ(-Math.PI / 2);
		const a = (i / 14) * Math.PI * 2;
		g.translate(0.6, Math.cos(a) * 0.5, Math.sin(a) * 0.5);
		add(combustor, g, nozzleMat, combustor.group, false);
	}

	// 4. High-pressure compressor
	const hpc = part([0, -2.6, 0], [0.1, 0, 0], -Math.PI);
	const hpcSpin = new THREE.Group();
	hpc.group.add(hpcSpin);
	const hm = M.titanium();
	const hDisc = M.steel();
	for (let i = 0; i < 5; i++) {
		const x = -0.42 + i * 0.2;
		const rOut = 0.82 - i * 0.055;
		add(hpc, disc(0.34, 0.1, x), hDisc, hpcSpin, i === 0);
		bladeRing(hpc, hpcSpin, hm, x, 0.34, rOut, 38, 0.11, 0.8, 0.4);
	}
	add(
		hpc,
		lathe([
			[0.18, -0.52],
			[0.31, -0.46],
			[0.31, 0.44],
			[0.18, 0.5],
		]),
		hDisc,
		hpcSpin,
		false,
	);
	spinners.push({ obj: hpcSpin, speed: 1 });

	// 5. Low-pressure compressor
	const lpc = part([0, 2.8, 0], [-0.6, 0, 0], Math.PI);
	const lpcSpin = new THREE.Group();
	lpc.group.add(lpcSpin);
	const lm2 = M.titanium();
	const lDisc = M.steel();
	for (let i = 0; i < 3; i++) {
		const x = -1.22 + i * 0.24;
		add(lpc, disc(0.36, 0.12, x), lDisc, lpcSpin, i === 0);
		bladeRing(lpc, lpcSpin, lm2, x, 0.36, 0.98 - i * 0.05, 34, 0.15, 0.75, 0.45);
	}
	add(
		lpc,
		lathe([
			[0.18, -1.34],
			[0.33, -1.28],
			[0.33, -0.68],
			[0.18, -0.62],
		]),
		lDisc,
		lpcSpin,
		false,
	);
	spinners.push({ obj: lpcSpin, speed: 0.45 });

	// 6. Core casing, cut open toward the viewer
	const casing = part([0, 0, -3.4], [0.3, 1.7, -1.0]);
	add(
		casing,
		lathe(
			[
				[1.06, -1.42],
				[1.08, -0.62],
				[0.92, -0.45],
				[0.66, 0.5],
				[0.86, 0.7],
				[0.9, 1.35],
				[0.86, 1.48],
				[1.1, 2.42],
			],
			Math.PI * 0.86,
		),
		M.dark(),
	);
	{
		const skin: [number, number][] = [
			[1.06, -1.42],
			[1.08, -0.62],
			[0.92, -0.45],
			[0.66, 0.5],
			[0.86, 0.7],
			[0.9, 1.35],
			[0.86, 1.48],
			[1.1, 2.42],
		];
		cutFaces(casing, [...skin, ...skin.map(([r, x]) => [r - 0.07, x] as [number, number]).reverse()], Math.PI * 0.86);
		// the bolted joints between the casing's sections
		const flange = M.steel();
		(
			[
				[-1.42, 1.06],
				[-0.62, 1.08],
				[0.5, 0.66],
				[0.7, 0.86],
				[1.42, 0.88],
				[2.4, 1.1],
			] as [number, number][]
		).forEach(([x, r]) => {
			add(
				casing,
				lathe(
					[
						[r, x - 0.03],
						[r + 0.075, x - 0.03],
						[r + 0.075, x + 0.03],
						[r, x + 0.03],
					],
					Math.PI * 0.86,
				),
				flange,
				casing.group,
				false,
			);
		});
		const boltSpots: [number, number][] = [
			[-1.42, 1.135],
			[-0.62, 1.155],
			[1.42, 0.955],
			[2.4, 1.175],
		];
		const BOLTS = 26;
		const boltGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.1, 8);
		boltGeo.rotateZ(-Math.PI / 2);
		const boltMat = new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.25, metalness: 1 });
		const bolts = new THREE.InstancedMesh(boltGeo, boltMat, boltSpots.length * BOLTS);
		const bm = new THREE.Matrix4();
		boltSpots.forEach(([x, r], j) => {
			for (let i = 0; i < BOLTS; i++) {
				const phi = CUT_FROM + ((i + 0.5) / BOLTS) * (Math.PI * 2 - Math.PI * 0.86);
				bm.makeTranslation(x, -Math.sin(phi) * r, Math.cos(phi) * r);
				bolts.setMatrixAt(j * BOLTS + i, bm);
			}
		});
		bolts.castShadow = true;
		casing.group.add(bolts);
		casing.mats.push(drawn(boltMat));
		const still = new THREE.MeshStandardMaterial({ color: 0x5d636d, roughness: 0.45, metalness: 1 });
		for (let i = 0; i < 4; i++) bladeRing(casing, casing.group, still, -0.32 + i * 0.2, 0.42, 0.8 - i * 0.05, 34, 0.07, -0.75, -0.3);
		for (let i = 0; i < 2; i++) bladeRing(casing, casing.group, still, -1.1 + i * 0.24, 0.44, 0.96 - i * 0.05, 30, 0.1, -0.7, -0.35);
	}

	// 7. Pipes and gearbox on the casing
	const pipes = part([0, 1.6, -2.6], [0.3, 2.3, -1.3]);
	const pm = M.copper();
	const pipePaths: [number, number, number][][] = [
		[
			[-1.2, 0.2, -1.12],
			[-0.5, 0.75, -0.8],
			[0.4, 0.62, -0.55],
			[1.3, 0.7, -0.66],
			[2.1, 0.4, -1.02],
		],
		[
			[-1.0, -0.6, -0.95],
			[-0.2, -0.3, -0.92],
			[0.6, 0.1, -0.72],
			[1.2, -0.3, -0.88],
		],
		[
			[-0.6, 1.02, -0.4],
			[0.1, 0.78, -0.3],
			[0.9, 0.9, -0.34],
			[1.8, 1.02, -0.36],
		],
	];
	pipePaths.forEach((pts, i) => {
		const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
		add(pipes, new THREE.TubeGeometry(curve, 40, i === 0 ? 0.055 : 0.04, 10), pm, pipes.group, false);
	});
	const box = new THREE.BoxGeometry(0.7, 0.34, 0.3);
	box.translate(0.2, -0.95, -0.55);
	add(pipes, box, M.steel());

	// 8. Exhaust nozzle and tail cone
	const exhaust = part([3.8, 0, 0], [2.6, 0, 0]);
	add(
		exhaust,
		lathe(
			[
				[1.1, 2.42],
				[1.0, 2.95],
				[0.84, 3.45],
				[0.8, 3.45],
				[0.95, 2.95],
				[1.04, 2.42],
			],
			Math.PI * 0.86,
		),
		M.dark(),
	);
	cutFaces(
		exhaust,
		[
			[1.1, 2.42],
			[1.0, 2.95],
			[0.84, 3.45],
			[0.8, 3.45],
			[0.95, 2.95],
			[1.04, 2.42],
		],
		Math.PI * 0.86,
	);
	add(
		exhaust,
		lathe([
			[0.0, 3.95],
			[0.2, 3.5],
			[0.42, 2.9],
			[0.44, 2.45],
			[0.0, 2.45],
		]),
		M.steel(),
	);

	// 9. Fan
	const fan = part([-3.6, 0, 0], [-1.7, 0, 0], -Math.PI * 1.5);
	const fanSpin = new THREE.Group();
	fan.group.add(fanSpin);
	add(fan, disc(0.46, 0.34, -1.82), M.dark(), fanSpin);
	bladeRing(fan, fanSpin, new THREE.MeshStandardMaterial({ color: 0xc6cbd3, roughness: 0.24, metalness: 1 }), -1.82, 0.44, 1.5, 20, 0.6, 0.92, 0.5);
	spinners.push({ obj: fanSpin, speed: 0.45 });

	// 10. Spinner cone
	const spinner = part([-5, 0, 0], [-2.6, 0, 0], Math.PI * 2);
	const coneSpin = new THREE.Group();
	spinner.group.add(coneSpin);
	add(
		spinner,
		lathe([
			[0.0, -2.62],
			[0.16, -2.48],
			[0.34, -2.22],
			[0.46, -1.99],
			[0.0, -1.99],
		]),
		M.dark(),
		coneSpin,
	);
	// The white swirl painted on the cone, so you can see it turn.
	const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 24, Math.PI * 1.1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
	swirl.rotation.y = Math.PI / 2;
	swirl.position.set(-2.4, 0.03, 0);
	coneSpin.add(swirl);
	spinner.mats.push(drawn(swirl.material as THREE.Material));
	spinners.push({ obj: coneSpin, speed: 0.45 });

	// 11. Guide vanes behind the fan
	const vanes = part([0, -3.2, 0], [-1.05, 0, 0]);
	const vm = M.steel();
	// thin curved vanes, stopping short of the cowl's liner so none pokes through the cut
	bladeRing(vanes, vanes.group, vm, -1.18, 1.06, 1.53, 46, 0.3, 0.3, 0.12);

	// 12. Nacelle: the white cowl, with its dark liner, cut open toward the viewer
	const paint = M.paint();
	const cowl = part([0, 3.8, 0], [-0.2, 1.5, -1.6]);
	add(
		cowl,
		lathe(
			[
				[1.56, -2.72],
				[1.72, -2.78],
				[1.9, -2.5],
				[2.0, -1.7],
				[1.98, -0.6],
				[1.86, 0.5],
				[1.7, 1.25],
				[1.6, 1.32],
			],
			Math.PI * 0.9,
			96,
		),
		paint,
	);
	const lip = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.16, metalness: 1, side: THREE.DoubleSide });
	add(
		cowl,
		lathe(
			[
				[1.555, -2.7],
				[1.57, -2.8],
				[1.64, -2.86],
				[1.72, -2.82],
				[1.75, -2.74],
			],
			Math.PI * 0.9,
			96,
		),
		lip,
		cowl.group,
		false,
	);
	const stripe = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(accent), roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide });
	stripe.userData.accent = true;
	add(
		cowl,
		lathe(
			[
				[1.951, -2.12],
				[1.979, -1.9],
			],
			Math.PI * 0.9,
			96,
		),
		stripe,
		cowl.group,
		false,
	);
	add(
		cowl,
		lathe(
			[
				[1.6, 1.32],
				[1.58, 0.4],
				[1.56, -1.2],
				[1.54, -2.2],
				[1.56, -2.72],
			],
			Math.PI * 0.9,
			96,
		),
		M.liner(),
	);

	cutFaces(
		cowl,
		[
			[1.56, -2.72],
			[1.72, -2.78],
			[1.9, -2.5],
			[2.0, -1.7],
			[1.98, -0.6],
			[1.86, 0.5],
			[1.7, 1.25],
			[1.6, 1.32],
			[1.58, 0.4],
			[1.56, -1.2],
			[1.54, -2.2],
		],
		Math.PI * 0.9,
	);

	parts.forEach((p) => p.mats.forEach((m) => (m.transparent = true)));

	/* ---------- speed: a blur over the fan, heat behind the nozzle ---------- */
	const streak = document.createElement('canvas');
	streak.width = streak.height = 256;
	const kctx = streak.getContext('2d')!;
	kctx.translate(128, 128);
	for (let i = 0; i < 240; i++) {
		const a = Math.random() * Math.PI * 2;
		const r = 34 + Math.random() * 92;
		kctx.strokeStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '120,128,140'},${0.05 + Math.random() * 0.16})`;
		kctx.lineWidth = 1 + Math.random() * 2.5;
		kctx.beginPath();
		kctx.arc(0, 0, r, a, a + 0.5 + Math.random() * 1.4);
		kctx.stroke();
	}
	const blurMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(streak), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
	const blur = new THREE.Mesh(new THREE.CircleGeometry(1.5, 64), blurMat);
	blur.rotation.y = -Math.PI / 2;
	blur.position.x = -1.95;
	fanSpin.add(blur);

	const heatTex = document.createElement('canvas');
	heatTex.width = heatTex.height = 128;
	const hctx = heatTex.getContext('2d')!;
	const hg = hctx.createRadialGradient(64, 64, 0, 64, 64, 64);
	hg.addColorStop(0, 'rgba(255,170,90,0.95)');
	hg.addColorStop(0.35, 'rgba(255,110,40,0.45)');
	hg.addColorStop(1, 'rgba(255,90,20,0)');
	hctx.fillStyle = hg;
	hctx.fillRect(0, 0, 128, 128);
	const heatMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(heatTex), transparent: true, opacity: 0, depthWrite: false });
	const heat = new THREE.Sprite(heatMat);
	heat.position.set(3.25, 0, 0);
	heat.scale.set(1.9, 1.5, 1);
	exhaust.group.add(heat);

	// The bounding box a 3D tool shows while something is being placed.
	const boxMat = new THREE.LineBasicMaterial({ color: 0x2f6bff, transparent: true, opacity: 0 });
	const bbox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.2, 2.5, 2.5)), boxMat);
	bbox.position.set(0.7, 0, 0);
	engine.add(bbox);
	const axes = new THREE.Group();
	(
		[
			[0xe03131, [1, 0, 0]],
			[0x2fb170, [0, 1, 0]],
			[0x2f6bff, [0, 0, 1]],
		] as [number, [number, number, number]][]
	).forEach(([color, dir]) => {
		const arrow = new THREE.ArrowHelper(new THREE.Vector3(...dir), new THREE.Vector3(0, 0, 0), 0.9, color, 0.22, 0.12);
		(arrow.line.material as THREE.LineBasicMaterial).transparent = true;
		(arrow.cone.material as THREE.MeshBasicMaterial).transparent = true;
		axes.add(arrow);
	});
	axes.position.set(-1.9, -1.25, 1.25);
	engine.add(axes);

	/* ---------- air ---------- */
	const AIR = 700;
	const TRAIL = 5; // points per particle
	const airPos = new Float32Array(AIR * TRAIL * 3);
	const airSeed = new Float32Array(AIR * 4); // radius, angle, speed, phase
	for (let i = 0; i < AIR; i++) {
		const core = i % 4 === 0;
		airSeed[i * 4] = core ? 0.45 + Math.random() * 0.45 : 1.08 + Math.random() * 0.42;
		// Keep most of the air in the cut-open side, where it can be seen.
		airSeed[i * 4 + 1] = -1.35 + Math.random() * 2.1;
		airSeed[i * 4 + 2] = (core ? 2.4 : 3.4) * (0.75 + Math.random() * 0.5);
		airSeed[i * 4 + 3] = Math.random() * 9;
	}
	const airGeo = new THREE.BufferGeometry();
	airGeo.setAttribute('position', new THREE.BufferAttribute(airPos, 3));
	const airCol = new Float32Array(AIR * TRAIL * 3);
	airGeo.setAttribute('color', new THREE.BufferAttribute(airCol, 3));
	const dot = document.createElement('canvas');
	dot.width = dot.height = 64;
	const dctx = dot.getContext('2d')!;
	const grad = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
	grad.addColorStop(0, 'rgba(255,255,255,1)');
	grad.addColorStop(0.4, 'rgba(255,255,255,0.7)');
	grad.addColorStop(1, 'rgba(255,255,255,0)');
	dctx.fillStyle = grad;
	dctx.fillRect(0, 0, 64, 64);
	const airMat = new THREE.PointsMaterial({
		color: 0xffffff,
		vertexColors: true,
		size: 0.1,
		map: new THREE.CanvasTexture(dot),
		transparent: true,
		opacity: 0,
		depthWrite: false,
		sizeAttenuation: true,
	});
	const air = new THREE.Points(airGeo, airMat);
	air.frustumCulled = false;
	engine.add(air);

	/* ---------- soft shadow on the floor ---------- */
	const sh = document.createElement('canvas');
	sh.width = sh.height = 128;
	const sctx = sh.getContext('2d')!;
	const sg = sctx.createRadialGradient(64, 64, 4, 64, 64, 64);
	sg.addColorStop(0, 'rgba(10,12,20,0.5)');
	sg.addColorStop(1, 'rgba(10,12,20,0)');
	sctx.fillStyle = sg;
	sctx.fillRect(0, 0, 128, 128);
	const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, opacity: 0, depthWrite: false });
	const shadow = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 3.4), shadowMat);
	shadow.rotation.x = -Math.PI / 2;
	shadow.position.set(0.3, -2.25, 0);
	rig.add(shadow);
	const floorMat = new THREE.ShadowMaterial({ opacity: 0 });
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), floorMat);
	floor.rotation.x = -Math.PI / 2;
	floor.position.y = -2.24;
	floor.receiveShadow = true;
	rig.add(floor);

	/* ---------- labels: points on the engine, reported in canvas pixels ---------- */
	const anchors: { id: string; at: THREE.Vector3 }[] = [
		{ id: 'fan', at: new THREE.Vector3(-1.82, 1.25, 0.55) },
		{ id: 'compressor', at: new THREE.Vector3(-0.3, 0.72, 0.5) },
		{ id: 'turbine', at: new THREE.Vector3(1.95, 0.9, 0.4) },
	];

	/* ---------- state ---------- */
	let build = 0;
	let texture = 0;
	let alive = 0;
	let explode = 0; // eased toward explodeTo
	let explodeTo = 0;
	let airOn = 1; // eased toward airTo
	let airTo = 1;
	let flash = 0;
	let calm = false;
	const view = { yaw: 0, pitch: 0, yawTo: 0, pitchTo: 0 };
	let running = false;
	let raf = 0;
	let last = 0;
	let clock = 0;
	let cssW = 1;
	let cssH = 1;
	let frameCb: ((l: EngineLabel[]) => void) | undefined;
	const drag = { yaw: 0, pitch: 0, vy: 0, vp: 0, down: false, x: 0, y: 0 };

	const N = parts.length;
	const SPAN = 0.26; // how much of the build each part takes to arrive

	function draw() {
		rig.updateMatrixWorld(true);
		cad.toEngine.value.copy(engine.matrixWorld).invert();
		renderer.render(scene, camera);
	}

	function pose() {
		parts.forEach((p, i) => {
			const start = (i / (N - 1)) * (1 - SPAN);
			const t = clamp((build - start) / SPAN);
			const e = t <= 0 ? 0 : backOut(t);
			p.group.visible = t > 0;
			p.group.position.copy(p.off).multiplyScalar(1 - e).addScaledVector(p.ex, explode);
			p.group.rotation.x = p.spin * (1 - smooth(0, 1, t));
			const s = 0.7 + 0.3 * smooth(0, 0.6, t);
			p.group.scale.setScalar(i === 0 ? 1 : s);
			if (i === 0) p.group.scale.set(Math.max(0.001, smooth(0, 1, t)), 1, 1);
			const solid = smooth(0.45, 0.95, t);
			p.mats.forEach((m) => {
				m.opacity = solid;
				m.depthWrite = solid > 0.5;
			});
			const inked = t <= 0 ? 0 : Math.min(1, t * 4);
			p.lines.forEach((l) => (l.opacity = inked * 0.85));
		});
		shadowMat.opacity = smooth(0.1, 0.9, build) * 0.22;
		floorMat.opacity = smooth(0.1, 0.9, build) * 0.13;
		// The box frames the first parts as they are placed, then gets out of the way.
		const placing = smooth(0, 0.05, build) * (1 - smooth(0.2, 0.36, build));
		boxMat.opacity = placing * 0.6;
		bbox.visible = placing > 0.01;
		bbox.scale.setScalar(0.92 + 0.08 * smooth(0, 0.1, build) + 0.1 * smooth(0.2, 0.36, build));
		axes.visible = placing > 0.02;
		axes.children.forEach((a) => {
			const arrow = a as THREE.ArrowHelper;
			(arrow.line.material as THREE.LineBasicMaterial).opacity = placing;
			(arrow.cone.material as THREE.MeshBasicMaterial).opacity = placing;
		});
	}

	function frame(now: number) {
		raf = running ? requestAnimationFrame(frame) : 0;
		const dt = Math.min(0.05, (now - last) / 1000 || 0);
		last = now;
		clock += dt;

		// ease toward what was asked for
		const k = 1 - Math.pow(0.001, dt);
		if (Math.abs(explodeTo - explode) > 0.0005) {
			explode += (explodeTo - explode) * Math.min(1, k * 0.9);
			pose();
		}
		airOn += (airTo - airOn) * Math.min(1, k);
		view.yaw += (view.yawTo - view.yaw) * Math.min(1, k * 0.7);
		view.pitch += (view.pitchTo - view.pitch) * Math.min(1, k * 0.7);
		flash *= Math.pow(0.02, dt);
		key.intensity = 2.2 + flash * 5;
		renderer.toneMappingExposure = 1.05 + flash * 0.5;

		// spin
		const w = alive * alive * 9;
		blurMat.opacity = alive * alive * 0.5;
		heatMat.opacity = alive * 0.26 * (1 - explode * 0.7);
		spinners.forEach((s) => (s.obj.rotation.x -= dt * w * s.speed));
		hot.emissiveIntensity = alive * 0.32;

		// air
		airMat.opacity = alive * 0.95 * airOn * (1 - explode * 0.85);
		if (alive > 0.01 && airOn > 0.01) {
			for (let i = 0; i < AIR; i++) {
				const r = airSeed[i * 4];
				const a = airSeed[i * 4 + 1];
				const head = -3.6 + ((clock * airSeed[i * 4 + 2] * (0.3 + alive * 0.7) + airSeed[i * 4 + 3]) % 8.2);
				for (let k = 0; k < TRAIL; k++) {
					const x = head - k * 0.075;
					// The core stream narrows through the compressor and widens again.
					const squeeze = r < 1 ? 1 - 0.3 * smooth(-1.2, 0.5, x) + 0.25 * smooth(1.4, 2.6, x) : 1 - 0.12 * smooth(-1, 1.2, x);
					const rr = r * squeeze;
					const swirlA = a + (r < 1 ? x * 0.35 : x * 0.08);
					const o = (i * TRAIL + k) * 3;
					airPos[o] = x;
					airPos[o + 1] = Math.sin(swirlA) * rr;
					airPos[o + 2] = Math.cos(swirlA) * rr;
					// cold air is blue; what has been through the combustor comes out orange; the tail fades
					const burnt = r < 1 ? smooth(0.9, 1.7, x) : 0;
					const fade = k / TRAIL;
					airCol[o] = 0.12 + burnt * 0.88 + (0.86 - (0.12 + burnt * 0.88)) * fade;
					airCol[o + 1] = 0.56 - burnt * 0.14 + (0.9 - (0.56 - burnt * 0.14)) * fade;
					airCol[o + 2] = 1 - burnt * 0.85 + (0.96 - (1 - burnt * 0.85)) * fade;
				}
			}
			airGeo.attributes.position.needsUpdate = true;
			airGeo.attributes.color.needsUpdate = true;
		}

		// turn: a slow sway, plus whatever the visitor dragged
		if (!drag.down) {
			drag.yaw += drag.vy;
			drag.pitch += drag.vp;
			drag.vy *= 0.94;
			drag.vp *= 0.94;
			drag.yaw *= 0.992;
			drag.pitch *= 0.985;
		}
		drag.pitch = clamp(drag.pitch, -0.5, 0.6);
		// While it is being built the whole thing turns, like a part on a turntable, and settles facing you.
		const settle = smooth(0, 1, build);
		const turn = (1 - settle) * (1 - settle) * -2.4;
		rig.rotation.y = 0.66 + turn + view.yaw + Math.sin(clock * 0.35) * (calm ? 0 : 0.1) * (1 - explode) + drag.yaw;
		rig.rotation.x = 0.1 + (1 - settle) * 0.22 + view.pitch + Math.sin(clock * 0.27) * (calm ? 0 : 0.03) + drag.pitch;
		// pulled apart, it is longer than the view: step back
		rig.scale.setScalar((0.86 + 0.14 * settle) / (1 + explode * 0.62));
		rig.position.y = Math.sin(clock * 0.9) * 0.04 * alive;

		draw();

		if (frameCb) {
			const v = new THREE.Vector3();
			frameCb(
				anchors.map((a) => {
					v.copy(a.at);
					engine.localToWorld(v);
					v.project(camera);
					return { id: a.id, x: (v.x * 0.5 + 0.5) * cssW, y: (-v.y * 0.5 + 0.5) * cssH, visible: v.z < 1 };
				}),
			);
		}
	}

	/* ---------- pointer ---------- */
	const onDown = (e: PointerEvent) => {
		drag.down = true;
		drag.x = e.clientX;
		drag.y = e.clientY;
		canvas.setPointerCapture(e.pointerId);
	};
	const onMove = (e: PointerEvent) => {
		if (!drag.down) return;
		const dx = (e.clientX - drag.x) * 0.006;
		const dy = (e.clientY - drag.y) * 0.004;
		drag.x = e.clientX;
		drag.y = e.clientY;
		drag.yaw += dx;
		drag.pitch += dy;
		drag.vy = dx;
		drag.vp = dy;
	};
	const onUp = () => (drag.down = false);
	canvas.addEventListener('pointerdown', onDown);
	canvas.addEventListener('pointermove', onMove);
	canvas.addEventListener('pointerup', onUp);
	canvas.addEventListener('pointercancel', onUp);

	pose();

	return {
		setBuild(v) {
			build = clamp(v);
			pose();
			if (!running) draw();
		},
		setTexture(v) {
			texture = clamp(v);
			// -99 and 99 are "all drawing" and "all textured"; in between, the sweep crosses the engine
			cad.sweep.value = texture <= 0 ? -99 : texture >= 1 ? 99 : -3.4 + texture * 8;
			inks.forEach((l) => (l.visible = texture < 1));
			if (!running) draw();
		},
		setAlive(v) {
			alive = clamp(v);
		},
		setExplode(v) {
			explodeTo = clamp(v);
			if (!running) {
				explode = explodeTo;
				pose();
				draw();
			}
		},
		setView(yaw, pitch) {
			view.yawTo = yaw;
			view.pitchTo = pitch;
			// a new view starts from where the visitor left it, not from a stale drag
			drag.vy = drag.vp = 0;
		},
		setAir(on) {
			airTo = on ? 1 : 0;
		},
		setPaint(color) {
			paint.color.set(color);
			if (!running) draw();
		},
		setCalm(on) {
			calm = on;
		},
		pulse() {
			flash = 1;
		},
		resize(w, h, scale) {
			cssW = w;
			cssH = h;
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
			renderer.setSize(Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)), false);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			if (!running) draw();
		},
		setRunning(on) {
			if (on === running) return;
			running = on;
			if (on) {
				last = performance.now();
				raf = requestAnimationFrame(frame);
			} else {
				if (raf) cancelAnimationFrame(raf);
				// leave the canvas showing the current state, not the last frame of the loop
				airMat.opacity = alive * 0.95 * airOn * (1 - explode * 0.85);
				blurMat.opacity = alive * alive * 0.5;
				heatMat.opacity = alive * 0.26 * (1 - explode * 0.7);
				draw();
			}
		},
		onFrame(cb) {
			frameCb = cb;
		},
		dispose() {
			if (raf) cancelAnimationFrame(raf);
			canvas.removeEventListener('pointerdown', onDown);
			canvas.removeEventListener('pointermove', onMove);
			canvas.removeEventListener('pointerup', onUp);
			canvas.removeEventListener('pointercancel', onUp);
			pmrem.dispose();
			renderer.dispose();
		},
	};
}
