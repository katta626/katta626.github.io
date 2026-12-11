// Whiteboard flowcharts, one per project.
// k: data (blue), step (black, default), check (orange), result (red).
// { group: [...], label } draws boxes side by side in a dashed bracket: parallel branches.

export const FLOWS = {
  magnetar: {
    title: 'Hunting radio bursts from SGR J1935+2154',
    steps: [
      { t: 'DART watches the field each day as it transits', k: 'data' },
      { t: 'Raw voltages (DADA)', k: 'data' },
      { t: 'Total-intensity filterbank' },
      { t: 'Clean RFI: mask channels, clip bursts' },
      { t: 'Dedisperse around the magnetar’s DM of 333' },
      { t: 'Single-pulse search (TransientX)' },
      { t: 'Possible candidates near S/N 5', k: 'check' },
      { label: 'test each one', group: [
        { t: 'Independent re-search: own dedispersion + boxcar', k: 'check' },
        { t: 'Fit the pulse shape with Gaussians', k: 'check' },
      ] },
      { t: 'Confirm with a repeat burst or by folding at 3.25 s', k: 'result' },
    ],
    note: 'In a search over many DMs and widths, noise alone reaches S/N 5, so no candidate counts until it is confirmed.',
  },

  emission: {
    title: 'Single pulses of PSR J1921+2153',
    steps: [
      { t: 'A transit every day at 175 MHz, 300+ days', k: 'data' },
      { t: 'Search-mode PSRFITS', k: 'data' },
      { t: 'Clean RFI' },
      { t: 'Dedisperse at DM 12.4' },
      { t: 'Cut into turns of P = 1.337 s' },
      { label: 'two views', group: [
        { t: 'Average profile over thousands of turns' },
        { t: 'Pulse stack: one row per turn' },
      ] },
      { label: 'what the stack shows', group: [
        { t: 'Subpulse drifting', k: 'check' },
        { t: 'Phase-locked intermittent brightness', k: 'check' },
      ] },
      { t: 'How the plasma above the pole is organised', k: 'result' },
    ],
  },

  quark: {
    title: 'From an equation of state to stars you can weigh',
    steps: [
      { label: 'two phases', group: [
        { t: 'Hadronic matter: piecewise polytrope', k: 'data' },
        { t: 'Quark matter: piecewise polytrope', k: 'data' },
      ] },
      { t: 'Mixed phase: quadratic P(μ) through Pc + ΔP' },
      { t: 'Match pressure and density at both ends to fix α, β' },
      { t: 'Full equation of state P(ε)' },
      { t: 'Solve the TOV equations for each central density' },
      { t: 'Mass–radius curve', k: 'result' },
      { t: 'Repeat for each ΔP, ΓQ and μcrit', k: 'check' },
      { label: 'what changes', group: [
        { t: 'Maximum mass', k: 'result' },
        { t: 'Twin stars', k: 'result' },
        { t: 'Largest ΔP allowed', k: 'result' },
      ] },
    ],
    note: 'ΔP = 0 is the sharp Maxwell transition; raising ΔP smooths it, the way surface tension and pasta phases would.',
  },

  'dart-observe': {
    title: 'DART observing: scheduler and web page',
    steps: [
      { t: 'Target list: pulsars and transients', k: 'data' },
      { t: 'Time to next transit from local sidereal time' },
      { t: 'Trigger API: the DSP computer starts recording' },
      { t: 'Follow the log; re-arm for the next day', k: 'check' },
      { label: 'after each observation', group: [
        { t: 'Archive PSRFITS with preview plots' },
        { t: 'Live diagnostic plots of the correlator' },
      ] },
      { t: 'Run from a web browser, no operator: about 700 observations', k: 'result' },
    ],
  },

  'dart-process': {
    title: 'DART processing: the transient pipeline',
    steps: [
      { t: 'Raw voltages (DADA), 175 MHz', k: 'data' },
      { t: 'Stokes and total-intensity filterbanks' },
      { t: 'RFI mitigation' },
      { t: 'Dedispersion' },
      { label: 'two branches', group: [
        { t: 'Known pulsars: fold at the period' },
        { t: 'Single pulses: TransientX over DMs and widths' },
      ] },
      { t: 'Classify by DM, width and S/N', k: 'check' },
      { t: 'Candidates, checked against known sources', k: 'result' },
    ],
    note: 'Next: the same chain on GPUs, written in Rust and CUDA, cleaning RFI and picking out candidates in real time.',
  },

  twin: {
    title: 'TWIN: from two antennas to solar bursts',
    steps: [
      { t: 'Two elements, 4 LPDAs each, 180–350 MHz', k: 'data' },
      { t: 'Oscilloscope samples CH1 and CH2; web tool runs it remotely', k: 'data' },
      { t: 'Voltage histogram looks Gaussian?', k: 'check' },
      { t: 'FFT each segment' },
      { label: 'per time step', group: [
        { t: 'Spectrum of each channel' },
        { t: 'Cross-correlate CH1 and CH2' },
      ] },
      { t: 'Zero satellite and LO channels (RFI)' },
      { t: 'Fringes and phase as the Sun drifts by' },
      { t: 'Solar radio bursts for space weather', k: 'result' },
    ],
  },

  lens: {
    title: 'Finding strong lenses with a CNN',
    steps: [
      { t: 'Sky images', k: 'data' },
      { t: 'Preprocessing' },
      { t: 'Labelled set: lens or not', k: 'data' },
      { t: 'Train the CNN' },
      { t: 'Evaluate on images it has not seen', k: 'check' },
      { t: 'Strong-lens candidates', k: 'result' },
    ],
  },

  presto: {
    title: 'Searching for pulsars with PRESTO',
    steps: [
      { t: 'Raw radio data', k: 'data' },
      { t: 'RFI mask (rfifind)' },
      { t: 'Dedisperse over trial DMs (prepsubband)' },
      { t: 'FFT and harmonic sums (accelsearch)' },
      { t: 'Sift candidates', k: 'check' },
      { t: 'Fold (prepfold)' },
      { t: 'Significance: pulsar or not?', k: 'result' },
    ],
  },
};
