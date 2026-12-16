package com.rocketmotordesign.rocket.request;

/**
 * Fin cross section, as in OpenRocket: it sets the leading edge pressure drag and the trailing edge base drag.
 */
public enum FinCrossSection {
    /** flat plate with square edges */
    SQUARE,
    /** rounded leading and trailing edges */
    ROUNDED,
    /** airfoil: rounded leading edge, sharp trailing edge */
    AIRFOIL
}
