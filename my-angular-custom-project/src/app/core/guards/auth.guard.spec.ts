// ── AuthGuard Tests ───────────────────────────────────────────────────────────
// Framework : Karma + Jasmine (Angular default)
//             + Mocha-compatible syntax comparison (see bottom)
//
// Key concept: Angular 17 uses CanActivateFn (a plain function), not a class.
// Testing it requires TestBed.runInInjectionContext() so inject() calls inside
// the guard resolve correctly (e.g. inject(Router)).
//
// TDD approach:
//   Red   → write "should allow access" before implementing the guard logic
//   Green → implement isAuthenticated check in guard
//   Refactor → extract setAuthState() helper to flip auth state in tests
// ─────────────────────────────────────────────────────────────────────────────

import { TestBed }                              from '@angular/core/testing';
import { Router }                              from '@angular/router';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { authGuard, setAuthState }             from './auth.guard';

// ── Helper: build a minimal RouterStateSnapshot with a given URL ──────────────
function mockState(url: string): RouterStateSnapshot {
  return { url } as RouterStateSnapshot;
}

// ── Jasmine suite (Karma runs this in the browser) ────────────────────────────

describe('authGuard (CanActivateFn)', () => {
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    // jasmine.createSpyObj creates a mock with tracked method calls
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: router },   // inject our spy instead of real Router
      ],
    });
  });

  afterEach(() => {
    // Reset auth state after every test so tests are isolated
    setAuthState(true);
  });

  // ── Access granted ───────────────────────────────────────────────────────

  it('should return true when user is authenticated', () => {
    setAuthState(true);

    // runInInjectionContext gives the guard access to Angular's inject() function
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, mockState('/consent'))
    );

    expect(result).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();   // no redirect
  });

  // ── Access denied ────────────────────────────────────────────────────────

  it('should return false and redirect to "/" when not authenticated', () => {
    setAuthState(false);

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, mockState('/dsr'))
    );

    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledOnceWith(['/']);   // redirect check
  });

  // ── Route-agnostic behavior ───────────────────────────────────────────────

  it('should protect any guarded route regardless of URL', () => {
    setAuthState(false);
    const routes = ['/consent', '/ai-governance', '/dsr'];

    routes.forEach(url => {
      const result = TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, mockState(url))
      );
      expect(result).toBeFalse();
    });
  });

  // ── Re-authentication ─────────────────────────────────────────────────────

  it('should allow access after auth state is restored to true', () => {
    setAuthState(false);
    let result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, mockState('/consent'))
    );
    expect(result).toBeFalse();

    setAuthState(true);    // user logs in
    result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, mockState('/consent'))
    );
    expect(result).toBeTrue();
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// MOCHA EQUIVALENT  (for interview comparison — NOT executed by Karma)
// ─────────────────────────────────────────────────────────────────────────────
//
// Mocha uses the same describe/it/before/after structure as Jasmine.
// The key difference: Mocha has NO built-in assertion library.
// You pair it with Chai (expect/should/assert) instead of Jasmine's expect().
//
// Install:  npm install --save-dev mocha chai @types/mocha @types/chai
//
// ┌─────────────────────────┬──────────────────────────────────────────────┐
// │ Jasmine (Angular default)│ Mocha + Chai (Node / framework-agnostic)    │
// ├─────────────────────────┼──────────────────────────────────────────────┤
// │ expect(x).toBeTrue()    │ expect(x).to.be.true                         │
// │ expect(x).toBe(y)       │ expect(x).to.equal(y)                        │
// │ expect(fn).toHaveBeenCalled │ sinon spy: expect(spy.called).to.be.true │
// │ jasmine.createSpyObj()  │ sinon.stub() / sinon.spy()                   │
// │ beforeEach / afterEach  │ beforeEach / afterEach  (identical)          │
// │ Karma runs in browser   │ Mocha runs in Node (no DOM by default)       │
// └─────────────────────────┴──────────────────────────────────────────────┘
//
// Mocha version of the first two tests would look like:
//
// import { expect } from 'chai';
//
// describe('authGuard (Mocha + Chai)', () => {
//   beforeEach(() => setAuthState(true));
//   afterEach (() => setAuthState(true));
//
//   it('should allow access when authenticated', () => {
//     const result = authGuard({} as any, mockState('/consent'));
//     expect(result).to.be.true;           // Chai assertion
//   });
//
//   it('should deny access and redirect when not authenticated', () => {
//     setAuthState(false);
//     const result = authGuard({} as any, mockState('/dsr'));
//     expect(result).to.be.false;
//   });
// });
// ─────────────────────────────────────────────────────────────────────────────
