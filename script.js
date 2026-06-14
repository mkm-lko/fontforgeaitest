// --- "AI" Style Knowledge Base ---
// Each preset bundles a font personality with a color/gradient/glow treatment.
// The analyzer scans the user's description for any of these keywords and
// blends matching presets together — and if nothing matches, it falls back
// to a deterministic "best guess" so every description still produces a result.
const STYLE_PRESETS = [
    {
        id: 'neon',
        keywords: ['neon', 'cyberpunk', 'electric', 'futuristic', 'synth', 'arcade', 'glow'],
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: '3px',
        colorMode: 'glow',
        glowColors: ['#00fff7', '#ff00de', '#00fff7'],
        textColor: '#ffffff',
        names: ['Neon Pulse', 'Cyber Glow', 'Arcade Volt', 'Synth Wave', 'Electric Edge']
    },
    {
        id: 'fire',
        keywords: ['fire', 'inferno', 'flame', 'lava', 'blaze', 'heat', 'ember', 'burn'],
        fontFamily: "'Outfit', sans-serif",
        fontWeight: '800',
        colorMode: 'glow',
        glowColors: ['#ff6600', '#ff2200', '#ffcc00'],
        textColor: '#ffcc33',
        names: ['Inferno Bold', 'Blaze Display', 'Ember Sans', 'Solar Flare', 'Magma Grotesk']
    },
    {
        id: 'ice',
        keywords: ['ice', 'frost', 'frozen', 'arctic', 'winter', 'snow', 'glacier', 'cold'],
        fontFamily: "'Outfit', sans-serif",
        fontWeight: '300',
        letterSpacing: '5px',
        colorMode: 'glow',
        glowColors: ['#9be8ff', '#2bb6ff', '#ffffff'],
        textColor: '#e3f9ff',
        names: ['Frostbite Light', 'Glacier Sans', 'Arctic Display', 'Crystal Frost', 'Polar Grotesk']
    },
    {
        id: 'galaxy',
        keywords: ['galaxy', 'space', 'cosmic', 'nebula', 'universe', 'stellar', 'astro', 'planet'],
        fontFamily: "'Outfit', sans-serif",
        fontWeight: '700',
        colorMode: 'gradient',
        gradientColors: ['#8000ff', '#00b3b3', '#ff0080', '#8000ff'],
        animated: true,
        names: ['Nebula Drift', 'Cosmo Sans', 'Stellar Grotesk', 'Astro Display', 'Orbit Type']
    },
    {
        id: 'sunset',
        keywords: ['sunset', 'sunrise', 'dusk', 'golden hour', 'horizon', 'twilight'],
        fontFamily: "'Outfit', sans-serif",
        colorMode: 'gradient',
        gradientColors: ['#ff8a00', '#ff0080', '#7928ca'],
        names: ['Horizon Sans', 'Dusk Display', 'Amber Glow', 'Twilight Type', 'Coral Fade']
    },
    {
        id: 'ocean',
        keywords: ['ocean', 'sea', 'wave', 'aqua', 'tropical', 'underwater', 'beach'],
        fontFamily: "'Outfit', sans-serif",
        colorMode: 'gradient',
        gradientColors: ['#00c6ff', '#0072ff', '#00fff7'],
        names: ['Tidal Sans', 'Aqua Drift', 'Wave Display', 'Reef Grotesk', 'Marina Type']
    },
    {
        id: 'gold',
        keywords: ['gold', 'luxury', 'royal', 'premium', 'opulent', 'lavish', 'glamour'],
        fontFamily: "Georgia, 'Times New Roman', serif",
        fontStyle: 'italic',
        colorMode: 'gradient',
        gradientColors: ['#fceabb', '#f8b500', '#fceabb'],
        names: ['Royal Serif', 'Gilded Display', 'Opulent Text', 'Imperial Script', 'Heritage Gold']
    },
    {
        id: 'pastel',
        keywords: ['pastel', 'candy', 'sweet', 'dreamy', 'bubblegum', 'soft', 'cute'],
        fontFamily: "'Pacifico', cursive",
        colorMode: 'gradient',
        gradientColors: ['#ffd6e8', '#c2e9fb', '#d4fc79'],
        names: ['Candy Script', 'Dream Cursive', 'Bubblegum Round', 'Cloud Nine', 'Sherbet Sans']
    },
    {
        id: 'disco',
        keywords: ['disco', 'rainbow', 'party', 'funky', 'groovy', 'colorful', 'psychedelic'],
        fontFamily: "'Outfit', sans-serif",
        fontWeight: '800',
        colorMode: 'gradient',
        gradientColors: ['#ff0080', '#ff8c00', '#ffee00', '#40ff00', '#00fff7', '#8000ff', '#ff0080'],
        animated: true,
        names: ['Disco Fever', 'Groove Display', 'Funk Grotesk', 'Party Pop', 'Rainbow Sans']
    },
    {
        id: 'vintage',
        keywords: ['vintage', 'grunge', 'aged', 'distressed', 'worn', 'antique', 'rustic'],
        fontFamily: "Georgia, serif",
        colorMode: 'solid',
        textColor: '#d8c3a5',
        extraShadow: '1px 1px 0 rgba(110,80,50,0.6), -1px 2px 0 rgba(110,80,50,0.45), 2px -1px 0 rgba(70,50,30,0.5)',
        names: ['Heritage Serif', 'Worn Type', 'Antique Display', 'Faded Print', 'Relic Grotesk']
    },
    {
        id: 'nature',
        keywords: ['forest', 'nature', 'leaf', 'jungle', 'eco', 'organic', 'botanical', 'plant'],
        fontFamily: "'Outfit', sans-serif",
        colorMode: 'gradient',
        gradientColors: ['#a8ff78', '#78ffd6'],
        names: ['Forest Sans', 'Botanic Display', 'Moss Grotesk', 'Fern Type', 'Canopy Round']
    },
    {
        id: 'minimal',
        keywords: ['minimalist', 'minimal', 'clean', 'simple', 'monochrome', 'plain'],
        fontFamily: "'Outfit', sans-serif",
        fontWeight: '300',
        colorMode: 'solid',
        textColor: '#ffffff',
        names: ['Clean Sans', 'Pure Grotesk', 'Simple Display', 'Mono Type', 'Bare Sans']
    }
];

