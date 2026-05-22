/* 
========================================================================
  VISHNU GOGINENI PORTFOLIO INTERACTIVE LOGIC (app.js)
========================================================================
*/

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     0. STATE & CONSTANTS
  --------------------------------------------------------- */
  const state = {
    theme: localStorage.getItem('portfolio-theme') || 'dark',
    activeSection: 'hero',
    menuOpen: false
  };

  // Projects deep details dataset for dynamic modal rendering
  const projectDetails = {
    'project-yolo': {
      title: 'Human Detection & Crowd Density Analytics',
      category: 'AI & Computer Vision',
      accuracy: '99% Accuracy',
      longDesc: 'A real-time edge-computing surveillance pipeline designed to process frame inputs, detect individuals, and generate density analytics. Built during the Intel internship, this system solves the challenge of automating social distancing audits and queue monitoring. The operational layer scales frame-decoding using optimized OpenCV queues and runs detection through a pruned YOLOv5 engine.',
      bullets: [
        'Integrated YOLOv5 model trained on the MS COCO dataset, achieving a 99% accuracy on typical high-angle surveillance angles.',
        'Developed multithreaded video pipelines using OpenCV to capture, decode, and queue frame sets without blocking core calculations.',
        'Architected visual dashboard indicators displaying crowd congestion, density maps, and peak traffic schedules.',
        'Reduced frame processing latency by 35% through image resize scaling, grayscale pre-filtering, and frame-skipping optimizations.'
      ],
      filename: 'HumanDetect.py',
      benchmark: 'COCO val2017',
      status: 'Production-Ready',
      tech: ['Python', 'YOLOv5', 'OpenCV', 'PyTorch', 'Pandas', 'Matplotlib']
    },
    'project-leaf': {
      title: 'IoT Chemical Toxicity Analyzer',
      category: 'Internet of Things & ML',
      accuracy: '97% Precision',
      longDesc: 'An end-to-end intelligent agricultural classification system designed to detect hazardous pesticide residues in leafy vegetables. The hardware layout merges multispectral light sensor logs from an IoT node, transferring raw spectrum measurements to a centralized machine learning classifier. The classifier evaluates the absorption signatures to predict toxicity levels.',
      bullets: [
        'Constructed a robust Random Forest classification model achieving 97% precision in separating organic vs pesticide-sprayed targets.',
        'Trained deep neural networks in TensorFlow/Keras to regress precise concentration parts-per-million (PPM) values.',
        'Engineered an Exploratory Data Analysis (EDA) framework to evaluate light wavelength absorption correlations.',
        'Implemented automatic calibration steps within the Python edge layer, correcting for atmospheric moisture shifts.'
      ],
      filename: 'ToxicityClassifier.py',
      benchmark: 'Spectrograph-V1',
      status: 'Field Validated',
      tech: ['Python', 'TensorFlow', 'Keras', 'Random Forest', 'Pandas', 'IoT Hardware', 'Matplotlib']
    }
  };

  /* ---------------------------------------------------------
     1. PRELOADER INITIALIZATION
  --------------------------------------------------------- */
  const preloader = document.getElementById('preloader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderPercentage = document.getElementById('loader-percentage');
  const loaderText = document.getElementById('loader-text');
  
  const loaderSteps = [
    'BOOTING KERNEL...',
    'RESOLVING CORRELATION MATRICES...',
    'TUNING HYPERPARAMETERS...',
    'BROADCASTING SYMBOL TABLES...',
    'INITIALIZATION COMPLETE.'
  ];

  document.body.classList.add('preloader-active');
  let currentProgress = 0;

  const updateLoader = () => {
    currentProgress += Math.floor(Math.random() * 8) + 4;
    if (currentProgress > 100) currentProgress = 100;

    loaderBar.style.width = `${currentProgress}%`;
    loaderPercentage.textContent = `${currentProgress}%`;

    // Swap text prompts on milestone markers
    const stepIdx = Math.min(Math.floor((currentProgress / 100) * loaderSteps.length), loaderSteps.length - 1);
    loaderText.textContent = loaderSteps[stepIdx];

    if (currentProgress < 100) {
      setTimeout(updateLoader, 60);
    } else {
      setTimeout(() => {
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
        document.body.classList.remove('preloader-active');
        // Trigger reveal animations
        revealElementsOnLoad();
      }, 500);
    }
  };

  // Start preloader loading cycle
  setTimeout(updateLoader, 300);


  /* ---------------------------------------------------------
     2. NEURAL CANVAS PARTICLES BACKGROUND
  --------------------------------------------------------- */
  const canvas = document.getElementById('neural-canvas');
  const ctx = canvas.getContext('2d');

  let particles = [];
  const maxDistance = 110;
  let mouse = { x: null, y: null, radius: 150 };

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
  };

  class Particle {
    constructor(x, y, dx, dy, size) {
      this.x = x;
      this.y = y;
      this.dx = dx;
      this.dy = dy;
      this.size = size;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = state.theme === 'dark' ? 'rgba(6, 182, 212, 0.45)' : 'rgba(59, 130, 246, 0.35)';
      ctx.fill();
    }

    update() {
      // Bounce boundary rules
      if (this.x > canvas.width || this.x < 0) this.dx = -this.dx;
      if (this.y > canvas.height || this.y < 0) this.dy = -this.dy;

      this.x += this.dx;
      this.y += this.dy;

      // Mouse interactive push away
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < mouse.radius && mouse.x !== null) {
        let force = (mouse.radius - distance) / mouse.radius;
        this.x -= (dx / distance) * force * 3;
        this.y -= (dy / distance) * force * 3;
      }

      this.draw();
    }
  }

  const initParticles = () => {
    particles = [];
    // Adjust density based on browser viewport scale
    const particleCount = Math.floor((canvas.width * canvas.height) / 13000);
    const count = Math.min(Math.max(particleCount, 40), 120);

    for (let i = 0; i < count; i++) {
      const size = Math.random() * 2 + 1;
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const dx = (Math.random() - 0.5) * 0.7;
      const dy = (Math.random() - 0.5) * 0.7;

      particles.push(new Particle(x, y, dx, dy, size));
    }
  };

  const connectParticles = () => {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < maxDistance) {
          const alpha = (1 - (distance / maxDistance)) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          
          if (state.theme === 'dark') {
            ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
          } else {
            ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
          }
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  };

  const animateParticles = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => p.update());
    connectParticles();
    requestAnimationFrame(animateParticles);
  };

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Initialize Canvas
  resizeCanvas();
  animateParticles();


  /* ---------------------------------------------------------
     3. THEME TOGGLE (DARK / LIGHT)
  --------------------------------------------------------- */
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  const applyTheme = (themeName) => {
    if (themeName === 'light') {
      document.body.classList.remove('dark-theme');
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
      document.body.classList.add('dark-theme');
    }
    localStorage.setItem('portfolio-theme', themeName);
    state.theme = themeName;
  };

  // Set default values from storage
  applyTheme(state.theme);

  themeToggleBtn.addEventListener('click', () => {
    const targetTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(targetTheme);
  });


  /* ---------------------------------------------------------
     4. CUSTOM GLOW CURSOR FOLLOWER
  --------------------------------------------------------- */
  const cursorGlow = document.getElementById('cursor-glow');
  const cursorDot = document.getElementById('cursor-dot');
  
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    
    // Position dot immediately
    cursorDot.style.left = `${targetX}px`;
    cursorDot.style.top = `${targetY}px`;
  });

  // Smooth lerped animation loop for the larger glow ring
  const updateCursorGlow = () => {
    const dx = targetX - currentX;
    const dy = targetY - currentY;
    
    currentX += dx * 0.08;
    currentY += dy * 0.08;
    
    cursorGlow.style.left = `${currentX}px`;
    cursorGlow.style.top = `${currentY}px`;
    
    requestAnimationFrame(updateCursorGlow);
  };
  updateCursorGlow();

  // Scale cursor up when hovering interactive items
  const hoverTargets = document.querySelectorAll('a, button, .project-card, .cert-card, .channel-node, .tab-btn');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorDot.style.transform = 'translate(-50%, -50%) scale(2)';
      cursorDot.style.backgroundColor = 'var(--accent-purple)';
      cursorDot.style.boxShadow = '0 0 15px var(--accent-purple)';
      cursorGlow.style.width = '550px';
      cursorGlow.style.height = '550px';
    });
    
    el.addEventListener('mouseleave', () => {
      cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
      cursorDot.style.backgroundColor = 'var(--accent-cyan)';
      cursorDot.style.boxShadow = '0 0 10px var(--accent-cyan)';
      cursorGlow.style.width = '400px';
      cursorGlow.style.height = '400px';
    });
  });


  /* ---------------------------------------------------------
     5. HERO DYNAMIC TYPING EFFECT
  --------------------------------------------------------- */
  const typingSpan = document.getElementById('typing-text');
  const words = ['AI/ML Engineer', 'Data Analyst', 'Full Stack Developer'];
  
  let wordIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  const handleType = () => {
    const currentWord = words[wordIdx];
    
    if (isDeleting) {
      typingSpan.textContent = currentWord.substring(0, charIdx - 1);
      charIdx--;
      typeSpeed = 40; // delete faster
    } else {
      typingSpan.textContent = currentWord.substring(0, charIdx + 1);
      charIdx++;
      typeSpeed = 80;
    }

    if (!isDeleting && charIdx === currentWord.length) {
      isDeleting = true;
      typeSpeed = 2000; // pause at full word
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      wordIdx = (wordIdx + 1) % words.length;
      typeSpeed = 300; // pause before typing next
    }

    setTimeout(handleType, typeSpeed);
  };

  // Start Typing cycle
  setTimeout(handleType, 1000);


  /* ---------------------------------------------------------
     6. MOBILE MENU DRAW OVERLAY
  --------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    state.menuOpen = !state.menuOpen;
    hamburger.classList.toggle('active', state.menuOpen);
    navLinks.classList.toggle('active', state.menuOpen);
  });

  // Close hamburger drawer upon link clicks
  document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', () => {
      state.menuOpen = false;
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });


  /* ---------------------------------------------------------
     7. INTERACTION CARDS (3D TILT EFFECT)
  --------------------------------------------------------- */
  const tiltCards = document.querySelectorAll('.card-tilt, #profile-card-wrapper');
  
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x position within element
      const y = e.clientY - rect.top;  // y position within element
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate rotation ratios
      const rotateX = ((centerY - y) / centerY) * 6; // Max 6 deg tilt
      const rotateY = ((x - centerX) / centerX) * 6;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)`;
    });
  });


  /* ---------------------------------------------------------
     8. INTERACTION TABS (ABOUT ME)
  --------------------------------------------------------- */
  const tabButtons = document.querySelectorAll('.tab-btn');
  
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabTarget = btn.getAttribute('data-tab');
      
      // Toggle button states
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Toggle pane displays
      document.querySelectorAll('.tab-content').forEach(pane => {
        pane.classList.remove('active');
      });
      document.getElementById(`tab-${tabTarget}`).classList.add('active');
    });
  });


  /* ---------------------------------------------------------
     9. ELEMENT SCROLL REVEALS & ACTIVE STATE TRACKERS
  --------------------------------------------------------- */
  const header = document.getElementById('navbar');
  const scrollToTopBtn = document.getElementById('scroll-to-top');

  // Trigger elements on instant loading
  const revealElementsOnLoad = () => {
    document.querySelectorAll('.hero .scroll-reveal').forEach(el => {
      el.classList.add('revealed');
    });
  };

  // Sticky header and back-to-top handler
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (window.scrollY > 600) {
      scrollToTopBtn.classList.add('visible');
    } else {
      scrollToTopBtn.classList.remove('visible');
    }
  });

  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Intersection Observers for Scroll Reveal and Active Link highlights
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // If skill matrix container is revealed, trigger slide animation
        if (entry.target.classList.contains('skills')) {
          entry.target.querySelectorAll('.skill-progress').forEach(bar => {
            bar.style.transform = 'scaleX(1)';
          });
        }
        observer.unobserve(entry.target);
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null,
    threshold: 0.15
  });

  document.querySelectorAll('.scroll-reveal, .timeline-item').forEach(el => {
    revealObserver.observe(el);
  });

  // Track active section to highlight navigation
  const sectionTrackerCallback = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        document.querySelectorAll('.nav-item').forEach(item => {
          item.classList.remove('active');
        });
        
        const matchingLink = document.getElementById(`nav-${id}-link`);
        if (matchingLink) matchingLink.classList.add('active');
      }
    });
  };

  const sectionObserver = new IntersectionObserver(sectionTrackerCallback, {
    root: null,
    threshold: 0.4
  });

  document.querySelectorAll('section').forEach(section => {
    sectionObserver.observe(section);
  });


  /* ---------------------------------------------------------
     10. PROJECT FILTERING ENGINE
  --------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-filter');
      
      // Update button state
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        
        if (category === 'all' || cardCategory === category) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.8)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });


  /* ---------------------------------------------------------
     11. DETAILS PORTAL MODAL HANDLERS
  --------------------------------------------------------- */
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');
  
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalAccuracy = document.getElementById('modal-accuracy');
  const modalLongDesc = document.getElementById('modal-long-desc');
  const modalBullets = document.getElementById('modal-bullets');
  const modalSpecName = document.getElementById('modal-spec-name');
  const modalSpecBenchmark = document.getElementById('modal-spec-benchmark');
  const modalSpecStatus = document.getElementById('modal-spec-status');
  const modalStackTags = document.getElementById('modal-stack-tags');
  const modalImgText = document.getElementById('modal-img-text');

  const openModal = (projectId) => {
    const details = projectDetails[projectId];
    if (!details) return;

    // Populate text details
    modalTitle.textContent = details.title;
    modalCategory.textContent = details.category;
    modalAccuracy.textContent = details.accuracy;
    modalLongDesc.textContent = details.longDesc;
    modalSpecName.textContent = details.filename;
    modalSpecBenchmark.textContent = details.benchmark;
    modalSpecStatus.innerHTML = `<span class="pulse-dot-green"></span> ${details.status}`;
    modalImgText.textContent = details.filename.toUpperCase();

    // Populate bullets
    modalBullets.innerHTML = '';
    details.bullets.forEach(bullet => {
      const li = document.createElement('li');
      li.textContent = bullet;
      modalBullets.appendChild(li);
    });

    // Populate stack tags
    modalStackTags.innerHTML = '';
    details.tech.forEach(tech => {
      const span = document.createElement('span');
      span.className = 'tech-tag';
      span.textContent = tech;
      modalStackTags.appendChild(span);
    });

    // Show modal container
    modal.classList.add('visible');
    document.body.style.overflow = 'hidden';
    modal.setAttribute('aria-hidden', 'false');
  };

  const closeModal = () => {
    modal.classList.remove('visible');
    document.body.style.overflow = 'auto';
    modal.setAttribute('aria-hidden', 'true');
  };

  // Attach event triggers to modal detail indicators
  document.querySelectorAll('.btn-card-details').forEach(btn => {
    btn.addEventListener('click', () => {
      const projectId = btn.getAttribute('data-project');
      openModal(projectId);
    });
  });

  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);
  
  // Close modal via Escape keys
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('visible')) {
      closeModal();
    }
  });


  /* ---------------------------------------------------------
     12. DOME SIMULATOR TOAST BROADCASTS
  --------------------------------------------------------- */
  const demoToast = document.getElementById('demo-toast');
  const toastMsg = demoToast.querySelector('.toast-msg');
  const toastTitle = demoToast.querySelector('.toast-title');
  
  const triggerDemo = (e) => {
    e.preventDefault();
    closeModal(); // Close modal if open

    demoToast.classList.add('visible');
    toastTitle.textContent = 'Spawning Simulator';
    toastMsg.textContent = 'Allocating sandboxed local memory pipelines...';

    setTimeout(() => {
      toastTitle.textContent = 'Loading Network...';
      toastMsg.textContent = 'Connecting neural weights to frame queues...';
    }, 1500);

    setTimeout(() => {
      toastTitle.textContent = 'Simulation Active';
      toastMsg.textContent = 'Success: Virtual terminal interface loaded in background.';
    }, 3000);

    setTimeout(() => {
      demoToast.classList.remove('visible');
    }, 6000);
  };

  document.querySelectorAll('.demo-trigger').forEach(trigger => {
    trigger.addEventListener('click', triggerDemo);
  });


  /* ---------------------------------------------------------
     13. CONTACT FORM VALIDATOR & Broadcaster
  --------------------------------------------------------- */
  const form = document.getElementById('contact-form');
  const successCard = document.getElementById('form-success-card');
  const submitBtn = document.getElementById('submit-btn');
  const successCloseBtn = document.getElementById('success-close-btn');

  // Input selectors
  const inputs = {
    name: { el: document.getElementById('form-name'), err: document.getElementById('name-error') },
    email: { el: document.getElementById('form-email'), err: document.getElementById('email-error') },
    subject: { el: document.getElementById('form-subject'), err: document.getElementById('subject-error') },
    message: { el: document.getElementById('form-message'), err: document.getElementById('message-error') }
  };

  const validateEmail = (email) => {
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  };

  const checkField = (fieldKey) => {
    const field = inputs[fieldKey];
    let isValid = true;

    if (fieldKey === 'email') {
      isValid = validateEmail(field.el.value.trim());
    } else {
      isValid = field.el.value.trim() !== '';
    }

    if (!isValid) {
      field.el.parentElement.classList.add('has-error');
      field.err.classList.add('visible');
    } else {
      field.el.parentElement.classList.remove('has-error');
      field.err.classList.remove('visible');
    }

    return isValid;
  };

  // Real-time listener checks
  Object.keys(inputs).forEach(key => {
    inputs[key].el.addEventListener('blur', () => checkField(key));
    inputs[key].el.addEventListener('input', () => {
      // Clear errors proactively as the user types
      if (inputs[key].el.value.trim() !== '') {
        inputs[key].el.parentElement.classList.remove('has-error');
        inputs[key].err.classList.remove('visible');
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Check all fields first
    let isFormValid = true;
    Object.keys(inputs).forEach(key => {
      const isFieldValid = checkField(key);
      if (!isFieldValid) isFormValid = false;
    });

    if (isFormValid) {
      // Show loading transition state
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;

      // Simulate a network transmission delay
      setTimeout(() => {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        
        // Switch cards
        form.classList.add('hidden');
        successCard.classList.add('visible');
      }, 2000);
    }
  });

  // Re-enable form for multiple test emissions
  successCloseBtn.addEventListener('click', () => {
    // Reset form values
    form.reset();
    Object.keys(inputs).forEach(key => {
      inputs[key].el.parentElement.classList.remove('has-error');
      inputs[key].err.classList.remove('visible');
    });

    successCard.classList.remove('visible');
    form.classList.remove('hidden');
  });

  // Set copyright footer year to current
  document.getElementById('current-year').textContent = new Date().getFullYear();

  // Mock CV downloads
  document.getElementById('resume-download-btn').addEventListener('click', (e) => {
    e.preventDefault();
    demoToast.classList.add('visible');
    toastTitle.textContent = 'Generating PDF Stream';
    toastMsg.textContent = 'Compiling resume structure with visual layout...';

    setTimeout(() => {
      toastTitle.textContent = 'Transmission Successful';
      toastMsg.textContent = 'Vishnu_Gogineni_Resume.pdf streamed to browser cache.';
    }, 2000);

    setTimeout(() => {
      demoToast.classList.remove('visible');
    }, 5000);
  });
});
