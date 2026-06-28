// Sensor types from production data
export const SENSOR_TYPES = [
  'PCS 1.1503.10', 'PCA 1.2005.10S 10', 'PCS 1.1503.5',
  'PCA 1.2005.10E 55', 'PCA 1.2005.1E 10', 'PCA 1.2005.10S 20',
  'PCA 1.2005.1S 10', 'PCS 1.1503.07', 'PCA 1.2003.1S 10',
  'PCA 1.2003.10EG 10', 'PCA 1.1505.1M 15', 'PCA 1.1505.1M 10',
  'PCA 1.1505.10M 10', 'PCA 1.1505.1E 10', 'PCA 1.2005.10L 10',
  'PCA 1.4005.10M 18', 'PCA 1.2005.10S 8', 'PCS 1.1503.1',
  'PCA 1.2003.1E 10', 'PCA 1.2005.1ET 10', 'PCA 1.2005.5S 10',
  'PCA 1.2005.10E 15', 'PCA 1.2005.5S 20', 'PCA 1.2010.10S 10',
  'PCA 1.2010.10M 10', 'PCA 1.2010.1S 10', 'PCA 1.1505.1ET 10',
  'PCA 1.2005.10E 10', 'PCS 1.1503.5M', 'PCA 1.2003.1EG 10',
  'PCA 1.2003.1M 10', 'PCKL 1.4005.10 9.2', 'PCA 1.2003.1M 13',
  'PCA 1.2010.1S 50', 'PCA 1.2010.10H 10', 'PCA 1.2010.10L 10',
  'PCA 1.2010.1M 10', 'PCA 1.2003.10M 10', 'PCA 1.2005.10ET 10',
  'PCKL 1.4005.1 9.2', 'PCA 1.2005.1S 20', 'PCA 1.1505.5M 10',
  'PCS 1.1503.1M', 'PCS 1.1302.10', 'PCA 1.2010.10M 15',
  'PCA 1.2005.1M 10', 'PCA 1.2003.1E 75', 'PCA 1.2003.1S 15',
  'PCA 1.2005.10M 10', 'PCA 1.2010.5S 10', 'PCA 1.2010.1H 10',
  'PCS 1.1302.1', 'PCS 1.1302.5', 'PCA 1.1505.10M 15',
  'PCA 1.2010.20S 10', 'PCA 1.2005.1E 55', 'PCA 1.2010.1L 10',
  'PCA 1.2005.5M 10', 'PCS 1.1302.10M', 'PCS 1.1302.1M',
  'PCS 1.1302.5M', 'PCF 1.1302.10', 'PCS 1.1302.2M',
  'PCA 1.2010.1S 20', 'PCA 1.2005.10EG 10', 'PCA 1.2010.1L 30',
  'PCA 1.2005.5L 10', 'PCA 1.2005.1L 10', 'PCA 1.1505.1EG 10',
  'PCA 1.1505.10EG 10', 'PCA 1.2005.8S 8',
];

export interface FieldDef {
  key: string;
  label: string;
  unit?: string;
  type: 'number' | 'text' | 'date';
  group: 'key' | 'advanced';
  description?: string;
}