// Analyzes a free-text description and returns font + color/gradient hints.
// Combines generic style keywords with the mood presets above, and if
// nothing matches at all, deterministically picks a "best guess" preset
// based on the text itself so every prompt still produces a unique result.
function analyzePrompt(promptInput) {
    const result = {
        fontFamily: null,
        fontWeight: null,
        fontStyle: null,
        letterSpacing: null,
        scaleY: null,
        colorMode: 'gradient',
        gradientColors: ['var(--primary-light)', 'var(--secondary)', 'var(--accent)'],
        glowColors: null,
        textColor: null,
        animated: false,
        extraShadow: null,
        matchedPreset: null
    };

    // Generic family / weight / spacing keywords
    if (promptInput.includes('serif') || promptInput.includes('elegant')) result.fontFamily = "Georgia, 'Times New Roman', serif";
    if (promptInput.includes('sans')) result.fontFamily = "'Outfit', sans-serif";
    if (promptInput.includes('mono') || promptInput.includes('code') || promptInput.includes('tech')) result.fontFamily = "'JetBrains Mono', monospace";
    if (promptInput.includes('script') || promptInput.includes('hand') || promptInput.includes('cursive') || promptInput.includes('calligraphy')) result.fontFamily = "'Brush Script MT', 'Comic Sans MS', cursive";
    if (promptInput.includes('display') || promptInput.includes('impact') || promptInput.includes('comic') || promptInput.includes('cartoon')) result.fontFamily = "'Impact', 'Comic Sans MS', fantasy, sans-serif";

    if (promptInput.includes('italic') || promptInput.includes('slant')) result.fontStyle = 'italic';
    if (promptInput.includes('bold') || promptInput.includes('thick')) result.fontWeight = '800';
    if (promptInput.includes('light') || promptInput.includes('thin')) result.fontWeight = '300';
    if (promptInput.includes('wide') || promptInput.includes('spaced')) result.letterSpacing = '4px';
    if (promptInput.includes('condensed') || promptInput.includes('tight')) result.letterSpacing = '-2px';
    if (promptInput.includes('tall')) result.scaleY = 1.2;

    // Mood / effect presets — higher priority, layered on top
    const matched = STYLE_PRESETS.filter(preset => preset.keywords.some(k => promptInput.includes(k)));

    if (matched.length > 0) {
        matched.forEach(preset => {
            if (preset.fontFamily) result.fontFamily = preset.fontFamily;
            if (preset.fontWeight) result.fontWeight = preset.fontWeight;
            if (preset.fontStyle) result.fontStyle = preset.fontStyle;
            if (preset.letterSpacing) result.letterSpacing = preset.letterSpacing;
            result.colorMode = preset.colorMode;
            result.gradientColors = preset.gradientColors || result.gradientColors;
            result.glowColors = preset.glowColors || null;
            result.textColor = preset.textColor || null;
            result.animated = !!preset.animated;
            result.extraShadow = preset.extraShadow || null;
        });
        result.matchedPreset = matched[matched.length - 1];
    } else if (promptInput.trim().length > 0) {
        // Pseudo-AI fallback: hash the description to a deterministic preset
        // so unrecognized descriptions still feel "interpreted" rather than default.
        let hash = 0;
        for (let i = 0; i < promptInput.length; i++) {
            hash = (hash * 31 + promptInput.charCodeAt(i)) >>> 0;
        }
        const fallback = STYLE_PRESETS[hash % STYLE_PRESETS.length];
        result.colorMode = fallback.colorMode;
        result.gradientColors = fallback.gradientColors || result.gradientColors;
        result.glowColors = fallback.glowColors || null;
        result.textColor = fallback.textColor || null;
        result.animated = !!fallback.animated;
        result.extraShadow = fallback.extraShadow || null;
        if (!result.fontFamily && fallback.fontFamily) result.fontFamily = fallback.fontFamily;
        if (!result.fontWeight && fallback.fontWeight) result.fontWeight = fallback.fontWeight;
        if (!result.fontStyle && fallback.fontStyle) result.fontStyle = fallback.fontStyle;
        if (!result.letterSpacing && fallback.letterSpacing) result.letterSpacing = fallback.letterSpacing;
        result.matchedPreset = fallback;
    }

    return result;
}

