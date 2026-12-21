<template>
    <!-- Seasonal decoration of the app bar (ski, Easter, summer, Halloween), drawn from a theme of seasonThemes.mjs:
         falling particles, still scenery, characters peeking at free spots and a character crossing the bar now
         and then. Purely decorative. -->
    <div :class="['bar-decor', 'season-decor', `season-decor--${season}`]" aria-hidden="true">
        <template v-for="(item, index) in theme.scenery" :key="`scenery-${index}`">
            <div v-if="item.tile" :class="['sd-scenery', item.className]" :style="tileStyle(item)" />
            <!-- eslint-disable vue/no-v-html -- drawings written in seasonThemes.mjs, never user data -->
            <svg v-else-if="item.place === 'free'" v-show="freePlace" :class="['sd-scenery', item.className]"
                 :viewBox="item.art.viewBox" :style="freeStyle(item)" v-html="item.art.body" />
            <svg v-else-if="!item.fallback || !freePlace" :class="['sd-scenery', item.className]" :viewBox="item.art.viewBox"
                 preserveAspectRatio="xMidYMax slice" v-html="item.art.body" />
            <!-- eslint-enable vue/no-v-html -->
        </template>

        <span v-for="particle in particles" :key="`particle-${particle.id}`"
              :class="['sd-particle', { 'sd-particle--snow': !particle.art }]" :style="particle.style">
            <!-- eslint-disable-next-line vue/no-v-html -- drawings written in seasonThemes.mjs, never user data -->
            <svg v-if="particle.art" class="sd-particle__art" :viewBox="particle.art.viewBox" :style="particle.tilt" v-html="particle.art.body" />
        </span>

        <!-- eslint-disable vue/no-v-html -- drawings written in seasonThemes.mjs, never user data -->
        <svg v-for="slot in slots" :key="`peeker-${slot.id}`" :viewBox="slot.peeker ? slot.peeker.art.viewBox : '0 0 1 1'"
             :class="['sd-peeker', `sd-peeker--${slot.peeker ? slot.peeker.from : 'bottom'}`, { 'is-peeking': slot.peeking }]"
             :style="peekerStyle(slot)" @animationend="onPeekEnd(slot, $event)"
             v-html="slot.peeker ? slot.peeker.art.body : ''" />

        <div v-if="crossing" class="sd-crosser" :style="crosserStyle" @animationend="onCrossEnd">
            <svg :viewBox="crossing.crosser.art.viewBox" :class="['sd-crosser__art', { 'is-reversed': crossing.reversed }]"
                 v-html="crossing.crosser.art.body" />
        </div>
        <!-- eslint-enable vue/no-v-html -->
    </div>
</template>

<script>
import { SEASON_THEMES } from '../modules/seasonThemes.mjs'

// deterministic pseudo random values: same particles on every render
function seeded(index, salt) {
    const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453
    return x - Math.floor(x)
}

