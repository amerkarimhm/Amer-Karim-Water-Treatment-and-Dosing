/*
 * Water treatment: the chlorine a volume needs, the rate a filter runs at, the time water
 * spends settling, and the clean water that dilutes a reading down to a limit.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Treatment = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  /* A dose in milligrams per litre over a volume in cubic metres: one cubic metre is a thousand litres. */
  function dose(doseMgPerL, volumeM3) {
    var d = positive(doseMgPerL, 'الجرعة لازم تكون أكبر من صفر');
    var v = positive(volumeM3, 'الحجم لازم يكون أكبر من صفر');
    var litres = v * 1000;
    var milligrams = d * litres;
    return { litres: litres, massG: milligrams / 1000, massKg: milligrams / 1e6, dose: d };
  }

  /* The filter rate is the flow over the bed area, in metres per hour. */
  function filtration(flowM3PerHour, areaM2) {
    var q = positive(flowM3PerHour, 'التصرف لازم يكون أكبر من صفر');
    var a = positive(areaM2, 'مساحة المرشح لازم تكون أكبر من صفر');
    return { rateMPerHour: q / a, flow: q, area: a };
  }

  /* The area a wanted rate needs. */
  function areaForRate(flowM3PerHour, wantedRateMPerHour) {
    var q = positive(flowM3PerHour, 'التصرف لازم يكون أكبر من صفر');
    var r = positive(wantedRateMPerHour, 'المعدل المطلوب لازم يكون أكبر من صفر');
    return { areaM2: q / r, flow: q, rate: r };
  }

  /* Settling: the tank volume over the flow gives the time the water stays. */
  function settling(volumeM3, flowM3PerHour) {
    var v = positive(volumeM3, 'حجم الحوض لازم يكون أكبر من صفر');
    var q = positive(flowM3PerHour, 'التصرف لازم يكون أكبر من صفر');
    var hours = v / q;
    return { hours: hours, minutes: hours * 60, volume: v, flow: q };
  }

  /* Diluting a reading down to a limit: C1 V1 + C2 V2 = Cf (V1 + V2), solved for V2. */
  function dilution(reading, cleanReading, limit, volumeL) {
    var c1 = positive(reading, 'القراءة لازم تكون أكبر من صفر');
    var c2 = Number(cleanReading);
    if (!isFinite(c2) || c2 < 0) fail('قراءة الماء النظيف مش ممكن تكون سالبة');
    var cf = positive(limit, 'الحد المطلوب لازم يكون أكبر من صفر');
    var v1 = positive(volumeL, 'الحجم لازم يكون أكبر من صفر');
    if (c1 <= cf) fail('القراءة أصلاً أقل من الحد، مفيش حاجة تخففها');
    if (c2 >= cf) fail('الماء النظيف اللي بتضيفه مش أقل من الحد، فمش هيخفف');
    var v2 = v1 * (c1 - cf) / (cf - c2);
    return { cleanVolumeL: v2, totalVolumeL: v1 + v2, finalReading: cf };
  }

  return { dose: dose, filtration: filtration, areaForRate: areaForRate, settling: settling, dilution: dilution };
});
