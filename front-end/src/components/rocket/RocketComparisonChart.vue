<template>
    <div id="rocket-comparison-chart" ref="chartContainer" class="rocket-comparison-chart" />
</template>

<script>
import { axisTooltip, CHART_COLORS, chartToolbox, createChart, disposeChart, formatNumber, toCsv } from '@/modules/charts.mjs'

const UNITS = { altitude: 'm', velocity: 'm/s' }

// Altitude or velocity of several simulated flights on the same chart, one series per simulation.
// The table of the simulations uses the same colors, and the hovered simulation is shared with it.
export default {
    name: 'RocketComparisonChart',
    props: {
        // [{ name, trajectory: [{ time, altitude, velocity }], dashed, color }]
        simulations: { type: Array, required: true },
        field: { type: String, default: 'altitude' },
        // index of the simulation hovered in the table, null when none
        highlighted: { type: Number, default: null }
    },
    emits: ['hover'],
    watch: {
        highlighted() {
            this.applyHighlight()
        },
        simulations() {
            this.buildChart()
        },
        field() {
            this.buildChart()
        },
        '$i18n.locale'() {
            this.buildChart()
        }
    },
    mounted() {
        this.buildChart()
    },
    beforeUnmount() {
        disposeChart(this.chart)
        this.chart = null
    },
    methods: {
        buildChart() {
            // this.chart is not reactive on purpose: ECharts objects must not be proxied by Vue
            disposeChart(this.chart)
            this.chart = createChart(this.$refs.chartContainer, this.$i18n.locale)
            const unit = UNITS[this.field]
            this.chart.setOption({
                color: CHART_COLORS,
                animation: false,
                legend: { bottom: 0, type: 'scroll' },
                toolbox: chartToolbox({ t: (...args) => this.$t(...args), fileName: 'METEOR-comparison', csv: () => this.toCsv(unit) }),
                tooltip: axisTooltip({ units: this.simulations.map(() => unit), decimals: 1 }),
                grid: { left: 70, right: 30, top: 50, bottom: 70 },
                xAxis: {
                    type: 'value',
                    name: this.$t('rocket.chart.time'),
                    nameLocation: 'middle',
                    nameGap: 28,
                    min: 'dataMin',
                    max: 'dataMax',
                    axisLabel: { formatter: value => formatNumber(value, 1) }
                },
                yAxis: {
                    type: 'value',
                    name: `${this.$t(`rocket.chart.${this.field}`)} (${unit})`,
                    nameLocation: 'middle',
                    nameGap: 50,
                    axisLabel: { formatter: value => formatNumber(value, 1) }
                },
                series: this.simulations.map((simulation, index) => {
                    const color = simulation.color || CHART_COLORS[index % CHART_COLORS.length]
                    return {
                        type: 'line',
                        name: simulation.name,
                        showSymbol: false,
                        // hovering the line itself, not only its points, highlights the simulation
                        triggerLineEvent: true,
                        itemStyle: { color },
                        lineStyle: { color, width: 2, type: simulation.dashed ? [6, 4] : 'solid' },
                        emphasis: { focus: 'series', lineStyle: { width: 3 } },
                        blur: { lineStyle: { opacity: 0.2 } },
                        // apogee (or maximum velocity), the value compared in the table
                        markPoint: {
                            symbol: 'circle',
                            symbolSize: 8,
                            itemStyle: { color },
                            label: { position: 'top', color, formatter: ({ value }) => `${formatNumber(value, 0)} ${unit}` },
                            data: [{ type: 'max' }]
                        },
                        data: simulation.trajectory.map(point => [point.time, point[this.field]])
                    }
                })
            })
            this.chart.on('mouseover', params => {
                if (params.seriesIndex != null) {
                    this.$emit('hover', params.seriesIndex)
                }
            })
            this.chart.on('mouseout', () => this.$emit('hover', null))
            this.chart.on('globalout', () => this.$emit('hover', null))
            this.applyHighlight()
        },
        // the simulation hovered in the table stands out, the others fade
        applyHighlight() {
            if (!this.chart) {
                return
            }
            this.chart.dispatchAction({ type: 'downplay' })
            if (this.highlighted != null && this.highlighted < this.simulations.length) {
                this.chart.dispatchAction({ type: 'highlight', seriesIndex: this.highlighted })
            }
        },
        // one row per time of any simulation, one column per simulation
        toCsv(unit) {
            const times = [...new Set(this.simulations.flatMap(simulation => simulation.trajectory.map(point => point.time)))]
                .sort((a, b) => a - b)
            const values = this.simulations.map(simulation => new Map(simulation.trajectory.map(point => [point.time, point[this.field]])))
            const columns = [
                { title: this.$t('rocket.chart.time'), value: time => time },
                ...this.simulations.map((simulation, index) => ({ title: `${simulation.name} (${unit})`, value: time => values[index].get(time) }))
            ]
            return toCsv(columns, times)
        }
    }
}
</script>

<style scoped>
.rocket-comparison-chart {
    width: 100%;
    height: 400px;
    padding: 0 8px 8px;
    box-sizing: border-box;
}
</style>
