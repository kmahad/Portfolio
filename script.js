/* 
  K Mohammed Ahad Portfolio Scripts
  Features: Canvas Physics, Custom Lerp Cursor, Typewriter, UI Customizer, Reveal Engine
*/

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initCustomCursor();
  initCanvasParticles();
  initTypewriter();
  initScrollReveal();
  initUILab();
  initCertificationsCarousel();
  initContactForm();
  initMobileMenu();
});

/* =========================================================================
   1. THEME SWITCHER
   ========================================================================= */
let currentTheme = "dark";

function initTheme() {
  const themeToggle = document.getElementById("theme-toggle");
  const darkIcon = document.getElementById("theme-toggle-dark-icon");
  const lightIcon = document.getElementById("theme-toggle-light-icon");

  // Check saved preference or default to dark
  const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
  setTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const targetTheme = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    setTheme(targetTheme);
  });

  function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);

    if (theme === "light") {
      darkIcon.style.display = "none";
      lightIcon.style.display = "block";
    } else {
      darkIcon.style.display = "block";
      lightIcon.style.display = "none";
    }

    // Trigger canvas particle recolor if initialized
    if (window.updateParticleColors) {
      window.updateParticleColors(theme);
    }
  }
}

/* =========================================================================
   2. CUSTOM INTERACTIVE CURSOR WITH LERP
   ========================================================================= */
function initCustomCursor() {
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");

  let mouseX = 0, mouseY = 0; // Target position
  let ringX = 0, ringY = 0;   // Interpolated position
  const lerpFactor = 0.15;    // Smoothness speed

  // Track coordinates
  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Instantly move the small center dot
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });

  // Smooth frame loop for outer ring (Linear Interpolation)
  function updateRingPosition() {
    ringX += (mouseX - ringX) * lerpFactor;
    ringY += (mouseY - ringY) * lerpFactor;

    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;

    requestAnimationFrame(updateRingPosition);
  }
  updateRingPosition();

  // Hover animations on active components
  const interactiveSelector = "a, button, .skill-card, .project-card, .preset-btn, .timeline-content, .lab-slider";
  const hoverElements = document.querySelectorAll(interactiveSelector);

  hoverElements.forEach(el => {
    el.addEventListener("mouseenter", () => {
      ring.style.width = "65px";
      ring.style.height = "65px";
      ring.style.borderColor = "var(--primary-accent)";
      ring.style.backgroundColor = "rgba(139, 92, 246, 0.05)";
      dot.style.transform = "translate(-50%, -50%) scale(1.8)";
    });

    el.addEventListener("mouseleave", () => {
      ring.style.width = "40px";
      ring.style.height = "40px";
      ring.style.borderColor = "var(--cursor-ring)";
      ring.style.backgroundColor = "transparent";
      dot.style.transform = "translate(-50%, -50%) scale(1)";
    });
  });

  // Hide cursor when exiting screen
  document.addEventListener("mouseleave", () => {
    dot.style.opacity = "0";
    ring.style.opacity = "0";
  });
  document.addEventListener("mouseenter", () => {
    dot.style.opacity = "1";
    ring.style.opacity = "1";
  });
}

/* =========================================================================
   3. INTERACTIVE CANVAS PARTICLE SYSTEM
   ========================================================================= */
function initCanvasParticles() {
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");

  let particles = [];
  const particleCount = 65;
  const connectionDistance = 120;
  let mouse = { x: null, y: null, radius: 150 };

  // Theme-sensitive colors
  let colorPrimary = "rgba(6, 182, 212, 0.25)";  // Cyan glow default
  let colorSecondary = "rgba(139, 92, 246, 0.2)"; // Violet default

  window.updateParticleColors = function(theme) {
    if (theme === "light") {
      colorPrimary = "rgba(109, 40, 217, 0.15)";  // Violet
      colorSecondary = "rgba(15, 118, 110, 0.12)"; // Teal
    } else {
      colorPrimary = "rgba(6, 182, 212, 0.25)";  // Cyan
      colorSecondary = "rgba(139, 92, 246, 0.2)"; // Violet
    }
  };
  window.updateParticleColors(currentTheme);

  // Particle Class
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2.5 + 1;
      this.baseSpeedX = Math.random() * 0.4 - 0.2;
      this.baseSpeedY = Math.random() * 0.4 - 0.2;
      this.vx = this.baseSpeedX;
      this.vy = this.baseSpeedY;
    }

    update() {
      // Boundaries bounce
      if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
      if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

      // Update positions
      this.x += this.vx;
      this.y += this.vy;

      // Interaction with cursor (repulsion/gravity effect)
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist < mouse.radius) {
          // Calculate force vector
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          
          // Repel slightly
          this.x -= Math.cos(angle) * force * 1.8;
          this.y -= Math.sin(angle) * force * 1.8;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = colorPrimary;
      ctx.fill();
    }
  }

  // Handle window resizing
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    setupParticles();
  }

  function setupParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  }

  // Connection lines rendering
  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);

        if (dist < connectionDistance) {
          const alpha = (1 - (dist / connectionDistance)) * 0.25;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  // Event Listeners
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Loop
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    
    drawLines();
    requestAnimationFrame(animate);
  }

  // Run
  resizeCanvas();
  animate();
}

