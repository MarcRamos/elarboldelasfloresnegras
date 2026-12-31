// Humo mágico tras las portadas de la galería, calculado en la GPU (WebGL).
// Sin WebGL no se dibuja nada y la portada solo se eleva. Colores: --smoke y --ember en el CSS.
(() => {
    // Margen del lienzo alrededor de la portada, en px (igual que .gallery-smoke en el CSS)
    const SIDE = 80, TOP = 130, BOTTOM = 60;

    const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
    const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time, magic;
uniform vec3 smoke, ember;

float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p) {
    float sum = 0., amp = .5;
    for (int i = 0; i < 4; i++) {
        sum += amp * noise(p);
        p = mat2(1.6, 1.2, -1.2, 1.6) * p;
        amp *= .5;
    }
    return sum / .9375;
}
void main() {
    // Distancia al borde de la portada: el humo nace ahí
    vec2 half_ = (size - vec2(${2 * SIDE}., ${TOP + BOTTOM}.)) * .5;
    vec2 q = gl_FragCoord.xy - vec2(${SIDE}., ${BOTTOM}.) - half_;
    vec2 e = abs(q) - half_;
    float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.);
    if (d < -14.) { gl_FragColor = vec4(0.); return; } // tapado por la portada

    // Ruido que sube y se retuerce sobre sí mismo
    vec2 u = q / 62.;
    u.y -= time * 1.15;
    vec2 warp = vec2(fbm(u + vec2(0., time * .3)), fbm(u + vec2(5.2, 1.3 - time * .2)));
    float n = fbm(u * vec2(1.25, .7) + 1.7 * warp);

    // Más corto abajo, más largo hacia arriba; crece desde detrás de la portada
    float reach = mix(20., 46., smoothstep(-half_.y, half_.y, q.y));
    reach = mix(reach, 100., smoothstep(half_.y - 40., half_.y + 25., q.y));
    float x = max(d, 0.) / (reach * (.3 + .7 * magic));
    float body = smoothstep(.0, .42, n - .2 - .42 * x);
    float heat = smoothstep(.3, .72, n - .16 * x);

    // Chispas que ascienden
    vec2 g = vec2(q.x + 9. * sin(q.y * .035 + time * 1.3), q.y - time * 62.) / 44.;
    vec2 cell = floor(g);
    float r = hash(cell);
    vec2 at = .25 + .5 * vec2(hash(cell + 17.), hash(cell + 41.));
    float dot_ = length(fract(g) - at) * 44.;
    float spark = step(.66, r) * (smoothstep(2., .4, dot_) + .25 * smoothstep(8., 0., dot_));
    spark *= (.6 + .4 * sin(time * 9. + r * 40.)) * smoothstep(1.25, .3, x);

    // Se desvanece antes del borde del lienzo: nunca se ve un corte recto
    vec2 b = min(gl_FragCoord.xy, size - gl_FragCoord.xy);
    float edge = smoothstep(0., 30., min(b.x, b.y));

    // Volumen: zonas frías oscuras y translúcidas, vetas calientes y brillantes
    vec3 color = mix(smoke * .45, smoke, smoothstep(0., .5, heat));
    color = mix(color, ember, smoothstep(.55, 1., heat) * .75);
    float a = body * (.3 + .6 * heat) * magic * edge;
    float s = spark * magic * edge;
    gl_FragColor = vec4(color * a + mix(ember, vec3(1.), .3) * s, min(a * .7 + s * .5, 1.));
}`;

    function setup(link, index) {
        const canvas = document.createElement('canvas');
        canvas.className = 'gallery-smoke';
        const gl = canvas.getContext('webgl');
        if (!gl) return;

        const program = gl.createProgram();
        for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program);

        // Un solo triángulo que cubre todo el lienzo
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, 'p');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

        const uniform = name => gl.getUniformLocation(program, name);
        const style = getComputedStyle(link);
        for (const name of ['smoke', 'ember']) {
            const hex = parseInt(style.getPropertyValue('--' + name).trim().slice(1), 16);
            gl.uniform3f(uniform(name), (hex >> 16) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255);
        }
        const size = uniform('size'), time = uniform('time'), magic = uniform('magic');
        link.querySelector('.gallery-cover').append(canvas);

        let level = 0, clock = index * 37, last = 0, running = false;

        function frame(now) {
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;
            clock += dt;
            // Se acerca al objetivo sin saltos, aunque el ratón entre y salga deprisa
            const target = link.matches(':hover, :focus-visible') ? 1 : 0;
            level += (target - level) * (1 - Math.exp(-dt / (target ? 0.28 : 0.4)));
            running = target === 1 || level > 0.004;
            gl.uniform1f(time, clock);
            gl.uniform1f(magic, running ? level : 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            if (running) requestAnimationFrame(frame);
        }

        function start() {
            if (running) return;
            running = true;
            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(size, canvas.width, canvas.height);
            last = performance.now();
            requestAnimationFrame(frame);
        }
        link.addEventListener('pointerenter', start);
        link.addEventListener('focus', start);
        if (link.matches(':hover')) start();
    }

    document.querySelectorAll('.gallery-link').forEach(setup);
})();
