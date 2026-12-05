import type { FieldType } from '../src/lib/spec';

export interface Expectation {
  /** Matched against the field label, case-insensitive. */
  label: RegExp;
  type?: FieldType | FieldType[];
  required?: boolean;
  /** For select and radio fields: options that must be offered. */
  options?: string[];
}

export interface EvalCase {
  id: string;
  description: string;
  expect: Expectation[];
  maxFields: number;
}

export const CASES: EvalCase[] = [
  {
    id: 'rsvp',
    description: 'RSVP for a team offsite dinner on March 14. Name, email, whether they are coming, dietary needs, and how many guests (0 to 2).',
    expect: [
      { label: /name/, type: 'text', required: true },
      { label: /email/, type: 'email', required: true },
      { label: /coming|attend/, type: ['radio', 'select', 'checkbox'], required: true },
      { label: /guest/, type: 'number' },
      { label: /diet|allerg/, required: false },
    ],
    maxFields: 7,
  },
  {
    id: 'bug',
    description: 'Bug report for our web app: summary, steps to reproduce, severity (low, medium, high, critical), browser, a URL where it happens, and an optional email for follow-up.',
    expect: [
      { label: /summary|title/, required: true },
      { label: /steps/, type: 'textarea', required: true },
      { label: /severity/, type: ['select', 'radio'], required: true, options: ['Low', 'Medium', 'High', 'Critical'] },
      { label: /url|page|link/, type: 'url' },
      { label: /email/, type: 'email', required: false },
    ],
    maxFields: 8,
  },
  {
    id: 'newsletter',
    description: 'Newsletter signup with email, first name, topics (Frontend, AI, Career) and a required checkbox to agree to the privacy policy.',
    expect: [
      { label: /email/, type: 'email', required: true },
      { label: /first name|name/, required: false },
      { label: /topic/, type: ['radio', 'select', 'checkbox'], options: ['Frontend', 'AI', 'Career'] },
      { label: /privacy|agree/, type: 'checkbox', required: true },
    ],
    maxFields: 6,
  },
  {
    id: 'volunteer',
    description: 'Volunteer signup for a beach cleanup: name, email, phone, which Saturday they can come (June 6, 13 or 20), and T-shirt size (S, M, L, XL).',
    expect: [
      { label: /name/, required: true },
      { label: /email/, type: 'email' },
      { label: /phone/, type: 'tel' },
      { label: /saturday|date|day/, type: ['radio', 'select'], options: ['June 6', 'June 13', 'June 20'] },
      { label: /shirt|size/, type: ['radio', 'select'], options: ['S', 'M', 'L', 'XL'] },
    ],
    maxFields: 7,
  },
  {
    id: 'demo',
    description: 'Request a product demo: work email, company name, company size (1-10, 11-50, 51-200, 201+), and what they want to see. Keep it short.',
    expect: [
      { label: /email/, type: 'email', required: true },
      { label: /company( name)?$|organization/, required: true },
      { label: /size|employees/, type: ['select', 'radio'], options: ['1-10', '11-50', '51-200', '201+'] },
      { label: /see|interest|goal|looking/, type: ['textarea', 'text'] },
    ],
    maxFields: 6,
  },
];
