// Configuration and DOM Elements
const totalFrames = 210;
const canvas = document.getElementById('animation-canvas');
const context = canvas.getContext('2d');
const preloader = document.getElementById('preloader');
const loaderProgress = document.getElementById('loader-progress');
const loaderText = document.getElementById('loader-text');
const appContent = document.getElementById('app-content');
const frameSlider = document.getElementById('frame-slider');
const frameCounter = document.getElementById('frame-counter');
const autoplayBtn = document.getElementById('btn-autoplay');
const playIcon = autoplayBtn.querySelector('.play-icon');
const pauseIcon = autoplayBtn.querySelector('.pause-icon');

// Navigation links setup
const navLinks = document.querySelectorAll('.nav-link');



// Helper to pad numbers to 3 digits (e.g. 001, 002)
const getFramePath = (index) => {
    const padded = index.toString().padStart(3, '0');
    return `frames/ezgif-frame-${padded}.jpg`;
};

// Application State
const images = [];
let loadedCount = 0;
let currentFrame = 1;
let targetFrame = 1;
let isAutoplay = false;
let autoplayInterval = null;

// Easing factor for scroll interpolation (lower = smoother/slower)
const easing = 0.08;

// 1. Asynchronously Preload All JPEG Frames
function preloadImages() {
    const totalDash = 251.2; // 2 * PI * R
    let appStarted = false;

    // Safety fallback: always start the app within 15 seconds no matter what
    const safetyTimeout = setTimeout(() => {
        if (!appStarted) {
            console.warn('Safety timeout triggered — starting app with partial frames.');
            appStarted = true;
            initApp();
        }
    }, 15000);
    
    for (let i = 1; i <= totalFrames; i++) {
        const img = new Image();
        img.src = getFramePath(i);
        img.onload = () => {
            loadedCount++;
            
            // Calculate loading percentage
            const pct = Math.round((loadedCount / totalFrames) * 100);
            loaderText.innerText = `${pct}%`;
            
            // Update SVG circle stroke-dashoffset
            const offset = totalDash - (pct / 100) * totalDash;
            loaderProgress.style.strokeDashoffset = offset;
            
            if (loadedCount === totalFrames && !appStarted) {
                appStarted = true;
                clearTimeout(safetyTimeout);
                setTimeout(initApp, 500); // Small buffer for visual transition
            }
        };
        img.onerror = () => {
            console.error(`Failed to load frame ${i}`);
            loadedCount++; // Count anyway to avoid getting stuck
            if (loadedCount === totalFrames && !appStarted) {
                appStarted = true;
                clearTimeout(safetyTimeout);
                setTimeout(initApp, 500);
            }
        };
        images.push(img);
    }
}

// 2. Initialize Application after Preloading
function initApp() {
    // Hide preloader
    preloader.classList.add('fade-out');
    appContent.classList.remove('hidden');
    
    // Set initial canvas dimension and draw frame 1
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Bind scroll handlers and spy features
    window.addEventListener('scroll', () => {
        handleScroll();
        handleHeaderScroll();
        updateActiveNavLink();
    });
    
    // Initial header state check
    handleHeaderScroll();
    updateActiveNavLink();
    
    // Bind interactive slider control
    frameSlider.addEventListener('input', (e) => {
        if (isAutoplay) toggleAutoplay(false);
        targetFrame = parseInt(e.target.value);
    });

    // Bind autoplay trigger
    autoplayBtn.addEventListener('click', () => {
        toggleAutoplay(!isAutoplay);
    });
    
    // Set initial text opacity
    updateHeroTextOpacity(1);
    
    // Kick off the rendering animation loop
    requestAnimationFrame(updateLoop);
}

// 3. Resize Canvas to Fullscreen with Cover Scaling Mode
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render(Math.round(currentFrame));
}

