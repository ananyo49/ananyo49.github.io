document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  const themeToggle = document.getElementById('themeToggle');
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  const currentPage = document.body.dataset.page;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsCustomCursor = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const themeStorageKey = 'portfolio-theme';
  const navScrollLimit = 160;

  navLinks.forEach((link) => {
    const isActive = link.dataset.nav === currentPage;
    link.classList.toggle('is-active', isActive);
  });

  const closeNav = () => {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute('aria-expanded', 'false');
    siteNav.classList.remove('is-open');
  };

  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    siteNav?.classList.toggle('is-open', !expanded);
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => closeNav());
  });

  const applyTheme = (theme) => {
    const nextTheme = theme === 'light' ? 'light' : 'dark';
    document.body.dataset.theme = nextTheme;

    if (!themeToggle) return;

    const isLight = nextTheme === 'light';
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  };

  const storedTheme = window.localStorage.getItem(themeStorageKey);
  applyTheme(storedTheme || 'dark');

  themeToggle?.addEventListener('click', () => {
    const nextTheme = document.body.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
    window.localStorage.setItem(themeStorageKey, nextTheme);
  });

  const updateNavShrink = () => {
    const progress = Math.min(window.scrollY / navScrollLimit, 1);
    document.documentElement.style.setProperty('--nav-shrink', progress.toFixed(3));
  };

  updateNavShrink();

  let navFrame = null;
  const handleScroll = () => {
    if (navFrame) return;
    navFrame = window.requestAnimationFrame(() => {
      updateNavShrink();
      navFrame = null;
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', updateNavShrink, { passive: true });

  const setupReveal = () => {
    if (prefersReducedMotion) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.16,
        rootMargin: '0px 0px -8% 0px',
      }
    );

    revealItems.forEach((item) => {
      item.classList.add('is-pending');
      observer.observe(item);
    });
  };

  const setupCustomCursor = () => {
    if (!supportsCustomCursor) return;

    const cursorDot = document.querySelector('.cursor-dot');
    const cursorRing = document.querySelector('.cursor-ring');
    if (!cursorDot || !cursorRing) return;

    const interactiveSelector = [
      'a',
      'button',
      '[role="button"]',
      '.button',
      '.preview-card',
      '.project-preview-card',
      '.work-card',
      '.featured-project-card',
      '.contact-row',
      'summary',
    ].join(', ');
    const textSelector = 'input, textarea, select, [contenteditable="true"], .resume-embed';

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let animationFrameId = null;

    document.body.classList.add('cursor-enabled');

    const animateRing = () => {
      const smoothing = prefersReducedMotion ? 0.35 : 0.18;
      ringX += (mouseX - ringX) * smoothing;
      ringY += (mouseY - ringY) * smoothing;

      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      animationFrameId = window.requestAnimationFrame(animateRing);
    };

    const handlePointerMove = (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      if (!document.body.classList.contains('cursor-visible')) {
        ringX = mouseX;
        ringY = mouseY;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        document.body.classList.add('cursor-visible');
      }

      const target = event.target;
      const isInteractive = target instanceof Element && Boolean(target.closest(interactiveSelector));
      const isTextTarget = target instanceof Element && Boolean(target.closest(textSelector));
      const isEmbedded = target instanceof Element && Boolean(target.closest('object, iframe, embed'));

      document.body.classList.toggle('cursor-active', isInteractive);
      document.body.classList.toggle('cursor-text', isTextTarget);
      document.body.classList.toggle('cursor-over-embed', isEmbedded);
    };

    const handlePointerLeave = () => {
      document.body.classList.remove('cursor-visible', 'cursor-active', 'cursor-pressed', 'cursor-text', 'cursor-over-embed');
    };

    document.addEventListener('mousemove', handlePointerMove, { passive: true });
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-pressed'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-pressed'));
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    animationFrameId = window.requestAnimationFrame(animateRing);

    window.addEventListener('pagehide', () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    });
  };

  const setupTetrisEasterEgg = () => {
    const toggle = document.getElementById('easterEggToggle');
    const panel = document.getElementById('tetrisPanel');
    const backdrop = document.getElementById('tetrisBackdrop');
    const closeButton = document.getElementById('tetrisClose');
    const canvas = document.getElementById('tetrisCanvas');
    const scoreNode = document.getElementById('tetrisScore');
    const linesNode = document.getElementById('tetrisLines');
    const statusNode = document.getElementById('tetrisStatus');

    if (!toggle || !panel || !backdrop || !closeButton || !canvas || !scoreNode || !linesNode || !statusNode) {
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) return;

    const COLS = 10;
    const ROWS = 20;
    const BLOCK = 16;
    const DROP_INTERVAL = 650;
    const COLORS = {
      I: '#8cb6c7',
      J: '#6c84a2',
      L: '#c59a74',
      O: '#d8c98b',
      S: '#86b29a',
      T: '#a78bc8',
      Z: '#bf7b7b',
    };
    const SHAPES = {
      I: [[1, 1, 1, 1]],
      J: [[1, 0, 0], [1, 1, 1]],
      L: [[0, 0, 1], [1, 1, 1]],
      O: [[1, 1], [1, 1]],
      S: [[0, 1, 1], [1, 1, 0]],
      T: [[0, 1, 0], [1, 1, 1]],
      Z: [[1, 1, 0], [0, 1, 1]],
    };
    const PIECES = Object.keys(SHAPES);

    let board = [];
    let activePiece = null;
    let score = 0;
    let lines = 0;
    let dropTimer = null;
    let isOpen = false;
    let isGameOver = false;
    let isRunning = false;

    const createBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    const cloneShape = (shape) => shape.map((row) => [...row]);

    const randomPiece = () => {
      const kind = PIECES[Math.floor(Math.random() * PIECES.length)];
      const shape = cloneShape(SHAPES[kind]);
      return {
        kind,
        shape,
        x: Math.floor((COLS - shape[0].length) / 2),
        y: 0,
      };
    };

    const rotateShape = (shape) => shape[0].map((_, index) => shape.map((row) => row[index]).reverse());

    const collides = (piece, offsetX = 0, offsetY = 0, nextShape = piece.shape) => {
      for (let y = 0; y < nextShape.length; y += 1) {
        for (let x = 0; x < nextShape[y].length; x += 1) {
          if (!nextShape[y][x]) continue;
          const nextX = piece.x + x + offsetX;
          const nextY = piece.y + y + offsetY;

          if (nextX < 0 || nextX >= COLS || nextY >= ROWS) return true;
          if (nextY >= 0 && board[nextY][nextX]) return true;
        }
      }
      return false;
    };

    const updateStats = () => {
      scoreNode.textContent = String(score);
      linesNode.textContent = String(lines);
    };

    const setStatus = (text) => {
      statusNode.textContent = text;
    };

    const drawCell = (x, y, color) => {
      context.fillStyle = color;
      context.fillRect(x * BLOCK, y * BLOCK, BLOCK - 1, BLOCK - 1);
      context.fillStyle = 'rgba(255, 255, 255, 0.08)';
      context.fillRect(x * BLOCK, y * BLOCK, BLOCK - 1, 2);
    };

    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#0d1116';
      context.fillRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < ROWS; y += 1) {
        for (let x = 0; x < COLS; x += 1) {
          const cell = board[y][x];
          if (!cell) {
            context.fillStyle = 'rgba(255, 255, 255, 0.03)';
            context.fillRect(x * BLOCK, y * BLOCK, BLOCK - 1, BLOCK - 1);
            continue;
          }
          drawCell(x, y, COLORS[cell]);
        }
      }

      if (activePiece) {
        activePiece.shape.forEach((row, y) => {
          row.forEach((value, x) => {
            if (!value) return;
            drawCell(activePiece.x + x, activePiece.y + y, COLORS[activePiece.kind]);
          });
        });
      }

      if (isGameOver) {
        context.fillStyle = 'rgba(8, 11, 15, 0.72)';
        context.fillRect(0, canvas.height / 2 - 34, canvas.width, 68);
        context.fillStyle = '#f2f4f6';
        context.font = '600 14px Inter, sans-serif';
        context.textAlign = 'center';
        context.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 6);
        context.fillStyle = 'rgba(242, 244, 246, 0.72)';
        context.font = '12px IBM Plex Mono, monospace';
        context.fillText('Press R to restart', canvas.width / 2, canvas.height / 2 + 16);
      }
    };

    const clearLines = () => {
      let cleared = 0;
      for (let y = ROWS - 1; y >= 0; y -= 1) {
        if (board[y].every(Boolean)) {
          board.splice(y, 1);
          board.unshift(Array(COLS).fill(null));
          cleared += 1;
          y += 1;
        }
      }

      if (!cleared) return;

      lines += cleared;
      score += [0, 100, 300, 500, 800][cleared] || cleared * 200;
      updateStats();
    };

    const mergePiece = () => {
      activePiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (!value) return;
          const boardY = activePiece.y + y;
          if (boardY >= 0) {
            board[boardY][activePiece.x + x] = activePiece.kind;
          }
        });
      });
    };

    const spawnPiece = () => {
      activePiece = randomPiece();
      if (collides(activePiece)) {
        isGameOver = true;
        isRunning = false;
        setStatus('Game over');
      }
    };

    const lockPiece = () => {
      mergePiece();
      clearLines();
      spawnPiece();
      updateStats();
      draw();
    };

    const resetGame = () => {
      board = createBoard();
      score = 0;
      lines = 0;
      isGameOver = false;
      isRunning = true;
      spawnPiece();
      updateStats();
      setStatus('Running');
      startLoop();
      draw();
    };

    const movePiece = (direction) => {
      if (!activePiece || isGameOver) return;
      if (!collides(activePiece, direction, 0)) {
        activePiece.x += direction;
        draw();
      }
    };

    const softDrop = () => {
      if (!activePiece || isGameOver) return;
      if (collides(activePiece, 0, 1)) {
        lockPiece();
        return;
      }
      activePiece.y += 1;
      score += 1;
      updateStats();
      draw();
    };

    const rotatePiece = () => {
      if (!activePiece || isGameOver) return;
      const rotated = rotateShape(activePiece.shape);
      const offsets = [0, -1, 1, -2, 2];
      const kick = offsets.find((offset) => !collides(activePiece, offset, 0, rotated));
      if (kick === undefined) return;
      activePiece.x += kick;
      activePiece.shape = rotated;
      draw();
    };

    const hardDrop = () => {
      if (!activePiece || isGameOver) return;
      while (!collides(activePiece, 0, 1)) {
        activePiece.y += 1;
        score += 2;
      }
      lockPiece();
      updateStats();
    };

    const stopLoop = () => {
      if (dropTimer) {
        window.clearInterval(dropTimer);
        dropTimer = null;
      }
    };

    const tick = () => {
      if (!isOpen || !isRunning || isGameOver || !activePiece) return;

      if (collides(activePiece, 0, 1)) {
        lockPiece();
        return;
      }

      activePiece.y += 1;
      draw();
    };

    const startLoop = () => {
      stopLoop();
      dropTimer = window.setInterval(tick, DROP_INTERVAL);
    };

    const openPanel = () => {
      isOpen = true;
      backdrop.hidden = false;
      panel.hidden = false;
      requestAnimationFrame(() => {
        backdrop.classList.add('is-open');
        panel.classList.add('is-open');
      });

      if (!activePiece) {
        resetGame();
      } else if (!isGameOver) {
        isRunning = true;
        setStatus('Running');
        startLoop();
        draw();
      }

      closeNav();
      canvas.focus();
    };

    const closePanel = () => {
      isOpen = false;
      isRunning = false;
      stopLoop();
      setStatus(isGameOver ? 'Game over' : 'Paused');
      backdrop.classList.remove('is-open');
      panel.classList.remove('is-open');

      window.setTimeout(() => {
        if (!isOpen) {
          backdrop.hidden = true;
          panel.hidden = true;
        }
      }, 220);
    };

    const handleKeydown = (event) => {
      if (!isOpen) return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        closePanel();
        return;
      }

      const controls = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'x', 'X', ' ', 'r', 'R'];
      if (!controls.includes(event.key)) return;

      event.preventDefault();

      switch (event.key) {
        case 'ArrowLeft':
          movePiece(-1);
          break;
        case 'ArrowRight':
          movePiece(1);
          break;
        case 'ArrowDown':
          softDrop();
          break;
        case 'ArrowUp':
        case 'x':
        case 'X':
          rotatePiece();
          break;
        case ' ':
          hardDrop();
          break;
        case 'r':
        case 'R':
          resetGame();
          break;
        default:
          break;
      }
    };

    toggle.addEventListener('click', () => {
      if (isOpen) {
        closeButton.focus();
        return;
      }
      openPanel();
    });

    closeButton.addEventListener('click', closePanel);
    backdrop.addEventListener('click', closePanel);
    panel.addEventListener('keydown', handleKeydown);

    window.addEventListener('pagehide', () => {
      stopLoop();
    });
  };

  const setupContactPage = () => {
    const copyButton = document.getElementById('copyEmailButton');
    const toast = document.getElementById('contactToast');
    if (!copyButton || !toast) return;

    let toastTimer = null;

    const showToast = (message) => {
      toast.textContent = message;
      toast.hidden = false;
      requestAnimationFrame(() => {
        toast.classList.add('is-visible');
      });

      if (toastTimer) {
        window.clearTimeout(toastTimer);
      }

      toastTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
        window.setTimeout(() => {
          toast.hidden = true;
        }, 180);
      }, 1800);
    };

    copyButton.addEventListener('click', async () => {
      const text = copyButton.dataset.copyText;
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        showToast('Email copied');
      } catch (error) {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'absolute';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
        showToast('Email copied');
      }
    });
  };

  setupReveal();
  setupCustomCursor();
  setupTetrisEasterEgg();
  setupContactPage();
});