const MARGIN = 12
// time a character stays hidden between two appearances (ms)
const PEEK_MIN_PAUSE = 4000
const PEEK_MAX_PAUSE = 14000
// time between two crossings of the bar (ms)
const CROSS_MIN_PAUSE = 20000
const CROSS_MAX_PAUSE = 45000
const randomBetween = (min, max) => min + Math.random() * (max - min)
const pick = list => list[Math.floor(Math.random() * list.length)]
const prefersReducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default {
    name: 'SeasonDecor',
    props: {
        season: { type: String, required: true, validator: value => value in SEASON_THEMES }
    },
    data() {
        return {
            // two characters at most at the same time
            slots: [0, 1].map(id => ({ id, peeker: null, index: -1, left: 0, duration: 3, peeking: false })),
            crossing: null,
            // zone of the bar given to the 'free' scenery drawing (desert island): { left, width } or null
            freePlace: null
        }
    },
    computed: {
        theme() {
            return SEASON_THEMES[this.season]
        },
        particles() {
            const { count = 0, arts, size = [8, 12] } = this.theme.particles || {}
            return Array.from({ length: count }, (_, i) => {
                const art = arts ? arts[i % arts.length] : null
                const px = art ? size[0] + seeded(i, 2) * (size[1] - size[0]) : 2 + seeded(i, 2) * 3
                return {
                    id: i,
                    art,
                    style: {
                        left: `${(seeded(i, 1) * 100).toFixed(2)}%`,
                        width: `${px.toFixed(1)}px`,
                        height: `${px.toFixed(1)}px`,
                        opacity: (art ? 0.6 + seeded(i, 3) * 0.4 : 0.35 + seeded(i, 3) * 0.55).toFixed(2),
                        animationDuration: `${((art ? 6 : 4) + seeded(i, 4) * 6).toFixed(2)}s, ${(2 + seeded(i, 5) * 2).toFixed(2)}s`,
                        animationDelay: `-${(seeded(i, 6) * 10).toFixed(2)}s, -${(seeded(i, 7) * 4).toFixed(2)}s`
                    },
                    // still tilt: a spinning drawing costs a style computation at every frame
                    tilt: { transform: `rotate(${Math.round(seeded(i, 8) * 360)}deg)` }
                }
            })
        },
        crosserStyle() {
            const { crosser, from, to, duration } = this.crossing
            const [y0, y1, y2] = crosser.path
            return {
                width: `${crosser.width}px`,
                height: `${crosser.height}px`,
                '--cross-from': `${from}px`,
                '--cross-to': `${to}px`,
                '--cross-y0': `${this.crossing.reversed ? y2 : y0}px`,
                '--cross-y1': `${y1}px`,
                '--cross-y2': `${this.crossing.reversed ? y0 : y2}px`,
                '--cross-duration': `${duration}s`
            }
        }
    },
    watch: {
        // the forced season can change without reloading (tests): start again with the new characters
        season() {
            this.stop()
            this.start()
            this.$nextTick(() => this.placeFree())
        }
    },
    mounted() {
        this.timers = {}
        this.start()
        this.placeFree()
        // the free zone changes with the width of the screen, the language of the labels and the loading of the fonts
        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => this.placeFree())
            this.resizeObserver.observe(this.$el)
            ;[...this.$el.parentElement.children].forEach(element => element !== this.$el && this.resizeObserver.observe(element))
        }
    },
    beforeUnmount() {
        this.stop()
        this.resizeObserver?.disconnect()
    },
    methods: {
        start() {
            if (prefersReducedMotion()) return
            if (this.theme.peekers?.length) {
                this.slots.forEach((slot, index) => this.schedulePeek(slot, randomBetween(1500, 6000) + index * 4000))
            }
            if (this.theme.crossers?.length) {
                this.scheduleCross(randomBetween(5000, 12000))
            }
        },
        stop() {
            Object.values(this.timers || {}).forEach(clearTimeout)
            this.timers = {}
            this.slots.forEach(slot => { slot.peeking = false })
            this.crossing = null
        },
        tileStyle(item) {
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${item.tile.viewBox}" width="${item.tileWidth}" height="${item.tileHeight}">${item.tile.body}</svg>`
            return {
                height: `${item.tileHeight}px`,
                backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
                backgroundSize: `${item.tileWidth}px ${item.tileHeight}px`
            }
        },
        freeStyle(item) {
            if (!this.freePlace) return {}
            const [, , w, h] = item.art.viewBox.split(' ').map(Number)
            return {
                left: `${this.freePlace.left}px`,
                width: `${this.freePlace.width}px`,
                height: `${(this.freePlace.width * h / w).toFixed(1)}px`
            }
        },
        // centers the 'free' drawing in the largest zone of the bar without logo, link or button; none if too narrow
        placeFree() {
            const item = this.theme.scenery?.find(scenery => scenery.place === 'free')
            if (!item || !this.$el?.parentElement) {
                this.freePlace = null
                return
            }
            const largest = this.freeGaps().reduce((best, gap) => (!best || gap[1] - gap[0] > best[1] - best[0] ? gap : best), null)
            const room = largest ? largest[1] - largest[0] : 0
            if (room < item.minWidth) {
                this.freePlace = null
                return
            }
            const width = Math.min(item.width, room)
            this.freePlace = { left: Math.round(largest[0] + (room - width) / 2), width }
        },
        peekerStyle(slot) {
            if (!slot.peeker) return { display: 'none' }
            return {
                left: `${slot.left}px`,
                width: `${slot.peeker.width}px`,
                height: `${slot.peeker.height}px`,
                '--peek-duration': `${slot.duration}s`
            }
        },

        // ---------- characters peeking at a free spot
        schedulePeek(slot, delay = randomBetween(PEEK_MIN_PAUSE, PEEK_MAX_PAUSE)) {
            this.timers[`peek-${slot.id}`] = setTimeout(() => this.showPeeker(slot), delay)
        },
        showPeeker(slot) {
            // never twice the same character at the same time (compared by index: the slots hold reactive copies)
            const others = this.slots.filter(other => other !== slot && other.peeking).map(other => other.index)
            const choices = this.theme.peekers.map((_, index) => index).filter(index => !others.includes(index))
            if (!choices.length) {
                this.schedulePeek(slot)
                return
            }
            const index = pick(choices)
            const peeker = this.theme.peekers[index]
            const ranges = this.slots
                .filter(other => other !== slot && other.peeking)
                .map(other => [other.left - MARGIN, other.left + other.peeker.width + MARGIN])
            if (this.freePlace) ranges.push([this.freePlace.left - MARGIN, this.freePlace.left + this.freePlace.width + MARGIN])
            const left = this.freeSpot(peeker.width, ranges)
            if (left === null) {
                // no free spot right now (small screen): try again soon
                this.schedulePeek(slot, randomBetween(800, 2000))
                return
            }
            slot.peeker = peeker
            slot.index = index
            slot.left = left
            slot.duration = Number(randomBetween(2.8, 4.2).toFixed(2))
            slot.peeking = true
        },
        onPeekEnd(slot, event) {
            // ignore the animations of the drawing itself (blinks, wiggles), which bubble from inside the svg
            if (event.target !== event.currentTarget) return
            slot.peeking = false
            this.schedulePeek(slot)
        },

        // ---------- character crossing the bar
        scheduleCross(delay = randomBetween(CROSS_MIN_PAUSE, CROSS_MAX_PAUSE)) {
            this.timers.cross = setTimeout(() => this.launchCrosser(), delay)
        },
        launchCrosser() {
            const crosser = pick(this.theme.crossers)
            const barWidth = this.$el.getBoundingClientRect().width
            const reversed = Math.random() < 0.5
            this.crossing = {
                crosser,
                reversed,
                from: reversed ? barWidth : -crosser.width,
                to: reversed ? -crosser.width : barWidth,
                duration: Math.max(5, (barWidth + crosser.width) / (crosser.speed || 170)).toFixed(2)
            }
        },
        onCrossEnd(event) {
            if (event.target !== event.currentTarget) return
            this.crossing = null
            this.scheduleCross()
        },

        // free zones of the bar, [left, right] in px: no logo, link, button or given range
        freeGaps(extraRanges = []) {
            const bar = this.$el.getBoundingClientRect()
            const blocked = [...this.$el.parentElement.children]
                // out of the flow (loading bar at the bottom, full width even when hidden): not an obstacle
                .filter(element => element !== this.$el && !element.classList.contains('v-spacer') &&
                    !['absolute', 'fixed'].includes(getComputedStyle(element).position))
                .map(element => element.getBoundingClientRect())
                .filter(rect => rect.width > 0)
                .map(rect => [rect.left - bar.left - MARGIN, rect.right - bar.left + MARGIN])
                .concat(extraRanges)
                .sort((a, b) => a[0] - b[0])
            const gaps = []
            let start = MARGIN
            for (const [left, right] of blocked) {
                if (left > start) gaps.push([start, left])
                start = Math.max(start, right)
            }
            if (bar.width - MARGIN > start) gaps.push([start, bar.width - MARGIN])
            return gaps
        },
        // random left position of a free spot of the bar (no logo, link, button or given range), null if none
        freeSpot(width, extraRanges = []) {
            const gaps = this.freeGaps(extraRanges)
                .filter(([from, to]) => to - from >= width)
                .map(([from, to]) => [from, to - width])
            if (!gaps.length) return null
            // each free pixel has the same chance
            const total = gaps.reduce((sum, [from, to]) => sum + to - from, 0)
            let chosen = Math.random() * total
            for (const [from, to] of gaps) {
                if (chosen <= to - from) return Math.round(from + chosen)
                chosen -= to - from
            }
            return null
        }
    }
}
</script>