// Field definitions based on production process described in PDF
export const FIELD_DEFINITIONS: FieldDef[] = [
  // ── KEY FIELDS ──────────────────────────────────────────────
  // Pre-test / laser trim
  { key: 'pt_resistance', label: 'Pre-Test Resistance (PT)', unit: 'Ω', type: 'number', group: 'key', description: 'Measured resistance before laser trimming' },
  { key: 'nominal_resistance', label: 'Nominal Resistance (R0)', unit: 'Ω', type: 'number', group: 'key', description: 'Target resistance at 0°C (100, 500 or 1000 Ω)' },
  { key: 'planned_laser_value', label: 'Planned Laser Value (NCTr)', unit: 'Ω', type: 'number', group: 'key', description: 'Nominal correction set for the laser trim' },
  { key: 'tk_value', label: 'Temperature Coefficient (TK)', unit: '10⁻³ C⁻¹', type: 'number', group: 'key', description: 'Alpha coefficient of the platinum film' },
  { key: 'pt_film_resistance', label: 'Thin Film Resistance', unit: 'Ω/sq', type: 'number', group: 'key', description: 'Sheet resistance of the deposited Pt film' },
  { key: 'pt_film_thickness', label: 'Pt Film Thickness', unit: 'nm', type: 'number', group: 'key', description: 'Thickness of the sputtered platinum layer' },

  // Screen printing
  { key: 'ds1_thickness_wet', label: 'DS1 Glass Layer Thickness (Wet)', unit: 'µm', type: 'number', group: 'key', description: 'Wet thickness of first glass passivation layer' },
  { key: 'ds1_thickness_dry', label: 'DS1 Glass Layer Thickness (Dry)', unit: 'µm', type: 'number', group: 'key', description: 'Dry thickness of first glass passivation layer' },
  { key: 'ds2_thickness_wet', label: 'DS2 Glass Layer Thickness (Wet)', unit: 'µm', type: 'number', group: 'key', description: 'Wet thickness of second glass passivation layer' },
  { key: 'ds2_thickness_dry', label: 'DS2 Glass Layer Thickness (Dry)', unit: 'µm', type: 'number', group: 'key', description: 'Dry thickness of second glass passivation layer' },

  // ── ADVANCED FIELDS ─────────────────────────────────────────
  // Sputter / Pre-process
  { key: 'pt_batch', label: 'Platinum Batch ID', type: 'text', group: 'advanced', description: 'Identifier of the Pt sputter target batch' },
  { key: 'substrate_batch', label: 'Substrate Batch ID', type: 'text', group: 'advanced', description: 'Identifier of the ceramic substrate batch' },
  { key: 'sputter_date', label: 'Sputter Date', type: 'date', group: 'advanced', description: 'Date of thin film deposition' },
  { key: 'sputter_power', label: 'Sputter Power', unit: 'W', type: 'number', group: 'advanced' },
  { key: 'sputter_pressure', label: 'Sputter Pressure', unit: 'mbar', type: 'number', group: 'advanced' },
  { key: 'sputter_time', label: 'Sputter Time', unit: 's', type: 'number', group: 'advanced' },
  { key: 'substrate_temp', label: 'Substrate Temperature (Sputter)', unit: '°C', type: 'number', group: 'advanced' },

  // Lithography
  { key: 'litho_date', label: 'Lithography Date', type: 'date', group: 'advanced' },
  { key: 'line_width', label: 'Line Width (Measured)', unit: 'µm', type: 'number', group: 'advanced', description: 'Measured meander line width post-lithography' },
  { key: 'space_width', label: 'Space Width (Measured)', unit: 'µm', type: 'number', group: 'advanced', description: 'Measured meander space width post-lithography' },
  { key: 'resist_thickness', label: 'Photo Resist Thickness', unit: 'µm', type: 'number', group: 'advanced' },
  { key: 'exposure_dose', label: 'Exposure Dose', unit: 'mJ/cm²', type: 'number', group: 'advanced' },
  { key: 'develop_time', label: 'Develop Time', unit: 's', type: 'number', group: 'advanced' },

  // Ion etch / Stripping
  { key: 'etch_date', label: 'Ion Etch Date', type: 'date', group: 'advanced' },
  { key: 'etch_time', label: 'Etch Time', unit: 's', type: 'number', group: 'advanced' },
  { key: 'etch_power', label: 'Etch Power', unit: 'W', type: 'number', group: 'advanced' },
  { key: 'etch_pressure', label: 'Etch Chamber Pressure', unit: 'mbar', type: 'number', group: 'advanced' },
  { key: 'strip_date', label: 'Strip & Cure Date', type: 'date', group: 'advanced' },
  { key: 'cure_temp', label: 'Curing Temperature', unit: '°C', type: 'number', group: 'advanced', description: 'Annealing temperature (~1000°C)' },
  { key: 'cure_time', label: 'Curing Time', unit: 'min', type: 'number', group: 'advanced' },

  // Laser trim
  { key: 'laser_trim_date', label: 'Laser Trim Date', type: 'date', group: 'advanced' },
  { key: 'laser_power', label: 'Laser Power', unit: 'mW', type: 'number', group: 'advanced' },
  { key: 'laser_speed', label: 'Laser Scan Speed', unit: 'mm/s', type: 'number', group: 'advanced' },
  { key: 'ft_resistance', label: 'Final-Test Resistance (FT)', unit: 'Ω', type: 'number', group: 'advanced', description: 'Measured resistance immediately after laser trim' },
  { key: 'nt_applied', label: 'Nachtrimmen (NT) Applied', type: 'text', group: 'advanced', description: 'Whether secondary trim was applied (yes/no)' },
  { key: 'nt_value', label: 'NT Correction Value', unit: 'Ω', type: 'number', group: 'advanced' },

  // Screen printing advanced
  { key: 'ds1_viscosity', label: 'DS1 Paste Viscosity', unit: 'Pa·s', type: 'number', group: 'advanced' },
  { key: 'ds2_viscosity', label: 'DS2 Paste Viscosity', unit: 'Pa·s', type: 'number', group: 'advanced' },
  { key: 'ds1_batch', label: 'DS1 Glass Paste Batch', type: 'text', group: 'advanced' },
  { key: 'ds2_batch', label: 'DS2 Glass Paste Batch', type: 'text', group: 'advanced' },
  { key: 'metal_layer_type', label: 'Metal Layer Material', type: 'text', group: 'advanced', description: 'e.g. Gold' },
  { key: 'metal_thickness_wet', label: 'Metal Layer Thickness (Wet)', unit: 'µm', type: 'number', group: 'advanced' },
  { key: 'metal_thickness_dry', label: 'Metal Layer Thickness (Dry)', unit: 'µm', type: 'number', group: 'advanced' },
  { key: 'screen_print_date', label: 'Screen Printing Date', type: 'date', group: 'advanced' },

  // Backend
  { key: 'welding_date', label: 'Welding Date', type: 'date', group: 'advanced' },
  { key: 'strain_relief_date', label: 'Strain Relief Date', type: 'date', group: 'advanced' },
  { key: 'wire_type', label: 'Wire Type', type: 'text', group: 'advanced', description: 'e.g. Pt/Ni 400°C (S), Pt/Ni 550°C (M)' },
  { key: 'wire_length', label: 'Wire Length', unit: 'mm', type: 'number', group: 'advanced' },

  // Production / FA
  { key: 'fa_number', label: 'Production Order (FA)', type: 'text', group: 'advanced', description: 'Factory order number' },
  { key: 'fa_quantity', label: 'FA Quantity (Total)', type: 'number', group: 'advanced' },
  { key: 'fa_date_finished', label: 'FA Finish Date', type: 'date', group: 'advanced' },
  { key: 'tolerance_class', label: 'Tolerance Class', type: 'text', group: 'advanced', description: 'F 0.1, F 0.15, F 0.3 …' },

  // Derived / measured
  { key: 'r_at_100', label: 'R at 100°C', unit: 'Ω', type: 'number', group: 'advanced' },
  { key: 'delta_r_0_100', label: 'ΔR (0°C → 100°C)', unit: 'Ω', type: 'number', group: 'advanced' },
  { key: 'meander_count', label: 'Number of Meanders', type: 'number', group: 'advanced', description: 'Typically 1' },
  { key: 'chip_width', label: 'Chip Width', unit: 'mm', type: 'number', group: 'advanced' },
  { key: 'chip_length', label: 'Chip Length', unit: 'mm', type: 'number', group: 'advanced' },
  { key: 'substrate_material', label: 'Substrate Material', type: 'text', group: 'advanced', description: 'e.g. Al₂O₃ 96%' },
  { key: 'substrate_thickness', label: 'Substrate Thickness', unit: 'µm', type: 'number', group: 'advanced' },
  { key: 'batch_size', label: 'Batch Size (Wafer)', type: 'number', group: 'advanced' },
  { key: 'position_on_wafer', label: 'Position on Wafer', type: 'text', group: 'advanced' },
  { key: 'humidity_clean_room', label: 'Clean Room Humidity', unit: '%RH', type: 'number', group: 'advanced' },
  { key: 'temp_clean_room', label: 'Clean Room Temperature', unit: '°C', type: 'number', group: 'advanced' },
];

