import { UserRole, RolePermissions, UserAccount } from '../types';

// Default Role Permissions
export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  admin: {
    viewDashboard: true,
    editStaff: true,
    deleteStaff: true,
    manageRegistry: true,
    manageDbOps: true,
    printBadges: true,
    configUserRights: true
  },
  hr: {
    viewDashboard: true,
    editStaff: true,
    deleteStaff: false,
    manageRegistry: false,
    manageDbOps: false,
    printBadges: true,
    configUserRights: false
  },
  sentry: {
    viewDashboard: false,
    editStaff: false,
    deleteStaff: false,
    manageRegistry: false,
    manageDbOps: false,
    printBadges: true,
    configUserRights: false
  }
};

// Default Sentry Ledger accounts
export const DEFAULT_ACCOUNTS: UserAccount[] = [
  {
    username: 'admin',
    email: 'admin@swissledger.com',
    fullName: 'Zain Executive (Super Admin)',
    userType: 'admin',
    passkey: 'admin123',
    securityQuestion: 'What is your primary registry ledger?',
    securityAnswer: 'SwissLedger'
  },
  {
    username: 'hr_officer',
    email: 'ayesha.hr@swissledger.com',
    fullName: 'Ayesha Mahmood (HR Analyst)',
    userType: 'hr',
    passkey: 'hr123',
    securityQuestion: 'Which city has the main district office?',
    securityAnswer: 'Lahore'
  },
  {
    username: 'sentry_guard',
    email: 'sentry@swissledger.com',
    fullName: 'Sentry S. Guard (Access Gates)',
    userType: 'sentry',
    passkey: 'sentry123',
    securityQuestion: 'What is the default clearing state?',
    securityAnswer: 'Sentry Clear'
  }
];

export function getRolePermissions(): Record<UserRole, RolePermissions> {
  const cached = localStorage.getItem('swissledger_permissions_config');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      console.error("Failed to parse cached permissions", e);
    }
  }
  return DEFAULT_ROLE_PERMISSIONS;
}

export function saveRolePermissions(perms: Record<UserRole, RolePermissions>) {
  localStorage.setItem('swissledger_permissions_config', JSON.stringify(perms));
}

export function getUserAccounts(): UserAccount[] {
  const cached = localStorage.getItem('swissledger_user_accounts');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      console.error("Failed to parse cached accounts", e);
    }
  }
  return DEFAULT_ACCOUNTS;
}

export function saveUserAccounts(accounts: UserAccount[]) {
  localStorage.setItem('swissledger_user_accounts', JSON.stringify(accounts));
}

export function hasPermission(role: UserRole, permission: keyof RolePermissions): boolean {
  const perms = getRolePermissions();
  return perms[role]?.[permission] ?? false;
}
