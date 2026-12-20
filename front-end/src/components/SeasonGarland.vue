<template>
    <!-- Seasonal garland hanging just below the app bar: icicles, eggs, flags or pumpkins (purely decorative) -->
    <div :class="['season-garland', `season-garland--${garland.motion}`]" :style="wireStyle" aria-hidden="true">
        <!-- eslint-disable vue/no-v-html -- drawings written in seasonThemes.mjs, never user data -->
        <svg v-for="item in items" :key="`item-${item.id}`" class="sg-item" :viewBox="item.art.viewBox"
             :style="item.style" v-html="item.art.body" />
        <!-- eslint-enable vue/no-v-html -->
    </div>
</template>

<script>
import { SEASON_THEMES } from '../modules/seasonThemes.mjs'

// enough items for a 2800 px wide screen
const GARLAND_WIDTH = 2800

function seeded(index, salt) {
    const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453
    return x - Math.floor(x)
}

export default {
    name: 'SeasonGarland',
    props: {
        season: { type: String, required: true, validator: value => value in SEASON_THEMES }
    },
    computed: {
        garland() {
            return SEASON_THEMES[this.season].garland
        },
        wireStyle() {
            const { wire, sag, spacing, glow } = this.garland
            const style = { '--glow': glow || 'transparent' }
            if (wire) {
                const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${spacing}" height="14"><path d="M0 1 Q${spacing / 2} ${1 + 2 * sag} ${spacing} 1" fill="none" stroke="${wire}" stroke-width="1.5"/></svg>`
                style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
                style.backgroundSize = `${spacing}px 14px`
            }
            return style
        },
        items() {
            const { items, spacing, top } = this.garland
            return Array.from({ length: Math.ceil(GARLAND_WIDTH / spacing) }, (_, i) => {
                const art = items[i % items.length]
                // the drawings of the garlands are made at the scale of the screen: one unit = one pixel
                const [, , w, h] = art.viewBox.split(' ').map(Number)
                return {
                    id: i,
                    art,
                    style: {
                        left: `${(i * spacing + (spacing - w) / 2).toFixed(1)}px`,
                        top: `${top}px`,
                        width: `${w}px`,
                        height: `${h}px`,
                        animationDelay: `-${(seeded(i, 8) * 2.4).toFixed(2)}s`,
                        animationDuration: `${(1.6 + seeded(i, 9) * 1.6).toFixed(2)}s`
                    }
                }
            })
        }
    }
}
</script>

<style scoped>
/* fixed right under the 64px app bar, like the Christmas garland */
.season-garland {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    height: 28px;
    overflow: hidden;
    pointer-events: none;
    z-index: 1004;
    background-repeat: repeat-x;
}
.sg-item {
    position: absolute;
    overflow: visible;
}
/* eggs and flags swinging from their hook */
.season-garland--swing .sg-item {
    transform-origin: 50% 0;
    animation: sg-swing ease-in-out infinite alternate;
}
@keyframes sg-swing {
    from { transform: rotate(-7deg); }
    to { transform: rotate(7deg); }
}
/* icicles glittering */
.season-garland--shimmer .sg-item {
    animation: sg-shimmer ease-in-out infinite alternate;
}
@keyframes sg-shimmer {
    from { opacity: .55; }
    to { opacity: 1; filter: drop-shadow(0 0 3px rgba(255, 255, 255, .9)); }
}
/* lanterns lighting up */
.season-garland--twinkle .sg-item {
    animation: sg-twinkle ease-in-out infinite alternate;
}
@keyframes sg-twinkle {
    from { opacity: .6; filter: drop-shadow(0 0 1px var(--glow)); }
    to { opacity: 1; filter: drop-shadow(0 0 5px var(--glow)); }
}

@media (prefers-reduced-motion: reduce) {
    .sg-item {
        animation: none !important;
    }
}
</style>
