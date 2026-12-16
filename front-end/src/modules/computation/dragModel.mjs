// Traînée de la fusée en fonction du nombre de Mach : portage de DragModel et NoseConeWaveDrag du back-end Java
// (branche master, back-end/src/main/java/com/rocketmotordesign/rocket/service/).
//
// Le Cx saisi est celui d'OpenRocket à basse vitesse, jusqu'à Mach 0,3. Au-delà, on ajoute la variation de chaque
// composante par rapport à Mach 0,3, comme OpenRocket (documentation technique de S. Niskanen, 2009, section 3.4,
// et OpenRocket 23.09) :
// - traînée d'onde de l'ogive, relevée dans OpenRocket par forme et finesse (NOSE_CONE_WAVE_DRAG) ;
// - traînée de culot, qui monte près de Mach 1 puis baisse en supersonique ;
// - traînée de pression des ailerons quand leur épaisseur est connue (bord d'attaque et bord de fuite, selon le
//   profil) ;
// - frottement, qui baisse avec le Mach (compressibilité d'une surface rugueuse). Le frottement à Mach 0,3 est le
//   Cx saisi moins les traînées de pression et de culot calculées à Mach 0,3.
// Sans épaisseur d'ailerons, leur traînée d'onde manque : le Cx ne descend alors jamais sous le Cx saisi.

export const REFERENCE_MACH = 0.3
const FRICTION_SUBSONIC_LIMIT_MACH = 0.9
const FRICTION_SUPERSONIC_LIMIT_MACH = 1.1

export const FIN_CROSS_SECTIONS = ['SQUARE', 'ROUNDED', 'AIRFOIL']

