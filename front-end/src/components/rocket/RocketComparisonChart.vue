<template>
    <div class="rocket-comparison-chart" id="rocket-comparison-chart" ref="chartContainer"></div>
</template>

<script>
import * as am4core from '@amcharts/amcharts4/core'
import * as am4charts from '@amcharts/amcharts4/charts'
import am4langFr from '@amcharts/amcharts4/lang/fr_FR'
import am4langIt from '@amcharts/amcharts4/lang/it_IT'
import am4langEs from '@amcharts/amcharts4/lang/es_ES'

const CHART_LOCALES = { fr: am4langFr, it: am4langIt, es: am4langEs }
const UNITS = { altitude: 'm', velocity: 'm/s' }

// Altitude or velocity of several simulated flights on the same chart, one series per simulation
export default {
    name: 'rocket-comparison-chart',
    props: {
        // [{ name, trajectory: [{ time, altitude, velocity }], dashed }]
        simulations: { type: Array, required: true },
        field: { type: String, default: 'altitude' }
    },
    mounted() {
        this.buildChart()
    },
    beforeUnmount() {
        this.chart?.dispose()
    },
    methods: {
        buildChart() {
            // this.chart is not reactive on purpose: amCharts objects must not be proxied by Vue
            this.chart?.dispose()
            const chart = am4core.create(this.$refs.chartContainer, am4charts.XYChart)
            this.chart = chart
            if (CHART_LOCALES[this.$i18n.locale]) {
                chart.language.locale = CHART_LOCALES[this.$i18n.locale]
            }
            chart.numberFormatter.numberFormat = '#.#'
            chart.paddingLeft = 16
            chart.paddingRight = 16
            chart.paddingBottom = 12
            chart.exporting.menu = new am4core.ExportMenu()
            chart.exporting.filePrefix = 'METEOR-comparison'

            const timeAxis = chart.xAxes.push(new am4charts.ValueAxis())
            timeAxis.title.text = this.$t('rocket.chart.time')
            const valueAxis = chart.yAxes.push(new am4charts.ValueAxis())
            const unit = UNITS[this.field]
            valueAxis.title.text = `${this.$t(`rocket.chart.${this.field}`)} (${unit})`

            for (const simulation of this.simulations) {
                const series = chart.series.push(new am4charts.LineSeries())
                series.data = simulation.trajectory
                series.dataFields.valueX = 'time'
                series.dataFields.valueY = this.field
                series.name = simulation.name
                series.strokeWidth = 2
                if (simulation.dashed) {
                    series.strokeDasharray = '6,4'
                }
                series.tooltipText = `{name}: [bold]{valueY}[/] ${unit}`
            }

            chart.cursor = new am4charts.XYCursor()
            chart.legend = new am4charts.Legend()
        }
    },
    watch: {
        simulations() {
            this.buildChart()
        },
        field() {
            this.buildChart()
        },
        '$i18n.locale'() {
            this.buildChart()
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
