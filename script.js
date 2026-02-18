let scene, camera, renderer, apartment, controls;
let hotspots = [];
let raycaster, mouse;
let loadProgress = 0;

const portfolioContent = {
    about: {
        title: "ABOUT ME",
        subtitle: "CREATIVE DEVELOPER & DESIGNER",
        content: `
            <p>I'm a creative developer specializing in immersive web experiences. With a passion for WebGL, Three.js, and modern web technologies, I create visually stunning and performant digital experiences.</p>
            <p>My work combines technical expertise with artistic vision, pushing the boundaries of what's possible on the web.</p>
            
            <h3>Skills & Expertise</h3>
            <div class="skills-list">
                <div class="skill-category">
                    <h4>DEVELOPMENT</h4>
                    <p>WebGL • GLSL • Three.js<br/>React • JavaScript • HTML/CSS<br/>Node.js • TypeScript</p>
                </div>
                <div class="skill-category">
                    <h4>DESIGN</h4>
                    <p>3D Animation • UI/UX<br/>Creative Coding • Shaders<br/>Motion Design</p>
                </div>
                <div class="skill-category">
                    <h4>TOOLS</h4>
                    <p>Blender • After Effects<br/>Figma • Photoshop<br/>Git • VS Code</p>
                </div>
            </div>
            
            <h3>Experience</h3>
            <ul>
                <li>5+ years in creative web development</li>
                <li>Specialized in WebGL and 3D web experiences</li>
                <li>Built interactive installations for museums and galleries</li>
                <li>Created award-winning digital campaigns</li>
            </ul>
        `
    },
    
    work: {
        title: "SELECTED WORK",
        subtitle: "PROJECTS & CASE STUDIES",
        content: `
            <p>A curated selection of recent projects showcasing interactive experiences, 3D visualizations, and creative web applications.</p>
            
            <div class="projects-list">
                <div class="project-item">
                    <h4>Particle Universe</h4>
                    <div class="project-meta">WEBGL • GLSL • 2024</div>
                    <p>An interactive 3D particle system that responds to audio input, creating mesmerizing visual patterns. Built with custom GLSL shaders and Web Audio API.</p>
                    <div class="project-tags">
                        <span>WebGL</span>
                        <span>GLSL</span>
                        <span>Audio Reactive</span>
                    </div>
                </div>
                
                <div class="project-item">
                    <h4>Immersive Gallery</h4>
                    <div class="project-meta">THREE.JS • WEBXR • 2023</div>
                    <p>A virtual reality art exhibition platform allowing users to explore 3D artworks in an immersive environment. Supports VR headsets and desktop browsers.</p>
                    <div class="project-tags">
                        <span>Three.js</span>
                        <span>WebXR</span>
                        <span>VR</span>
                    </div>
                </div>
                
                <div class="project-item">
                    <h4>Fluid Interface</h4>
                    <div class="project-meta">REACT • CANVAS • 2023</div>
                    <p>Liquid simulation UI components that create organic, flowing interactions. Implemented using React and HTML5 Canvas with custom physics.</p>
                    <div class="project-tags">
                        <span>React</span>
                        <span>Canvas</span>
                        <span>Physics</span>
                    </div>
                </div>
                
                <div class="project-item">
                    <h4>Neural Visualizer</h4>
                    <div class="project-meta">D3.JS • WEBGL • 2024</div>
                    <p>Real-time visualization of AI neural networks, displaying data flow and decision-making processes in an interactive 3D space.</p>
                    <div class="project-tags">
                        <span>D3.js</span>
                        <span>WebGL</span>
                        <span>Data Viz</span>
                    </div>
                </div>
            </div>
        `
    },
    
    contact: {
        title: "GET IN TOUCH",
        subtitle: "LET'S WORK TOGETHER",
        content: `
            <p>Have a project in mind or just want to chat? I'm always open to discussing new opportunities, creative ideas, or potential collaborations.</p>
            
            <div class="contact-links">
                <div class="contact-item">
                    <span class="label">EMAIL</span>
                    <a href="mailto:hello@example.com">hello@example.com</a>
                </div>
                
                <div class="contact-item">
                    <span class="label">TWITTER</span>
                    <a href="https://twitter.com" target="_blank">@creative_dev</a>
                </div>
                
                <div class="contact-item">
                    <span class="label">GITHUB</span>
                    <a href="https://github.com" target="_blank">github.com/creative</a>
                </div>
                
                <div class="contact-item">
                    <span class="label">LINKEDIN</span>
                    <a href="https://linkedin.com" target="_blank">linkedin.com/in/creative</a>
                </div>
            </div>
            
            <h3>Availability</h3>
            <p>Currently open for freelance projects and full-time opportunities. Response time: Usually within 24 hours.</p>
        `
    },
    
    home: {
        title: "WELCOME",
        subtitle: "INTERACTIVE PORTFOLIO EXPERIENCE",
        content: `
            <p>Welcome to my interactive portfolio! This is not your typical portfolio website—it's an immersive 3D experience where you can explore my work by interacting with the apartment.</p>
            
            <h3>How to Navigate</h3>
            <ul>
                <li>Drag with your mouse to rotate the camera around the apartment</li>
                <li>Scroll to zoom in and out</li>
                <li>Click on the glowing hotspots to view different sections</li>
                <li>Use the "Reset View" button to return to the default camera position</li>
            </ul>
            
            <h3>Hotspot Guide</h3>
            <ul>
                <li><strong>Blue Hotspot (Front):</strong> About Me & Skills</li>
                <li><strong>Green Hotspot (Left):</strong> Selected Work & Projects</li>
                <li><strong>Orange Hotspot (Right):</strong> Contact Information</li>
                <li><strong>Purple Hotspot (Roof):</strong> Welcome & Navigation Guide</li>
            </ul>
            
            <p>This experience was built using Three.js, WebGL, and modern web technologies. The apartment you see is a 3D model that serves as an interactive navigation system for my portfolio.</p>
        `
    }
};