/* =========================================================================
   4. HERO TYPEWRITER EFFECT
   ========================================================================= */
function initTypewriter() {
  const el = document.getElementById("typewriter");
  const words = ["Web Developer.", "React Developer.", "UI / UX Designer.", "Problem Solver."];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function type() {
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
      el.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 50; // Deletes faster
    } else {
      el.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 120; // Natural typing speed
    }

    if (!isDeleting && charIndex === currentWord.length) {
      isDeleting = true;
      typingSpeed = 2000; // Pause at end of word
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typingSpeed = 500; // Pause before typing next word
    }

    setTimeout(type, typingSpeed);
  }

  type();
}

/* =========================================================================
   5. SCROLL REVEAL ENGINE & SKILL BARS
   ========================================================================= */
function initScrollReveal() {
  // Select headers and sections
  const reveals = document.querySelectorAll(".section-header, .timeline-item, .about-left, .about-right, .skills-container, .projects-grid, .lab-container, .contact-container");
  
  // Set up classes
  reveals.forEach(el => el.classList.add("reveal"));

  const options = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        observer.unobserve(entry.target);
        
        // Special trigger if skills section enters
        if (entry.target.classList.contains("skills-container")) {
          animateSkillBars();
        }
      }
    });
  }, options);

  reveals.forEach(el => observer.observe(el));

  // Animate skill bars
  function animateSkillBars() {
    const bars = document.querySelectorAll(".skill-bar-fill");
    bars.forEach(bar => {
      const targetPercent = bar.getAttribute("data-percent");
      bar.style.width = targetPercent;
    });
  }

  // Hero entrance trigger
  setTimeout(() => {
    document.querySelector(".hero-content").classList.add("reveal", "active");
    document.querySelector(".hero-visual").classList.add("reveal", "active");
  }, 100);

  // Active Navbar links sync with scroll
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-link");

  window.addEventListener("scroll", () => {
    let currentId = "home";
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${currentId}`) {
        link.classList.add("active");
      }
    });

    // Add scroll class to Header navbar
    const header = document.getElementById("header");
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });
}

/* =========================================================================
   6. UI UX LAB INTERACTIVE CUSTOMIZER
   ========================================================================= */
function initUILab() {
  const card = document.getElementById("preview-card");
  const cardGlow = document.getElementById("preview-card-glow");
  const cardIcon = document.getElementById("preview-card-icon");
  const cardBtn = document.getElementById("preview-card-btn");

  const blurSlider = document.getElementById("control-blur");
  const glowSlider = document.getElementById("control-glow");
  const radiusSlider = document.getElementById("control-radius");

  const valBlur = document.getElementById("val-blur");
  const valGlow = document.getElementById("val-glow");
  const valRadius = document.getElementById("val-radius");

  const presetBtns = document.querySelectorAll(".preset-btn");

  // Color mappings for presets
  const presets = {
    purple: {
      grad: "linear-gradient(135deg, #8b5cf6, #ec4899)",
      glow: "rgba(139, 92, 246, 0.4)"
    },
    cyan: {
      grad: "linear-gradient(135deg, #06b6d4, #3b82f6)",
      glow: "rgba(6, 182, 212, 0.4)"
    },
    emerald: {
      grad: "linear-gradient(135deg, #10b981, #059669)",
      glow: "rgba(16, 185, 129, 0.4)"
    },
    sunset: {
      grad: "linear-gradient(135deg, #f97316, #ef4444)",
      glow: "rgba(249, 115, 22, 0.4)"
    }
  };

  let activePreset = "purple";

  // Update styles function
  function updateCardStyles() {
    const blur = blurSlider.value;
    const glow = glowSlider.value;
    const radius = radiusSlider.value;

    valBlur.textContent = `${blur}px`;
    valGlow.textContent = glow;
    valRadius.textContent = `${radius}px`;

    // Apply filters
    card.style.backdropFilter = `blur(${blur}px)`;
    card.style.webkitBackdropFilter = `blur(${blur}px)`;
    card.style.borderRadius = `${radius}px`;
    
    // Apply Glow opacity
    cardGlow.style.opacity = glow;
    cardGlow.style.boxShadow = `0 0 45px ${presets[activePreset].glow}`;
  }

  // Presets trigger
  presetBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      presetBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      activePreset = btn.getAttribute("data-preset");
      
      // Update preview card colors
      cardIcon.style.background = presets[activePreset].grad;
      cardBtn.style.background = presets[activePreset].grad;
      
      updateCardStyles();
    });
  });

  // Slider change listeners
  blurSlider.addEventListener("input", updateCardStyles);
  glowSlider.addEventListener("input", updateCardStyles);
  radiusSlider.addEventListener("input", updateCardStyles);

  // Micro interaction on click card btn
  cardBtn.addEventListener("click", () => {
    cardBtn.textContent = "Applied! 🎉";
    cardBtn.style.transform = "scale(0.95)";
    setTimeout(() => {
      cardBtn.textContent = "Click Me";
      cardBtn.style.transform = "scale(1)";
    }, 1500);
  });

  // Initial update
  updateCardStyles();
}

/* =========================================================================
   7. CERTIFICATIONS CAROUSEL SLIDER
   ========================================================================= */
function initCertificationsCarousel() {
  const track = document.getElementById("certifications-track");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  const dotsContainer = document.getElementById("carousel-dots");
  
  const cards = document.querySelectorAll(".cert-card");
  let currentIndex = 0;
  
  // Calculate total slides (if desktop shows 2 cards, max indexes decreases)
  function getSlidesPerView() {
    return window.innerWidth > 768 ? 2 : 1;
  }
  
  function getMaxIndex() {
    return Math.max(0, cards.length - getSlidesPerView());
  }

  // Generate indicator dots
  function generateDots() {
    dotsContainer.innerHTML = "";
    const totalDots = getMaxIndex() + 1;
    for (let i = 0; i < totalDots; i++) {
      const dot = document.createElement("div");
      dot.classList.add("carousel-dot");
      if (i === currentIndex) dot.classList.add("active");
      dot.addEventListener("click", () => {
        currentIndex = i;
        updateSlider();
      });
      dotsContainer.appendChild(dot);
    }
  }

  // Update visual transition
  function updateSlider() {
    const cardWidth = cards[0].offsetWidth;
    const gap = 32; // Gap of 2rem
    const offset = currentIndex * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;
    
    // Update dots
    const dots = document.querySelectorAll(".carousel-dot");
    dots.forEach((dot, index) => {
      if (index === currentIndex) dot.classList.add("active");
      else dot.classList.remove("active");
    });
  }

  // Controls triggers
  nextBtn.addEventListener("click", () => {
    if (currentIndex < getMaxIndex()) {
      currentIndex++;
      updateSlider();
    } else {
      currentIndex = 0; // Wrap around
      updateSlider();
    }
  });

  prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateSlider();
    } else {
      currentIndex = getMaxIndex(); // Wrap back to end
      updateSlider();
    }
  });

  // Track resizing
  window.addEventListener("resize", () => {
    currentIndex = Math.min(currentIndex, getMaxIndex());
    generateDots();
    updateSlider();
  });

  // Initial runs
  generateDots();
  updateSlider();
}

/* =========================================================================
   8. CONTACT FORM SUBMISSION & STATES
   ========================================================================= */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  let statusTimer;

  if (!form || !status) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Check basics
    const name = document.getElementById("form-name").value.trim();
    const email = document.getElementById("form-email").value.trim();
    const subject = document.getElementById("form-subject").value.trim();
    const message = document.getElementById("form-message").value.trim();

    if (!name || !email || !subject || !message) {
      showStatus("Please fill in all inputs.", "error");
      return;
    }

    const submitBtn = form.querySelector("button[type='submit']");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Sending Message...";
    submitBtn.disabled = true;

    try {
      setHiddenField("_replyto", email);
      setHiddenField("_subject", `Portfolio contact: ${subject}`);
      setHiddenField("_template", "table");

      const formData = new FormData(form);

      const response = await fetch("https://formsubmit.co/ajax/kmahad8050@gmail.com", {
        method: "POST",
        headers: {
          "Accept": "application/json"
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error("Message delivery failed");
      }

      showStatus("Thank you! Your message has been sent successfully.", "success");
      form.reset();
    } catch (error) {
      showStatus("Opening a secure send page to finish delivery...", "success");
      setTimeout(() => form.submit(), 700);
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });

  function setHiddenField(name, value) {
    let field = form.querySelector(`input[name="${name}"]`);

    if (!field) {
      field = document.createElement("input");
      field.type = "hidden";
      field.name = name;
      form.appendChild(field);
    }

    field.value = value;
  }

  function showStatus(msg, type) {
    clearTimeout(statusTimer);
    status.textContent = msg;
    status.className = `form-status ${type}`;
    status.style.display = "block";
    
    // Hide status after 5s
    statusTimer = setTimeout(() => {
      status.style.display = "none";
    }, 5000);
  }
}

/* =========================================================================
   9. MOBILE HAMBURGER MENU ACTIONS
   ========================================================================= */
function initMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("nav-menu");
  const links = document.querySelectorAll(".nav-link");

  toggle.addEventListener("click", () => {
    menu.classList.toggle("open");
  });

  // Close when a link is clicked
  links.forEach(link => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
    });
  });

  // Close when clicking outside of menu
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target) && menu.classList.contains("open")) {
      menu.classList.remove("open");
    }
  });
}
