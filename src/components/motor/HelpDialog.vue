<template>
    <v-dialog v-model="dialog" fullscreen :scrim="false" transition="dialog-bottom-transition">
        <v-card>
            <v-card-title class="dialog-title">
                <v-row no-gutters>
                    <p>{{ $t('help.title') }}</p>
                    <v-spacer></v-spacer>
                    <v-btn icon="mdi-close" @click="dialog = false"  variant="text" id="btnCloseHelp" density="compact">
                    </v-btn>
                </v-row>
            </v-card-title>
            <v-card-text>
                <v-container grid-list-md>
                    <v-card class="mb-5">
                        <v-toolbar>
                            <v-toolbar-title>
                                {{ $t('help.contents') }}
                            </v-toolbar-title>
                        </v-toolbar>
                        <v-card-text>
                            <v-col>
                                <v-list variant="flat" density="compact">
                                    <v-list-item @click="showElement('hollow')" class="text-primary">
                                        {{ $t('help.sections.hollow') }}
                                    </v-list-item>
                                    <v-list-item @click="showElement('rasp')" class="text-primary">
                                        {{ $t('help.sections.rasp') }}
                                    </v-list-item>
                                    <v-list-item @click="showElement('finocyl')" class="text-primary">
                                        {{ $t('help.sections.finocyl') }}
                                    </v-list-item>
                                    <v-list-item @click="showElement('star')" class="text-primary">
                                        {{ $t('help.sections.star') }}
                                    </v-list-item>
                                    <v-list-item @click="showElement('moonburner')" class="text-primary">
                                        {{ $t('help.sections.moonburner') }}
                                    </v-list-item>
                                    <v-list-item @click="showElement('rodTube')" class="text-primary">
                                        {{ $t('help.sections.rodTube') }}
                                    </v-list-item>
                                    <v-list-item @click="showElement('cSlot')" class="text-primary">
                                        {{ $t('help.sections.cSlot') }}
                                    </v-list-item>
                                    <v-list-item @click="showElement('endburner')" class="text-primary">
                                        {{ $t('help.sections.endburner') }}
                                    </v-list-item>
                                </v-list>
                            </v-col>
                        </v-card-text>
                    </v-card>
                <v-row>
                    <v-col lg="6" md="6">
                        <v-card>
                            <v-toolbar>
                                <v-toolbar-title id="hollow">
                                    {{ $t('help.sections.hollow') }}
                                </v-toolbar-title>
                            </v-toolbar>
                            <v-card-text>
                                <v-layout column>
                                    <v-layout>
                                        <v-col>
                                            <v-img :src="motorImage" max-width="450px"></v-img>
                                        </v-col>
                                        <v-col>
                                            <v-img :src="grainImage" max-width="220px"></v-img>
                                        </v-col>
                                    </v-layout>
                                    <v-layout>
                                        <v-col>
                                            <h4>{{ $t('help.outerSurface') }}</h4>
                                            <v-col>
                                                <v-img :src="outerSurfaceImage" max-width="220px"></v-img>
                                            </v-col>
                                        </v-col>
                                        <v-col>
                                            <h4>{{ $t('help.endSurface') }}</h4>
                                            <v-col>
                                                <v-img :src="endSurfaceImage" max-width="220px"></v-img>
                                            </v-col>
                                        </v-col>
                                        <v-col>
                                            <h4>{{ $t('help.coreSurface') }}</h4>
                                            <v-col>
                                                <v-img :src="coreSurfaceImage" max-width="220px"></v-img>
                                            </v-col>
                                        </v-col>
                                    </v-layout>
                                </v-layout>
                                <v-divider inset></v-divider>
                                <br>
                                <p>
                                    {{ $t('help.surfaces') }}
                                </p>
                            </v-card-text>
                        </v-card>
                    </v-col>
                    <v-col>
                        <v-card>
                            <v-toolbar>
                                <v-toolbar-title id="rasp">
                                    {{ $t('help.sections.rasp') }}
                                </v-toolbar-title>
                            </v-toolbar>
                            <v-card-text>
                                <v-col>
                                    <p v-html="$t('help.raspIntro')"></p>
                                    <p>
                                        {{ $t('help.raspImport') }} <a href="http://wiki.openrocket.info/FAQ#How_do_I_add_motors_to_the_database.3F" target="_blank">http://wiki.openrocket.info/FAQ#How_do_I_add_motors_to_the_database.3F</a>
                                    </p>
                                    <p>
                                        {{ $t('help.raspFormat') }} <a href="http://www.thrustcurve.org/raspformat.shtml" target="_blank">http://www.thrustcurve.org/raspformat.shtml</a>
                                    </p>
                                </v-col>
                            </v-card-text>
                        </v-card>
                    </v-col>
                    <v-col lg="6" md="6">
                        <v-card>
                            <v-toolbar>
                                <v-toolbar-title id="finocyl">
                                    {{ $t('help.sections.finocyl') }}
                                </v-toolbar-title>
                            </v-toolbar>
                            <v-card-text>
                                <v-col>
                                    <v-col>
                                        <v-img :src="urlFinocylHelp" class="help-image"></v-img>
                                    </v-col>
                                    <v-col>
                                        <v-img :src="motorImage" max-width="450px"></v-img>
                                    </v-col>
                                </v-col>
                                <v-divider inset></v-divider>
                                <br>
                                <p>
                                    {{ $t('help.surfaces') }}
                                </p>
                            </v-card-text>
                        </v-card>
                    </v-col>
                    <v-col  lg="6" md="6">
                        <v-card>
                            <v-toolbar>
                                <v-toolbar-title id="star">
                                    {{ $t('help.sections.star') }}
                                </v-toolbar-title>
                            </v-toolbar>
                            <v-card-text>
                                <v-col>
                                    <v-col>
                                        <v-img :src="starHelpImage" class="help-image"></v-img>
                                    </v-col>
                                    <v-col>
                                        <v-img :src="motorImage" max-width="450px"></v-img>
                                    </v-col>
                                </v-col>
                                <v-divider inset></v-divider>
                                <br>
                                <p>
                                    {{ $t('help.surfaces') }}
                                </p>
                            </v-card-text>
                        </v-card>
                    </v-col>
                    <v-col  lg="6" md="6">
                        <v-card>
                            <v-toolbar>
                                <v-toolbar-title id="moonburner">
                                    {{ $t('help.sections.moonburner') }}
                                </v-toolbar-title>
                            </v-toolbar>
                            <v-card-text>
                                <v-col>
                                    <v-col>
                                        <img :src="moonburnerImage" class="help-image-large"/>
                                    </v-col>
                                    <v-col>
                                        <v-img :src="motorImage" max-width="450px"></v-img>
                                    </v-col>
                                </v-col>
                                <v-divider inset></v-divider>
                                <br>
                                <p>
                                    {{ $t('help.surfaces') }}
                                </p>
                            </v-card-text>
                        </v-card>
                    </v-col>
                    <v-col  lg="6" md="6">
                        <v-card>
                            <v-toolbar>
                                <v-toolbar-title id="rodTube">
                                    {{ $t('help.sections.rodTube') }}
                                </v-toolbar-title>
                            </v-toolbar>
                            <v-card-text>
                                <v-col>
                                    <v-col>
                                        <v-img :src="rodTubeImage" class="help-image"></v-img>
                                    </v-col>
                                    <v-col>
                                        <v-img :src="motorImage" max-width="450px"></v-img>
                                    </v-col>
                                </v-col>
                                <v-divider inset></v-divider>
                                <br>
                                <p>
                                    {{ $t('help.surfaces') }}
                                </p>
                            </v-card-text>
                        </v-card>
                    </v-col>
                    <v-col  lg="6" md="6">
                        <v-card>
                            <v-toolbar>
                                <v-toolbar-title id="cSlot">
                                    {{ $t('help.sections.cSlot') }}
                                </v-toolbar-title>
                            </v-toolbar>
                            <v-card-text>
                                <v-col>
                                    <v-col>
                                        <v-img :src="cslotNoCoreImage" class="help-image"></v-img>
                                    </v-col>
                                    <v-col>
                                        <v-img :src="cslotImage" class="help-image"></v-img>
                                    </v-col>
                                    <v-col>
                                        <v-img :src="motorImage" max-width="450px"></v-img>
                                    </v-col>
                                </v-col>
                                <v-divider inset></v-divider>
                                <br>
                                <p>
                                    {{ $t('help.surfaces') }}
                                </p>
                            </v-card-text>
                        </v-card>
                    </v-col>
                    <v-col  lg="6" md="6">
                        <v-card>
                            <v-toolbar>
                                <v-toolbar-title id="endburner">
                                    {{ $t('help.sections.endburner') }}
                                </v-toolbar-title>
                            </v-toolbar>
                            <v-card-text>
                                <v-col>
                                    <v-col>
                                        <v-img :src="endBurnerhelpImage" class="help-image"></v-img>
                                    </v-col>
                                </v-col>
                            </v-card-text>
                        </v-card>
                    </v-col>
                </v-row>
                </v-container>
            </v-card-text>
        </v-card>
    </v-dialog>