function initThreeJS() {
    const container = document.getElementById('three-canvas');
    
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    scene.fog = new THREE.Fog(0x0a0a0a, 20, 60);
    
    camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 8, 25);
    
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 50;
    controls.maxPolarAngle = Math.PI / 2 + 0.2;
    controls.target.set(0, 3, 0);
    
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(10, 15, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    scene.add(directionalLight);
    
    const pointLight1 = new THREE.PointLight(0xff9966, 0.8, 40);
    pointLight1.position.set(-8, 5, -8);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0x6699ff, 0.6, 40);
    pointLight2.position.set(8, 5, 8);
    scene.add(pointLight2);
    
    const loader = new THREE.GLTFLoader();
    
    loader.load(
        'apartment.glb',
        function(gltf) {
            apartment = gltf.scene;
            apartment.scale.set(2, 2, 2);
            apartment.position.set(0, 0, 0);
            
            apartment.traverse(function(child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            
            scene.add(apartment);
            createHotspots();
        },
        function(xhr) {
            const percentComplete = (xhr.loaded / xhr.total) * 100;
            console.log('Model loading: ' + Math.round(percentComplete) + '%');
        },
        function(error) {
            console.log('Creating fallback apartment scene...');
            createFallbackApartment();
            createHotspots();
        }
    );
    
    createGround();
    
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onMouseClick);
    
    document.body.addEventListener('mousedown', () => {
        document.body.classList.add('grabbing');
    });
    
    document.body.addEventListener('mouseup', () => {
        document.body.classList.remove('grabbing');
    });
    
    animate();
}

function createFallbackApartment() {
    const building = new THREE.Group();
    
    const buildingMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2a2a2a,
        roughness: 0.8,
        metalness: 0.2
    });
    
    const mainBuilding = new THREE.BoxGeometry(10, 8, 10);
    const mainBuildingMesh = new THREE.Mesh(mainBuilding, buildingMaterial);
    mainBuildingMesh.position.y = 4;
    mainBuildingMesh.castShadow = true;
    mainBuildingMesh.receiveShadow = true;
    building.add(mainBuildingMesh);
    
    const balconyGeometry = new THREE.BoxGeometry(10.5, 0.3, 2.5);
    const balconyMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a1a,
        roughness: 0.7 
    });
    const balcony = new THREE.Mesh(balconyGeometry, balconyMaterial);
    balcony.position.set(0, 3, 6);
    balcony.castShadow = true;
    building.add(balcony);
    
    const railingGeometry = new THREE.BoxGeometry(10.5, 1, 0.1);
    const railingMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x444444,
        roughness: 0.5,
        metalness: 0.7
    });
    const railing = new THREE.Mesh(railingGeometry, railingMaterial);
    railing.position.set(0, 3.5, 7.2);
    building.add(railing);
    
    const windowGeometry = new THREE.PlaneGeometry(1.4, 2);
    const windowMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffcc66,
        emissive: 0xffaa33,
        emissiveIntensity: 0.7,
        transparent: true,
        opacity: 0.9
    });
    
    const darkWindowMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x333333,
        emissive: 0x111111,
        emissiveIntensity: 0.1,
        transparent: true,
        opacity: 0.7
    });
    
    for (let floor = 0; floor < 3; floor++) {
        for (let i = 0; i < 4; i++) {
            const isLit = Math.random() > 0.3;
            const material = isLit ? windowMaterial : darkWindowMaterial;
            
            const windowFront = new THREE.Mesh(windowGeometry, material);
            windowFront.position.set(-3.5 + i * 2.3, 2 + floor * 2.5, 5.01);
            building.add(windowFront);
            
            const windowBack = new THREE.Mesh(windowGeometry, material);
            windowBack.position.set(-3.5 + i * 2.3, 2 + floor * 2.5, -5.01);
            windowBack.rotation.y = Math.PI;
            building.add(windowBack);
            
            if (isLit) {
                const windowLight = new THREE.PointLight(0xffaa33, 0.4, 4);
                windowLight.position.set(-3.5 + i * 2.3, 2 + floor * 2.5, 5.5);
                building.add(windowLight);
            }
        }
    }
    
    const doorGeometry = new THREE.BoxGeometry(1.8, 3, 0.2);
    const doorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a1a,
        roughness: 0.6 
    });
    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.position.set(-3.5, 1.5, 5.1);
    building.add(door);
    
    const roofGeometry = new THREE.BoxGeometry(11, 0.4, 11);
    const roofMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a1a,
        roughness: 0.9 
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 8.2;
    roof.castShadow = true;
    building.add(roof);
    
    apartment = building;
    scene.add(apartment);
}

