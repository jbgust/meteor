<template>
    <!-- Christmas decoration of the app bar: falling snow and a twinkling garland (purely decorative) -->
    <div class="xmas" aria-hidden="true">
        <span v-for="flake in flakes" :key="`flake-${flake.id}`" class="xmas-flake" :style="flake.style"></span>
        <!-- Santa peeking over the garland from time to time, at a random free spot -->
        <svg class="xmas-santa" viewBox="0 0 64 64" ref="santa" :style="santaStyle" @animationiteration="placeSanta">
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

export default {
    name: 'ChristmasDecor',
    data() {
        return {
            santaLeft: null,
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
        }
    },
    mounted() {
        this.placeSanta()
    },
    methods: {
        // Called while Santa is hidden (start of each animation loop): picks a random spot of the bar
        // that no logo, link or button covers, so he always appears somewhere new and visible
        placeSanta() {
            const bar = this.$el.getBoundingClientRect()
            const width = this.$refs.santa.getBoundingClientRect().width
            const blocked = [...this.$el.parentElement.children]
                .filter(element => element !== this.$el && !element.classList.contains('v-spacer'))
                .map(element => element.getBoundingClientRect())
                .filter(rect => rect.width > 0)
                .map(rect => [rect.left - bar.left - SANTA_MARGIN, rect.right - bar.left + SANTA_MARGIN])
                .sort((a, b) => a[0] - b[0])
            const gaps = []
            let start = SANTA_MARGIN
            for (const [left, right] of blocked) {
                if (left - start >= width) gaps.push([start, left - width])
                start = Math.max(start, right)
            }
            if (bar.width - SANTA_MARGIN - start >= width) gaps.push([start, bar.width - SANTA_MARGIN - width])
            if (!gaps.length) {
                this.santaLeft = null
                return
            }
            // each free pixel has the same chance
            const total = gaps.reduce((sum, [from, to]) => sum + to - from, 0)
            let pick = Math.random() * total
            for (const [from, to] of gaps) {
                if (pick <= to - from) {
                    this.santaLeft = Math.round(from + pick)
                    return
                }
                pick -= to - from
            }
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
    /* no animation: Santa stays hidden */
    .xmas-santa {
        display: none;
    }
}
</style>
