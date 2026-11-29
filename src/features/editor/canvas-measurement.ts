type CanvasMeasurement = {
  width: number;
  height: number;
  revision: number;
};

export function isCanvasMeasured(measurement: CanvasMeasurement, revision: number) {
  return measurement.revision === revision
    && Number.isFinite(measurement.width) && measurement.width > 0
    && Number.isFinite(measurement.height) && measurement.height > 0;
}
