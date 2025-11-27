document.addEventListener('DOMContentLoaded', () => {
    console.log('common.js: DOMContentLoaded event fired.');
    const countdownToggle = document.getElementById('countdownToggle');
    const themeToggle = document.getElementById('themeToggle');
    const themeValue = document.getElementById('themeValue');
    const body = document.body;
    const menuUnderlineColorInput = document.getElementById('menuUnderlineColor');

    // --- Countdown Setting ---
    if (countdownToggle) {
        try {
            if (localStorage.getItem('countdownEnabled') === 'false') {
                countdownToggle.checked = false;
            }
            else {
                countdownToggle.checked = true;
            }
            const updateSecondsState = () => {
                const secondsGroup = document.getElementById('countdownSeconds');
                const secondsRow = document.getElementById('countdownSecondsRow');
                if (secondsGroup && secondsRow) {
                    if (countdownToggle.checked) {
                        secondsGroup.classList.remove('disabled');
                        secondsRow.classList.add('expanded');
                    }
                    else {
                        secondsGroup.classList.add('disabled');
                        secondsRow.classList.remove('expanded');
                    }
                }
                try {
                    localStorage.setItem('countdownEnabled', countdownToggle.checked);
                } catch (e) {
                    console.error('localStorage is not available:', e);
                }
            };
            const countdownToggleLabel = document.getElementById('countdownToggleLabel');
            const updateCountdownLabel = () => {
                try {
                    const seconds = localStorage.getItem('countdownSeconds') || '3';
                    const text = `${seconds}-${seconds === '1' ? 'Second' : 'Seconds'} Countdown`;
                    if (countdownToggleLabel) {
                        countdownToggleLabel.textContent = text + ':';
                    }
                }
                catch (e) {
                    console.error('Failed to update countdown label:', e);
                }
            };
            countdownToggle.addEventListener('change', updateSecondsState);
            countdownToggle.addEventListener('change', updateCountdownLabel);
            updateSecondsState();
            updateCountdownLabel();
        }
        catch (e) {
            console.error('localStorage is not available:', e);
        }
    }

    // --- Theme and Menu Underline Settings ---
    const applyTheme = (theme) => {
        console.log(`common.js: Applying theme: ${theme}`);
        if (theme === 'night') {
            body.classList.add('night-mode');
            if (themeValue)
                themeValue.textContent = 'Night';
        }
        else {
            body.classList.remove('night-mode');
            if (themeValue)
                themeValue.textContent = 'Day';
        }

        try {
            const customColor = localStorage.getItem('menuUnderlineColor');
            if (customColor) {
                document.documentElement.style.setProperty('--menu-underline-color', customColor);
                if (menuUnderlineColorInput) {
                    menuUnderlineColorInput.value = customColor;
                }
            }
            else {
                document.documentElement.style.removeProperty('--menu-underline-color');
                const isNightMode = body.classList.contains('night-mode');
                const defaultColor = isNightMode ? '#ffffff' : '#000000';
                if (menuUnderlineColorInput) {
                    menuUnderlineColorInput.value = defaultColor;
                }
            }
        }
        catch (e) {
            console.error('localStorage is not available:', e);
        }
    };

    try {
        const currentTheme = localStorage.getItem('theme') || 'day';
        applyTheme(currentTheme);

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                try {
                    let newTheme = body.classList.contains('night-mode') ? 'day' : 'night';
                    localStorage.setItem('theme', newTheme);
                    applyTheme(newTheme);
                }
                catch (e) {
                    console.error('localStorage is not available:', e);
                }
            });
        }

        if (menuUnderlineColorInput) {
            menuUnderlineColorInput.addEventListener('input', (e) => {
                const newColor = e.target.value;
                try {
                    localStorage.setItem('menuUnderlineColor', newColor);
                    document.documentElement.style.setProperty('--menu-underline-color', newColor);
                }
                catch (err) {
                    console.error('localStorage is not available:', err);
                }
            });
            const resetBtn = document.getElementById('resetUnderlineColor');
            if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                    try {
                        localStorage.removeItem('menuUnderlineColor');
                        document.documentElement.style.removeProperty('--menu-underline-color');
                        const isNightMode = body.classList.contains('night-mode');
                        menuUnderlineColorInput.value = isNightMode ? '#ffffff' : '#000000';
                        const resetMsg = document.getElementById('resetMsg');
                        if (resetMsg) {
                            resetMsg.style.display = 'inline';
                            setTimeout(() => { resetMsg.style.display = 'none'; }, 2000);
                        }
                    }
                    catch (err) {
                        console.error('Failed to reset underline color:', err);
                    }
                });
            }
        }
    }
    catch (e) {
        console.error('localStorage is not available:', e);
    }

    // --- Underline Style Setting ---
    const underlineStyleContainer = document.getElementById('underlineStyle');

    const applyUnderlineStyle = (style) => {
        body.classList.remove('underline-dotted', 'underline-dashed');
        if (style === 'dotted') {
            body.classList.add('underline-dotted');
        } else if (style === 'dashed') {
            body.classList.add('underline-dashed');
        }
        if (underlineStyleContainer) {
            const options = underlineStyleContainer.querySelectorAll('.option');
            options.forEach(option => {
                if (option.dataset.value === style) {
                    option.classList.add('selected');
                } else {
                    option.classList.remove('selected');
                }
            });
        }
    };

    try {
        const currentUnderlineStyle = localStorage.getItem('underlineStyle') || 'default';
        applyUnderlineStyle(currentUnderlineStyle);

        if (underlineStyleContainer) {
            const options = underlineStyleContainer.querySelectorAll('.option');
            options.forEach(option => {
                option.addEventListener('click', () => {
                    const newStyle = option.dataset.value;
                    try {
                        localStorage.setItem('underlineStyle', newStyle);
                        applyUnderlineStyle(newStyle);
                    } catch (e) {
                        console.error('localStorage is not available:', e);
                    }
                });
            });
        }
    } catch (e) {
        console.error('localStorage is not available:', e);
    }

    // --- Fast Performance Setting ---
    const fastPerformanceToggle = document.getElementById('fastPerformanceToggle');

    const applyFastPerformance = (enabled) => {
        if (enabled) {
            body.classList.add('fast-performance-mode');
        } else {
            body.classList.remove('fast-performance-mode');
        }
        if (fastPerformanceToggle) {
            fastPerformanceToggle.checked = enabled;
        }
    };

    try {
        const fastPerformanceEnabled = localStorage.getItem('fastPerformanceEnabled') === 'true';
        applyFastPerformance(fastPerformanceEnabled);

        if (fastPerformanceToggle) {
            fastPerformanceToggle.addEventListener('change', () => {
                const isEnabled = fastPerformanceToggle.checked;
                try {
                    localStorage.setItem('fastPerformanceEnabled', isEnabled);
                    applyFastPerformance(isEnabled);
                } catch (e) {
                    console.error('localStorage is not available:', e);
                }
            });
        }
    } catch (e) {
        console.error('localStorage is not available:', e);
    }

    // --- Animation Style Setting ---
    const animationToggle = document.getElementById('animationToggle');
    const animationToggleValue = document.getElementById('animationToggleValue');
    const animationOptionsContainer = document.getElementById('animationOptionsContainer');
    const animationSettingContainer = document.querySelector('.animation-setting-container');
    const animationStyleContainer = document.getElementById('animationStyle');

    const setAnimationStyle = (style) => {
        const animationStyleLabel = document.querySelector('label[for="animationStyle"]');

        if (animationStyleContainer) {
            const options = animationStyleContainer.querySelectorAll('.option');
            options.forEach(option => {
                const optionValue = option.dataset.value;

                // Set selected state
                if (optionValue === style || (optionValue === 'slide' && (style === 'up' || style === 'down'))) {
                    option.classList.add('selected');
                } else {
                    option.classList.remove('selected');
                }

                // Update slide option text
                if (optionValue === 'slide') {
                    if (style === 'up') {
                        option.textContent = 'Slide Up';
                    } else if (style === 'down') {
                        option.textContent = 'Slide Down';
                    } else {
                        // If another option is selected, reset the text
                        option.textContent = 'Slide';
                    }
                }
            });
        }

        if (animationStyleLabel) {
            let styleText = style.charAt(0).toUpperCase() + style.slice(1);
            if(style === 'up'){
                styleText = 'Slide Up';
            } else if (style === 'down'){
                styleText = 'Slide Down';
            }
            animationStyleLabel.textContent = `Fade-in Animations: ${styleText}`;
        }
    };

    const setAnimationState = (state) => {
        if (state === 'on') {
            animationToggleValue.textContent = 'On';
            animationSettingContainer.classList.add('on');
            animationOptionsContainer.style.display = 'flex';
        }
        else {
            animationToggleValue.textContent = 'Off';
            animationSettingContainer.classList.remove('on');
            animationOptionsContainer.style.display = 'none';
        }
        localStorage.setItem('animationEnabled', state);
    };

    if (animationToggle) {
        animationToggle.addEventListener('click', () => {
            const currentState = localStorage.getItem('animationEnabled') || 'off';
            const newState = currentState === 'on' ? 'off' : 'on';
            setAnimationState(newState);
        });

        const currentAnimationState = localStorage.getItem('animationEnabled') || 'off';
        setAnimationState(currentAnimationState);
    }

    const applyPageFadeIn = () => {
        const animationEnabled = localStorage.getItem('animationEnabled') || 'off';
        const animationStyle = localStorage.getItem('animationStyle') || 'subtle';
        setAnimationStyle(animationStyle);
        const elementsToAnimate = document.querySelectorAll('.page-container, .container, .menu-bar, #leaderboardButton');
        elementsToAnimate.forEach(el => {
            el.classList.remove('anim-fade-in', 'subtle', 'up', 'down', 'blur', 'zoom', 'pixelated');
            if (animationEnabled === 'on') {
                // Trigger reflow to restart animation
                void el.offsetWidth;
                el.classList.add('anim-fade-in', animationStyle);
            }
        });
    };

    try {
        const currentStyle = localStorage.getItem('animationStyle') || 'subtle';
        setAnimationStyle(currentStyle);

        if (animationStyleContainer) {
            const options = animationStyleContainer.querySelectorAll('.option');
            options.forEach(option => {
                option.addEventListener('click', () => {
                    let newStyle = option.dataset.value;
                    if (newStyle === 'slide') {
                        const currentStyle = localStorage.getItem('animationStyle') || 'subtle';
                        if (currentStyle === 'up') {
                            newStyle = 'down';
                        } else {
                            newStyle = 'up';
                        }
                    }
                    try {
                        localStorage.setItem('animationStyle', newStyle);
                        setAnimationStyle(newStyle);
                        applyPageFadeIn(); // Re-apply animation
                    }
                    catch (e) {
                        console.error('localStorage is not available:', e);
                    }
                });
            });
        }
    }
    catch (e) {
        console.error('localStorage is not available:', e);
    }

    applyPageFadeIn();

    // --- Expandable Animation Options ---
    const expandButton = document.getElementById('expandAnimations');
    if (expandButton) {
        const animationOptions = document.getElementById('animationStyle');
        expandButton.addEventListener('click', () => {
            animationOptions.classList.toggle('expanded');
            if (animationOptions.classList.contains('expanded')) {
                expandButton.innerHTML = '&uarr;';
            }
            else {
                expandButton.innerHTML = '&darr;';
            }
        });
    }

    // --- Keybind Settings ---
    const keyStartInput = document.getElementById('keyStart');
    const keyClickInput = document.getElementById('keyClick');
    const keyCancelInput = document.getElementById('keyCancel');
    const resetKeybindsButton = document.getElementById('resetKeybinds');

    if (keyStartInput) {
        const defaultKeybinds = {
            keyStart: 'S',
            keyClick: ' ', // Spacebar
            keyCancel: 'C'
        };

        const loadKeybinds = () => {
            try {
                keyStartInput.value = localStorage.getItem('keyStart') || defaultKeybinds.keyStart;
                keyClickInput.value = localStorage.getItem('keyClick') || defaultKeybinds.keyClick;
                keyCancelInput.value = localStorage.getItem('keyCancel') || defaultKeybinds.keyCancel;
            }
            catch (e) {
                console.error('localStorage is not available:', e);
                keyStartInput.value = defaultKeybinds.keyStart;
                keyClickInput.value = defaultKeybinds.keyClick;
                keyCancelInput.value = defaultKeybinds.keyCancel;
            }
        };

        const saveKeybind = (key, value) => {
            try {
                localStorage.setItem(key, value.toUpperCase());
            }
            catch (e) {
                console.error('localStorage is not available:', e);
            }
        };

        loadKeybinds();

        keyStartInput.addEventListener('input', (e) => saveKeybind('keyStart', e.target.value));
        keyClickInput.addEventListener('input', (e) => saveKeybind('keyClick', e.target.value));
        keyCancelInput.addEventListener('input', (e) => saveKeybind('keyCancel', e.target.value));

        resetKeybindsButton.addEventListener('click', () => {
            try {
                localStorage.removeItem('keyStart');
                localStorage.removeItem('keyClick');
                localStorage.removeItem('keyCancel');
                loadKeybinds();
            }
            catch (e) {
                console.error('Failed to reset keybinds:', e);
            }
        });
    }

    // --- Expandable Keybinds ---
    const expandKeybindsButton = document.getElementById('expandKeybinds');
    if (expandKeybindsButton) {
        const expandableSettings = document.querySelectorAll('.expandable-setting');
        expandKeybindsButton.addEventListener('click', () => {
            expandableSettings.forEach(setting => {
                setting.classList.toggle('expanded');
            });
            if (expandableSettings[0].classList.contains('expanded')) {
                expandKeybindsButton.innerHTML = '&uarr;';
            } else {
                expandKeybindsButton.innerHTML = '&darr;';
            }
        });
    }

    // --- Leaderboard Position Setting ---
    const leaderboardPositionContainer = document.getElementById('leaderboardPosition');
    const countdownSecondsContainer = document.getElementById('countdownSeconds');

    const applyLeaderboardPosition = (position) => {
        if (position === 'right') {
            document.body.classList.add('leaderboard-right');
        }
        else {
            document.body.classList.remove('leaderboard-right');
        }
        if (leaderboardPositionContainer) {
            const options = leaderboardPositionContainer.querySelectorAll('.option');
            options.forEach(option => {
                if (option.dataset.value === position) {
                    option.classList.add('selected');
                }
                else {
                    option.classList.remove('selected');
                }
            });
        }
    };

    const applyCountdownSeconds = (seconds) => {
        if (countdownSecondsContainer) {
            const options = countdownSecondsContainer.querySelectorAll('.option');
            options.forEach(option => {
                if (option.dataset.value === String(seconds)) {
                    option.classList.add('selected');
                }
                else {
                    option.classList.remove('selected');
                }
            });
            const countdownToggleLabel = document.getElementById('countdownToggleLabel');
            const text = `${seconds}-${seconds === '1' ? 'Second' : 'Seconds'} Countdown`;
            if (countdownToggleLabel) {
                countdownToggleLabel.textContent = text + ':';
            }
        }
    };

    try {
        const currentPosition = localStorage.getItem('leaderboardPosition') || 'left';
        applyLeaderboardPosition(currentPosition);

        if (leaderboardPositionContainer) {
            const options = leaderboardPositionContainer.querySelectorAll('.option');
            options.forEach(option => {
                option.addEventListener('click', () => {
                    const newPosition = option.dataset.value;
                    try {
                        localStorage.setItem('leaderboardPosition', newPosition);
                        applyLeaderboardPosition(newPosition);
                    }
                    catch (e) {
                        console.error('localStorage is not available:', e);
                    }
                });
            });
        }

        const currentSeconds = localStorage.getItem('countdownSeconds') || '3';
        applyCountdownSeconds(currentSeconds);
        if (countdownSecondsContainer) {
            const options = countdownSecondsContainer.querySelectorAll('.option');
            options.forEach(option => {
                option.addEventListener('click', () => {
                    const newSeconds = option.dataset.value;
                    try {
                        localStorage.setItem('countdownSeconds', newSeconds);
                        applyCountdownSeconds(newSeconds);
                    }
                    catch (e) {
                        console.error('localStorage is not available:', e);
                    }
                });
            });
        }
    }
    catch (e) {
        console.error('localStorage is not available:', e);
    }

    // Highlight active menu item
    const currentPath = window.location.pathname.split('/').pop();
    const menuLinks = document.querySelectorAll('.menu-bar a');

    menuLinks.forEach(link => {
        const linkPath = link.getAttribute('href').split('/').pop();
        if (linkPath === currentPath) {
            link.classList.add('active');
        }
        else {
            link.classList.remove('active');
        }
    });

    // Settings slider
    const slider = document.querySelector('.settings-slider');
    const leftArrows = document.querySelectorAll('.settings-header .left-arrow');
    const rightArrows = document.querySelectorAll('.settings-header .right-arrow');

    if (slider) {
        rightArrows.forEach(arrow => {
            arrow.addEventListener('click', () => {
                slider.style.transform = 'translateX(-50%)';
            });
        });

        leftArrows.forEach(arrow => {
            arrow.addEventListener('click', () => {
                slider.style.transform = 'translateX(0)';
            });
        });
    }

    // Vertical slider for Game Change
    const verticalSlider = document.querySelector('.vertical-slider-options');
    if (verticalSlider) {
        const upArrow = document.querySelector('.up-arrow');
        const downArrow = document.querySelector('.down-arrow');
        const options = document.querySelectorAll('.game-change-option');
        const optionHeight = 60;
        let currentIndex = 0;

        downArrow.addEventListener('click', () => {
            if (currentIndex < options.length - 1) {
                currentIndex++;
                verticalSlider.style.transform = `translateY(-${currentIndex * optionHeight}px)`;
            }
        });

        upArrow.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                verticalSlider.style.transform = `translateY(-${currentIndex * optionHeight}px)`;
            }
        });
    }

    // Add polished site-wide animations on load
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', (ev) => {
            try {
                const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                if (prefersReduced)
                    return;
                const rect = btn.getBoundingClientRect();
                const ripple = document.createElement('span');
                ripple.className = 'ripple';
                ripple.style.left = (ev.clientX - rect.left) + 'px';
                ripple.style.top = (ev.clientY - rect.top) + 'px';
                btn.appendChild(ripple);
                setTimeout(() => { ripple.remove(); }, 700);
            }
            catch (e) {
                // ignore ripple errors
            }
        });
    });

    // Dropdown functionality
    const dropdowns = document.querySelectorAll('.setting-item.dropdown');
    dropdowns.forEach(dropdown => {
        const header = dropdown.querySelector('.setting-item-header');
        const content = dropdown.querySelector('.dropdown-content');
        const expandBtn = header.querySelector('.expand-btn');

        header.addEventListener('click', () => {
            content.classList.toggle('expanded');
            expandBtn.classList.toggle('rotated');
        });
    });
});
