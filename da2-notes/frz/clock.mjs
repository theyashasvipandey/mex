/**
 * Preload: node --import file:///C:/mex-test-tmp/da2/frz/clock.mjs
 *
 * When MEX_FAKE_NOW is an ISO timestamp, Date / Date.now() / new Date()
 * report that instant plus the real wall time elapsed since this process started.
 * performance.now, setTimeout, and child processes are unchanged.
 * Unset MEX_FAKE_NOW leaves Date alone.
 */
const raw = process.env.MEX_FAKE_NOW;
if (raw !== undefined && raw !== "") {
  const RealDate = Date;
  const origin = RealDate.parse(raw);
  if (!Number.isFinite(origin)) {
    throw new Error("MEX_FAKE_NOW must be an ISO timestamp");
  }
  const wallStart = RealDate.now();
  const fakeNow = () => origin + (RealDate.now() - wallStart);

  function FakeDate(...args) {
    if (!new.target) return new RealDate(fakeNow()).toString();
    return Reflect.construct(RealDate, args.length === 0 ? [fakeNow()] : args, new.target);
  }
  Object.setPrototypeOf(FakeDate, RealDate);
  FakeDate.prototype = RealDate.prototype;
  Object.defineProperty(FakeDate, "now", { value: fakeNow, writable: true, configurable: true });
  Object.defineProperty(FakeDate, "parse", { value: RealDate.parse, writable: true, configurable: true });
  Object.defineProperty(FakeDate, "UTC", { value: RealDate.UTC, writable: true, configurable: true });
  Object.defineProperty(FakeDate, "name", { value: "Date" });
  globalThis.Date = FakeDate;
}