</template>

<script>
import finocylHelp from '@/assets/help/finocyl-help.svg'
import starHelp from '@/assets/help/star-help.svg'
import moonburner from '@/assets/help/moon-burner.png'
import rodTube from '@/assets/help/rod-tube.png'
import cslotNoCore from '@/assets/help/c-slot_no-core.png'
import cslot from '@/assets/help/c-slot.png'
import motor from '@/assets/help/motor.png'
import grain from '@/assets/help/grain.png'
import outerSurface from '@/assets/help/outer_surface.png'
import endSurface from '@/assets/help/end_surface.png'
import coreSurface from '@/assets/help/core_surface.png'
import endBurnerhelp from '@/assets/help/end-burner-help.png'
import { scrollToElement } from '@/modules/utils.mjs'
export default {
    name: 'HelpDialog',
    data() {
        return {
            dialog: false,
            urlFinocylHelp: finocylHelp,
            starHelpImage: starHelp,
            moonburnerImage: moonburner,
            rodTubeImage: rodTube,
            cslotNoCoreImage: cslotNoCore,
            cslotImage: cslot,
            motorImage: motor,
            grainImage: grain,
            outerSurfaceImage: outerSurface,
            endSurfaceImage: endSurface,
            coreSurfaceImage: coreSurface,
            endBurnerhelpImage: endBurnerhelp
        }
    },
    methods: {
        show(showHelp = true) {
            this.dialog = showHelp
        },
        showElement(elementId) {
            scrollToElement(elementId)
        }
    }
}
</script>

<style scoped>
.help-image-large {
    max-width: 300px
}

.help-image {
    max-width: 450px
}
</style>