<style scoped>
.season-decor {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
}

/* ---------- scenery, discreet behind the content of the bar */
.sd-scenery {
    position: absolute;
    display: block;
}
.sd-scenery--mountains {
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 64px;
    opacity: .22;
}
.sd-scenery--grass {
    left: 0;
    right: 0;
    bottom: 0;
    background-repeat: repeat-x;
    opacity: .75;
}
.sd-scenery--waves {
    left: 0;
    right: 0;
    bottom: 0;
    background-repeat: repeat-x;
    opacity: .35;
    animation: sd-waves 6s linear infinite;
}
@keyframes sd-waves {
    from { background-position-x: 0; }
    to { background-position-x: 40px; }
}
.sd-scenery--island {
    bottom: 0;
}
.sd-scenery--sun {
    top: -48px;
    right: 150px;
    width: 104px;
    height: 104px;
    opacity: .85;
}
@media (max-width: 599px) {
    .sd-scenery--sun {
        top: -36px;
        right: 34%;
        width: 72px;
        height: 72px;
    }
}
.sd-scenery--cobweb-left,
.sd-scenery--cobweb-right {
    top: 0;
    width: 64px;
    height: 64px;
    opacity: .35;
}
.sd-scenery--cobweb-left {
    left: 0;
}
.sd-scenery--cobweb-right {
    right: 0;
    transform: scaleX(-1);
}

