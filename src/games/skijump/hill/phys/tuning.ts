/**
 * Tuning profiles (ADR-0007): coefficient tables and behavior parameters per mode.
 * All numbers [seed] per docs/physics.md §2 unless noted, calibrated by the
 * Milestone-3 headless sweeps (`pnpm --filter @esj/headless ...` CLI).
 */

export interface AeroTable {
  /** Ascending angles of attack (deg). */
  alphaDeg: number[];
  /** Lift areas S_L (m²) at closed skis. */
  liftArea: number[];
  /** Drag areas S_D (m²) at closed skis. */
  dragArea: number[];
  /** Multipliers at full V-open configuration. */
  vOpenLiftMult: number;
  vOpenDragMult: number;
  /**
   * Ground effect ([~] Seo et al. via Funato 2026 review: maintaining the V
   * close to the hill increases lift): extra lift fraction near the surface,
   * decaying exponentially with the gap.
   */
  groundEffectGain: number;
  groundEffectScaleHeightM: number;
}

export interface StabilityParams {
  /** Comfort band center / half-width for α (deg). `comfortCenterDeg` is the
   * band center once the style has rotated up to its landing attitude. */
  comfortCenterDeg: number;
  comfortHalfWidthDeg: number;
  /**
   * Band center at the takeoff table (deg). Real jumpers start the flight
   * style flatter and rotate the ski line up through the flight (takeoff
   * α ≈ 20–25° rising toward the measured landing α ≈ 40° [~], Funato &
   * Sakurai 2026 review). The band center rises linearly with along-hill
   * progress from the table edge to the hill-size point and holds there, so
   * holding one fixed attitude falls behind it — flying the line means
   * rotating up with the band, on every hill size. Equal to
   * `comfortCenterDeg` for a static (forgiving) band.
   */
  bandStartCenterDeg: number;
  /**
   * Style-corridor efficiency (M16): outside the band the posture stops being
   * aerodynamically productive — too vertical the skis stand up in the wind
   * (extra drag per 10° above the band), too flat the style leaks lift (lift
   * loss per 10° below). Inside the corridor no penalty applies, so the
   * corridor itself is the efficient line and riding the rising band beats
   * both freezing one attitude and grinding against the stall edge.
   * [~→cal M16]; 0/0 keeps the old wobble-only behaviour (arcade).
   */
  bandDragGain: number;
  bandLiftLoss: number;
  /**
   * Ski-line (pitch) rate authority, deg/s. 60 [seed→M3] gave light-switch
   * controls whose binary-key overshoot (rate × reaction delay) is wider than
   * the corridor itself; 45 [→cal M16] keeps style-setting fast (α reaches
   * target ≈ 0.8 s) while making the corridor steerable with keyboard taps.
   */
  pitchRateDegS: number;
  /** Wobble growth per second per unit of α excess outside comfort. */
  growthPerS: number;
  /** Natural wobble decay per second. */
  decayPerS: number;
  /** Extra decay when the player holds α inside comfort (active damping). */
  dampActivePerS: number;
  /** Aero penalties at full wobble: lift ×(1−liftLoss), drag ×(1+dragGain). */
  liftLoss: number;
  dragGain: number;
  /** α (deg) beyond which lift collapses and wobble spikes (tip catch/stall). */
  stallAlphaDeg: number;
}

export interface TakeoffParams {
  /** Ideal press point before the table edge (m). */
  idealLeadM: number;
  /** Gaussian timing tolerance (s). */
  timingTauS: number;
  /**
   * Impulse scale floor for any pressed takeoff, however mistimed (docs/physics.md
   * §"timing error scales 1.0 → 0.4"). Without it the Gaussian tail turned an
   * early release into a 0 m hop-down — a cliff, not a skill gradient (playtest
   * 2026-12-07: "trestá mě za věci, které cítit nemůžu").
   */
  minQuality: number;
  /** Max impulse Δv at perfect timing and full charge (m/s). */
  impulseMs: number;
  /** Impulse scale without any press (passive hop). */
  passiveScale: number;
  /** Table-normal fraction of the impulse vector (rest is along-track). */
  normalBlend: number;
}

export interface LandingParams {
  /** Coming down harder than this (m/s into the slope) is a tumble. */
  fallNormalMs: number;
  /** Angle-mismatch threshold (deg) for clean outcomes. */
  maxMismatchDeg: number;
  /** Telemark press must land within this window around contact (s). */
  telemarkWindowS: number;
  /** Games Hub: a Land tap this close to touching down is a perfect landing (s). */
  perfectWindowS: number;
  /** On-surface friction while sliding out / crashing. */
  slideMu: number;
  brakeMu: number;
  crashMu: number;
  crashDragArea: number;
  stopSpeedMs: number;
}

export interface InrunParams {
  /** Drag areas standing vs crouched (m²). */
  dragAreaStanding: number;
  dragAreaCrouch: number;
  /** Friction multiplier while crouched (multiplied onto the hill's μ). */
  crouchMuMult: number;
  /** Seconds of crouch needed for a full takeoff charge. */
  chargeTimeS: number;
}

export interface WindParams {
  /** Multiplier on the hill's gustiness regime. */
  gustScale: number;
  /** Spatial frequency of the gust field (cycles/m). */
  spatialFreq: number;
  /** Temporal drift of the gust field (cycles/s). */
  timeFreq: number;
  /** Vertical gust amplitude as a fraction of horizontal gusts. */
  verticalFraction: number;
}