// 4. Render Frame on Canvas with Aspect Ratio Cover
function render(index) {
    const img = images[index - 1];
    if (!img) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.width;
    const imgHeight = img.height;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, drawX, drawY;

    if (imgRatio > canvasRatio) {
        // Image is wider than canvas viewport
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * imgRatio;
        drawX = (canvasWidth - drawWidth) / 2;
        drawY = 0;
    } else {
        // Image is taller than canvas viewport
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgRatio;
        drawX = 0;
        drawY = (canvasHeight - drawHeight) / 2;
    }

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
}

// 5. Scroll Handler: Calculate target frame based on page scroll
function handleScroll() {
    if (isAutoplay) return; // Ignore scroll mapping if autoplay is active
    
    const wrapper = document.querySelector('.scroll-animation-wrapper');
    if (!wrapper) return;

    const rect = wrapper.getBoundingClientRect();
    const scrollTop = -rect.top;
    const maxScroll = rect.height - window.innerHeight;
    
    if (maxScroll <= 0) return;
    
    const progress = Math.max(0, Math.min(1, scrollTop / maxScroll));
    targetFrame = Math.max(1, Math.min(totalFrames, Math.floor(progress * totalFrames) + 1));
}

// 6. Smooth Animation Easing Loop
function updateLoop() {
    // Linear Interpolation (lerp) towards target frame
    if (Math.abs(targetFrame - currentFrame) > 0.05) {
        currentFrame += (targetFrame - currentFrame) * easing;
        const frameToDraw = Math.round(currentFrame);
        render(frameToDraw);
        
        // Update slider and indicators
        frameSlider.value = frameToDraw;
        frameCounter.innerText = `${frameToDraw} / ${totalFrames}`;
        
        // Update Hero Text Opacity (fades out at 30% progress)
        updateHeroTextOpacity(frameToDraw);
    }
    
    requestAnimationFrame(updateLoop);
}

// 7. Update Hero Overlay Text Opacity based on animation progress
function updateHeroTextOpacity(frame) {
    const heroText = document.getElementById('hero-text-overlay');
    if (heroText) {
        const progress = (frame - 1) / (totalFrames - 1);
        let opacity = 1 - (progress / 0.3); // Fades to 0 at 30% scroll progress
        heroText.style.opacity = Math.max(0, Math.min(1, opacity));
    }
}

// 8. Update main header link activation based on scroll progress (Scroll Spy)
function updateActiveNavLink() {
    const scrollPos = window.scrollY + 200; // Header offset trigger
    const sections = ['overview', 'services', 'about', 'testimonials', 'contact'];
    let activeSec = 'overview';
    
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const top = el.offsetTop;
            const height = el.offsetHeight;
            if (scrollPos >= top && scrollPos < top + height) {
                activeSec = id;
            }
        }
    });
    
    navLinks.forEach(link => {
        const target = link.getAttribute('href').substring(1);
        if (target === activeSec) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// 9. Add frosted glass state class to header based on scroll position
function handleHeaderScroll() {
    const header = document.querySelector('.main-header');
    if (header) {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
}

// 9. Autoplay Logic
function toggleAutoplay(play) {
    isAutoplay = play;
    if (isAutoplay) {
        playIcon.classList.add('hidden');
        pauseIcon.classList.remove('hidden');
        autoplayBtn.querySelector('.control-btn-text').innerText = 'Pause';
        
        // Setup play loop
        autoplayInterval = setInterval(() => {
            targetFrame = (targetFrame % totalFrames) + 1;
            if (targetFrame === 1) {
                // If it loops back to start, reset currentFrame instantly to prevent long interpolation back
                currentFrame = 1;
            }
        }, 45); // ~22 frames per second
    } else {
        playIcon.classList.remove('hidden');
        pauseIcon.classList.add('hidden');
        autoplayBtn.querySelector('.control-btn-text').innerText = 'Autoplay';
        
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
            autoplayInterval = null;
        }
    }
}

// Begin Preloading process immediately on script load
preloadImages();
