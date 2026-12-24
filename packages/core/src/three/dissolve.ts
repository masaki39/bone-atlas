import * as THREE from "three";

/** 溶け込ませている画面: 写し取った前の画面を、今の画面の上に薄めながら重ねる。 */
export class Dissolve {
  /** 写した画面の濃さ (1 = 前の画面だけ、0 = 今の画面だけ) */
  private amount = 0;
  private texture: THREE.FramebufferTexture | null = null;
  /** 写したときの視点。変わったら重ねない (二重に見えるため) */
  private readonly from = new THREE.Matrix4();
  private readonly now = new THREE.Matrix4();
  private readonly size = new THREE.Vector2();
  private readonly material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: "in vec3 position; out vec2 at; void main() { at = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: "precision highp float; uniform sampler2D before; in vec2 at; out vec4 color; void main() { color = texture(before, at); }",
    uniforms: { before: { value: null } },
    depthTest: false,
    depthWrite: false,
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.ConstantAlphaFactor,
    blendDst: THREE.OneMinusConstantAlphaFactor,
  });
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.Camera();
  /** 消えていくラベルの写し */
  private ghosts: { el: HTMLElement; text: string; opacity: number }[] = [];
  private texts = new Set<string>();
  private faded = new Set<HTMLElement>();

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly labels: HTMLElement,
  ) {
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    quad.frustumCulled = false;
    this.scene.add(quad);
  }

  /** 今描いてある画面とラベルを写す。描いた直後 (同じ処理の中) に呼ぶ。 */
  take(camera: THREE.Camera): void {
    this.clear();
    this.renderer.getDrawingBufferSize(this.size);
    const { x, y } = this.size;
    if (!x || !y) return;
    if (this.texture?.image.width !== x || this.texture.image.height !== y) {
      this.texture?.dispose();
      this.texture = new THREE.FramebufferTexture(x, y);
      this.texture.minFilter = this.texture.magFilter = THREE.LinearFilter;
      this.material.uniforms.before.value = this.texture;
    }
    this.renderer.copyFramebufferToTexture(this.texture);
    this.from.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.amount = 1;
    for (const el of this.labels.querySelectorAll<HTMLElement>(".bone-atlas-label")) {
      if (el.style.display === "none" || !el.textContent) continue;
      const copy = el.cloneNode(true) as HTMLElement;
      copy.setAttribute("aria-hidden", "true");
      this.ghosts.push({ el: copy, text: el.textContent, opacity: Number(el.style.opacity || 1) });
      this.texts.add(el.textContent);
    }
  }

  set(amount: number): void {
    if (this.amount) this.amount = amount;
    if (!this.amount) this.clear();
  }

  /** 今の画面を描いたあとに重ねる。 */
  draw(camera: THREE.Camera): void {
    if (!this.amount) return;
    this.now.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (this.now.elements.some((v, i) => Math.abs(v - this.from.elements[i]) > 1e-3 * Math.max(1, Math.abs(v)))) return this.clear();
    this.material.blendAlpha = this.amount;
    const auto = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.renderer.render(this.scene, this.camera);
    this.renderer.autoClear = auto;
  }

  /** ラベルを置いたあとに呼ぶ: 新しいものは濃く、無くなったものは薄くしていく。 */
  drawLabels(): void {
    if (!this.amount) return;
    const copies = new Set(this.ghosts.map((g) => g.el));
    const live = new Set<string>();
    for (const el of this.labels.querySelectorAll<HTMLElement>(".bone-atlas-label")) {
      if (copies.has(el) || el.style.display === "none") continue;
      const text = el.textContent ?? "";
      live.add(text);
      if (this.texts.has(text)) continue;
      el.style.opacity = String(1 - this.amount);
      this.faded.add(el);
    }
    for (const g of this.ghosts) {
      if (live.has(g.text)) g.el.remove();
      else {
        g.el.style.opacity = String(g.opacity * this.amount);
        if (!g.el.isConnected) this.labels.append(g.el);
      }
    }
  }

  clear(): void {
    this.amount = 0;
    for (const g of this.ghosts) g.el.remove();
    for (const el of this.faded) el.style.opacity = "";
    this.ghosts = [];
    this.texts = new Set();
    this.faded = new Set();
  }

  dispose(): void {
    this.clear();
    this.texture?.dispose();
    this.material.dispose();
    (this.scene.children[0] as THREE.Mesh).geometry.dispose();
  }
}
