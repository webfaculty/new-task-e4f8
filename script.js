let canvas, gl, program;
let mouseX = 0, mouseY = 0;
let time = 0;
let loadProgress = 0;

const vertexShaderSource = `
    attribute vec2 position;
    void main() {
        gl_Position = vec4(position, 0.0, 1.0);
    }
`;

const fragmentShaderSource = `
    precision mediump float;
    uniform vec2 resolution;
    uniform vec2 mouse;
    uniform float time;

    vec3 palette(float t) {
        vec3 a = vec3(0.5, 0.5, 0.5);
        vec3 b = vec3(0.5, 0.5, 0.5);
        vec3 c = vec3(1.0, 1.0, 1.0);
        vec3 d = vec3(0.263, 0.416, 0.557);
        return a + b * cos(6.28318 * (c * t + d));
    }

    void main() {
        vec2 uv = (gl_FragCoord.xy * 2.0 - resolution) / resolution.y;
        vec2 uv0 = uv;
        vec3 finalColor = vec3(0.0);

        for (float i = 0.0; i < 4.0; i++) {
            uv = fract(uv * 1.5) - 0.5;

            float d = length(uv) * exp(-length(uv0));
            
            vec3 col = palette(length(uv0) + i * 0.4 + time * 0.4);

            d = sin(d * 8.0 + time) / 8.0;
            d = abs(d);
            d = pow(0.01 / d, 1.2);

            finalColor += col * d;
        }

        vec2 m = mouse / resolution;
        float influence = 0.3 + 0.2 * sin(time * 2.0);
        finalColor *= 1.0 + influence * (1.0 - length(uv - m * 2.0));

        gl_FragColor = vec4(finalColor, 1.0);
    }
`;

function initWebGL() {
    canvas = document.getElementById('webgl-canvas');
    gl = canvas.getContext('webgl');

    if (!gl) {
        console.error('WebGL not supported');
        return;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const vertexShader = createShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
    program = createProgram(vertexShader, fragmentShader);

    const positions = new Float32Array([
        -1, -1,
        1, -1,
        -1, 1,
        1, 1,
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = canvas.height - e.clientY;
    });

    animate();
}

function createShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }

    return shader;
}

function createProgram(vertexShader, fragmentShader) {
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error('Program linking error:', gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        return null;
    }

    return program;
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
}

function animate() {
    time += 0.01;

    gl.useProgram(program);

    const resolutionLocation = gl.getUniformLocation(program, 'resolution');
    gl.uniform2f(resolutionLocation, canvas.width, canvas.height);

    const mouseLocation = gl.getUniformLocation(program, 'mouse');
    gl.uniform2f(mouseLocation, mouseX, mouseY);

    const timeLocation = gl.getUniformLocation(program, 'time');
    gl.uniform1f(timeLocation, time);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    requestAnimationFrame(animate);
}

function simulateLoading() {
    const loader = document.getElementById('loader');
    const progressElement = document.getElementById('progress');
    const startBtn = document.getElementById('start-btn');
    
    const interval = setInterval(() => {
        loadProgress += Math.random() * 15;
        if (loadProgress >= 100) {
            loadProgress = 100;
            clearInterval(interval);
            progressElement.textContent = '100';
            
            setTimeout(() => {
                document.querySelector('.loader-text').style.display = 'none';
                startBtn.style.display = 'inline-block';
            }, 300);
        } else {
            progressElement.textContent = Math.floor(loadProgress);
        }
    }, 200);
}

function handleSectionScroll() {
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-right a');
    const scrollIndicator = document.querySelector('.scroll-indicator');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.3
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                const sectionId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        observer.observe(section);
    });

    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            scrollIndicator.style.opacity = '0';
        } else {
            scrollIndicator.style.opacity = '1';
        }
        
        lastScroll = currentScroll;
    });
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function initProjectCards() {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const projectId = this.getAttribute('data-project');
            this.style.setProperty('--hover-intensity', '1.2');
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.setProperty('--hover-intensity', '1');
        });

        card.addEventListener('click', function() {
            const projectId = this.getAttribute('data-project');
            console.log(`Project ${projectId} clicked`);
        });
    });
}

function parallaxEffect() {
    let ticking = false;
    
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const parallaxElements = document.querySelectorAll('.hero-content, .project-card');
                
                parallaxElements.forEach((el, index) => {
                    const speed = 0.5;
                    const yPos = -(scrolled * speed);
                    if (el.classList.contains('hero-content')) {
                        el.style.transform = `translateY(${yPos}px)`;
                    }
                });
                
                ticking = false;
            });
            
            ticking = true;
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initWebGL();
    simulateLoading();

    const startBtn = document.getElementById('start-btn');
    const loader = document.getElementById('loader');
    const nav = document.querySelector('.main-nav');
    const contentOverlay = document.querySelector('.content-overlay');

    startBtn.addEventListener('click', () => {
        loader.classList.add('hidden');
        setTimeout(() => {
            nav.classList.add('visible');
            contentOverlay.classList.add('visible');
            
            const heroSection = document.querySelector('.hero-section');
            heroSection.classList.add('visible');
            
            handleSectionScroll();
            initSmoothScroll();
            initProjectCards();
            parallaxEffect();
        }, 500);
    });
});