/* ---------- falling particles: snow, petals, leaves */
.sd-particle {
    position: absolute;
    top: -12px;
    animation-name: sd-fall, sd-sway;
    animation-timing-function: linear, ease-in-out;
    animation-iteration-count: infinite, infinite;
    animation-direction: normal, alternate;
}
.sd-particle--snow {
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 4px rgba(255, 255, 255, .8);
}
.sd-particle__art {
    display: block;
    width: 100%;
    height: 100%;
}
/* falling with translate (not top): run by the compositor, without layout or style work at every frame */
@keyframes sd-fall {
    from { translate: 0 0; }
    to { translate: 0 84px; }
}
@keyframes sd-sway {
    from { transform: translateX(-7px); }
    to { transform: translateX(7px); }
}
@keyframes sd-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* ---------- characters: hidden out of the bar, they peek once each time JS adds is-peeking */
.sd-peeker {
    position: absolute;
    visibility: hidden;
    overflow: visible;
}
.sd-peeker.is-peeking {
    visibility: visible;
}
.sd-peeker--bottom {
    bottom: 0;
    transform: translateY(105%);
    transform-origin: 50% 100%;
}
.sd-peeker--bottom.is-peeking {
    animation: sd-peek-bottom var(--peek-duration) ease-in-out forwards;
}
/* hanging from the top of the bar (bat, spider on its thread) */
.sd-peeker--top {
    top: 0;
    transform: translateY(-105%);
    transform-origin: 50% 0;
}
.sd-peeker--top.is-peeking {
    animation: sd-peek-top var(--peek-duration) ease-in-out forwards;
}
@keyframes sd-peek-bottom {
    0% { transform: translateY(105%) rotate(0deg); }
    24% { transform: translateY(4%) rotate(-6deg); }
    40% { transform: translateY(10%) rotate(4deg); }
    58% { transform: translateY(3%) rotate(-2deg); }
    76% { transform: translateY(7%) rotate(0deg); }
    100% { transform: translateY(105%) rotate(0deg); }
}
@keyframes sd-peek-top {
    0% { transform: translateY(-105%) rotate(0deg); }
    24% { transform: translateY(-4%) rotate(5deg); }
    40% { transform: translateY(-12%) rotate(-4deg); }
    58% { transform: translateY(-2%) rotate(3deg); }
    76% { transform: translateY(-8%) rotate(0deg); }
    100% { transform: translateY(-105%) rotate(0deg); }
}

