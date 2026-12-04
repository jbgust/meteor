<template>
    <!-- Christmas decoration of the app bar: falling snow, a twinkling garland, Santa, two elves and,
         from time to time, the reindeer pulling the sleigh across the bar (purely decorative) -->
    <div class="xmas" aria-hidden="true">
        <span v-for="flake in flakes" :key="`flake-${flake.id}`" class="xmas-flake" :style="flake.style"></span>
        <!-- Santa peeking over the garland from time to time, at a random free spot -->
        <svg class="xmas-santa" viewBox="0 0 64 64" ref="santa" :style="santaStyle" @animationiteration="onSantaLoop">
            <path d="M14 30 C16 14 30 6 44 10 C50 12 54 18 54 24 L48 22 C46 26 46 28 46 30 Z" fill="#E53935"/>
            <circle cx="54" cy="25" r="5" fill="#FFFFFF"/>
            <circle cx="32" cy="38" r="15" fill="#FFD7B5"/>
            <rect x="11" y="27" width="42" height="8" rx="4" fill="#FFFFFF"/>
            <path d="M15 40 C15 56 24 63 32 63 C40 63 49 56 49 40 C46 46 42 48 38 47 C36 50 28 50 26 47 C22 48 18 46 15 40 Z" fill="#FFFFFF"/>
            <path d="M24 46 C27 43 30 44 32 45 C34 44 37 43 40 46 C37 47 34 47 32 46 C30 47 27 47 24 46 Z" fill="#F1F1F1" stroke="#DADADA" stroke-width=".6"/>
            <g class="xmas-santa__eyes">
                <ellipse cx="26.5" cy="38.5" rx="1.8" ry="2.2" fill="#2B2B2B"/>
                <ellipse cx="37.5" cy="38.5" rx="1.8" ry="2.2" fill="#2B2B2B"/>
            </g>
            <circle cx="22.5" cy="43" r="2.6" fill="#FF8A80" opacity=".7"/>
            <circle cx="41.5" cy="43" r="2.6" fill="#FF8A80" opacity=".7"/>
            <circle cx="32" cy="43" r="2.6" fill="#F28B82"/>
        </svg>
        <!-- two elves with their own random timers: from the bottom like Santa, or hanging from the top -->
        <svg v-for="elf in elves" :key="`elf-${elf.id}`" viewBox="0 0 64 64"
             :class="['xmas-elf', `xmas-elf--${elf.from}`, { 'is-peeking': elf.peeking }]"
             :style="{ left: `${elf.left}px`, '--elf-duration': `${elf.duration}s` }"
             @animationend="onElfEnd(elf, $event)">
            <path d="M19 41 L7 33 L18 48 Z" fill="#FFD7B5"/>
            <path d="M45 41 L57 33 L46 48 Z" fill="#FFD7B5"/>
            <circle cx="32" cy="42" r="13" fill="#FFD7B5"/>
            <path d="M12 34 C14 18 24 8 39 4 C36 12 40 21 51 34 Z" :fill="elf.hat"/>
            <rect x="10" y="30" width="44" height="7" rx="3.5" :fill="elf.band"/>
            <circle cx="39" cy="4" r="3.5" fill="#FFD54F"/>
            <g class="xmas-elf__eyes">
                <ellipse cx="27" cy="42" rx="1.6" ry="2" fill="#2B2B2B"/>
                <ellipse cx="37" cy="42" rx="1.6" ry="2" fill="#2B2B2B"/>
            </g>
            <circle cx="23" cy="46.5" r="2.4" fill="#FF8A80" opacity=".7"/>
            <circle cx="41" cy="46.5" r="2.4" fill="#FF8A80" opacity=".7"/>
            <path d="M27 48.5 Q32 53 37 48.5" fill="none" stroke="#8D4B3A" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
        <!-- the sleigh and its reindeer flying across the bar now and then, in a random direction -->
        <div v-if="sleigh.flying" class="xmas-sleigh" :style="sleighStyle" @animationend="onSleighEnd">
            <svg viewBox="-26 0 198 44" :class="['xmas-sleigh__svg', { 'is-reversed': sleigh.reversed }]">
                <g class="xmas-sleigh__bob">
                    <!-- sparkles left behind -->
                    <circle v-for="(spark, index) in sparkles" :key="`spark-${index}`" class="xmas-spark"
                            :cx="spark.x" :cy="spark.y" :r="spark.r" :style="{ animationDelay: `${spark.delay}s` }"/>
                    <!-- reins -->
                    <path d="M60 17 Q85 27 109 24 L157 24" fill="none" stroke="#5D4037" stroke-width="1"/>
                    <!-- Santa and his sack, behind the sleigh -->
                    <circle cx="40" cy="17" r="8" fill="#8D6E63"/>
                    <path d="M37 10 Q40 7 43 10" fill="none" stroke="#5D4037" stroke-width="1.4"/>
                    <circle cx="24" cy="21" r="8" fill="#E53935"/>
                    <circle cx="24" cy="12" r="5.5" fill="#FFD7B5"/>
                    <path d="M18.5 15 Q24 24 29.5 15 Q24 17 18.5 15 Z" fill="#FFFFFF"/>
                    <path d="M18 10 Q20 2 28 3 Q31 4 32 8 L29.5 9 Z" fill="#E53935"/>
                    <circle cx="32" cy="8.5" r="1.8" fill="#FFFFFF"/>
                    <rect x="17.5" y="8.5" width="12.5" height="3" rx="1.5" fill="#FFFFFF"/>
                    <circle cx="25.5" cy="12.5" r=".8" fill="#2B2B2B"/>
                    <!-- sleigh -->
                    <path d="M4 40 L56 40 Q64 40 65 33" fill="none" stroke="#D4AF37" stroke-width="2" stroke-linecap="round"/>
                    <path d="M16 34 L16 40 M46 34 L46 40" stroke="#D4AF37" stroke-width="1.6"/>
                    <path d="M6 20 L52 20 Q59 20 61 14 L64 14 Q64 34 50 34 L14 34 Q4 34 6 20 Z"
                          fill="#C62828" stroke="#D4AF37" stroke-width="1.2"/>
                    <path d="M12 27 Q30 31 50 27" fill="none" stroke="#D4AF37" stroke-width="1"/>
                    <!-- two reindeer, Rudolph leading -->
                    <g v-for="deer in reindeer" :key="`deer-${deer.x}`" :transform="`translate(${deer.x} 0)`">
                        <g class="xmas-deer__legs xmas-deer__legs--back">
                            <path d="M12 30 L5 38 M15 30 L9 40" stroke="#6D4128" stroke-width="2.2" stroke-linecap="round"/>
                        </g>
                        <g class="xmas-deer__legs xmas-deer__legs--front">
                            <path d="M28 30 L34 39 M31 30 L37 38" stroke="#6D4128" stroke-width="2.2" stroke-linecap="round"/>
                        </g>
                        <circle cx="9" cy="24" r="2" fill="#F5E6D3"/>
                        <ellipse cx="21" cy="27" rx="12" ry="6" fill="#8D5A3B"/>
                        <path d="M27 25 L32 15 L37 17 L33 28 Z" fill="#8D5A3B"/>
                        <path d="M35 10 L33 3 M34 6.5 L31 4.5 M38 10 L40 3 M39.3 6.5 L42 4.5"
                              fill="none" stroke="#C8A27A" stroke-width="1.4" stroke-linecap="round"/>
                        <path d="M33.5 11.5 L29.5 9.5 L33 13.5 Z" fill="#6D4128"/>
                        <ellipse cx="37.5" cy="14" rx="5.5" ry="3.6" fill="#8D5A3B" transform="rotate(12 37.5 14)"/>
                        <circle cx="37" cy="12.6" r=".9" fill="#2B2B2B"/>
                        <circle v-if="deer.rudolph" class="xmas-deer__nose--red" cx="42.5" cy="15.6" r="2.2" fill="#FF3B30"/>
                        <circle v-else cx="42.5" cy="15.6" r="1.6" fill="#3E2A1E"/>
                        <path d="M28 23 L32 29" stroke="#C62828" stroke-width="2"/>
                    </g>
                </g>
            </svg>
        </div>
        <div class="xmas-garland">
            <span v-for="bulb in bulbs" :key="`bulb-${bulb.id}`" class="xmas-bulb" :style="bulb.style"></span>
        </div>
    </div>
