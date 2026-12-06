<template>
    <div class="rocket-flight-chart" id="rocket-flight-chart" ref="chartContainer"></div>
</template>

<script>
import * as am4core from '@amcharts/amcharts4/core'
import * as am4charts from '@amcharts/amcharts4/charts'
import am4langFr from '@amcharts/amcharts4/lang/fr_FR'
import am4langIt from '@amcharts/amcharts4/lang/it_IT'
import am4langEs from '@amcharts/amcharts4/lang/es_ES'

const CHART_LOCALES = { fr: am4langFr, it: am4langIt, es: am4langEs }

// Altitude and velocity of the simulated flight
export default {
    name: 'rocket-flight-chart',
    props: {
        trajectory: { type: Array, required: true }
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
            // keeps the axis titles and labels away from the borders of the card
            chart.paddingLeft = 16
            chart.paddingRight = 16
            chart.paddingBottom = 12
            chart.exporting.menu = new am4core.ExportMenu()
            chart.exporting.filePrefix = 'METEOR-flight'
            chart.colors.step = 2

            const timeAxis = chart.xAxes.push(new am4charts.ValueAxis())
            timeAxis.title.text = this.$t('rocket.chart.time')

            this.createSeries(chart, 'altitude', this.$t('rocket.chart.altitude'), 'm', false)
            this.createSeries(chart, 'velocity', this.$t('rocket.chart.velocity'), 'm/s', true)

            chart.cursor = new am4charts.XYCursor()
            chart.legend = new am4charts.Legend()
            chart.data = this.trajectory
        },
        createSeries(chart, field, name, unit, opposite) {
            const valueAxis = chart.yAxes.push(new am4charts.ValueAxis())
            const series = chart.series.push(new am4charts.LineSeries())
            series.dataFields.valueY = field
            series.dataFields.valueX = 'time'
            series.yAxis = valueAxis
            series.name = name
            series.strokeWidth = 2
            series.tooltipText = `{name}: [bold]{valueY}[/] ${unit}`
            valueAxis.title.text = `${name} (${unit})`
            valueAxis.renderer.opposite = opposite
            valueAxis.renderer.line.strokeOpacity = 1
            valueAxis.renderer.line.stroke = series.stroke
            valueAxis.renderer.labels.template.fill = series.stroke
            valueAxis.renderer.grid.template.disabled = opposite
        }
    },
    watch: {
        trajectory() {
            this.buildChart()
        },
        '$i18n.locale'() {
            this.buildChart()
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
