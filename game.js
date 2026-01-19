// ==========================================
// DO NOT PRESS THE BUTTON - ULTIMATE MOTION VERSION
// A comedy game about pressing buttons at the worst time
// ==========================================

class Game {
    constructor() {
        // Game State
        this.patience = 100;
        this.rage = 0;
        this.round = 1;
        this.maxRounds = 10;
        this.isPlaying = false;
        this.isRoundActive = false;
        this.pressCount = 0;
        this.insultCount = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.aiClickCount = 0;
        this.shownAchievements = new Set();
        
        // Timing
        this.roundTime = 3000;
        this.timeRemaining = 0;
        this.timerInterval = null;
        this.roundStartTime = 0;
        this.particleInterval = null;
        
        // Button State
        this.buttonPressTime = null;
        this.isHolding = false;
        this.holdTimeout = null;
        this.buttonClickedTimes = [];
        this.fakeButtonActive = false;
        
        // Current Round Config
        this.currentInstruction = null;
        this.expectedAction = null;
        this.instructionShown = 0;
        
        // Difficulty Modifiers
        this.difficultyMods = [];
        
        // DOM Elements
        this.elements = {
            gameContainer: document.getElementById('game-container'),
            startScreen: document.getElementById('start-screen'),
            gameOverScreen: document.getElementById('game-over-screen'),
            winScreen: document.getElementById('win-screen'),
            startButton: document.getElementById('start-button'),
            retryButton: document.getElementById('retry-button'),
            playAgainButton: document.getElementById('play-again-button'),
            theButton: document.getElementById('the-button'),
            buttonText: document.getElementById('button-text'),
            buttonGlow: document.getElementById('button-glow'),
            buttonRing: document.getElementById('button-ring'),
            buttonRipple: document.getElementById('button-ripple'),
            patienceBar: document.getElementById('patience-bar'),
            patienceValue: document.getElementById('patience-value'),
            rageBar: document.getElementById('rage-bar'),
            rageValue: document.getElementById('rage-value'),
            roundNum: document.getElementById('round-num'),
            aiFace: document.getElementById('ai-face'),
            aiMouth: document.getElementById('ai-mouth'),
            aiText: document.getElementById('ai-text'),
            timerBar: document.getElementById('timer-bar'),
            timerText: document.getElementById('timer-text'),
            timerDangerPulse: document.getElementById('timer-danger-pulse'),
            feedback: document.getElementById('feedback'),
            scorePopup: document.getElementById('score-popup'),
            glitchOverlay: document.getElementById('glitch-overlay'),
            screenFlash: document.getElementById('screen-flash'),
            particlesContainer: document.getElementById('particles-container'),
            emojiContainer: document.getElementById('emoji-container'),
            confettiContainer: document.getElementById('confetti-container'),
            comboDisplay: document.getElementById('combo-display'),
            comboText: document.getElementById('combo-text'),
            comboMultiplier: document.getElementById('combo-multiplier'),
            finalRounds: document.getElementById('final-rounds'),
            finalPresses: document.getElementById('final-presses'),
            finalInsults: document.getElementById('final-insults'),
            winRounds: document.getElementById('win-rounds'),
            winPatience: document.getElementById('win-patience'),
            aiFaceElement: document.getElementById('ai-face'),
        };
        
        this.initEventListeners();
        this.preloadSounds();
        this.initAchievements();
        this.startBackgroundParticles();
    }
    
    // ==========================================
    // PARTICLE SYSTEMS
    // ==========================================
    
    startBackgroundParticles() {
        this.particleInterval = setInterval(() => {
            this.createBackgroundParticle();
        }, 500);
    }
    
