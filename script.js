let scene, camera, renderer, apartment, mixer;
let mouseX = 0, mouseY = 0;
let scrollRotation = 0;
let loadProgress = 0;

function initThreeJS() {
    const container = document.getElementById('three-canvas');
    
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.Fog(0x000000, 10, 50);
    
    camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 5, 15);
    camera.lookAt(0, 0, 0);
    
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(5, 10, 7.5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    const pointLight1 = new THREE.PointLight(0xff9966, 1, 50);
    pointLight1.position.set(-5, 5, -5);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0x6699ff, 0.8, 50);
    pointLight2.position.set(5, 3, 5);
    scene.add(pointLight2);
    
    const loader = new THREE.GLTFLoader();
    
    loader.load(
        'https://sketchfab.com/models/07da6393b6434adcb74023858d858ec6/download',
        function(gltf) {
            apartment = gltf.scene;
            apartment.scale.set(2, 2, 2);
            apartment.position.set(0, -2, 0);
            
            apartment.traverse(function(child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            
            scene.add(apartment);
            
            if (gltf.animations && gltf.animations.length) {
                mixer = new THREE.AnimationMixer(apartment);
                gltf.animations.forEach((clip) => {
                    mixer.clipAction(clip).play();
                });
            }
        },
        function(xhr) {
            const percentComplete = (xhr.loaded / xhr.total) * 100;
            console.log('Model loading: ' + Math.round(percentComplete) + '%');
        },
        function(error) {
            console.log('Sketchfab download requires authentication. Creating fallback scene...');
            createFallbackScene();
        }
    );
    
    window.addEventListener('resize', onWindowResize);
    document.addEventListener('mousemove', onMouseMove);
    
    animate();
}

function createFallbackScene() {
    const building = new THREE.Group();
    
    const buildingMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2a2a2a,
        roughness: 0.8,
        metalness: 0.2
    });
    
    const mainBuilding = new THREE.BoxGeometry(8, 6, 8);
    const mainBuildingMesh = new THREE.Mesh(mainBuilding, buildingMaterial);
    mainBuildingMesh.position.y = 3;
    mainBuildingMesh.castShadow = true;
    mainBuildingMesh.receiveShadow = true;
    building.add(mainBuildingMesh);
    
    const balconyGeometry = new THREE.BoxGeometry(8.5, 0.2, 2);
    const balconyMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a1a,
        roughness: 0.7 
    });
    const balcony = new THREE.Mesh(balconyGeometry, balconyMaterial);
    balcony.position.set(0, 2, 5);
    balcony.castShadow = true;
    building.add(balcony);
    
    const railingGeometry = new THREE.BoxGeometry(8.5, 0.8, 0.1);
    const railingMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x444444,
        roughness: 0.5,
        metalness: 0.7
    });
    const railing = new THREE.Mesh(railingGeometry, railingMaterial);
    railing.position.set(0, 2.4, 6);
    building.add(railing);
    
    const windowGeometry = new THREE.PlaneGeometry(1.2, 1.8);
    const windowMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffcc66,
        emissive: 0xffaa33,
        emissiveIntensity: 0.6,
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
            windowFront.position.set(-3 + i * 2, 1.5 + floor * 2, 4.01);
            building.add(windowFront);
            
            const windowBack = new THREE.Mesh(windowGeometry, material);
            windowBack.position.set(-3 + i * 2, 1.5 + floor * 2, -4.01);
            windowBack.rotation.y = Math.PI;
            building.add(windowBack);
            
            if (isLit) {
                const windowLight = new THREE.PointLight(0xffaa33, 0.3, 3);
                windowLight.position.set(-3 + i * 2, 1.5 + floor * 2, 4.5);
                building.add(windowLight);
            }
        }
    }
    
    const doorGeometry = new THREE.BoxGeometry(1.5, 2.5, 0.2);
    const doorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a1a,
        roughness: 0.6 
    });
    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.position.set(-3, 1.25, 4.1);
    building.add(door);
    
    const roofGeometry = new THREE.BoxGeometry(8.5, 0.3, 8.5);
    const roofMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a1a,
        roughness: 0.9 
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 6.15;
    roof.castShadow = true;
    building.add(roof);
    
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x0a0a0a,
        roughness: 0.95 
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);
    
    building.position.y = -2;
    apartment = building;
    scene.add(apartment);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
}

function animate() {
    requestAnimationFrame(animate);
    
    if (apartment) {
        apartment.rotation.y = scrollRotation;
        
        apartment.position.x += (mouseX * 0.5 - apartment.position.x) * 0.05;
        apartment.position.y += (mouseY * 0.3 - apartment.position.y - 2) * 0.05;
    }
    
    if (mixer) {
        mixer.update(0.01);
    }
    
    renderer.render(scene, camera);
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
                const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
                
                scrollRotation = (scrolled / maxScroll) * Math.PI * 4;
                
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
    initThreeJS();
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
