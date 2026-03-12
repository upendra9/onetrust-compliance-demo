// ── RiskLevelPipe Unit Tests ──────────────────────────────────────────────────
// Framework : Jasmine (test syntax) + Karma (browser test runner)
// Style     : Pure unit test — no Angular TestBed needed for a stateless pipe
//
// TDD approach:
//   1. Write failing tests first (Red)
//   2. Implement transform() to make them pass (Green)
//   3. Refactor labels map for readability (Refactor)
// ─────────────────────────────────────────────────────────────────────────────

import { RiskLevelPipe } from './risk-level.pipe';

describe('RiskLevelPipe', () => {
  let pipe: RiskLevelPipe;

  // Jasmine lifecycle hook — runs before each it() block
  beforeEach(() => {
    pipe = new RiskLevelPipe();   // no DI needed — pipe is a plain class
  });

  // ── Instantiation ─────────────────────────────────────────────────────────

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  // ── Happy-path transforms ─────────────────────────────────────────────────

  it('should transform "high" to "🔴 High Risk"', () => {
    expect(pipe.transform('high')).toBe('🔴 High Risk');
  });

  it('should transform "limited" to "🟡 Limited Risk"', () => {
    expect(pipe.transform('limited')).toBe('🟡 Limited Risk');
  });

  it('should transform "minimal" to "🟢 Minimal Risk"', () => {
    expect(pipe.transform('minimal')).toBe('🟢 Minimal Risk');
  });

  it('should transform "unacceptable" to "⛔ Unacceptable Risk"', () => {
    expect(pipe.transform('unacceptable')).toBe('⛔ Unacceptable Risk');
  });

  // ── Edge cases ────────────────────────────────────────────────────────────

  it('should return the raw value as fallback for unknown risk level', () => {
    // Tests the `?? value` fallback in the labels map
    expect(pipe.transform('unknown-level')).toBe('unknown-level');
  });

  it('should return empty string for empty input', () => {
    expect(pipe.transform('')).toBe('');
  });

  // ── Pure pipe contract ────────────────────────────────────────────────────
  // Pure pipes must return the same output for the same input — no side effects

  it('should return identical output on repeated calls with same input (pure)', () => {
    const first  = pipe.transform('high');
    const second = pipe.transform('high');
    expect(first).toBe(second);     // referential equality — same string
  });
});
