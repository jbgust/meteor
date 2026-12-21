<template>
    <!-- Christmas garland hanging just below the app bar (purely decorative) -->
    <div class="xmas-garland" aria-hidden="true">
        <span v-for="bulb in bulbs" :key="`bulb-${bulb.id}`" class="xmas-bulb" :style="bulb.style" />
    </div>
</template>

<script>
const BULB_SPACING = 32
const BULB_COLORS = ['#FF4D4D', '#FFC94D', '#4DDB7A', '#4DB8FF', '#FF7AD9']

// deterministic pseudo random values: same garland on every render
function seeded(index, salt) {
    const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453
    return x - Math.floor(x)
}

export default {
    name: 'ChristmasGarland',
    data() {
        return { width: window.innerWidth }
    },
    computed: {
        // enough bulbs for the width of the screen, no more: each animated bulb has a cost
        bulbs() {
            return Array.from({ length: Math.ceil(this.width / BULB_SPACING) }, (_, i) => ({
                id: i,
                style: {
                    left: `${i * BULB_SPACING + BULB_SPACING / 2 - 3}px`,
                    '--bulb-color': BULB_COLORS[i % BULB_COLORS.length],
                    opacity: (0.7 + seeded(i, 8) * 0.3).toFixed(2)
                }
            }))
        }
    },
    mounted() {
        this.onResize = () => { this.width = window.innerWidth }
        window.addEventListener('resize', this.onResize)
    },
    beforeUnmount() {
        window.removeEventListener('resize', this.onResize)
    }
}
</script>

<style scoped>
/* garland: a sagging wire with one bulb at the bottom of each loop, fixed right under the 64px app bar */
.xmas-garland {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    height: 28px;
    overflow: hidden;
    pointer-events: none;
    z-index: 1004;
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
    /* still bulbs: 40 to 90 twinkling bulbs cost a style computation at every frame and make the whole bar stutter */
    box-shadow: 0 0 7px 1.5px var(--bulb-color);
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
</style>
