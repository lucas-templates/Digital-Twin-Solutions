// 3D Model Viewer using Three.js
let scene, camera, renderer, controls;
let animationId;

// Initialize 3D Viewer
function initViewer() {
    const container = document.getElementById('model-viewer');
    if (!container) return;

    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    scene.fog = new THREE.Fog(0x1a1a1a, 10, 50);

    // Camera setup
    camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(8, 6, 8);
    camera.lookAt(0, 0, 0);

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight1 = new THREE.DirectionalLight(0x29B6F6, 0.8);
    directionalLight1.position.set(10, 10, 5);
    directionalLight1.castShadow = true;
    scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0x66BB6A, 0.6);
    directionalLight2.position.set(-10, 5, -5);
    scene.add(directionalLight2);

    const pointLight = new THREE.PointLight(0xffffff, 0.5);
    pointLight.position.set(0, 10, 0);
    scene.add(pointLight);

    // Create factory/industrial structure
    createDigitalTwinModel();

    // Simple orbit controls (manual implementation)
    setupControls();

    // Handle window resize
    window.addEventListener('resize', onWindowResize);

    // Start animation loop
    animate();

    // Simulate real-time data updates
    simulateRealTimeData();
}

// Create 3D model representing a digital twin
function createDigitalTwinModel() {
    const group = new THREE.Group();

    // Base platform
    const baseGeometry = new THREE.BoxGeometry(6, 0.2, 6);
    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0x37474F,
        metalness: 0.3,
        roughness: 0.7
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = -0.1;
    base.receiveShadow = true;
    group.add(base);

    // Main structure - factory building
    const buildingGeometry = new THREE.BoxGeometry(2, 3, 2);
    const buildingMaterial = new THREE.MeshStandardMaterial({
        color: 0x546E7A,
        metalness: 0.5,
        roughness: 0.5
    });
    const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
    building.position.set(0, 1.5, 0);
    building.castShadow = true;
    building.receiveShadow = true;
    group.add(building);

    // Pipes/Conduits
    const pipeGeometry = new THREE.CylinderGeometry(0.1, 0.1, 2, 16);
    const pipeMaterial = new THREE.MeshStandardMaterial({
        color: 0x29B6F6,
        metalness: 0.8,
        roughness: 0.2
    });

    for (let i = 0; i < 4; i++) {
        const pipe = new THREE.Mesh(pipeGeometry, pipeMaterial);
        const angle = (i / 4) * Math.PI * 2;
        pipe.position.set(
            Math.cos(angle) * 1.5,
            1,
            Math.sin(angle) * 1.5
        );
        pipe.rotation.z = Math.PI / 2;
        pipe.castShadow = true;
        group.add(pipe);
    }

    // Tanks/Storage units
    const tankGeometry = new THREE.CylinderGeometry(0.4, 0.4, 1.5, 16);
    const tankMaterial = new THREE.MeshStandardMaterial({
        color: 0x66BB6A,
        metalness: 0.7,
        roughness: 0.3
    });

    const tank1 = new THREE.Mesh(tankGeometry, tankMaterial);
    tank1.position.set(-1.5, 0.75, -1.5);
    tank1.castShadow = true;
    group.add(tank1);

    const tank2 = new THREE.Mesh(tankGeometry, tankMaterial);
    tank2.position.set(1.5, 0.75, 1.5);
    tank2.castShadow = true;
    group.add(tank2);

    // Conveyor belt
    const conveyorGeometry = new THREE.BoxGeometry(3, 0.1, 0.5);
    const conveyorMaterial = new THREE.MeshStandardMaterial({
        color: 0x263238,
        metalness: 0.6,
        roughness: 0.4
    });
    const conveyor = new THREE.Mesh(conveyorGeometry, conveyorMaterial);
    conveyor.position.set(0, 0.3, -2);
    conveyor.rotation.z = Math.PI / 12;
    conveyor.castShadow = true;
    group.add(conveyor);

    // Add pulsing effect to represent data flow
    const pulseGeometry = new THREE.SphereGeometry(0.15, 16, 16);
    const pulseMaterial = new THREE.MeshStandardMaterial({
        color: 0x29B6F6,
        emissive: 0x29B6F6,
        emissiveIntensity: 0.5
    });
    const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
    pulse.position.set(0, 2, 0);
    group.add(pulse);

    // Store reference for animation
    group.userData.pulse = pulse;
    group.userData.pulseTime = 0;

    scene.add(group);
}

