// --- 3D 배경 스크립트 ---
const canvas = document.getElementById('interactive-bg');
if (canvas) {
    // Scene, Camera, Renderer 설정
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    camera.position.z = 25;

    // 구체 생성
    const sphereGeometry = new THREE.SphereGeometry(10, 64, 64);
    const sphereMaterial = new THREE.MeshBasicMaterial({ color: 0x005f7f, wireframe: true, transparent: true, opacity: 0.15 });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    scene.add(sphere);

    // 네트워크 노드(점) 생성
    const points = [];
    for (let i = 0; i < 2000; i++) {
        const x = (Math.random() - 0.5) * 2;
        const y = (Math.random() - 0.5) * 2;
        const z = (Math.random() - 0.5) * 2;
        const length = Math.sqrt(x*x + y*y + z*z);
        points.push(new THREE.Vector3(x/length * 10, y/length * 10, z/length * 10));
    }
    const pointsGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const pointMaterial = new THREE.PointsMaterial({ color: 0x00BFFF, size: 0.05 });
    const networkPoints = new THREE.Points(pointsGeometry, pointMaterial);
    scene.add(networkPoints);

    // 네트워크 연결선 생성
    const linesGeometry = new THREE.BufferGeometry();
    const linePositions = [];
    for (let i = 0; i < 200; i++) {
        const start = points[Math.floor(Math.random() * points.length)];
        const end = points[Math.floor(Math.random() * points.length)];
        const arc = new THREE.CubicBezierCurve3(start, start.clone().multiplyScalar(1.2 + Math.random() * 0.2), end.clone().multiplyScalar(1.2 + Math.random() * 0.2), end);
        const arcPoints = arc.getPoints(30);
        arcPoints.forEach(p => linePositions.push(p.x, p.y, p.z));
    }
    linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x007799, transparent: true, opacity: 0.2 });
    const networkLines = new THREE.LineSegments(linesGeometry, lineMaterial);
    scene.add(networkLines);

    // 마우스 인터랙션
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - window.innerWidth / 2) / 100;
        mouseY = (event.clientY - window.innerHeight / 2) / 100;
    });

    // 애니메이션 루프
    function animate() {
        requestAnimationFrame(animate);
        sphere.rotation.y += 0.0005 + mouseX * 0.001;
        sphere.rotation.x += 0.0005 + mouseY * 0.001;
        networkPoints.rotation.copy(sphere.rotation);
        networkLines.rotation.copy(sphere.rotation);
        camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 0.5 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
    }
    animate();

    // 창 크기 조절 대응
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// --- 스크롤 및 카운팅 애니메이션 스크립트 ---
const revealElements = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('[data-target]');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            if (entry.target.classList.contains('reveal')) {
                entry.target.classList.add('visible');
            }
            if (entry.target.hasAttribute('data-target')) {
                const counter = entry.target;
                const target = +counter.getAttribute('data-target');
                let count = 0;
                const speed = 200; // 숫자가 클수록 느려짐
                const updateCount = () => {
                    const increment = Math.ceil(target / speed);
                    if (count < target) {
                        count += increment;
                        counter.innerText = count > target ? target : count;
                        requestAnimationFrame(updateCount);
                    } else {
                        counter.innerText = target;
                    }
                };
                updateCount();
                observer.unobserve(counter); // 애니메이션은 한 번만 실행
            }
        }
    });
}, { threshold: 0.1 }); // 요소가 10% 보일 때 애니메이션 시작

revealElements.forEach(el => observer.observe(el));
counters.forEach(counter => observer.observe(counter));

// --- 헤더 및 맨 위로 가기 버튼 스크립트 ---
const header = document.getElementById('header');
const toTopBtn = document.getElementById('to-top-btn');
window.onscroll = function() {
    if (window.scrollY > 50) {
        header.style.backgroundColor = 'rgba(0, 10, 26, 0.6)';
        header.style.backdropFilter = 'blur(10px)';
        toTopBtn.classList.add('visible');
    } else {
        header.style.backgroundColor = 'transparent';
        header.style.backdropFilter = 'none';
        toTopBtn.classList.remove('visible');
    }
};
function scrollToTop() {
    window.scrollTo({top: 0, behavior: 'smooth'});
}

// --- 스크롤 네비게이션 인디케이터 스크립트 ---
const scrollIndicators = document.querySelectorAll('.scroll-indicator');
const sections = ['hero', 'services', 'details', 'about', 'history', 'contact'];

// 스크롤 인디케이터 클릭 이벤트
scrollIndicators.forEach(indicator => {
    indicator.addEventListener('click', () => {
        const targetSection = indicator.getAttribute('data-section');
        const targetElement = targetSection === 'hero' ? 
            document.querySelector('.hero-section') : 
            document.getElementById(targetSection);
        
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// 현재 섹션에 따라 인디케이터 활성화
function updateScrollIndicators() {
    const scrollPosition = window.scrollY + window.innerHeight / 2;
    
    sections.forEach((section, index) => {
        const element = section === 'hero' ? 
            document.querySelector('.hero-section') : 
            document.getElementById(section);
        
        if (element) {
            const elementTop = element.offsetTop;
            const elementBottom = elementTop + element.offsetHeight;
            const indicator = scrollIndicators[index];
            
            if (scrollPosition >= elementTop && scrollPosition < elementBottom) {
                // 현재 섹션 인디케이터 활성화
                indicator.classList.add('active');
                indicator.style.borderColor = '#00d4ff';
                indicator.style.backgroundColor = '#00d4ff';
                indicator.style.transform = 'scale(1.2)';
            } else {
                // 비활성화
                indicator.classList.remove('active');
                indicator.style.borderColor = 'rgba(0, 212, 255, 0.5)';
                indicator.style.backgroundColor = 'transparent';
                indicator.style.transform = 'scale(1)';
            }
        }
    });
}

// 스크롤 이벤트 리스너
window.addEventListener('scroll', updateScrollIndicators);

// 페이지 로드 시 초기 상태 설정
document.addEventListener('DOMContentLoaded', updateScrollIndicators);