function createGround() {
    const groundGeometry = new THREE.PlaneGeometry(100, 100);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x0a0a0a,
        roughness: 0.95 
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);
    
    const gridHelper = new THREE.GridHelper(100, 50, 0x222222, 0x111111);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
}

function createHotspots() {
    const hotspotData = [
        { position: [0, 4, 7], color: 0x4488ff, content: 'about' },
        { position: [-7, 4, 0], color: 0x44ff88, content: 'work' },
        { position: [7, 4, 0], color: 0xff8844, content: 'contact' },
        { position: [0, 9, 0], color: 0xaa44ff, content: 'home' }
    ];
    
    hotspotData.forEach(data => {
        const geometry = new THREE.SphereGeometry(0.5, 16, 16);
        const material = new THREE.MeshStandardMaterial({
            color: data.color,
            emissive: data.color,
            emissiveIntensity: 0.8,
            transparent: true,
            opacity: 0.8
        });
        
        const hotspot = new THREE.Mesh(geometry, material);
        hotspot.position.set(...data.position);
        hotspot.userData = { contentKey: data.content };
        hotspot.castShadow = true;
        
        const glowGeometry = new THREE.SphereGeometry(0.7, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: data.color,
            transparent: true,
            opacity: 0.2
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        hotspot.add(glow);
        
        const light = new THREE.PointLight(data.color, 0.5, 8);
        hotspot.add(light);
        
        scene.add(hotspot);
        hotspots.push({ mesh: hotspot, glow: glow });
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onMouseClick(event) {
    raycaster.setFromCamera(mouse, camera);
    
    const hotspotMeshes = hotspots.map(h => h.mesh);
    const intersects = raycaster.intersectObjects(hotspotMeshes);
    
    if (intersects.length > 0) {
        const clicked = intersects[0].object;
        const contentKey = clicked.userData.contentKey;
        
        if (contentKey && portfolioContent[contentKey]) {
            showModal(contentKey);
        }
    }
}

function showModal(contentKey) {
    const content = portfolioContent[contentKey];
    const modal = document.getElementById('content-modal');
    const title = document.getElementById('modal-title');
    const subtitle = document.getElementById('modal-subtitle');
    const body = document.getElementById('modal-body');
    
    title.textContent = content.title;
    subtitle.textContent = content.subtitle;
    body.innerHTML = content.content;
    
    modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('content-modal');
    modal.classList.remove('active');
}

function animate() {
    requestAnimationFrame(animate);
    
    controls.update();
    
    hotspots.forEach((hotspot, index) => {
        const time = Date.now() * 0.001;
        hotspot.mesh.position.y += Math.sin(time * 2 + index) * 0.003;
        hotspot.mesh.rotation.y += 0.01;
        hotspot.glow.scale.setScalar(1 + Math.sin(time * 3 + index) * 0.1);
    });
    
    raycaster.setFromCamera(mouse, camera);
    const hotspotMeshes = hotspots.map(h => h.mesh);
    const intersects = raycaster.intersectObjects(hotspotMeshes);
    
    hotspots.forEach(hotspot => {
        hotspot.mesh.material.emissiveIntensity = 0.8;
        hotspot.glow.material.opacity = 0.2;
    });
    
    if (intersects.length > 0) {
        const hoveredHotspot = hotspots.find(h => h.mesh === intersects[0].object);
        if (hoveredHotspot) {
            hoveredHotspot.mesh.material.emissiveIntensity = 1.2;
            hoveredHotspot.glow.material.opacity = 0.4;
            document.body.style.cursor = 'pointer';
        }
    } else {
        if (!document.body.classList.contains('grabbing')) {
            document.body.style.cursor = 'grab';
        }
    }
    
    renderer.render(scene, camera);
}

function simulateLoading() {
    const loader = document.getElementById('loader');
    const progressElement = document.getElementById('progress');
    const startBtn = document.getElementById('start-btn');
    
    const interval = setInterval(() => {
        loadProgress += Math.random() * 20;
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
    }, 150);
}

function resetCamera() {
    controls.reset();
}

document.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    simulateLoading();

    const startBtn = document.getElementById('start-btn');
    const loader = document.getElementById('loader');
    const uiOverlay = document.querySelector('.ui-overlay');
    const resetBtn = document.getElementById('reset-camera');
    const modalClose = document.querySelector('.modal-close');
    const modal = document.getElementById('content-modal');

    startBtn.addEventListener('click', () => {
        loader.classList.add('hidden');
        setTimeout(() => {
            uiOverlay.classList.add('visible');
        }, 500);
    });
    
    resetBtn.addEventListener('click', resetCamera);
    
    modalClose.addEventListener('click', closeModal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
});
