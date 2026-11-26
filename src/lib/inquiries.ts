export const INQUIRY_CONSTRAINTS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  PHONE_MIN: 9,
  PHONE_MAX: 20,
  PHONE_REGEX: /^(\+?[0-9]{9,15}|0[0-9]{8,10})$/,
  MESSAGE_MIN: 5,
  MESSAGE_MAX: 2000,
  NOTES_MAX: 1000,
  TOPICS: [
    'Hotspot Access',
    'Home PPPoE Setup',
    'Coverage Inquiry',
    'Technical Support',
    'Visit Shop',
    'Other',
  ] as const,
  STATUSES: ['new', 'in_progress', 'resolved'] as const,
};

export type InquiryTopic = (typeof INQUIRY_CONSTRAINTS.TOPICS)[number];
export type InquiryStatus = (typeof INQUIRY_CONSTRAINTS.STATUSES)[number];

export interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  topic: string;
  message: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}
