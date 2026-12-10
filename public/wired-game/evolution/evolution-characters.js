/* WIRED: The Evolution — v0.1.4 canonical character descriptions.
 * Character signatures and pairing bonuses are DESIGN PREVIEWS, not engine rules.
 * The existing assets and original WIRED card engine remain unchanged.
 */
(function () {
  'use strict';
  window.WiredEvolutionCharacters = Object.freeze({
    leaders: [
      {
        name: 'Mara Steele', title: 'The White Hat', shortTitle: 'White Hat', profession: 'Security Specialist / Ethical Hacker', art: 'security', stats: [21, 5, 3],
        backstory: 'Once hired to breach corporate defenses, Mara now defends networks by finding their weaknesses first.',
        strength: 'Network protection and threat intelligence', weakness: 'Ethical code: no offensive Hacked attacks',
        wired: {name: 'Zero Trust', effect: 'Blocks incoming Hacked attacks; you may initiate Hacked attacks. Audit counters remain legal.', status: 'active'},
        night: {name: 'Defensive Firewall', effect: 'All allies begin night combat with 3 Shield.', status: 'active'}
      },
      {
        name: 'Victor Chase', title: 'The Talent Broker', shortTitle: 'Talent Broker', profession: 'Elite Recruiter / Head Hunter', art: 'hunter', stats: [20, 5, 2],
        backstory: 'Victor built his career matching rare technical talent to impossible assignments—and keeping it there.',
        strength: 'Classification retention and recruitment intelligence', weakness: 'A protected Classification still uses one of your two slots',
        wired: {name: 'Lifetime Contract', effect: 'Choose a protected starting Classification; it uses one slot.', status: 'active'},
        night: {name: 'Talent Retention', effect: 'Recruited allies gain 10% maximum HP.', status: 'active'}
      },
      {
        name: 'Alexandra Grant', title: 'The Mentor', shortTitle: 'Mentor', profession: 'IT Supervisor / Workforce Trainer', art: 'supervisor', stats: [23, 4, 3],
        backstory: 'Alexandra turns inexperienced hires into dependable teams through patient training and firm standards.',
        strength: 'Reliable training and response to New Hire disruptions', weakness: 'Cannot initiate New Hire attacks under proposed training rules',
        wired: {name: 'Certified Workforce', effect: 'Certify one equipment per turn against New Hire. Cannot initiate New Hire attacks.', status: 'active'},
        night: {name: 'Training Academy', effect: 'Allied healing is 15% stronger.', status: 'active'}
      },
      {
        name: 'Nathan Volt', title: 'The Gridkeeper', shortTitle: 'Gridkeeper', profession: 'Facilities / Backup Power Specialist', art: 'facilities', stats: [22, 5, 2],
        backstory: 'Nathan kept vital systems running through blackouts, disasters, and every avoidable power failure.',
        strength: 'Power resilience and protected network branches', weakness: 'Cannot initiate Power Outage attacks under proposed rules',
        wired: {name: 'Backup Generator', effect: 'Choose one Switch branch to protect against Power Outage; protection may be reassigned once per turn. Cannot initiate Power Outage attacks.', status: 'active'},
        night: {name: 'Stable Grid', effect: 'All allies gain 1 DEF.', status: 'active'}
      },
      {
        name: 'Logan Mercer', title: 'The Builder', shortTitle: 'Builder', profession: 'Field Technician / Network Builder', art: 'fieldtech', stats: [19, 6, 2],
        backstory: 'Logan can assemble a working network from spare parts before anyone else finishes the blueprint.',
        strength: 'Fast installation, repairs, and efficient equipment moves', weakness: 'Proposed Work Orders restrict offensive actions on their turn',
        wired: {name: 'Work Orders', effect: 'Choose a hardware specialty. Activate Work Order before making moves for one extra matching equipment placement; offensive actions are restricted that turn.', status: 'active'},
        night: {name: 'Hardware Advantage', effect: 'Equipped allies gain 1 ATK.', status: 'active'}
      }
    ],
    supports: [
      {
        name: 'Oliver Reed', title: 'The Technician', shortTitle: 'Technician', profession: 'Helpdesk Technician', art: 'support-0', stats: [7, 1, 1],
        backstory: 'Oliver is the colleague everyone calls when a critical system breaks at the worst possible moment.',
        strength: 'Recovery and keeping weakened teammates fighting', weakness: 'Low DEF; vulnerable before his healing pays off',
        wired: {name: 'Helpdesk Recovery', effect: 'Proposed: retrieve one Helpdesk card from discard once per match.', status: 'preview'},
        night: {name: 'Emergency Repair', effect: 'Proposed: heal the weakest ally by 2 on every third personal turn.', status: 'preview'}
      },
      {
        name: 'Lucy Hayes', title: 'The Guardian', shortTitle: 'Guardian', profession: 'Security Officer', art: 'support-lucy', stats: [8, 1, 1],
        backstory: 'Lucy is a steady security professional who would rather intercept danger than chase glory.',
        strength: 'High defense and protecting the Leader', weakness: 'Lower attack; prioritizes defense over damage',
        wired: {name: 'Secured Recovery', effect: 'Proposed: retrieve one Secured card from discard once per match.', status: 'preview'},
        night: {name: 'Guardian Shield', effect: 'Proposed: Leader begins combat with 4 Shield.', status: 'preview'}
      },
      {
        name: 'Maya Chen', title: 'The Analyst', shortTitle: 'Analyst', profession: 'Data Analyst / Systems Researcher', art: 'support-2', stats: [6, 2, 0],
        backstory: 'Maya finds patterns in network traffic and opponents’ decisions that others overlook.',
        strength: 'Card information and offensive planning', weakness: 'Lowest HP among supports and low DEF',
        wired: {name: 'Predictive Scan', effect: 'Proposed: inspect the next three draw cards once per match.', status: 'preview'},
        night: {name: 'Battle Forecast', effect: 'Proposed: Leader gains 1 ATK.', status: 'preview'}
      },
      {
        name: 'Nikhil Patel', title: 'The Recruiter', shortTitle: 'Recruiter', profession: 'Talent Acquisition Specialist', art: 'support-nikhil', stats: [7, 1, 1],
        backstory: 'Nikhil combines people skills with market knowledge to find the right specialist at the right price.',
        strength: 'Talent insights and lower recruitment costs', weakness: 'Light armor; economic benefit needs recruiting opportunities',
        wired: {name: 'Talent Intelligence', effect: 'Proposed: reveal which opponents have Head Hunter using actual match information.', status: 'preview'},
        night: {name: 'Recruitment Network', effect: 'Proposed: first recruit purchase each day costs 1 less BTC, to a minimum cost of 1.', status: 'preview'}
      }
    ],
    pairings: {
      '0:1': {name: 'Impenetrable Network', effect: 'Proposed: coordinate security shields and defensive responses.'},
      '0:2': {name: 'Threat Intelligence', effect: 'Proposed: combine ethical defense with legitimate card information.'},
      '1:3': {name: 'Talent Acquisition', effect: 'Proposed: smarter talent scouting and recruitment discounts.'},
      '2:0': {name: 'Workforce Development', effect: 'Proposed: training and repair reinforce the same team.'},
      '4:0': {name: 'Rapid Recovery', effect: 'Proposed: quicker hardware repairs supported by helpdesk care.'}
    },
    fallbackPairing: {name: 'Adaptive Partnership', effect: 'Pairing-specific bonus not defined yet; all Leader–Support pairs remain playable.'}
  });
}());