// Traînée d'onde de l'ogive rapportée à la section du tube, calculée par OpenRocket 23.09 (analyse par composant à
// incidence nulle, ogive tangente et parabole de paramètre 1), par finesse (longueur / diamètre) et Mach.
// Interpolation linéaire, bornée hors de la table (finesse 1 à 10, Mach 0,3 à 4).
const MACHS = [0.30, 0.40, 0.50, 0.60, 0.70, 0.80, 0.85, 0.90, 0.95, 0.98, 1.00, 1.02, 1.05, 1.10, 1.15, 1.20, 1.30, 1.40, 1.50, 1.70, 2.00, 2.50, 3.00, 4.00]
const FINENESS_RATIOS = [1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0]
const NOSE_CONE_WAVE_DRAG = {
    CONICAL: [
        [0.1612, 0.1644, 0.1721, 0.1878, 0.2162, 0.2636, 0.2966, 0.3374, 0.3872, 0.4232, 0.4472, 0.4735, 0.5136, 0.5787, 0.6354, 0.6777, 0.6892, 0.6482, 0.6200, 0.5827, 0.5491, 0.5176, 0.4991, 0.4780],
        [0.0803, 0.0815, 0.0852, 0.0943, 0.1133, 0.1493, 0.1767, 0.2124, 0.2582, 0.2930, 0.3162, 0.3422, 0.3732, 0.4084, 0.4241, 0.4257, 0.4003, 0.3714, 0.3514, 0.3250, 0.3013, 0.2790, 0.2659, 0.2510],
        [0.0471, 0.0475, 0.0489, 0.0534, 0.0650, 0.0909, 0.1128, 0.1435, 0.1857, 0.2198, 0.2425, 0.2687, 0.2967, 0.3207, 0.3210, 0.3073, 0.2695, 0.2473, 0.2320, 0.2117, 0.1935, 0.1765, 0.1664, 0.1550],
        [0.0216, 0.0216, 0.0218, 0.0228, 0.0267, 0.0392, 0.0527, 0.0748, 0.1099, 0.1426, 0.1644, 0.1912, 0.2174, 0.2343, 0.2241, 0.2002, 0.1557, 0.1407, 0.1303, 0.1165, 0.1042, 0.0926, 0.0858, 0.0781],
        [0.0123, 0.0123, 0.0123, 0.0125, 0.0138, 0.0197, 0.0278, 0.0433, 0.0722, 0.1033, 0.1240, 0.1512, 0.1772, 0.1922, 0.1791, 0.1524, 0.1070, 0.0956, 0.0878, 0.0774, 0.0681, 0.0594, 0.0542, 0.0484],
        [0.0079, 0.0079, 0.0079, 0.0080, 0.0084, 0.0111, 0.0159, 0.0268, 0.0503, 0.0798, 0.0995, 0.1270, 0.1531, 0.1675, 0.1534, 0.1258, 0.0807, 0.0716, 0.0653, 0.0570, 0.0495, 0.0425, 0.0384, 0.0337],
        [0.0055, 0.0055, 0.0055, 0.0055, 0.0056, 0.0070, 0.0098, 0.0173, 0.0365, 0.0644, 0.0830, 0.1108, 0.1370, 0.1513, 0.1369, 0.1090, 0.0645, 0.0569, 0.0516, 0.0447, 0.0385, 0.0326, 0.0292, 0.0253],
        [0.0031, 0.0031, 0.0031, 0.0031, 0.0031, 0.0034, 0.0044, 0.0080, 0.0208, 0.0457, 0.0624, 0.0904, 0.1169, 0.1314, 0.1170, 0.0891, 0.0457, 0.0400, 0.0361, 0.0309, 0.0262, 0.0218, 0.0192, 0.0163],
        [0.0020, 0.0020, 0.0020, 0.0020, 0.0020, 0.0021, 0.0024, 0.0042, 0.0126, 0.0350, 0.0499, 0.0781, 0.1048, 0.1196, 0.1054, 0.0777, 0.0353, 0.0307, 0.0276, 0.0234, 0.0197, 0.0161, 0.0141, 0.0117]
    ],
    OGIVE: [
        [0.0040, 0.0040, 0.0040, 0.0040, 0.0040, 0.0040, 0.0040, 0.0040, 0.0040, 0.0040, 0.0040, 0.0330, 0.0608, 0.0776, 0.0655, 0.0400, 0.0024, 0.0021, 0.0018, 0.0015, 0.0012, 0.0009, 0.0007, 0.0006],
        [0.0030, 0.0030, 0.0030, 0.0030, 0.0030, 0.0030, 0.0030, 0.0030, 0.0030, 0.0030, 0.0030, 0.0320, 0.0599, 0.0767, 0.0647, 0.0393, 0.0018, 0.0015, 0.0014, 0.0011, 0.0009, 0.0007, 0.0005, 0.0004],
        [0.0024, 0.0024, 0.0024, 0.0024, 0.0024, 0.0024, 0.0024, 0.0024, 0.0024, 0.0024, 0.0024, 0.0313, 0.0593, 0.0762, 0.0641, 0.0388, 0.0014, 0.0012, 0.0011, 0.0009, 0.0007, 0.0005, 0.0004, 0.0003],
        [0.0016, 0.0016, 0.0016, 0.0016, 0.0016, 0.0016, 0.0016, 0.0016, 0.0016, 0.0016, 0.0016, 0.0306, 0.0586, 0.0755, 0.0635, 0.0382, 0.0010, 0.0008, 0.0007, 0.0006, 0.0005, 0.0004, 0.0003, 0.0002],
        [0.0012, 0.0012, 0.0012, 0.0012, 0.0012, 0.0012, 0.0012, 0.0012, 0.0012, 0.0012, 0.0012, 0.0302, 0.0582, 0.0752, 0.0632, 0.0379, 0.0007, 0.0006, 0.0006, 0.0005, 0.0004, 0.0003, 0.0002, 0.0002],
        [0.0010, 0.0010, 0.0010, 0.0010, 0.0010, 0.0010, 0.0010, 0.0010, 0.0010, 0.0010, 0.0010, 0.0300, 0.0580, 0.0750, 0.0630, 0.0378, 0.0006, 0.0005, 0.0004, 0.0004, 0.0003, 0.0002, 0.0002, 0.0001],
        [0.0008, 0.0008, 0.0008, 0.0008, 0.0008, 0.0008, 0.0008, 0.0008, 0.0008, 0.0008, 0.0008, 0.0298, 0.0578, 0.0748, 0.0629, 0.0376, 0.0005, 0.0004, 0.0004, 0.0003, 0.0002, 0.0002, 0.0001, 0.0001],
        [0.0006, 0.0006, 0.0006, 0.0006, 0.0006, 0.0006, 0.0006, 0.0006, 0.0006, 0.0006, 0.0006, 0.0296, 0.0576, 0.0746, 0.0627, 0.0375, 0.0004, 0.0003, 0.0003, 0.0002, 0.0002, 0.0001, 0.0001, 0.0001],
        [0.0005, 0.0005, 0.0005, 0.0005, 0.0005, 0.0005, 0.0005, 0.0005, 0.0005, 0.0005, 0.0005, 0.0295, 0.0575, 0.0745, 0.0626, 0.0374, 0.0003, 0.0003, 0.0002, 0.0002, 0.0001, 0.0001, 0.0001, 0.0001]
    ],
    PARABOLIC: [
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.1471, 0.2113, 0.2550, 0.3205, 0.3530, 0.3649, 0.3768, 0.3782, 0.3796, 0.3807, 0.3831, 0.3831, 0.3831, 0.3831, 0.3831],
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0782, 0.1246, 0.1606, 0.2144, 0.2418, 0.2509, 0.2600, 0.2585, 0.2570, 0.2563, 0.2548, 0.2548, 0.2548, 0.2548, 0.2548],
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0468, 0.0810, 0.1104, 0.1544, 0.1775, 0.1848, 0.1920, 0.1894, 0.1868, 0.1854, 0.1827, 0.1827, 0.1827, 0.1827, 0.1827],
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0210, 0.0410, 0.0614, 0.0920, 0.1090, 0.1140, 0.1190, 0.1160, 0.1130, 0.1113, 0.1080, 0.1080, 0.1080, 0.1080, 0.1080],
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0113, 0.0242, 0.0391, 0.0616, 0.0747, 0.0784, 0.0821, 0.0793, 0.0765, 0.0750, 0.0718, 0.0718, 0.0718, 0.0718, 0.0718],
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0069, 0.0157, 0.0272, 0.0443, 0.0548, 0.0577, 0.0606, 0.0581, 0.0556, 0.0542, 0.0515, 0.0515, 0.0515, 0.0515, 0.0515],
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0045, 0.0109, 0.0200, 0.0336, 0.0422, 0.0446, 0.0469, 0.0447, 0.0425, 0.0413, 0.0389, 0.0389, 0.0389, 0.0389, 0.0389],
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0023, 0.0060, 0.0122, 0.0214, 0.0276, 0.0292, 0.0309, 0.0291, 0.0274, 0.0264, 0.0246, 0.0246, 0.0246, 0.0246, 0.0246],
        [0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0013, 0.0037, 0.0082, 0.0149, 0.0196, 0.0209, 0.0221, 0.0207, 0.0193, 0.0185, 0.0170, 0.0170, 0.0170, 0.0170, 0.0170]
    ]
}

