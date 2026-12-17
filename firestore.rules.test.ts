/**
 * Security Rules Verification Specification for Paikgacha Online Shopping.
 * Covers the Dirty Dozen attack scenarios and authorized admin workflows.
 *
 * Authorized admin emails:
 * - msivertex@gmail.com (email_verified: true)
 * - paikgachaonlineshopping@gmail.com (email_verified: true)
 */

export interface RulesTestCase {
  name: string;
  actor: 'anonymous' | 'customer' | 'unverified-admin' | 'admin-msi' | 'admin-pos';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  expected: 'ALLOW' | 'DENY';
  rationale: string;
}

export const FIRESTORE_RULES_TEST_CASES: RulesTestCase[] = [
  {
    name: 'Anonymous visitor cannot list orders',
    actor: 'anonymous',
    operation: 'list',
    path: '/orders',
    expected: 'DENY',
    rationale: 'Orders contain customer PII and are restricted to authorized admins.',
  },
  {
    name: 'Signed-in non-admin Gmail user cannot list orders',
    actor: 'customer',
    operation: 'list',
    path: '/orders',
    expected: 'DENY',
    rationale: 'Only allowlisted verified admin emails may list orders.',
  },
  {
    name: 'Unverified admin email spoof cannot list orders',
    actor: 'unverified-admin',
    operation: 'list',
    path: '/orders',
    expected: 'DENY',
    rationale: 'request.auth.token.email_verified must be true.',
  },
  {
    name: 'Verified msivertex@gmail.com can list orders',
    actor: 'admin-msi',
    operation: 'list',
    path: '/orders',
    expected: 'ALLOW',
    rationale: 'Allowlisted verified admin email.',
  },
  {
    name: 'Verified paikgachaonlineshopping@gmail.com can list orders',
    actor: 'admin-pos',
    operation: 'list',
    path: '/orders',
    expected: 'ALLOW',
    rationale: 'Allowlisted verified admin email.',
  },
  {
    name: 'Non-admin cannot write product inventory overrides',
    actor: 'customer',
    operation: 'create',
    path: '/products/honey-khulisha-raw-500g',
    expected: 'DENY',
    rationale: 'Only verified admins may modify inventory overrides.',
  },
  {
    name: 'Verified admin can update order fulfillment status only',
    actor: 'admin-msi',
    operation: 'update',
    path: '/orders/POS-123456',
    expected: 'ALLOW',
    rationale: 'Updates restricted to status and updatedAt (== request.time).',
  },
  {
    name: 'Non-admin cannot create admin record',
    actor: 'customer',
    operation: 'create',
    path: '/admins/customer-uid',
    expected: 'DENY',
    rationale: 'Prevents privilege escalation into /admins.',
  },
  {
    name: 'Admin cannot enumerate /admins collection',
    actor: 'admin-msi',
    operation: 'list',
    path: '/admins',
    expected: 'DENY',
    rationale: 'List on /admins is explicitly disabled.',
  },
  {
    name: 'Unmatched path is denied by catch-all rule',
    actor: 'admin-msi',
    operation: 'get',
    path: '/internal/config',
    expected: 'DENY',
    rationale: 'Default-deny catch-all blocks all undeclared paths.',
  },
];
