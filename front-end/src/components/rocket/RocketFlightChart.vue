<template>
    <div id="rocket-flight-chart" ref="chartContainer" class="rocket-flight-chart" />
</template>

<script>
import { axisTooltip, CHART_COLORS, chartToolbox, createChart, disposeChart, formatNumber, toCsv } from '@/modules/charts.mjs'

// curves of the flight: altitude on the left axis, velocity on the right one
const CURVES = [
    { field: 'altitude', unit: 'm' },
    { field: 'velocity', unit: 'm/s' }
]

// Altitude and velocity of the simulated flight
export default {
    name: 'RocketFlightChart',
    props: {
        trajectory: { type: Array, required: true }
    },
    watch: {
        trajectory() {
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
            const names = CURVES.map(curve => this.$t(`rocket.chart.${curve.field}`))
            this.chart.setOption({
                color: CHART_COLORS,
                animation: false,
                legend: { bottom: 0 },
                toolbox: chartToolbox({ t: (...args) => this.$t(...args), fileName: 'METEOR-flight', csv: () => this.toCsv(names) }),
                tooltip: axisTooltip({ units: CURVES.map(curve => curve.unit), decimals: 1 }),
                grid: { left: 70, right: 70, top: 50, bottom: 70 },
                xAxis: {
                    type: 'value',
                    name: this.$t('rocket.chart.time'),
                    nameLocation: 'middle',
                    nameGap: 28,
                    min: 'dataMin',
                    max: 'dataMax',
                    axisLabel: { formatter: value => formatNumber(value, 1) }
                },
                yAxis: CURVES.map((curve, index) => ({
                    type: 'value',
                    name: `${names[index]} (${curve.unit})`,
                    nameLocation: 'middle',
                    nameGap: 50,
                    position: index === 0 ? 'left' : 'right',
                    splitLine: { show: index === 0 },
                    axisLine: { show: true, lineStyle: { color: CHART_COLORS[index] } },
                    axisLabel: { color: CHART_COLORS[index], formatter: value => formatNumber(value, 1) }
                })),
                series: CURVES.map((curve, index) => ({
                    type: 'line',
                    name: names[index],
                    yAxisIndex: index,
                    showSymbol: false,
                    lineStyle: { width: 2 },
                    data: this.trajectory.map(point => [point.time, point[curve.field]])
                }))
            })
        },
        toCsv(names) {
            const columns = [
                { title: this.$t('rocket.chart.time'), value: point => point.time },
                ...CURVES.map((curve, index) => ({ title: `${names[index]} (${curve.unit})`, value: point => point[curve.field] }))
            ]
            return toCsv(columns, this.trajectory)
        }
    }
}
</script>

<style scoped>
.rocket-flight-chart {
    width: 100%;
    height: 400px;
    padding: 0 8px 8px;
    box-sizing: border-box;
}
</style>