function gridPosition(grid, value) {
    const clamped = Math.min(Math.max(value, grid[0]), grid[grid.length - 1])
    let index = 0
    while (index < grid.length - 2 && clamped > grid[index + 1]) {
        index++
    }
    return { index, ratio: (clamped - grid[index]) / (grid[index + 1] - grid[index]) }
}

function interpolate(values, position) {
    return values[position.index] + (values[position.index + 1] - values[position.index]) * position.ratio
}

export function noseConeWaveDrag(shape, finenessRatio, mach) {
    const table = NOSE_CONE_WAVE_DRAG[shape]
    const fineness = gridPosition(FINENESS_RATIOS, finenessRatio)
    const machPosition = gridPosition(MACHS, mach)
    const lower = interpolate(table[fineness.index], machPosition)
    const upper = interpolate(table[fineness.index + 1], machPosition)
    return lower + (upper - lower) * fineness.ratio
}

// Correction de compressibilité du frottement d'une surface rugueuse (Niskanen 3.4.1), interpolée entre Mach 0,9 et
// 1,1 comme OpenRocket.
function frictionFactor(mach) {
    if (mach <= FRICTION_SUBSONIC_LIMIT_MACH) {
        return 1 - 0.1 * mach * mach
    }
    if (mach >= FRICTION_SUPERSONIC_LIMIT_MACH) {
        return 1 / (1 + 0.18 * mach * mach)
    }
    const subsonic = frictionFactor(FRICTION_SUBSONIC_LIMIT_MACH)
    const supersonic = frictionFactor(FRICTION_SUPERSONIC_LIMIT_MACH)
    const ratio = (mach - FRICTION_SUBSONIC_LIMIT_MACH) / (FRICTION_SUPERSONIC_LIMIT_MACH - FRICTION_SUBSONIC_LIMIT_MACH)
    return subsonic + (supersonic - subsonic) * ratio
}