</template>

<script>
const BULB_SPACING = 32
const BULB_COUNT = 90
const BULB_COLORS = ['#FF4D4D', '#FFC94D', '#4DDB7A', '#4DB8FF', '#FF7AD9']

// deterministic pseudo random values: same decoration on every render
function seeded(index, salt) {
    const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453
    return x - Math.floor(x)
}

const SANTA_MARGIN = 12
const ELF_WIDTH = 34
// timing of the xmas-santa-peek animation (ms)
const SANTA_CYCLE = 8000
const SANTA_DELAY = 1500
// time an elf stays hidden between two appearances (ms)
const ELF_MIN_PAUSE = 5000
const ELF_MAX_PAUSE = 16000
// sleigh: width on screen (px), speed (px/s) and time between two flights (ms)
const SLEIGH_WIDTH = 162
const SLEIGH_SPEED = 170
const SLEIGH_MIN_PAUSE = 25000
const SLEIGH_MAX_PAUSE = 50000
const randomBetween = (min, max) => min + Math.random() * (max - min)
const prefersReducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default {
    name: 'ChristmasDecor',
    data() {
        return {
            santaLeft: null,
            sleigh: { flying: false, reversed: false, from: 0, to: 0, duration: 8 },
            reindeer: [{ x: 80, rudolph: false }, { x: 128, rudolph: true }],
            sparkles: Array.from({ length: 6 }, (_, i) => ({
                x: (-4 - i * 4 - seeded(i, 10) * 3).toFixed(1),
                y: (24 + (seeded(i, 11) - 0.5) * 14).toFixed(1),
                r: (0.8 + seeded(i, 12) * 1.2).toFixed(1),
                delay: (-seeded(i, 13) * 0.8).toFixed(2)
            })),
            elves: [
                { id: 0, hat: '#2E9E4F', band: '#E53935', from: 'bottom', left: 0, duration: 3, peeking: false },
                { id: 1, hat: '#C62828', band: '#2E9E4F', from: 'top', left: 0, duration: 3, peeking: false }
            ],
            flakes: Array.from({ length: 28 }, (_, i) => ({
                id: i,
                style: {
                    left: `${(seeded(i, 1) * 100).toFixed(2)}%`,
                    width: `${(2 + seeded(i, 2) * 3).toFixed(1)}px`,
                    height: `${(2 + seeded(i, 2) * 3).toFixed(1)}px`,
                    opacity: (0.35 + seeded(i, 3) * 0.55).toFixed(2),
                    animationDuration: `${(4 + seeded(i, 4) * 6).toFixed(2)}s, ${(2 + seeded(i, 5) * 2).toFixed(2)}s`,
                    animationDelay: `-${(seeded(i, 6) * 10).toFixed(2)}s, -${(seeded(i, 7) * 4).toFixed(2)}s`
                }
            })),
            bulbs: Array.from({ length: BULB_COUNT }, (_, i) => ({
                id: i,
                style: {
                    left: `${i * BULB_SPACING + BULB_SPACING / 2 - 3}px`,
                    '--bulb-color': BULB_COLORS[i % BULB_COLORS.length],
                    animationDelay: `-${(seeded(i, 8) * 2.4).toFixed(2)}s`,
                    animationDuration: `${(1.6 + seeded(i, 9) * 1.6).toFixed(2)}s`
                }
            }))
        }
    },
    computed: {
        santaStyle() {
            return this.santaLeft === null ? { visibility: 'hidden' } : { left: `${this.santaLeft}px` }
        },
        sleighStyle() {
            return {
                '--sleigh-from': `${this.sleigh.from}px`,
                '--sleigh-to': `${this.sleigh.to}px`,
                '--sleigh-duration': `${this.sleigh.duration}s`
            }
        }
    },
    mounted() {
        this.elfTimers = {}
        this.placeSanta()
        if (!prefersReducedMotion()) {
            this.elves.forEach(elf => this.scheduleElf(elf, randomBetween(2000, 12000)))
            this.scheduleSleigh(randomBetween(6000, 15000))
        }
    },
    beforeUnmount() {
        Object.values(this.elfTimers).forEach(clearTimeout)
        clearTimeout(this.sleighTimer)
    },
    methods: {
        scheduleSleigh(delay = randomBetween(SLEIGH_MIN_PAUSE, SLEIGH_MAX_PAUSE)) {
            this.sleighTimer = setTimeout(() => this.launchSleigh(), delay)
        },
        // the sleigh crosses the whole bar, from one side (out of sight) to the other
        launchSleigh() {
            const barWidth = this.$el.getBoundingClientRect().width
            const reversed = Math.random() < 0.5
            this.sleigh.reversed = reversed
            this.sleigh.from = reversed ? barWidth : -SLEIGH_WIDTH
            this.sleigh.to = reversed ? -SLEIGH_WIDTH : barWidth
            this.sleigh.duration = Math.max(5, (barWidth + SLEIGH_WIDTH) / SLEIGH_SPEED).toFixed(2)
            this.sleigh.flying = true
        },
        onSleighEnd(event) {
            if (event.target !== event.currentTarget) return
            this.sleigh.flying = false
            this.scheduleSleigh()
        },
        onSantaLoop(event) {
            // ignore the blink of the eyes, which bubbles from inside the svg
            if (event.target === event.currentTarget) this.placeSanta()
        },
        // horizontal ranges taken by Santa and the visible elves, so that they never overlap
        occupiedRanges(exceptElf = null) {
            const ranges = this.elves
                .filter(elf => elf !== exceptElf && elf.peeking)
                .map(elf => [elf.left - SANTA_MARGIN, elf.left + ELF_WIDTH + SANTA_MARGIN])
            if (exceptElf && this.santaLeft !== null && this.santaVisibleDuring(exceptElf.duration * 1000)) {
                const santaWidth = this.$refs.santa.getBoundingClientRect().width
                ranges.push([this.santaLeft - SANTA_MARGIN, this.santaLeft + santaWidth + SANTA_MARGIN])
            }
            return ranges
        },
        // true if Santa is out (or comes out) in the next durationMs: elsewhere his spot is free for an elf
        santaVisibleDuring(durationMs) {
            const animation = this.$refs.santa.getAnimations?.().find(anim => anim.animationName?.startsWith('xmas-santa-peek'))
            if (!animation || animation.currentTime === null) return true
            for (let offset = 0; offset <= durationMs; offset += 200) {
                const elapsed = animation.currentTime + offset - SANTA_DELAY
                const phase = ((elapsed % SANTA_CYCLE) + SANTA_CYCLE) % SANTA_CYCLE / SANTA_CYCLE
                // out of the bar between 52% and 90% of the cycle (see xmas-santa-peek)
                if (elapsed >= 0 && phase > 0.51 && phase < 0.91) return true
            }
            return false
        },
        scheduleElf(elf, delay = randomBetween(ELF_MIN_PAUSE, ELF_MAX_PAUSE)) {
            this.elfTimers[elf.id] = setTimeout(() => this.showElf(elf), delay)
        },
        showElf(elf) {
            elf.duration = Number(randomBetween(2.6, 4).toFixed(2))
            const left = this.freeSpot(ELF_WIDTH, this.occupiedRanges(elf))
            if (left === null) {
                // no free spot right now (small screen, Santa out): try again soon
                this.scheduleElf(elf, randomBetween(800, 2000))
                return
            }
            elf.left = left
            elf.from = Math.random() < 0.5 ? 'bottom' : 'top'
            elf.peeking = true
        },
        onElfEnd(elf, event) {
            if (event.target !== event.currentTarget) return
            elf.peeking = false
            this.scheduleElf(elf)
        },
        // Called while Santa is hidden (start of each animation loop): picks a random spot of the bar
        // that no logo, link or button covers, so he always appears somewhere new and visible
        placeSanta() {
            this.santaLeft = this.freeSpot(this.$refs.santa.getBoundingClientRect().width, this.occupiedRanges())
        },
        // random left position of a free spot of the bar (no logo, link, button or given range), null if none
        freeSpot(width, extraRanges = []) {
            const bar = this.$el.getBoundingClientRect()
            const blocked = [...this.$el.parentElement.children]
                .filter(element => element !== this.$el && !element.classList.contains('v-spacer'))
                .map(element => element.getBoundingClientRect())
                .filter(rect => rect.width > 0)
                .map(rect => [rect.left - bar.left - SANTA_MARGIN, rect.right - bar.left + SANTA_MARGIN])
                .concat(extraRanges)
                .sort((a, b) => a[0] - b[0])
            const gaps = []
            let start = SANTA_MARGIN
            for (const [left, right] of blocked) {
                if (left - start >= width) gaps.push([start, left - width])
                start = Math.max(start, right)
            }
            if (bar.width - SANTA_MARGIN - start >= width) gaps.push([start, bar.width - SANTA_MARGIN - width])
            if (!gaps.length) return null
            // each free pixel has the same chance
            const total = gaps.reduce((sum, [from, to]) => sum + to - from, 0)
            let pick = Math.random() * total
            for (const [from, to] of gaps) {
                if (pick <= to - from) return Math.round(from + pick)
                pick -= to - from
            }
            return null
        }
    }
}
</script>

