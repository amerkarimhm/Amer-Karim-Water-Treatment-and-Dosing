# Amer Karim · Water Treatment and Dosing

The chlorine a volume needs, the rate a filter runs at, the time water spends settling, and the clean water that dilutes a reading down to a limit. In Arabic.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Water-Treatment-and-Dosing/

## What it does

1. **The dose.** Milligrams per litre over cubic metres: 2 mg/L on 1000 m³ is 2000 g, two kilograms, which is the calculation a treatment works actually runs on.
2. **The filter.** The flow over the bed area gives metres per hour, and the area a wanted rate needs is the flow over that rate. 500 m³/h over 25 m² is 20 m/h.
3. **The settling tank.** Volume over flow is the time the water stays: 2000 m³ at 500 m³/h is four hours.
4. **Dilution to a limit.** `C₁V₁ + C₂V₂ = C_f(V₁+V₂)` solved for the clean water: a reading of 8 brought to 5 with clean water at 1 takes 750 litres per thousand, and the page shows the final volume too.

A dose, volume, flow, area or tank of zero or below, a negative clean reading, a reading already under the limit, and clean water that is not itself under the limit are all refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Treatment.dose(2, 1000).massKg              // 2 kg
Treatment.filtration(500, 25).rateMPerHour  // 20 m/h
Treatment.settling(2000, 500).hours         // 4 h
Treatment.dilution(8, 1, 5, 1000).cleanVolumeL  // 750 L
```

## Tests

```bash
npm test
```

Twelve tests with the built-in `node:test` runner: the two kilograms, the dose scaling with volume, the 20 m/h, the area for a wanted rate, the four hours of settling, the 750 litres, the dilution landing exactly on the limit, the two dilution refusals, six refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without converting litres itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