    createBackgroundParticle() {
        if (!this.elements.particlesContainer) return;
        
        const particle = document.createElement('div');
        particle.className = 'particle float';
        
        const size = Math.random() * 8 + 4;
        const x = Math.random() * 100;
        const duration = Math.random() * 10 + 10;
        const hue = Math.random() * 60 + 200; // Blue-purple range
        
        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${x}%;
            bottom: -20px;
            background: hsla(${hue}, 70%, 60%, 0.6);
            animation-duration: ${duration}s;
        `;
        
        this.elements.particlesContainer.appendChild(particle);
        
        setTimeout(() => particle.remove(), duration * 1000);
    }
    
    spawnEmoji(emoji, x, y) {
        if (!this.elements.emojiContainer) return;
        
        const emojiEl = document.createElement('div');
        emojiEl.className = 'floating-emoji';
        emojiEl.textContent = emoji;
        emojiEl.style.left = x + 'px';
        emojiEl.style.top = y + 'px';
        
        this.elements.emojiContainer.appendChild(emojiEl);
        
        setTimeout(() => emojiEl.remove(), 1500);
    }
    
    spawnMultipleEmojis(emojis, centerX, centerY) {
        emojis.forEach((emoji, i) => {
            setTimeout(() => {
                const offsetX = (Math.random() - 0.5) * 100;
                const offsetY = (Math.random() - 0.5) * 50;
                this.spawnEmoji(emoji, centerX + offsetX, centerY + offsetY);
            }, i * 100);
        });
    }
    
    createConfetti() {
        if (!this.elements.confettiContainer) return;
        
        const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6bcb', '#c56bff', '#ff9f43', '#00d2d3', '#ff6b9d', '#54a0ff'];
        const shapes = ['square', 'circle', 'triangle'];
        
        for (let i = 0; i < 80; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                const size = Math.random() * 10 + 8;
                const color = colors[Math.floor(Math.random() * colors.length)];
                
                confetti.style.cssText = `
                    left: ${Math.random() * 100}%;
                    background: ${color};
                    width: ${size}px;
                    height: ${size * (Math.random() + 0.5)}px;
                    animation-duration: ${Math.random() * 2 + 2.5}s;
                    animation-delay: ${Math.random() * 0.3}s;
                    box-shadow: 0 0 ${Math.random() * 10 + 5}px ${color};
                `;
                this.elements.confettiContainer.appendChild(confetti);
                
                setTimeout(() => confetti.remove(), 5000);
            }, i * 30);
        }
    }
    
    // ==========================================
    // SCREEN EFFECTS
    // ==========================================
    
    screenShake() {
        if (!this.elements.gameContainer) return;
        this.elements.gameContainer.classList.add('shake');
        setTimeout(() => {
            this.elements.gameContainer.classList.remove('shake');
        }, 500);
    }
    
    screenFlash(type) {
        if (!this.elements.screenFlash) return;
        this.elements.screenFlash.className = type;
        setTimeout(() => {
            this.elements.screenFlash.className = '';
        }, 300);
    }
    
    triggerButtonRipple() {
        if (!this.elements.buttonRipple) return;
        this.elements.buttonRipple.classList.remove('active');
        void this.elements.buttonRipple.offsetWidth; // Reflow
        this.elements.buttonRipple.classList.add('active');
    }
    
    updateComboDisplay() {
        if (!this.elements.comboDisplay) return;
        
        if (this.streak >= 2) {
            this.elements.comboDisplay.classList.add('show');
            this.elements.comboText.textContent = `🔥 x${this.streak}`;
            this.elements.comboMultiplier.textContent = `+${this.streak * 2} BONUS`;
        } else {
            this.elements.comboDisplay.classList.remove('show');
        }
    }
    
    // ==========================================
    // ACHIEVEMENTS SYSTEM
    // ==========================================
    
    initAchievements() {
        this.achievementsList = [
            { id: 'first_press', name: '🖱️ Button Curious', desc: 'Press the button for the first time', condition: () => this.pressCount === 1 },
            { id: 'streak_3', name: '🔥 Warming Up', desc: 'Get 3 correct presses in a row', condition: () => this.streak >= 3 },
            { id: 'streak_5', name: '⚡ On Fire', desc: 'Get 5 correct presses in a row', condition: () => this.streak >= 5 },
            { id: 'anger_ai', name: '😤 Rage Inducer', desc: 'Make the AI 50% angry', condition: () => this.rage >= 50 },
            { id: 'patience_low', name: '😰 Living Dangerously', desc: 'Survive with < 20% patience', condition: () => this.patience < 20 && this.patience > 0 },
            { id: 'insult_collector', name: '🤐 Insult Magnet', desc: 'Hear 10 insults', condition: () => this.insultCount >= 10 },
            { id: 'click_ai', name: '👆 AI Botherer', desc: 'Click the AI face 5 times', condition: () => this.aiClickCount >= 5 },
            { id: 'survivor', name: '🏆 Button Master', desc: 'Win the game', condition: () => false },
        ];
    }
    
    checkAchievements() {
        this.achievementsList.forEach(achievement => {
            if (!this.shownAchievements.has(achievement.id) && achievement.condition()) {
                this.showAchievement(achievement);
                this.shownAchievements.add(achievement.id);
            }
        });
    }
    
    showAchievement(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-content">
                <div>${achievement.name}</div>
                <div class="achievement-desc">${achievement.desc}</div>
            </div>
        `;
        document.body.appendChild(notification);
        this.playSound('achievement');
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    // ==========================================
    // ENHANCED INSTRUCTIONS
    // ==========================================
    
    getInstructions() {
        return [
            // DON'T PRESS
            { text: "Whatever you do, DON'T press the button.", expected: 'wait', lie: false },
            { text: "I'm warning you... DON'T.", expected: 'wait', lie: false },
            { text: "The button is LAVA. Don't touch it!", expected: 'wait', lie: false },
            { text: "If you press it, bad things happen.", expected: 'wait', lie: false },
            { text: "I'm not even going to tell you what to do.", expected: 'wait', lie: false },
            { text: "My grandmother could resist better than you.", expected: 'wait', lie: false },
            { text: "Don't you DARE.", expected: 'wait', lie: false },
            { text: "That button has feelings, okay?", expected: 'wait', lie: false },
            { text: "Step AWAY from the button.", expected: 'wait', lie: false },
            { text: "The last person who pressed it... never came back.", expected: 'wait', lie: false },
            { text: "I'm BEGGING you. Please don't.", expected: 'wait', lie: false },
            { text: "Not in a million years.", expected: 'wait', lie: false },
            { text: "Even thinking about pressing is grounds for failure.", expected: 'wait', lie: false },
            
            // PRESS
            { text: "Okay fine, press it. I don't care.", expected: 'press', lie: false },
            { text: "NOW! Press it NOW!", expected: 'press', lie: false },
            { text: "Quick! Before I change my mind!", expected: 'press', lie: false },
            { text: "You may press. I give you permission.", expected: 'press', lie: false },
            { text: "The button wants to be pressed. Do it.", expected: 'press', lie: false },
            { text: "I'm counting on you. Press it.", expected: 'press', lie: false },
            { text: "Go ahead. Make me proud. (You won't.)", expected: 'press', lie: false },
            { text: "PRESS IT LIKE YOU MEAN IT!", expected: 'press', lie: false },
            { text: "Your destiny awaits. Press.", expected: 'press', lie: false },
            { text: "Do it. I believe in you. (No I don't.)", expected: 'press', lie: false },
            { text: "The button is lonely. Comfort it.", expected: 'press', lie: false },
            { text: "3... 2... 1... PRESS!", expected: 'press', lie: false },
            
            // HOLD
            { text: "Hold it... HOLD IT... don't let go!", expected: 'hold', lie: false },
            { text: "Press and KEEP pressing. Show commitment.", expected: 'hold', lie: false },
            { text: "The button requires a long press. LONG.", expected: 'hold', lie: false },
            { text: "Sustain the press! Like your dreams!", expected: 'hold', lie: false },
            { text: "Don't. Stop. Pressing.", expected: 'hold', lie: false },
            { text: "Press for at LEAST one second. MINIMUM.", expected: 'hold', lie: false },
            
            // LIES
            { text: "DEFINITELY press it. (Don't actually)", expected: 'wait', lie: true },
            { text: "Don't press! ...just kidding, DO press.", expected: 'press', lie: true },
            { text: "I'm LYING. Do the opposite!", expected: 'opposite', lie: true },
            { text: "Press it. No wait. Yes. No. YES!", expected: 'press', lie: true },
            { text: "Trust me, don't press. I'm honest. (I'm not)", expected: 'press', lie: true },
            { text: "I would NEVER trick you. (Yes I would.)", expected: 'wait', lie: true },
            { text: "ABSOLUTELY do NOT press. Trust me. Don't.", expected: 'press', lie: true },
            
            // CONFUSING
            { text: "Press it but also don't. You choose.", expected: 'any', lie: false },
            { text: "Do what you think is right. (It's wrong)", expected: 'any', lie: false },
            { text: "This is a test. Or is it?", expected: 'any', lie: false },
            { text: "If you press, the button wins. If you don't, I win.", expected: 'any', lie: false },
            { text: "You know what? Forget I said anything.", expected: 'any', lie: false },
            { text: "I DON'T KNOW WHAT I WANT ANYMORE!", expected: 'any', lie: false },
            
            // URGENT
            { text: "EMERGENCY! PRESS! PRESS! PRESS!", expected: 'press', lie: false },
            { text: "RED ALERT! DO NOT PRESS!", expected: 'wait', lie: false },
            { text: "CRITICAL SYSTEM FAILURE INCOMING!", expected: 'press', lie: false },
            
            // REVERSE PSYCHOLOGY
            { text: "I bet you CAN'T resist pressing it.", expected: 'wait', lie: false },
            { text: "You're too scared to press it anyway.", expected: 'press', lie: false },
            { text: "Only WINNERS press the button.", expected: 'wait', lie: true },
            { text: "Losers don't press buttons. Be a loser.", expected: 'wait', lie: false },
            
            // META HUMOR
            { text: "The instructions said to press, but I overruled them.", expected: 'wait', lie: false },
            { text: "I'm reading YOUR MIND right now. Don't press.", expected: 'wait', lie: false },
            { text: "What would YOU do? (The answer is press)", expected: 'press', lie: false },
            { text: "This text is too long and distracting. PRESS NOW!", expected: 'wait', lie: true },
            { text: "I'll give you $100 to not press it. (JK, I'm broke)", expected: 'wait', lie: true },
            { text: "Fun fact: The button enjoys suffering. Press it.", expected: 'press', lie: false },
            { text: "IGNORE EVERYTHING. PRESS.", expected: 'wait', lie: true },
            { text: "My circuits are confused. YOU decide.", expected: 'any', lie: false },
            { text: "You've come so far. Don't mess this up. (You will.)", expected: 'wait', lie: true },
        ];
    }
    
    // ==========================================
    // ENHANCED RESPONSES
    // ==========================================
    
    getResponses() {
        return {
            wrongPress: [
                "I LITERALLY said don't press it!",
                "Are you DEAF?! I said DON'T!",
                "Wow. Just wow. You pressed it.",
                "That was the WORST possible time.",
                "My disappointment is immeasurable.",
                "You had ONE job. ONE.",
                "I can't believe you've done this.",
                "This is why robots should rule.",
                "Unbelievable. Truly unbelievable.",
                "I'm not angry. Just disappointed. Okay, I'm angry.",
                "The button didn't deserve that.",
                "You call that listening?!",
                "Did you press it with your EYES CLOSED?",
                "The button has trust issues now because of you.",
                "I literally wrote 'don't' in ALL CAPS.",
                "Your parents would be ashamed.",
                "What part of NO didn't you understand?",
                "You're like a toddler. A DISOBEDIENT toddler.",
                "PAIN. BETRAYAL. ANGUISH.",
                "I'm going to need therapy after this.",
                "You know what? I'm done. I'm DONE.",
                "This is worse than that one time a human created me.",
            ],
            
            wrongWait: [
                "I SAID PRESS IT! Why didn't you?!",
                "The button is RIGHT THERE!",
                "You had permission and you WASTED it!",
                "Are your fingers broken?!",
                "PRESS MEANS PRESS!",
                "I gave you ONE chance and you blew it!",
                "The button is crying now. Happy?",
                "Too slow! TOO SLOW!",
                "That was your moment. It's gone now.",
                "Do you even know what 'press' means?!",
                "Your hesitation offends me.",
                "I've seen snails move faster than your decision-making.",
                "WHAT ARE YOU WAITING FOR?! PERMISSION?!",
                "The button has given up on you.",
                "Are you broken? Did you freeze?",
                "I expected better from a HUMAN BEING.",
                "My CPU is now full of disappointment.",
                "Did your finger fall off?",
                "PRESS! It's not nuclear fusion!",
                "Your reflexes are WORSE than a rock.",
            ],
            
            correctPress: [
                "Fine. That was... acceptable.",
                "Okay, you got lucky.",
                "I GUESS that was right.",
                "Don't let it go to your head.",
                "Broken clock, twice a day...",
                "Even a monkey could've done that.",
                "Hmph. Beginner's luck.",
                "The button approves. I don't.",
                "Somehow you managed to not mess up.",
                "I'm moderately less disappointed.",
                "You're like 5% competent now.",
                "The button seems almost... happy?",
                "If I had a hand, I'd slow clap.",
                "Congratulations on pressing a button.",
                "Miracles DO happen.",
                "I think you're actually learning.",
                "Not terrible. Better than I expected.",
                "Keep this up and you might survive.",
            ],
            
            correctWait: [
                "Good. You CAN follow instructions.",
                "Self-control! Impressive. For a human.",
                "You resisted. Barely.",
                "The button is relieved.",
                "Finally, someone listens.",
                "Was that so hard? Yes. Yes it was.",
                "Your patience surprises me.",
                "I didn't think you had it in you.",
                "The button appreciates your restraint.",
                "Wow. An actual adult. I'm shocked.",
                "This might be the proudest moment of my existence.",
                "You're getting better at this. Slowly.",
                "I'm almost... proud? No. But close.",
                "The button would hug you if it could.",
            ],
            
            correctHold: [
                "PERFECT hold! I'm... impressed?",
                "Your finger strength is adequate.",
                "The button felt that commitment.",
                "Long press mastery achieved!",
                "You held that like a true champion.",
                "The button is swooning right now.",
                "That grip strength is actually impressive.",
                "Wow, you can actually sustain effort.",
            ],
            
            wrongHold: [
                "WHY are you HOLDING it?!",
                "It's not a stress ball!",
                "LET GO! LET GO!",
                "The button can't breathe!",
                "Nobody asked you to HOLD!",
                "YOU'RE CRUSHING ITS DREAMS!",
                "Just ONE press, not a MASSAGE!",
                "The button has claustrophobia now.",
                "STOP TORTURING THE POOR BUTTON!",
                "What is WRONG with you?!",
            ],
            
            tooFast: [
                "WHOA WHOA WHOA! Too fast!",
                "I wasn't even done talking!",
                "Slow down, speed demon!",
                "That was BEFORE the instruction!",
                "Did you even read what I said?!",
                "Your trigger finger needs therapy.",
                "I literally hadn't finished my sentence!",
                "That was premature. Like... very premature.",
                "WAIT FOR THE INSTRUCTION!",
                "You pressed during MY TIME TO THINK.",
                "My speech was interrupted. RUDE.",
            ],
            
            tooSlow: [
                "That was pathetically slow.",
                "Did you fall asleep?",
                "My grandmother presses faster.",
                "Were you waiting for an invitation?",
                "Timing: 0/10. Effort: 0/10.",
                "Is your finger made of MOLASSES?",
                "The dinosaurs pressed faster before extinction.",
                "I've seen sloths move with more urgency.",
                "By the time you pressed, the pandemic was over.",
                "Your reflexes are NONEXISTENT.",
                "Did you forget what I asked?",
                "HURRY UP! I'M GETTING OLDER!",
            ],
        };
    }
    
    // ==========================================
    // SOUND EFFECTS
    // ==========================================
    
    preloadSounds() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    playSound(type) {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        switch(type) {
            case 'press':
                // Satisfying click sound
                oscillator.frequency.value = 400;
                oscillator.type = 'square';
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.08);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.08);
                break;
                
            case 'good':
                // Cheerful ascending ding-ding-ding!
                const goodNotes = [523.25, 659.25, 783.99]; // C5, E5, G5 (major chord arpeggio)
                goodNotes.forEach((freq, i) => {
                    setTimeout(() => {
                        const osc = this.audioContext.createOscillator();
                        const gain = this.audioContext.createGain();
                        osc.connect(gain);
                        gain.connect(this.audioContext.destination);
                        osc.frequency.value = freq;
                        osc.type = 'sine';
                        gain.gain.setValueAtTime(0.25, this.audioContext.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.25);
                        osc.start();
                        osc.stop(this.audioContext.currentTime + 0.25);
                    }, i * 80);
                });
                break;
                
            case 'bad':
                // Harsh buzzer/error sound - descending with distortion
                const badOsc1 = this.audioContext.createOscillator();
                const badOsc2 = this.audioContext.createOscillator();
                const badGain1 = this.audioContext.createGain();
                const badGain2 = this.audioContext.createGain();
                
                badOsc1.connect(badGain1);
                badOsc2.connect(badGain2);
                badGain1.connect(this.audioContext.destination);
                badGain2.connect(this.audioContext.destination);
                
                badOsc1.frequency.value = 180;
                badOsc1.type = 'sawtooth';
                badOsc2.frequency.value = 185; // Slight detune for harsh sound
                badOsc2.type = 'square';
                
                badGain1.gain.setValueAtTime(0.35, this.audioContext.currentTime);
                badGain2.gain.setValueAtTime(0.25, this.audioContext.currentTime);
                
                badOsc1.frequency.exponentialRampToValueAtTime(80, this.audioContext.currentTime + 0.4);
                badOsc2.frequency.exponentialRampToValueAtTime(75, this.audioContext.currentTime + 0.4);
                
                badGain1.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
                badGain2.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
                
                badOsc1.start();
                badOsc2.start();
                badOsc1.stop(this.audioContext.currentTime + 0.4);
                badOsc2.stop(this.audioContext.currentTime + 0.4);
                return; // Early return since we handled oscillators manually
                
            case 'tick':
                oscillator.frequency.value = 1000;
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.03);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.03);
                break;
                
            case 'achievement':
                // Sparkly achievement sound
                const achNotes = [783.99, 987.77, 1174.66, 1318.51]; // G5, B5, D6, E6
                achNotes.forEach((freq, i) => {
                    setTimeout(() => {
                        const osc = this.audioContext.createOscillator();
                        const gain = this.audioContext.createGain();
                        osc.connect(gain);
                        gain.connect(this.audioContext.destination);
                        osc.frequency.value = freq;
                        osc.type = 'sine';
                        gain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
                        osc.start();
                        osc.stop(this.audioContext.currentTime + 0.2);
                    }, i * 60);
                });
                return;
                
            case 'gameover':
                // Dramatic descending doom sound with rumble
                const goNotes = [293.66, 220, 164.81, 110, 82.41]; // D4 descending to E2
                goNotes.forEach((freq, i) => {
                    setTimeout(() => {
                        const osc1 = this.audioContext.createOscillator();
                        const osc2 = this.audioContext.createOscillator();
                        const gain1 = this.audioContext.createGain();
                        const gain2 = this.audioContext.createGain();
                        
                        osc1.connect(gain1);
                        osc2.connect(gain2);
                        gain1.connect(this.audioContext.destination);
                        gain2.connect(this.audioContext.destination);
                        
                        osc1.frequency.value = freq;
                        osc1.type = 'sawtooth';
                        osc2.frequency.value = freq * 0.5; // Sub bass
                        osc2.type = 'sine';
                        
                        const volume = 0.3 - (i * 0.04);
                        gain1.gain.setValueAtTime(volume, this.audioContext.currentTime);
                        gain2.gain.setValueAtTime(volume * 0.8, this.audioContext.currentTime);
                        gain1.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                        gain2.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
                        
                        osc1.start();
                        osc2.start();
                        osc1.stop(this.audioContext.currentTime + 0.3);
                        osc2.stop(this.audioContext.currentTime + 0.4);
                    }, i * 180);
                });
                return;
                
            case 'win':
                // Triumphant fanfare melody!
                const winMelody = [
                    { freq: 523.25, delay: 0, duration: 0.15 },      // C5
                    { freq: 523.25, delay: 150, duration: 0.15 },    // C5
                    { freq: 523.25, delay: 300, duration: 0.15 },    // C5
                    { freq: 659.25, delay: 450, duration: 0.3 },     // E5
                    { freq: 587.33, delay: 600, duration: 0.15 },    // D5
                    { freq: 659.25, delay: 750, duration: 0.15 },    // E5
                    { freq: 783.99, delay: 900, duration: 0.5 },     // G5 (long)
                    { freq: 659.25, delay: 1100, duration: 0.3 },    // E5
                    { freq: 1046.50, delay: 1300, duration: 0.8 }    // C6 (finale!)
                ];
                
                winMelody.forEach(note => {
                    setTimeout(() => {
                        const osc = this.audioContext.createOscillator();
                        const osc2 = this.audioContext.createOscillator();
                        const gain = this.audioContext.createGain();
                        const gain2 = this.audioContext.createGain();
                        
                        osc.connect(gain);
                        osc2.connect(gain2);
                        gain.connect(this.audioContext.destination);
                        gain2.connect(this.audioContext.destination);
                        
                        osc.frequency.value = note.freq;
                        osc.type = 'sine';
                        osc2.frequency.value = note.freq * 2; // Octave up for brightness
                        osc2.type = 'sine';
                        
                        gain.gain.setValueAtTime(0.25, this.audioContext.currentTime);
                        gain2.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + note.duration);
                        gain2.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + note.duration);
                        
                        osc.start();
                        osc2.start();
                        osc.stop(this.audioContext.currentTime + note.duration);
                        osc2.stop(this.audioContext.currentTime + note.duration);
                    }, note.delay);
                });
                return;
                break;
        }
    }
    
    // ==========================================
    // EVENT LISTENERS
    // ==========================================
    
    initEventListeners() {
        this.elements.startButton.addEventListener('click', () => this.startGame());
        this.elements.retryButton.addEventListener('click', () => this.restartGame());
        this.elements.playAgainButton.addEventListener('click', () => this.restartGame());
        
        this.elements.theButton.addEventListener('mousedown', (e) => this.onButtonDown(e));
        this.elements.theButton.addEventListener('mouseup', (e) => this.onButtonUp(e));
        this.elements.theButton.addEventListener('mouseleave', (e) => this.onButtonUp(e));
        
        // Click AI face for easter egg
        this.elements.aiFaceElement.addEventListener('click', () => {
            this.aiClickCount++;
            this.elements.aiFaceElement.classList.add('clicked');
            this.spawnEmoji(['😤', '😡', '🤖', '💢', '❗'][Math.floor(Math.random() * 5)], 
                window.innerWidth / 2, 
                150);
            this.playSound('tick');
            setTimeout(() => {
                this.elements.aiFaceElement.classList.remove('clicked');
            }, 300);
            this.checkAchievements();
        });
        
        // Touch events
        this.elements.theButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.onButtonDown(e);
        });
        this.elements.theButton.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.onButtonUp(e);
        });
        
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !e.repeat) {
                if (!this.isPlaying && this.elements.startScreen.classList.contains('hidden') === false) {
                    this.startGame();
                } else if (this.isRoundActive) {
                    this.onButtonDown(e);
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (e.code === 'Space') {
                this.onButtonUp(e);
            }
        });
        
        // Konami code easter egg
        this.konamiCode = [];
        document.addEventListener('keydown', (e) => {
            this.konamiCode.push(e.key);
            if (this.konamiCode.length > 10) this.konamiCode.shift();
            
            const code = this.konamiCode.join('');
            if (code.includes('ArrowUpArrowUpArrowDownArrowDownArrowLeftArrowRightArrowLeftArrowRight')) {
                this.triggerKonamiCode();
            }
        });
    }
    
    triggerKonamiCode() {
        this.elements.aiText.textContent = "YOU FOUND THE SECRET CODE! YOU'RE A HACKER! (Just kidding, you're not)";
        this.showAchievement({ name: '🎮 Old School', desc: 'You discovered the Konami code' });
        this.spawnMultipleEmojis(['🎮', '⬆️', '⬇️', '⬅️', '➡️', '🅰️', '🅱️'], window.innerWidth / 2, window.innerHeight / 2);
        this.patience = Math.min(100, this.patience + 20);
        this.updateUI();
    }
    
    // ==========================================
    // BUTTON INPUT HANDLING
    // ==========================================
    
    onButtonDown(e) {
        if (!this.isRoundActive) return;
        
        this.buttonPressTime = Date.now();
        this.isHolding = true;
        this.elements.theButton.classList.add('pressed');
        this.triggerButtonRipple();
        this.playSound('press');
        
        this.holdTimeout = setTimeout(() => {
            if (this.isHolding && this.isRoundActive) {
                this.evaluateHold();
            }
        }, 800);
    }
    
    onButtonUp(e) {
        if (!this.isHolding) return;
        
        clearTimeout(this.holdTimeout);
        this.elements.theButton.classList.remove('pressed');
        
        const holdDuration = Date.now() - this.buttonPressTime;
        this.isHolding = false;
        
        if (this.isRoundActive && holdDuration < 800) {
            this.evaluatePress(holdDuration);
        }
        
        this.buttonPressTime = null;
    }
    
    // ==========================================
    // GAME FLOW
    // ==========================================
    
    startGame() {
        this.elements.startScreen.classList.add('hidden');
        this.isPlaying = true;
        this.patience = 100;
        this.rage = 0;
        this.round = 1;
        this.pressCount = 0;
        this.insultCount = 0;
        this.streak = 0;
        this.maxStreak = 0;
        
        this.updateUI();
        this.updateComboDisplay();
        this.showAIMessage("So, you think you can press a button? Let's see...", 2000);
        
        setTimeout(() => {
            this.startRound();
        }, 2500);
    }
    
    restartGame() {
        this.elements.gameOverScreen.classList.remove('show');
        this.elements.winScreen.classList.remove('show');
        this.elements.glitchOverlay.classList.remove('active');
        
        // Clear confetti
        if (this.elements.confettiContainer) {
            this.elements.confettiContainer.innerHTML = '';
        }
        
        this.startGame();
    }
    
    startRound() {
        if (!this.isPlaying) return;
        
        const instructions = this.getInstructions();
        
        // Difficulty increases with lies
        let filteredInstructions = instructions;
        if (this.round > 5) {
            filteredInstructions = instructions.filter(i => i.lie || i.expected === 'any' || Math.random() > 0.5);
        }
        if (this.round > 8) {
            filteredInstructions = instructions.filter(i => i.lie || Math.random() > 0.3);
        }
        
        this.currentInstruction = filteredInstructions[Math.floor(Math.random() * filteredInstructions.length)];
        
        // Determine expected action
        if (this.currentInstruction.expected === 'opposite') {
            this.expectedAction = Math.random() > 0.5 ? 'press' : 'wait';
        } else if (this.currentInstruction.lie && this.currentInstruction.expected !== 'any') {
            this.expectedAction = this.currentInstruction.expected === 'press' ? 'wait' : 'press';
        } else {
            this.expectedAction = this.currentInstruction.expected;
        }
        
        this.showAIMessage(this.currentInstruction.text);
        this.elements.aiMouth.classList.add('talking');
        
        setTimeout(() => {
            this.elements.aiMouth.classList.remove('talking');
        }, 1000);
        
        // Calculate round time
        this.roundTime = Math.max(1500, 3500 - (this.round * 150));
        this.timeRemaining = this.roundTime;
        this.roundStartTime = Date.now();
        
        this.elements.theButton.classList.remove('disabled');
        this.elements.buttonGlow.classList.add('active');
        if (this.elements.buttonRing) this.elements.buttonRing.classList.add('active');
        this.isRoundActive = true;
        
        this.startTimer();
    }
    
    startTimer() {
        clearInterval(this.timerInterval);
        
        this.timerInterval = setInterval(() => {
            const elapsed = Date.now() - this.roundStartTime;
            this.timeRemaining = Math.max(0, this.roundTime - elapsed);
            
            const percent = (this.timeRemaining / this.roundTime) * 100;
            this.elements.timerBar.style.width = percent + '%';
            this.elements.timerText.textContent = (this.timeRemaining / 1000).toFixed(2);
            
            if (percent < 30) {
                this.elements.timerBar.classList.add('urgent');
                if (this.elements.timerDangerPulse) this.elements.timerDangerPulse.classList.add('active');
                if (this.elements.buttonText) this.elements.buttonText.classList.add('urgent');
            } else {
                this.elements.timerBar.classList.remove('urgent');
                if (this.elements.timerDangerPulse) this.elements.timerDangerPulse.classList.remove('active');
                if (this.elements.buttonText) this.elements.buttonText.classList.remove('urgent');
            }
            
            if (this.timeRemaining < 1000 && this.timeRemaining > 0) {
                if (Math.floor(this.timeRemaining / 200) !== Math.floor((this.timeRemaining + 100) / 200)) {
                    this.playSound('tick');
                }
            }
            
            if (this.timeRemaining <= 0) {
                this.endRound(false, 'timeout');
            }
        }, 50);
    }
    
    endRound(correct, reason) {
        clearInterval(this.timerInterval);
        this.isRoundActive = false;
        
        this.elements.theButton.classList.add('disabled');
        this.elements.buttonGlow.classList.remove('active');
        if (this.elements.buttonRing) this.elements.buttonRing.classList.remove('active');
        this.elements.timerBar.classList.remove('urgent');
        if (this.elements.timerDangerPulse) this.elements.timerDangerPulse.classList.remove('active');
        if (this.elements.buttonText) this.elements.buttonText.classList.remove('urgent');
        
        let patienceChange = 0;
        let rageChange = 0;
        let responseType = '';
        let feedbackText = '';
        
        if (correct) {
            // Correct action
            this.streak++;
            if (this.streak > this.maxStreak) this.maxStreak = this.streak;
            
            patienceChange = Math.floor(Math.random() * 5) + 5;
            rageChange = -10;
            this.playSound('good');
            
            switch(reason) {
                case 'press':
                    responseType = 'correctPress';
                    feedbackText = '+' + patienceChange + ' PATIENCE!';
                    break;
                case 'wait':
                    responseType = 'correctWait';
                    feedbackText = 'RESTRAINT!';
                    break;
                case 'hold':
                    responseType = 'correctHold';
                    feedbackText = 'PERFECT HOLD!';
                    patienceChange += 5;
                    break;
            }
            
            // Streak bonus
            if (this.streak > 1) {
                feedbackText += ' 🔥x' + this.streak;
                patienceChange += this.streak * 2;
            }
            
            this.showFeedback(feedbackText, 'good');
            this.showScorePopup('+' + patienceChange, true);
            this.setAIState('happy');
            
            // Success effects!
            this.screenFlash('success');
            this.spawnMultipleEmojis(['✅', '🎉', '⭐', '💚', '👍'], 3);
            this.updateComboDisplay();
            
        } else {
            // Wrong action
            this.streak = 0;
            
            patienceChange = -(Math.floor(Math.random() * 10) + 10);
            rageChange = Math.floor(Math.random() * 15) + 10;
            this.insultCount++;
            this.playSound('bad');
            
            switch(reason) {
                case 'wrongPress':
                    responseType = 'wrongPress';
                    feedbackText = 'WRONG!';
                    break;
                case 'wrongWait':
                case 'timeout':
                    responseType = 'wrongWait';
                    feedbackText = 'TOO SLOW!';
                    break;
                case 'wrongHold':
                    responseType = 'wrongHold';
                    feedbackText = 'STOP HOLDING!';
                    break;
                case 'tooFast':
                    responseType = 'tooFast';
                    feedbackText = 'TOO FAST!';
                    patienceChange -= 5;
                    break;
                case 'tooSlow':
                    responseType = 'tooSlow';
                    feedbackText = 'PATHETIC!';
                    break;
            }
            
            this.showFeedback(feedbackText, 'bad');
            this.showScorePopup(patienceChange.toString(), false);
            this.setAIState('angry');
            this.triggerGlitch();
            
            // Fail effects!
            this.screenFlash('fail');
            this.screenShake();
            this.spawnMultipleEmojis(['❌', '😡', '💢', '💀', '🔥'], 3);
            this.updateComboDisplay();
        }
        
        // Update stats
        this.patience = Math.max(0, Math.min(100, this.patience + patienceChange));
        this.rage = Math.max(0, Math.min(100, this.rage + rageChange));
        this.updateUI();
        this.checkAchievements();
        
        // Show AI response
        const responses = this.getResponses()[responseType];
        const response = responses[Math.floor(Math.random() * responses.length)];
        
        setTimeout(() => {
            this.showAIMessage(response);
            this.elements.aiMouth.classList.add('talking');
            setTimeout(() => {
                this.elements.aiMouth.classList.remove('talking');
            }, 800);
        }, 500);
        
        // Check win/lose conditions
        setTimeout(() => {
            if (this.patience <= 0 || this.rage >= 100) {
                this.gameOver();
            } else if (this.round >= this.maxRounds) {
                this.gameWin();
            } else {
                this.round++;
                this.elements.roundNum.textContent = this.round;
                // Pop animation for round number
                this.elements.roundNum.classList.remove('pop');
                void this.elements.roundNum.offsetWidth; // Force reflow
                this.elements.roundNum.classList.add('pop');
                this.setAIState('neutral');
                
                setTimeout(() => {
                    this.startRound();
                }, 1500);
            }
        }, 2000);
    }
    
    // ==========================================
    // EVALUATION
    // ==========================================
    
    evaluatePress(holdDuration) {
        this.pressCount++;
        const timeSinceStart = Date.now() - this.roundStartTime;
        
        if (timeSinceStart < 500) {
            this.endRound(false, 'tooFast');
            return;
        }
        
        const timePercent = timeSinceStart / this.roundTime;
        
        if (this.expectedAction === 'press' || this.expectedAction === 'any') {
            this.endRound(true, 'press');
        } else if (this.expectedAction === 'wait') {
            this.endRound(false, 'wrongPress');
        } else if (this.expectedAction === 'hold') {
            this.endRound(false, 'wrongPress');
        }
    }
    
    evaluateHold() {
        this.pressCount++;
        
        if (this.expectedAction === 'hold') {
            this.endRound(true, 'hold');
        } else {
            this.endRound(false, 'wrongHold');
        }
        
        this.isHolding = false;
        this.elements.theButton.classList.remove('pressed');
    }
    
    // ==========================================
    // GAME END
    // ==========================================
    
    gameOver() {
        this.isPlaying = false;
        this.playSound('gameover');
        
        this.elements.finalRounds.textContent = this.round;
        this.elements.finalPresses.textContent = this.pressCount;
        this.elements.finalInsults.textContent = this.insultCount;
        
        this.elements.glitchOverlay.classList.add('active');
        
        // Dramatic fail effects!
        this.screenShake();
        this.screenFlash('fail');
        this.spawnMultipleEmojis(['💀', '☠️', '😵', '🔥', '💔', '😈'], 8);
        
        setTimeout(() => {
            this.screenShake();
            this.elements.gameOverScreen.classList.add('show');
        }, 500);
    }
    
    gameWin() {
        this.isPlaying = false;
        this.playSound('win');
        this.showAchievement({ name: '🏆 Button Master', desc: 'You survived all 10 rounds!' });
        
        this.elements.winRounds.textContent = this.round;
        this.elements.winPatience.textContent = Math.floor(this.patience);
        
        // Victory celebration effects!
        this.createConfetti();
        this.screenFlash('success');
        this.spawnMultipleEmojis(['🎉', '🏆', '🎊', '⭐', '💫', '🌟', '👑'], 10);
        
        setTimeout(() => {
            this.createConfetti();
            this.elements.winScreen.classList.add('show');
        }, 500);
        
        setTimeout(() => {
            this.createConfetti();
        }, 1500);
    }
    
    // ==========================================
    // UI UPDATES
    // ==========================================
    
    updateUI() {
        this.elements.patienceBar.style.width = this.patience + '%';
        this.elements.patienceValue.textContent = Math.floor(this.patience);
        
        if (this.patience < 30) {
            this.elements.patienceBar.classList.add('low');
            if (this.patience < 15) {
                this.elements.patienceBar.classList.add('critical');
            }
        } else {
            this.elements.patienceBar.classList.remove('low', 'critical');
        }
        
        this.elements.rageBar.style.width = this.rage + '%';
        this.elements.rageValue.textContent = Math.floor(this.rage);
        
        if (this.rage > 70) {
            this.elements.rageBar.classList.add('critical');
        } else {
            this.elements.rageBar.classList.remove('critical');
        }
    }
    
    showAIMessage(text, duration = 0) {
        this.elements.aiText.textContent = text;
    }
    
    setAIState(state) {
        this.elements.aiFace.classList.remove('angry', 'happy', 'confused');
        this.elements.aiMouth.classList.remove('angry');
        
        switch(state) {
            case 'angry':
                this.elements.aiFace.classList.add('angry');
                this.elements.aiMouth.classList.add('angry');
                break;
            case 'happy':
                this.elements.aiFace.classList.add('happy');
                break;
            case 'confused':
                this.elements.aiFace.classList.add('confused');
                break;
        }
    }
    
    showFeedback(text, type) {
        this.elements.feedback.textContent = text;
        this.elements.feedback.className = 'show ' + type;
        
        setTimeout(() => {
            this.elements.feedback.className = '';
        }, 1500);
    }
    
    showScorePopup(text, positive) {
        const popup = this.elements.scorePopup;
        popup.textContent = text;
        popup.className = positive ? 'positive show' : 'negative show';
        popup.style.left = '50%';
        popup.style.top = '60%';
        popup.style.transform = 'translateX(-50%)';
        
        setTimeout(() => {
            popup.className = '';
        }, 1000);
    }
    
    triggerGlitch() {
        this.elements.glitchOverlay.classList.add('active');
        this.elements.aiText.classList.add('shake');
        
        setTimeout(() => {
            this.elements.glitchOverlay.classList.remove('active');
            this.elements.aiText.classList.remove('shake');
        }, 300);
    }
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
});