// Simple mouse controls for rotation
function setupControls() {
    const container = document.getElementById('model-viewer');
    
    // Store rotation state
    window.viewerControls = {
        isMouseDown: false,
        mouseX: 0,
        mouseY: 0,
        targetRotationX: 0,
        targetRotationY: 0,
        currentRotationX: 0,
        currentRotationY: 0,
        updateRotation: function() {
            this.currentRotationX += (this.targetRotationX - this.currentRotationX) * 0.1;
            this.currentRotationY += (this.targetRotationY - this.currentRotationY) * 0.1;
            
            if (scene && scene.children.length > 0) {
                const model = scene.children.find(child => child.userData.pulse !== undefined);
                if (model) {
                    model.rotation.x = this.currentRotationX;
                    model.rotation.y = this.currentRotationY;
                }
            }
        }
    };

    container.addEventListener('mousedown', (e) => {
        window.viewerControls.isMouseDown = true;
        window.viewerControls.mouseX = e.clientX;
        window.viewerControls.mouseY = e.clientY;
    });

    container.addEventListener('mousemove', (e) => {
        if (!window.viewerControls.isMouseDown) return;

        const deltaX = e.clientX - window.viewerControls.mouseX;
        const deltaY = e.clientY - window.viewerControls.mouseY;

        window.viewerControls.targetRotationY += deltaX * 0.01;
        window.viewerControls.targetRotationX += deltaY * 0.01;

        window.viewerControls.mouseX = e.clientX;
        window.viewerControls.mouseY = e.clientY;
    });

    container.addEventListener('mouseup', () => {
        window.viewerControls.isMouseDown = false;
    });

    container.addEventListener('mouseleave', () => {
        window.viewerControls.isMouseDown = false;
    });
}

// Animation loop
function animate() {
    animationId = requestAnimationFrame(animate);

    // Update rotation controls
    if (window.viewerControls) {
        window.viewerControls.updateRotation();
    }

    // Rotate model slowly
    if (scene && scene.children.length > 0) {
        const model = scene.children.find(child => child.userData.pulse !== undefined);
        if (model) {
            // Pulse animation
            model.userData.pulseTime += 0.02;
            const scale = 1 + Math.sin(model.userData.pulseTime) * 0.3;
            model.userData.pulse.scale.set(scale, scale, scale);
            model.userData.pulse.material.emissiveIntensity = 0.5 + Math.sin(model.userData.pulseTime) * 0.3;

            // Slow auto-rotation if not being controlled
            const container = document.getElementById('model-viewer');
            if (container && window.viewerControls && !window.viewerControls.isMouseDown) {
                window.viewerControls.targetRotationY += 0.005;
            }
        }
    }

    renderer.render(scene, camera);
}

// Handle window resize
function onWindowResize() {
    const container = document.getElementById('model-viewer');
    if (!container || !camera || !renderer) return;

    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// Simulate real-time data updates
function simulateRealTimeData() {
    const dataValueElements = document.querySelectorAll('.data-value');
    
    setInterval(() => {
        dataValueElements.forEach((element, index) => {
            if (index === 1) { // Efficiency value
                const currentValue = parseFloat(element.textContent);
                const variation = (Math.random() - 0.5) * 0.2;
                const newValue = Math.max(90, Math.min(99, currentValue + variation));
                element.textContent = newValue.toFixed(1) + '%';
            } else if (index === 2) { // Uptime value
                const currentValue = parseFloat(element.textContent);
                const variation = (Math.random() - 0.5) * 0.05;
                const newValue = Math.max(99.5, Math.min(99.99, currentValue + variation));
                element.textContent = newValue.toFixed(2) + '%';
            }
        });
    }, 2000);
}

// Smooth scroll for navigation links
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

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initViewer);
} else {
    initViewer();
}