// Traînée de culot d'un arrière plat, rapportée à la surface du culot (Niskanen 3.4.4).
function baseDrag(mach) {
    return mach < 1 ? 0.12 + 0.13 * mach * mach : 0.25 / mach
}

// Pression d'arrêt rapportée à la pression dynamique (Niskanen 3.4.3).
function stagnationPressureRatio(mach) {
    if (mach <= 1) {
        return 1 + mach * mach / 4 + Math.pow(mach, 4) / 40
    }
    return 1.84 - 0.76 / Math.pow(mach, 2) + 0.166 / Math.pow(mach, 4) + 0.035 / Math.pow(mach, 6)
}

// Traînée de pression d'un bord d'attaque arrondi, perpendiculaire à l'écoulement (Niskanen 3.4.3).
function roundedLeadingEdgeDrag(mach) {
    if (mach < 0.9) {
        return Math.pow(1 - mach * mach, -0.417) - 1
    }
    if (mach < 1) {
        return 1 - 1.785 * (mach - 0.9)
    }
    return 1.214 - 0.502 / Math.pow(mach, 2) + 0.1095 / Math.pow(mach, 4)
}

// Traînée de pression des ailerons (Niskanen 3.4.3) : bord d'attaque réduit par la flèche, et culot du bord de fuite,
// rapportés à la surface frontale des ailerons (épaisseur × envergure).
function finsPressureDragFunction(fins, diameter) {
    const referenceArea = Math.PI * diameter * diameter / 4
    const frontalAreaRatio = fins.count * fins.thickness * fins.span / referenceArea
    const cosSquaredSweep = Math.pow(Math.cos(Math.atan2(fins.sweepLength, fins.span)), 2)
    const crossSection = fins.crossSection || 'SQUARE'
    const leadingEdgeDrag = mach => crossSection === 'SQUARE' ? 0.85 * stagnationPressureRatio(mach) : roundedLeadingEdgeDrag(mach)
    const trailingEdgeDrag = mach => {
        switch (crossSection) {
            case 'ROUNDED': return baseDrag(mach) / 2
            case 'AIRFOIL': return 0
            default: return baseDrag(mach)
        }
    }
    return mach => frontalAreaRatio * (leadingEdgeDrag(mach) * cosSquaredSweep + trailingEdgeDrag(mach))
}

/**
 * Cx qui ne dépend pas du Mach.
 * @return {(mach: number) => number}
 */
export function constantDrag(dragCoefficient) {
    return () => dragCoefficient
}

/**
 * Cx en fonction du Mach.
 * @param {number} enteredDragCoefficient Cx jusqu'à Mach 0,3
 * @param {{shape: string, length: number}} noseCone ogive, longueur en mm
 * @param {number} diameter diamètre du tube en mm
 * @param {Object|null} fins ailerons en mm ; leur traînée n'est ajoutée que si leur épaisseur (thickness) est connue
 * @return {(mach: number) => number}
 */
export function dragWithMachEffects(enteredDragCoefficient, noseCone, diameter, fins) {
    const finenessRatio = noseCone.length / diameter
    const finsPressureDrag = fins && fins.thickness !== null && fins.thickness !== undefined
        ? finsPressureDragFunction(fins, diameter)
        : null
    const pressureAndBaseDrag = mach => noseConeWaveDrag(noseCone.shape, finenessRatio, mach)
        + baseDrag(mach)
        + (finsPressureDrag ? finsPressureDrag(mach) : 0)
    const pressureAndBaseDragAtReferenceMach = pressureAndBaseDrag(REFERENCE_MACH)
    const referenceFriction = Math.max(enteredDragCoefficient - pressureAndBaseDragAtReferenceMach, 0)
    const referenceFrictionFactor = frictionFactor(REFERENCE_MACH)

    return mach => {
        if (mach <= REFERENCE_MACH) {
            return enteredDragCoefficient
        }
        const variation = pressureAndBaseDrag(mach) - pressureAndBaseDragAtReferenceMach
            + referenceFriction * (frictionFactor(mach) / referenceFrictionFactor - 1)
        if (!finsPressureDrag) {
            return enteredDragCoefficient + Math.max(variation, 0)
        }
        return Math.max(enteredDragCoefficient + variation, 0)
    }
}