<style scoped>
.xmas {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
}

/* snow */
.xmas-flake {
    position: absolute;
    top: -8px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 4px rgba(255, 255, 255, .8);
    animation-name: xmas-fall, xmas-sway;
    animation-timing-function: linear, ease-in-out;
    animation-iteration-count: infinite, infinite;
    animation-direction: normal, alternate;
}
@keyframes xmas-fall {
    from { top: -8px; }
    to { top: 72px; }
}
@keyframes xmas-sway {
    from { transform: translateX(-6px); }
    to { transform: translateX(6px); }
}

/* Santa: hidden below the bar most of the time, pops up, looks around and goes down again */
.xmas-santa {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 46px;
    height: 46px;
    transform: translateY(110%);
    animation: xmas-santa-peek 8s ease-in-out 1.5s infinite;
}
@media (max-width: 959px) {
    .xmas-santa {
        width: 40px;
        height: 40px;
    }
}
@keyframes xmas-santa-peek {
    0%, 52% { transform: translateY(110%) rotate(0deg); }
    60% { transform: translateY(-22%) rotate(-6deg); }
    66% { transform: translateY(-16%) rotate(4deg); }
    74% { transform: translateY(-22%) rotate(-3deg); }
    80% { transform: translateY(-18%) rotate(0deg); }
    90%, 100% { transform: translateY(110%) rotate(0deg); }
}
.xmas-santa__eyes {
    transform-origin: 32px 38.5px;
    animation: xmas-santa-blink 8s linear 1.5s infinite;
}
@keyframes xmas-santa-blink {
    0%, 68% { transform: scaleY(1); }
    69.5% { transform: scaleY(.1); }
    71%, 100% { transform: scaleY(1); }
}

