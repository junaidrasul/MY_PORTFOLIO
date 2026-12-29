/*
  Project details. This is the one file to edit when you have more to show.

  For each project you can fill in:
    cover  Image shown on the card and at the top of the detail view.
           Put the file in assets/img/projects/ and write its path here.
           While it is empty, the drawn illustration is used.
    shots  Extra screenshots for the detail view: [{ src: '...', alt: '...' }]
    demo   Live URL. A "Live demo" button appears once this is set.
    repo   Source URL. A "Source code" button appears once this is set.

  See assets/img/projects/README.md for image sizes.
*/
window.PROJECTS = {
  /* The first four descriptions are drafts based on the project titles.
     Check every line against what you actually built. */
  hospital: {
    title: 'AI-Powered Hospital Management System',
    summary: 'A single system for the people who run a hospital day to day, with an AI layer that helps staff find and summarise information.',
    points: {
      'What it covers': [
        'Patient records, appointments and departments in one place',
        'Separate access for administrators, doctors and front-desk staff',
        'AI assistance for summarising and searching information'
      ],
      'Where the engineering effort goes': [
        'Role-based access control, because not everyone may see every record',
        'Keeping AI output advisory, with a person making the decision',
        'A data model that stays consistent across departments'
      ]
    },
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'OpenAI API', 'RBAC'],
    cover: '', shots: [], demo: '', repo: ''
  },
  clinic: {
    title: 'Smart Clinic & Telemedicine Platform',
    summary: 'Booking, consultation and follow-up for clinics that see patients both in person and online.',
    points: {
      'What it covers': [
        'Appointment booking for clinic visits and remote consultations',
        'Online consultations between doctor and patient',
        'Patient history available before and after each visit'
      ],
      'Where the engineering effort goes': [
        'Real-time messaging and presence during a consultation',
        'Preventing double bookings when several people book at once',
        'Protecting patient data with token-based authentication and roles'
      ]
    },
    stack: ['React.js', 'Node.js', 'Express.js', 'Socket.io', 'MongoDB', 'JWT'],
    cover: '', shots: [], demo: '', repo: ''
  },
  travel: {
    title: 'AI-Driven Travel Booking & Itinerary Platform',
    summary: 'Travel booking where an AI planner turns a traveller’s preferences into a day-by-day itinerary.',
    points: {
      'What it covers': [
        'Searching for and booking travel',
        'AI-generated itineraries based on dates, budget and interests',
        'Editing a generated plan rather than starting again'
      ],
      'Where the engineering effort goes': [
        'Getting structured, valid itinerary data out of a language model',
        'Caching repeated searches to keep pages quick and API costs down',
        'Server-rendered pages for speed and search visibility'
      ]
    },
    stack: ['Next.js', 'TypeScript', 'Node.js', 'OpenAI API', 'MongoDB', 'Redis'],
    cover: '', shots: [], demo: '', repo: ''
  },
  events: {
    title: 'Event Management & Ticketing System',
    summary: 'Tools for organisers to publish events and sell tickets, and for attendees to book and check in.',
    points: {
      'What it covers': [
        'Creating and managing events and ticket types',
        'Ticket booking for attendees',
        'Organiser and attendee accounts with different permissions'
      ],
      'Where the engineering effort goes': [
        'Never selling the same ticket twice under simultaneous demand',
        'Live availability, so buyers see what is really left',
        'Tickets that are quick to verify at the door'
      ]
    },
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Redis', 'Socket.io'],
    cover: '', shots: [], demo: '', repo: ''
  },

  analytics: {
    title: 'Enterprise Real-Time Analytics Dashboard',
    summary: 'Operations teams needed immediate visibility into server health, platform throughput and spikes in user activity across distributed services.',
    points: {
      'What I built': [
        'An event-driven Node.js and Express backend with Socket.io channels for push alerts',
        'Modular React and Tailwind CSS dashboards with interactive charts and automated daily reports',
        'Docker containers and a CI/CD pipeline deploying to AWS EC2'
      ],
      'Result': ['Live operational alerts and throughput diagnostics, running at 99.9% availability on AWS EC2']
    },
    stack: ['React.js', 'Node.js', 'Express.js', 'Socket.io', 'MongoDB', 'Docker', 'AWS EC2', 'Tailwind CSS'],
    cover: '', shots: [], demo: '', repo: ''
  },
  commerce: {
    title: 'Multi-Tenant E-Commerce & Inventory Platform',
    summary: 'Store managers, warehouse handlers and retail buyers shared one platform, with heavy catalogue traffic and strict rules about who can do what.',
    points: {
      'What I built': [
        'Next.js and Node.js portals with fine-grained roles and JWT rotation',
        'Restructured MongoDB schemas with compound indexes, and hot catalogue queries served from Redis',
        'An Nginx reverse proxy with SSL/TLS termination and Gzip compression'
      ],
      'Result': ['Faster catalogue responses through Redis, with access rules enforced for every role']
    },
    stack: ['Next.js', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'Redis', 'JWT', 'Nginx'],
    cover: '', shots: [], demo: '', repo: ''
  },
  documents: {
    title: 'Cloud Document & Workflow Management System',
    summary: 'Sending large files through the Node.js server used too much memory and slowed down approvals when many people worked at once.',
    points: {
      'What I built': [
        'Direct browser-to-S3 uploads using short-lived pre-signed URLs',
        'Approval permissions, digital sign-offs and file versioning in Node.js and TypeScript',
        'A reusable React and TypeScript component library, released through GitHub Actions and Docker'
      ],
      'Result': ['60% less payload passing through the backend servers']
    },
    stack: ['React.js', 'TypeScript', 'Node.js', 'Express.js', 'AWS S3', 'GitHub Actions', 'Docker'],
    cover: '', shots: [], demo: '', repo: ''
  }
};
