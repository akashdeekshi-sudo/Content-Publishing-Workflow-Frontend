export const ROLES = Object.freeze({
  AUTHOR: 'AUTHOR',
  EDITOR: 'EDITOR',
});

export const CONTENT_STATUS = Object.freeze({
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  PUBLISHED: 'PUBLISHED',
  REJECTED: 'REJECTED',
});

export const STATUS_META = Object.freeze({
  [CONTENT_STATUS.DRAFT]: {
    label: 'Draft',
    description: 'Editable work in progress',
    tone: 'neutral',
  },
  [CONTENT_STATUS.SUBMITTED]: {
    label: 'Submitted',
    description: 'Awaiting editorial review',
    tone: 'info',
  },
  [CONTENT_STATUS.PUBLISHED]: {
    label: 'Published',
    description: 'Live and permanently immutable',
    tone: 'success',
  },
  [CONTENT_STATUS.REJECTED]: {
    label: 'Rejected',
    description: 'Returned with editorial feedback',
    tone: 'danger',
  },
});

export const CONTENT_LIMITS = Object.freeze({
  TITLE_MAX: 200,
  BODY_MAX: 50000,
  PASSWORD_MIN: 8,
});

export const AUTH_STORAGE_KEY = 'cpw_auth_session';
export const EDITOR_HISTORY_STORAGE_PREFIX = 'cpw_editor_decisions_';