/* ---------- character crossing the bar, slightly arcing */
.sd-crosser {
    position: absolute;
    top: 0;
    left: 0;
    animation: sd-cross var(--cross-duration) linear forwards;
}
@keyframes sd-cross {
    0% { transform: translate(var(--cross-from), var(--cross-y0)); }
    50% { transform: translate(calc((var(--cross-from) + var(--cross-to)) / 2), var(--cross-y1)); }
    100% { transform: translate(var(--cross-to), var(--cross-y2)); }
}
.sd-crosser__art {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
}
.sd-crosser__art.is-reversed {
    transform: scaleX(-1);
}

/* ---------- animations inside the drawings (classes set in seasonThemes.mjs) */
.season-decor :deep(.sd-palm) {
    animation: sd-palm 3s ease-in-out infinite alternate;
}
@keyframes sd-palm {
    from { transform: rotate(-3deg); }
    to { transform: rotate(4deg); }
}
.season-decor :deep(.sd-blink) {
    animation: sd-blink 3.2s linear infinite;
}
@keyframes sd-blink {
    0%, 46% { transform: scaleY(1); }
    48% { transform: scaleY(.1); }
    50%, 100% { transform: scaleY(1); }
}
.season-decor :deep(.sd-bob) {
    animation: sd-bob .9s ease-in-out infinite alternate;
}
@keyframes sd-bob {
    from { transform: translateY(-1.5px); }
    to { transform: translateY(1.5px); }
}
.season-decor :deep(.sd-flap) {
    animation: sd-flap .35s ease-in-out infinite alternate;
}
@keyframes sd-flap {
    from { transform: scaleY(1); }
    to { transform: scaleY(-.35); }
}
.season-decor :deep(.sd-flutter) {
    transform-box: fill-box;
    transform-origin: 100% 50%;
    animation: sd-flutter .3s ease-in-out infinite alternate;
}
@keyframes sd-flutter {
    from { transform: scaleY(.7) skewY(-6deg); }
    to { transform: scaleY(1.1) skewY(6deg); }
}
.season-decor :deep(.sd-wiggle) {
    animation: sd-wiggle .8s ease-in-out infinite alternate;
}
@keyframes sd-wiggle {
    from { transform: rotate(-8deg); }
    to { transform: rotate(8deg); }
}
.season-decor :deep(.sd-legs) {
    animation: sd-legs .25s ease-in-out infinite alternate;
}
@keyframes sd-legs {
    from { transform: scaleX(.92); }
    to { transform: scaleX(1.06); }
}
.season-decor :deep(.sd-rock) {
    animation: sd-rock 1.6s ease-in-out infinite alternate;
}
@keyframes sd-rock {
    from { transform: rotate(-4deg); }
    to { transform: rotate(4deg); }
}
.season-decor :deep(.sd-spin-slow) {
    animation: sd-spin 40s linear infinite;
}
.season-decor :deep(.sd-glow) {
    animation: sd-glow 1.2s ease-in-out infinite alternate;
}
@keyframes sd-glow {
    from { opacity: .55; }
    to { opacity: 1; }
}
.season-decor :deep(.sd-spray) {
    animation: sd-spray .9s ease-out infinite;
}
@keyframes sd-spray {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(-8px); }
}

@media (prefers-reduced-motion: reduce) {
    .sd-particle,
    .sd-scenery,
    .season-decor :deep(*) {
        animation: none !important;
    }
    .sd-particle,
    .sd-peeker,
    .sd-crosser {
        display: none;
    }
}
</style>