export interface PredictionResult {
  resistance: number;
  nc: number;
  confidence: { score: number; low: number; high: number };
}

export interface BatchRow {
  id: number;
  sensor_type: string;
  resistance: number;
  nc: number;
  confidence: { score: number; low: number; high: number };
  status: 'ok' | 'error';
}

// Mock prediction
export function mockPredict(sensorType: string): PredictionResult {
  const baseR = sensorType.includes('.10') ? 1000 : sensorType.includes('.5') ? 500 : 100;
  const r = baseR + (Math.random() - 0.5) * baseR * 0.01;
  const nc = (Math.random() - 0.5) * 30;
  const conf = 0.82 + Math.random() * 0.15;
  return {
    resistance: parseFloat(r.toFixed(2)),
    nc: parseFloat(nc.toFixed(2)),
    confidence: {
      score: parseFloat(conf.toFixed(2)),
      low: parseFloat((r - Math.random() * 5).toFixed(2)),
      high: parseFloat((r + Math.random() * 5).toFixed(2)),
    },
  };
}

// Mock dashboard data
export function mockDashboardData(sensorType?: string) {
  const types = sensorType ? [sensorType] : SENSOR_TYPES.slice(0, 8);
  const n = 400;

  const records: BatchRow[] = Array.from({ length: n }, (_, i) => {
    const t = types[Math.floor(Math.random() * types.length)];
    const r = mockPredict(t);
    return { id: i + 1, sensor_type: t, ...r, status: 'ok' as const };
  });

  const avgResistance = records.reduce((s, r) => s + r.resistance, 0) / n;
  const avgNc = records.reduce((s, r) => s + r.nc, 0) / n;
  const avgConf = records.reduce((s, r) => s + r.confidence.score, 0) / n;

  // Resistance histogram buckets
  const buckets: Record<string, number> = {};
  records.forEach(r => {
    const b = Math.round(r.resistance / 5) * 5;
    buckets[b] = (buckets[b] || 0) + 1;
  });
  const resistanceHistogram = Object.entries(buckets)
    .map(([x, count]) => ({ x: Number(x), count }))
    .sort((a, b) => a.x - b.x);

  // NC histogram
  const ncBuckets: Record<string, number> = {};
  records.forEach(r => {
    const b = Math.round(r.nc / 5) * 5;
    ncBuckets[b] = (ncBuckets[b] || 0) + 1;
  });
  const ncHistogram = Object.entries(ncBuckets)
    .map(([x, count]) => ({ x: Number(x), count }))
    .sort((a, b) => a.x - b.x);

  // Scatter: predicted vs target
  const scatter = records.slice(0, 120).map(r => {
    const base = Math.round(r.resistance / 100) * 100;
    return { predicted: r.resistance, target: base };
  });

  // Confidence distribution
  const confBuckets = [
    { label: 'Low (<70%)', count: records.filter(r => r.confidence.score < 0.7).length },
    { label: 'Medium (70–85%)', count: records.filter(r => r.confidence.score >= 0.7 && r.confidence.score < 0.85).length },
    { label: 'High (85–95%)', count: records.filter(r => r.confidence.score >= 0.85 && r.confidence.score < 0.95).length },
    { label: 'Very High (≥95%)', count: records.filter(r => r.confidence.score >= 0.95).length },
  ];

  // Per sensor type bar chart
  const perType = types.map(t => {
    const sub = records.filter(r => r.sensor_type === t);
    if (!sub.length) return { type: t, avgR: 0, avgNc: 0 };
    return {
      type: t.split(' ').slice(-2).join(' '), // shorten label
      avgR: parseFloat((sub.reduce((s, r) => s + r.resistance, 0) / sub.length).toFixed(1)),
      avgNc: parseFloat((sub.reduce((s, r) => s + r.nc, 0) / sub.length).toFixed(2)),
    };
  });

  return {
    kpis: {
      total: n,
      avgResistance: parseFloat(avgResistance.toFixed(2)),
      avgNc: parseFloat(avgNc.toFixed(2)),
      avgConfidence: parseFloat((avgConf * 100).toFixed(1)),
    },
    resistanceHistogram,
    ncHistogram,
    scatter,
    confBuckets,
    perType,
    latestBatch: records.slice(0, 20),
  };
}