// Converts a colorEffect descriptor into concrete CSS style properties.
function buildColorStyle(effect) {
    const style = {
        color: '',
        background: '',
        backgroundSize: '',
        webkitBackgroundClip: '',
        backgroundClip: '',
        webkitTextFillColor: '',
        textShadow: '',
        animation: ''
    };

    if (effect.colorMode === 'gradient') {
        style.background = `linear-gradient(90deg, ${effect.gradientColors.join(', ')})`;
        style.webkitBackgroundClip = 'text';
        style.backgroundClip = 'text';
        style.webkitTextFillColor = 'transparent';
        style.color = 'transparent';
        style.backgroundSize = effect.animated ? '400% 100%' : '100% 100%';
        style.animation = effect.animated ? 'gradient-flow 4s linear infinite' : '';
    } else if (effect.colorMode === 'glow') {
        style.color = effect.textColor || '#ffffff';
        const [c1, c2, c3] = effect.glowColors;
        style.textShadow = `0 0 4px ${c1 || '#fff'}, 0 0 14px ${c2 || c1}, 0 0 28px ${c3 || c2 || c1}`;
    } else {
        style.color = effect.textColor || '#ffffff';
        if (effect.extraShadow) style.textShadow = effect.extraShadow;
    }

    return style;
}

// Converts a colorEffect style object into an inline CSS string (for innerHTML use).
function colorStyleToCSSString(colorStyle) {
    let css = '';
    for (const [key, value] of Object.entries(colorStyle)) {
        if (!value) continue;
        const cssProp = key.replace(/([A-Z])/g, '-$1').toLowerCase();
        css += `${cssProp}: ${value}; `;
    }
    return css;
}

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Custom Cursor ---
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    
    let cursorOutlineAnimation = null;

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        // Reveal cursor on first movement (avoids a flash at 0,0 on load)
        if (cursorDot.style.opacity !== '1') {
            cursorDot.style.opacity = '1';
            cursorOutline.style.opacity = '1';
        }

        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;
        
        // Slight delay for the outline for a smooth trailing effect.
        // Cancel any in-flight animation first so they don't pile up.
        if (cursorOutlineAnimation) {
            cursorOutlineAnimation.cancel();
        }
        cursorOutlineAnimation = cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
    });

    // Cursor hover effects on interactive elements
    const interactives = document.querySelectorAll('button, a, input, select, .chip, .accordion-header');
    interactives.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorOutline.style.width = '60px';
            cursorOutline.style.height = '60px';
            cursorOutline.style.backgroundColor = 'rgba(0, 210, 255, 0.1)';
        });
        el.addEventListener('mouseleave', () => {
            cursorOutline.style.width = '40px';
            cursorOutline.style.height = '40px';
            cursorOutline.style.backgroundColor = 'transparent';
        });
    });

    // --- Navbar Scroll Effect ---
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- Prompt Chips ---
    const promptTextarea = document.getElementById('main-prompt');
    const chips = document.querySelectorAll('.chip');
    
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            const currentText = promptTextarea.value;
            const textToAdd = chip.textContent;
            
            if (currentText.length > 0 && !currentText.endsWith(' ')) {
                promptTextarea.value = currentText + ', ' + textToAdd;
            } else {
                promptTextarea.value = currentText + textToAdd;
            }
            promptTextarea.focus();
            
            // Visual feedback on click
            chip.style.transform = 'scale(0.9)';
            setTimeout(() => chip.style.transform = '', 150);
        });
    });

    // --- Scroll Reveal Animation ---
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    revealElements.forEach(el => revealObserver.observe(el));

    // --- FAQ Accordion ---
    const accordions = document.querySelectorAll('.accordion');
    accordions.forEach(acc => {
        const header = acc.querySelector('.accordion-header');
        header.addEventListener('click', () => {
            // Close others
            accordions.forEach(other => {
                if (other !== acc) other.classList.remove('active');
            });
            // Toggle current
            acc.classList.toggle('active');
        });
    });

    // --- AI Generator Simulation Modal & Dynamic Logic ---
    const genModal = document.getElementById('generation-modal');
    const heroGenBtn = document.getElementById('hero-generate-btn');
    const customGenBtn = document.getElementById('generate-custom-btn');
    const genProgress = document.getElementById('gen-progress');
    const genSteps = document.querySelectorAll('.step');
    const genResultArea = document.getElementById('gen-result-area');
    const previewContent = document.querySelector('.preview-content');

    // Controls
    const ctrlWeight = document.getElementById('ctrl-weight');
    const ctrlWidth = document.getElementById('ctrl-width');
    const ctrlRoundness = document.getElementById('ctrl-roundness');
    const ctrlSpacing = document.getElementById('ctrl-spacing');
    const ctrlCategory = document.getElementById('ctrl-category');
    const tglItalic = document.getElementById('tgl-italic');
    const tglBold = document.getElementById('tgl-bold');
    const tglHandwritten = document.getElementById('tgl-handwritten');
    const tglDecorative = document.getElementById('tgl-decorative');

    function getDynamicFontStyles() {
        const promptInput = document.getElementById('main-prompt').value.toLowerCase();
        const isHeroGen = !!promptInput.trim() && this === heroGenBtn;
        
        let fontFamily = "'Outfit', sans-serif";
        let fontStyle = tglItalic.checked ? 'italic' : 'normal';
        let fontWeight = tglBold.checked ? '800' : ctrlWeight.value;
        let letterSpacing = `${ctrlSpacing.value}px`;
        
        let widthScale = ctrlWidth.value / 100;
        let scaleY = 1;
        let strokeValue = ctrlRoundness.value / 20;
        let webkitTextStroke = strokeValue > 0 ? `${strokeValue}px currentColor` : 'none';

        // Default color treatment (matches the site's existing accent gradient)
        let colorEffect = {
            colorMode: 'gradient',
            gradientColors: ['var(--primary-light)', 'var(--secondary)', 'var(--accent)'],
            animated: false,
            glowColors: null,
            textColor: null,
            extraShadow: null
        };

        const analysis = promptInput.trim() ? analyzePrompt(promptInput) : null;

        if (isHeroGen && analysis) {
            // Fully description-driven generation — no controls/category needed
            if (analysis.fontFamily) fontFamily = analysis.fontFamily;
            if (analysis.fontStyle) fontStyle = analysis.fontStyle;
            if (analysis.fontWeight) fontWeight = analysis.fontWeight;
            if (analysis.letterSpacing) letterSpacing = analysis.letterSpacing;
            if (analysis.scaleY) scaleY = analysis.scaleY;
            colorEffect = {
                colorMode: analysis.colorMode,
                gradientColors: analysis.gradientColors,
                animated: analysis.animated,
                glowColors: analysis.glowColors,
                textColor: analysis.textColor,
                extraShadow: analysis.extraShadow
            };
        } else {
            const category = ctrlCategory.value;
            if (category === 'serif') fontFamily = "Georgia, 'Times New Roman', serif";
            if (category === 'monospace') fontFamily = "'JetBrains Mono', monospace";
            if (category === 'script' || tglHandwritten.checked) fontFamily = "'Brush Script MT', cursive, sans-serif";
            if (category === 'display' || tglDecorative.checked) fontFamily = "'Impact', fantasy, sans-serif";
            if (category === 'cursive') fontFamily = "'Comic Sans MS', cursive, sans-serif";
            if (category === 'fantasy') fontFamily = "Papyrus, fantasy, sans-serif";
            if (category === 'system-ui') fontFamily = "system-ui, sans-serif";
            if (category === 'pacifico') fontFamily = "'Pacifico', cursive";
            if (category === 'mangolina') fontFamily = "'Mangolina Script', 'Brush Script MT', cursive";
            if (category === 'arial') fontFamily = "Arial, sans-serif";
            if (category === 'verdana') fontFamily = "Verdana, sans-serif";
            if (category === 'trebuchet') fontFamily = "'Trebuchet MS', sans-serif";
            if (category === 'consolas') fontFamily = "Consolas, monospace";
            if (category === 'segoe') fontFamily = "'Segoe UI', sans-serif";

            if (tglDecorative.checked) scaleY = 1.1;

            // Layer a color/gradient mood on top of the chosen controls if a
            // description is present in the prompt box.
            if (analysis) {
                colorEffect = {
                    colorMode: analysis.colorMode,
                    gradientColors: analysis.gradientColors,
                    animated: analysis.animated,
                    glowColors: analysis.glowColors,
                    textColor: analysis.textColor,
                    extraShadow: analysis.extraShadow
                };
            }
        }

        let transform = `scale(${widthScale}, ${scaleY})`;

        let randomName;
        if (analysis && analysis.matchedPreset) {
            const names = analysis.matchedPreset.names;
            randomName = names[Math.floor(Math.random() * names.length)];
        } else {
            const prefixes = ["Nova", "Cyber", "Aura", "Flux", "Neon", "Velvet", "Zenith", "Quantum", "Echo", "Lunar"];
            const suffixes = ["Pro", "Sans", "Grotesk", "Script", "Mono", "Display", "Round", "Edge"];
            randomName = `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
        }

        return { fontFamily, fontStyle, fontWeight, letterSpacing, transform, webkitTextStroke, colorEffect, name: randomName };
    }

    function applyStylesToPreview(styles) {
        if (!previewContent) return;
        previewContent.style.fontFamily = styles.fontFamily;
        previewContent.style.fontStyle = styles.fontStyle;
        previewContent.style.fontWeight = styles.fontWeight;
        previewContent.style.letterSpacing = styles.letterSpacing;
        previewContent.style.transform = styles.transform;
        previewContent.style.webkitTextStroke = styles.webkitTextStroke || 'none';

        // Color/gradient/glow effects need to be applied directly to the text
        // elements (background-clip + color don't inherit to children).
        const colorStyle = buildColorStyle(styles.colorEffect);
        const textEls = previewContent.querySelectorAll('.preview-alphabet, .preview-numbers, .preview-sentence');
        textEls.forEach(el => {
            el.style.background = '';
            el.style.backgroundSize = '';
            el.style.webkitBackgroundClip = '';
            el.style.backgroundClip = '';
            el.style.webkitTextFillColor = '';
            el.style.color = '';
            el.style.textShadow = '';
            el.style.animation = '';
            el.style.webkitTextStroke = styles.webkitTextStroke || 'none';
            Object.assign(el.style, colorStyle);
        });
        
        const title = document.querySelector('.preview-title');
        if (title) title.textContent = `Live Preview - "${styles.name}"`;
    }

    async function simulateGeneration(triggerBtn) {
        const promptInput = document.getElementById('main-prompt').value.trim() || document.getElementById('ctrl-category').value;
        const token = document.getElementById('hf-token')?.value?.trim();

        if (!promptInput) {
            alert("Please enter a description first.");
            return;
        }
        if (!token) {
            alert("Please enter your Hugging Face API token.");
            return;
        }

        genModal.classList.add('active');
        genProgress.style.width = '0%';
        
        // Reset steps
        genSteps.forEach(s => {
            s.classList.remove('active', 'done');
        });

        if (genSteps[0]) genSteps[0].classList.add('active');
        genProgress.style.width = '20%';

        try {
            const response = await fetch("https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell", {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                method: "POST",
                body: JSON.stringify({
                    inputs: `Typography design, font showcase, alphabet and numbers, style: ${promptInput}. Clean layout, high resolution, graphic design, text rendered clearly.`,
                }),
            });

            if (genSteps[0]) genSteps[0].classList.replace('active', 'done');
            if (genSteps[1]) genSteps[1].classList.add('active');
            genProgress.style.width = '60%';

            if (!response.ok) {
                throw new Error(`API Error: ${response.statusText}`);
            }

            const blob = await response.blob();
            const imageUrl = URL.createObjectURL(blob);

            if (genSteps[1]) genSteps[1].classList.replace('active', 'done');
            if (genSteps[2]) genSteps[2].classList.add('active');
            genProgress.style.width = '100%';

            setTimeout(() => {
                genModal.classList.remove('active');
                showGeneratedResultImage(imageUrl, promptInput);
            }, 500);

        } catch (error) {
            alert("Error generating font: " + error.message);
            genModal.classList.remove('active');
        }
    }
    
    function showGeneratedResultImage(imageUrl, promptText) {
        genResultArea.innerHTML = `
            <div style="text-align: center; animation: fade-in 1s;">
                <h3 class="gradient-text" style="font-size: 1.5rem; margin-bottom: 1rem;">Generated Concept</h3>
                <div style="margin-bottom: 2rem; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                    <img src="${imageUrl}" alt="Generated Font: ${promptText}" style="max-width: 100%; display: block; height: auto;">
                </div>
                <button class="btn-primary install-trigger" onclick="document.getElementById('install-modal').classList.add('active')">Install Font</button>
            </div>
        `;
        
        // Also update preview area if it exists
        const previewContent = document.querySelector('.preview-content');
        if (previewContent) {
            previewContent.innerHTML = `<img src="${imageUrl}" style="width: 100%; height: auto; border-radius: 8px;">`;
            const title = document.querySelector('.preview-title');
            if (title) title.textContent = `Live Preview - AI Generated`;
        }
    }

    heroGenBtn.addEventListener('click', function() {
        const val = promptTextarea.value.trim();
        if (!val) {
            promptTextarea.placeholder = "Please enter a description first...";
            promptTextarea.focus();
            return;
        }
        simulateGeneration(this);
    });

    customGenBtn.addEventListener('click', function() {
        simulateGeneration(this);
    });

    // --- Installation Modal ---
    const installModal = document.getElementById('install-modal');
    const closeInstallBtn = document.querySelector('.close-btn');
    const installTriggers = document.querySelectorAll('.install-trigger');
    const installActionBtn = document.querySelector('.install-action-btn');

    installTriggers.forEach(btn => {
        btn.addEventListener('click', () => {
            installModal.classList.add('active');
        });
    });

    closeInstallBtn.addEventListener('click', () => {
        installModal.classList.remove('active');
    });

    installActionBtn.addEventListener('click', () => {
        const originalText = installActionBtn.innerText;
        installActionBtn.innerText = 'Installing...';
        setTimeout(() => {
            installActionBtn.innerText = 'Installed Successfully ✓';
            installActionBtn.style.background = '#27c93f';
            setTimeout(() => {
                installModal.classList.remove('active');
                setTimeout(() => {
                    installActionBtn.innerText = originalText;
                    installActionBtn.style.background = '';
                }, 500);
            }, 1500);
        }, 1500);
    });

    // Close modal on click outside
    window.addEventListener('click', (e) => {
        if (e.target === installModal) {
            installModal.classList.remove('active');
        }
    });

    // --- Interactive Font Playground ---
    const pgTextarea = document.getElementById('pg-textarea');
    const pgSize = document.getElementById('pg-size');
    const pgLineHeight = document.getElementById('pg-lineheight');
    const pgSpacing = document.getElementById('pg-spacing');
    const pgRotation = document.getElementById('pg-rotation');
    const pgFont = document.getElementById('pg-font');
    const pgColor = document.getElementById('pg-color');

    function updatePlayground() {
        pgTextarea.style.fontSize = `${pgSize.value}px`;
        pgTextarea.style.lineHeight = pgLineHeight.value;
        pgTextarea.style.letterSpacing = `${pgSpacing.value}px`;
        pgTextarea.style.transform = `rotate(${pgRotation.value}deg)`;
        
        if (pgFont && pgFont.value !== 'inherit') {
            pgTextarea.style.fontFamily = pgFont.value;
        } else if (pgFont && pgFont.value === 'inherit') {
            pgTextarea.style.fontFamily = 'inherit';
        }
        
        if (pgColor) {
            pgTextarea.style.color = pgColor.value;
        }
    }

    [pgSize, pgLineHeight, pgSpacing, pgRotation, pgFont, pgColor].forEach(input => {
        if (input) input.addEventListener('input', updatePlayground);
    });

    // Initialize
    updatePlayground();
    
    // --- Live Preview Animations (subtle effects) ---
    let previewInterval = setInterval(() => {
        if(!previewContent) return;
        const fonts = ["'Outfit', sans-serif", "'JetBrains Mono', monospace", "Georgia, serif"];
        const weights = [300, 400, 700, 800];
        
        // Randomly tweak the base preview every few seconds to look "live"
        // Uncomment to enable auto-changing styles
        // previewContent.style.fontFamily = fonts[Math.floor(Math.random() * fonts.length)];
        // previewContent.style.fontWeight = weights[Math.floor(Math.random() * weights.length)];
    }, 4000);
});
