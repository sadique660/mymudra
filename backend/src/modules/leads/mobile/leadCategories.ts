// Lead categorization by role
// Defines which lead statuses belong to which category for each role

export type LeadCategory = 'assigned' | 'followup' | 'field_visit' | 'rescheduled';

interface RoleLeadCategories {
  assigned: string[];  // Fresh leads assigned to this role
  followup: string[];  // Followup leads for this role
  fieldVisit?: string[];  // Field visit leads (for roles that handle field visits)
  rescheduled?: string[]; // Rescheduled followups
}

// Default telecaller categories
const TELECALLER_DEFAULT: RoleLeadCategories = {
  assigned: ['NEW', 'CONTACTED'],
  followup: ['FOLLOW_UP'],
};

// Define lead categories for each role
const ROLE_LEAD_CATEGORIES: Record<string, RoleLeadCategories> = {
  TELECALLER: TELECALLER_DEFAULT,
  FIELD_AGENT: {
    assigned: ['ASSIGNED_TO_FIELD'],
    followup: [],
    fieldVisit: ['ASSIGNED_TO_FIELD'],
    rescheduled: ['FILED_VISIT_FOLLOW_UP'],
  },
  SENIOR: {
    assigned: ['ASSIGNED_TO_SENIOR'],
    followup: ['FOLLOW_UP'], // Can also handle telecaller followups
    fieldVisit: ['ASSIGNED_TO_FIELD'], // Can also handle field visits
    rescheduled: ['FILED_VISIT_FOLLOW_UP'],
  },
  SUPERVISOR: {
    assigned: ['ASSIGNED_TO_SUPERVISOR'],
    followup: ['FOLLOW_UP'],
    fieldVisit: ['ASSIGNED_TO_FIELD'],
    rescheduled: ['FILED_VISIT_FOLLOW_UP'],
  },
};

/**
 * Get lead statuses for a specific category and role
 */
export function getLeadStatusesForRole(
  role: string,
  category: LeadCategory
): string[] {
  const roleCategories = ROLE_LEAD_CATEGORIES[role] || TELECALLER_DEFAULT;

  switch (category) {
    case 'assigned':
      return roleCategories.assigned;
    case 'followup':
      return roleCategories.followup;
    case 'field_visit':
      return roleCategories.fieldVisit || [];
    case 'rescheduled':
      return roleCategories.rescheduled || [];
    default:
      return [];
  }
}

/**
 * Get all lead statuses that a role can work with
 */
export function getAllLeadStatusesForRole(role: string): string[] {
  const roleCategories = ROLE_LEAD_CATEGORIES[role] || TELECALLER_DEFAULT;
  const allStatuses = new Set<string>();

  roleCategories.assigned.forEach(s => allStatuses.add(s));
  roleCategories.followup.forEach(s => allStatuses.add(s));
  roleCategories.fieldVisit?.forEach(s => allStatuses.add(s));
  roleCategories.rescheduled?.forEach(s => allStatuses.add(s));

  return Array.from(allStatuses);
}

/**
 * Check if a lead status is a "followup" type for the given role
 */
export function isFollowupStatusForRole(status: string, role: string): boolean {
  const roleCategories = ROLE_LEAD_CATEGORIES[role] || TELECALLER_DEFAULT;
  return (
    roleCategories.followup.includes(status) ||
    (roleCategories.rescheduled?.includes(status) || false)
  );
}

/**
 * Check if a lead status is an "assigned/fresh" type for the given role
 */
export function isAssignedStatusForRole(status: string, role: string): boolean {
  const roleCategories = ROLE_LEAD_CATEGORIES[role] || TELECALLER_DEFAULT;
  return roleCategories.assigned.includes(status);
}

/**
 * Get role-specific lead categories with their statuses
 */
export function getRoleLeadCategories(role: string): RoleLeadCategories {
  return ROLE_LEAD_CATEGORIES[role] || TELECALLER_DEFAULT;
}