/* elves: hidden out of the bar, they peek once each time JS adds is-peeking */
.xmas-elf {
    position: absolute;
    width: 34px;
    height: 34px;
    visibility: hidden;
}
.xmas-elf.is-peeking {
    visibility: visible;
}
.xmas-elf--bottom {
    bottom: 0;
    transform: translateY(110%);
}
.xmas-elf--bottom.is-peeking {
    animation: xmas-elf-peek-bottom var(--elf-duration) ease-in-out forwards;
}
/* from the top of the screen, hanging upside down */
.xmas-elf--top {
    top: 0;
    transform: translateY(-110%) rotate(180deg);
}
.xmas-elf--top.is-peeking {
    animation: xmas-elf-peek-top var(--elf-duration) ease-in-out forwards;
}
@keyframes xmas-elf-peek-bottom {
    0% { transform: translateY(110%) rotate(0deg); }
    22% { transform: translateY(-30%) rotate(-7deg); }
    38% { transform: translateY(-22%) rotate(5deg); }
    56% { transform: translateY(-30%) rotate(-3deg); }
    74% { transform: translateY(-25%) rotate(0deg); }
    100% { transform: translateY(110%) rotate(0deg); }
}
@keyframes xmas-elf-peek-top {
    0% { transform: translateY(-110%) rotate(180deg); }
    22% { transform: translateY(-6%) rotate(173deg); }
    38% { transform: translateY(-14%) rotate(186deg); }
    56% { transform: translateY(-6%) rotate(177deg); }
    74% { transform: translateY(-10%) rotate(180deg); }
    100% { transform: translateY(-110%) rotate(180deg); }
}
.xmas-elf.is-peeking .xmas-elf__eyes {
    transform-origin: 32px 42px;
    animation: xmas-elf-blink var(--elf-duration) linear;
}
@keyframes xmas-elf-blink {
    0%, 48% { transform: scaleY(1); }
    50% { transform: scaleY(.1); }
    52%, 100% { transform: scaleY(1); }
}