export interface TuningProfile {
  id: string;
  aero: AeroTable;
  /** Global aero scales (calibration/sandbox knobs; 1.0 = table as-is). */
  liftScale: number;
  dragScale: number;
  stability: StabilityParams;
  takeoff: TakeoffParams;
  landing: LandingParams;
  inrun: InrunParams;
  wind: WindParams;
  /** Global scale switches (extreme/sandbox); 1.0 = honest physics. */
  gravityScale: number;
  airDensityScale: number;
}

const ALPHA = [5, 10, 15, 20, 25, 30, 35, 40, 45];

export const REALISTIC: TuningProfile = {
  id: 'realistic',
  liftScale: 0.96, // [cal→M3] Milestone-3 calibration sweep (see docs/physics.md §7)
  dragScale: 1.1, // [cal→M16] recalibrated with the style corridor (ADR-0011):
  // the corridor removes the old wobble tax from an in-band anchor flight, so
  // baseline drag was retuned to hold every calibration anchor (physics.md §7).
  aero: {
    alphaDeg: ALPHA,
    // [seed→cal] Total lift/drag AREAS for the V-style, fitted to measured
    // force magnitudes for a 134 m jump (Virmavirta 2017, and Gardan et al.,
    // both cited in Funato & Sakurai 2026, CC BY): L ≈ D ≈ 80 N at takeoff,
    // L ≈ 430 N / D ≈ 360 N at landing (α ≈ 40°), effective trajectory
    // L/D ≈ 0.7 → 1.2, tangential speed rising 26→32 m/s over the flight.
    liftArea: [0.25, 0.36, 0.44, 0.53, 0.61, 0.68, 0.75, 0.8, 0.82],
    dragArea: [0.23, 0.29, 0.35, 0.43, 0.5, 0.57, 0.64, 0.8, 0.88],
    vOpenLiftMult: 1.15,
    vOpenDragMult: 0.85,
    groundEffectGain: 0.6, // [seed→cal] enables the final flare at normal-hill speeds
    groundEffectScaleHeightM: 3.2,
  },
  stability: {
    comfortCenterDeg: 36, // [~] measured landing α ≈ 40°; style operates high
    comfortHalfWidthDeg: 5.5, // Games Hub: 7 in the original; the two costs below are bigger too, so steering matters
    bandStartCenterDeg: 26, // [~→cal M16] flatter early style, rotates up
    bandDragGain: 1.6, // [~→cal M16] standing skis past the top of the corridor
    bandLiftLoss: 0.9, // [~→cal M16] collapsed style under its bottom
    pitchRateDegS: 45, // [~→cal M16] binary keys must fit inside the corridor
    growthPerS: 0.9,
    decayPerS: 0.35,
    dampActivePerS: 1.1,
    liftLoss: 0.25,
    dragGain: 0.5,
    stallAlphaDeg: 46,
  },
  takeoff: {
    idealLeadM: 2.4,
    // τ widened 0.085 → 0.15 s [playtest-calibrated 2026-12-07]: with the old
    // τ the 90 %-quality window was ±25 ms (±0.7 m at 26 m/s) — a precision no
    // keyboard player can perceive, while ±100 ms already cost −20 m. Owner-
    // approved realism balance: readable-but-honest (±50 ms ≈ 90 %, ±100 ms ≈
    // 64 %, floor below that). The Gaussian shape, impulse and every ideal-
    // timing calibration anchor are unchanged; docs/physics.md ±100 ms
    // sensitivity band (5–20 %) still holds (measured ≈ 10 %).
    timingTauS: 0.15,
    minQuality: 0.4,
    impulseMs: 3.1,
    passiveScale: 0.35,
    normalBlend: 0.8,
  },
  landing: {
    fallNormalMs: 9.5,
    maxMismatchDeg: 26,
    telemarkWindowS: 1.0,
    perfectWindowS: 0.45,
    slideMu: 0.02,
    brakeMu: 0.12,
    crashMu: 0.35,
    crashDragArea: 1.2,
    stopSpeedMs: 0.4,
  },
  inrun: {
    dragAreaStanding: 0.3,
    dragAreaCrouch: 0.16,
    crouchMuMult: 0.85,
    chargeTimeS: 0.9,
  },
  wind: { gustScale: 1, spatialFreq: 0.013, timeFreq: 0.31, verticalFraction: 0.25 },
  gravityScale: 1,
  airDensityScale: 1,
};

/**
 * Deep copy of a profile (profiles are plain JSON data). Used instead of
 * `structuredClone` so `@esj/sim` stays free of environment-specific APIs
 * (hard invariant 1: deterministic, platform-neutral simulation).
 */
export function cloneProfile(p: TuningProfile): TuningProfile {
  return JSON.parse(JSON.stringify(p)) as TuningProfile;
}

/** Assist scaling — affects disturbances/damping only, never hidden physics. */
export function assistFactors(assist: 'off' | 'standard' | 'beginner'): {
  gustScale: number;
  dampingBonusPerS: number;
} {
  switch (assist) {
    case 'beginner':
      return { gustScale: 0.5, dampingBonusPerS: 0.8 };
    case 'standard':
      return { gustScale: 0.8, dampingBonusPerS: 0.25 };
    case 'off':
      return { gustScale: 1, dampingBonusPerS: 0 };
  }
}
