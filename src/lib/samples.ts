import type { FormSpec } from './spec';

/** Hand-written example specs. Used for "Try a sample" without an API key, and as eval references. */
export const SAMPLES: { id: string; description: string; spec: FormSpec }[] = [
  {
    id: 'rsvp',
    description: 'RSVP for a team offsite dinner on March 14. Name, email, whether they are coming, dietary needs, and how many guests (0 to 2).',
    spec: {
      title: 'Team offsite dinner RSVP',
      description: 'Dinner on March 14. Let us know by March 7.',
      submitLabel: 'Send RSVP',
      fields: [
        { name: 'fullName', label: 'Full name', type: 'text', required: true, helpText: null, placeholder: null, options: null, min: null, max: null },
        { name: 'email', label: 'Email', type: 'email', required: true, helpText: null, placeholder: 'you@company.com', options: null, min: null, max: null },
        { name: 'attending', label: 'Are you coming?', type: 'radio', required: true, helpText: null, placeholder: null, options: ['Yes', 'No', 'Maybe'], min: null, max: null },
        { name: 'guests', label: 'Guests', type: 'number', required: false, helpText: 'Up to 2 guests.', placeholder: null, options: null, min: 0, max: 2 },
        { name: 'dietaryNeeds', label: 'Dietary needs', type: 'textarea', required: false, helpText: 'Allergies or preferences, up to 300 characters.', placeholder: null, options: null, min: null, max: 300 },
      ],
    },
  },
  {
    id: 'bug',
    description: 'Bug report for our web app: summary, steps to reproduce, severity (low, medium, high, critical), browser, a URL where it happens, and an optional email for follow-up.',
    spec: {
      title: 'Report a bug',
      description: null,
      submitLabel: 'Send bug report',
      fields: [
        { name: 'summary', label: 'Summary', type: 'text', required: true, helpText: 'One line, up to 120 characters.', placeholder: null, options: null, min: 5, max: 120 },
        { name: 'steps', label: 'Steps to reproduce', type: 'textarea', required: true, helpText: null, placeholder: '1. Go to…\n2. Click…', options: null, min: null, max: null },
        { name: 'severity', label: 'Severity', type: 'select', required: true, helpText: null, placeholder: null, options: ['Low', 'Medium', 'High', 'Critical'], min: null, max: null },
        { name: 'browser', label: 'Browser', type: 'text', required: false, helpText: null, placeholder: 'Chrome 141 on macOS', options: null, min: null, max: null },
        { name: 'pageUrl', label: 'Page where it happens', type: 'url', required: false, helpText: null, placeholder: 'https://', options: null, min: null, max: null },
        { name: 'contactEmail', label: 'Email for follow-up', type: 'email', required: false, helpText: null, placeholder: null, options: null, min: null, max: null },
      ],
    },
  },
  {
    id: 'newsletter',
    description: 'Newsletter signup with email, first name, topics (Frontend, AI, Career) and a required checkbox to agree to the privacy policy.',
    spec: {
      title: 'Join the newsletter',
      description: 'One email a week. Unsubscribe any time.',
      submitLabel: 'Subscribe',
      fields: [
        { name: 'email', label: 'Email', type: 'email', required: true, helpText: null, placeholder: null, options: null, min: null, max: null },
        { name: 'firstName', label: 'First name', type: 'text', required: false, helpText: null, placeholder: null, options: null, min: null, max: null },
        { name: 'topic', label: 'Topic you care about most', type: 'radio', required: true, helpText: null, placeholder: null, options: ['Frontend', 'AI', 'Career'], min: null, max: null },
        { name: 'privacyConsent', label: 'I agree to the privacy policy', type: 'checkbox', required: true, helpText: null, placeholder: null, options: null, min: null, max: null },
      ],
    },
  },
];