/* sleigh and reindeer: fly across the upper part of the bar, slightly arcing */
.xmas-sleigh {
    position: absolute;
    top: 0;
    left: 0;
    width: 162px;
    height: 36px;
    animation: xmas-sleigh-fly var(--sleigh-duration) linear forwards;
}
@keyframes xmas-sleigh-fly {
    0% { transform: translate(var(--sleigh-from), 12px); }
    50% { transform: translate(calc((var(--sleigh-from) + var(--sleigh-to)) / 2), 1px); }
    100% { transform: translate(var(--sleigh-to), 9px); }
}
.xmas-sleigh__svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
}
.xmas-sleigh__svg.is-reversed {
    transform: scaleX(-1);
}
.xmas-sleigh__bob {
    animation: xmas-sleigh-bob .9s ease-in-out infinite alternate;
}
@keyframes xmas-sleigh-bob {
    from { transform: translateY(-1.5px); }
    to { transform: translateY(1.5px); }
}
.xmas-deer__legs {
    transform-box: fill-box;
    transform-origin: 50% 0;
    animation: xmas-deer-gallop .45s ease-in-out infinite alternate;
}
.xmas-deer__legs--back {
    animation-delay: -.225s;
}
@keyframes xmas-deer-gallop {
    from { transform: rotate(-22deg); }
    to { transform: rotate(18deg); }
}
.xmas-deer__nose--red {
    filter: drop-shadow(0 0 2px #FF3B30);
    animation: xmas-twinkle-nose 1s ease-in-out infinite alternate;
}
@keyframes xmas-twinkle-nose {
    from { opacity: .7; }
    to { opacity: 1; }
}
.xmas-spark {
    fill: #FFE082;
    animation: xmas-spark .8s ease-out infinite;
}
@keyframes xmas-spark {
    0% { opacity: 1; }
    100% { opacity: 0; }
}

/* garland: a sagging wire with one bulb at the bottom of each loop */
.xmas-garland {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 14px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='14'%3E%3Cpath d='M0 1 Q16 9 32 1' fill='none' stroke='%23364A2E' stroke-width='1.5'/%3E%3C/svg%3E");
    background-repeat: repeat-x;
    background-size: 32px 14px;
}
.xmas-bulb {
    position: absolute;
    top: 5px;
    width: 6px;
    height: 9px;
    border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%;
    background: var(--bulb-color);
    box-shadow: 0 0 6px 1px var(--bulb-color);
    animation: xmas-twinkle 2s ease-in-out infinite alternate;
}
.xmas-bulb::before {
    content: '';
    position: absolute;
    top: -2px;
    left: 1px;
    width: 4px;
    height: 3px;
    border-radius: 1px;
    background: #8A8F98;
}
@keyframes xmas-twinkle {
    0% { opacity: .35; box-shadow: 0 0 2px 0 var(--bulb-color); }
    100% { opacity: 1; box-shadow: 0 0 9px 2px var(--bulb-color); }
}

@media (prefers-reduced-motion: reduce) {
    .xmas-flake,
    .xmas-bulb,
    .xmas-santa__eyes {
        animation: none;
    }
    /* no animation: Santa and the elves stay hidden */
    .xmas-santa,
    .xmas-elf,
    .xmas-sleigh {
        display: none;
    }
}
</style>
