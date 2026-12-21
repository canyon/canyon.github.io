// Every word and picture on the site. Edit here; the components only lay it out.
// Photographs are not here: they come from photos/ and the dashboard (src/lib/photos.ts).
import type { ImageMetadata } from 'astro';

import viewerCloud from '../assets/work/viewer-cloud.jpg';
import viewerDetail from '../assets/work/viewer-cloud-detail.jpg';
import viewerMap from '../assets/work/viewer-map.jpg';
import tcpServer from '../assets/work/tcptrace-server.jpg';
import tcpClient1 from '../assets/work/tcptrace-client-1.jpg';
import tcpClient2 from '../assets/work/tcptrace-client-2.jpg';
import resnetAugment from '../assets/work/resnet-augment.jpg';
import resnetConv1 from '../assets/work/resnet-conv1.jpg';
import resnetAccuracy from '../assets/work/resnet-accuracy.jpg';
import evergreenHome from '../assets/work/evergreen-home.jpg';
import evergreenServices from '../assets/work/evergreen-services.jpg';
import piBoard from '../assets/found/raspberry-pi-5.jpg';
import obdPort from '../assets/found/2016-07-odb-ii-connector-01.jpg';
import ottawa from '../assets/found/ottawa-rideau-canal-skating-chateau-laurier-parliament.jpg';
import portrait from '../assets/me/bronco.jpg';

import fordLogo from '../assets/logos/ford.png';
import evertzLogo from '../assets/logos/evertz.png';
import boschLogo from '../assets/logos/bosch.png';
import banmaLogo from '../assets/logos/banma.png';
import mcmasterLogo from '../assets/logos/mcmaster.png';
import awsLogo from '../assets/logos/aws.png';

export const profile = {
  name: 'Raymond Pi',
  legal: 'Yongqi Pi',
  role: 'Software developer at Ford',
  email: 'yongqi.pi@outlook.com',
  linkedin: 'https://www.linkedin.com/in/yongqi-pi/',
  github: 'https://github.com/canyon',
  city: 'Ottawa, Canada',
  timeZone: 'America/Toronto',
};

/* The address split at its @, so a narrow column wraps it there: `{emailUser}@<wbr />{emailDomain}`. */
export const [emailUser, emailDomain] = profile.email.split('@');

export const meta = {
  title: 'Raymond Pi, software developer at Ford in Ottawa',
  description:
    'Raymond (Yongqi) Pi, software developer at Ford in Ottawa: C++ on embedded Linux in cars, AI agents, test tooling, web apps and photographs.',
};

/* Section links: the header, the phone menu and the command menu (⌘K) all list these. */
export const nav = [
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Photographs', href: '#photographs' },
  { label: 'Contact', href: '#contact' },
];

/* The hero's photograph is the cover (the dashboard's Cover switch), else the newest featured one, else the newest.
   Under the name: `verb` and one of `things` at a time, a few seconds each; reduced motion keeps the first. */
export const hero = {
  name: 'Raymond Pi',
  verb: 'builds',
  things: ['car software', 'AI agents', 'test tooling', 'web apps'],
  sentence: 'Software developer at Ford in Ottawa, after Evertz, Bosch and Banma. On weekends I take photographs.',
  actions: [
    { label: 'See the work', href: '#work' },
    { label: 'Photographs', href: '/photographs/' },
  ],
};

/* The band under the hero. A value that is a plain number (with an optional %) counts up as it comes into view.
   `photographs` adds a last figure with the number of photographs on the site. */
export const figures = {
  items: [
    { value: '10 → 1', label: 'field crashes traced to one site, in a day' },
    { value: '95.1%', label: 'line coverage from tests AI agents wrote, was 81%' },
    { value: '3.1 s', label: 'from a log line to its source line, was 95–288 s' },
  ],
  photographs: 'photographs, most on a Fujifilm X-M5',
};

export const about = {
  portrait,
  portraitAlt: 'Raymond Pi in sunglasses beside a green Ford Bronco on an autumn street',
  lead: 'I work on the car’s central gateway at Ford: the embedded Linux computer between all of its networks.',
  paragraphs: [
    [
      {
        text: 'I write C++ for its diagnostics and key management, and I take the crashes nobody can reproduce, from core dumps, CAN traces and flaky test runs, and make them happen on demand. Around that I build the AI agents and tools that write unit tests, sort field crashes and map a log line back to its source.',
      },
    ],
    [
      { text: 'Before Ford I wrote C++ tracing tools at ' },
      { text: 'Evertz', href: 'https://evertz.com/' },
      { text: ', LiDAR and sensor-fusion code at ' },
      { text: 'Bosch', href: 'https://www.bosch.com.cn/' },
      { text: ', deployment pipelines at ' },
      { text: 'Banma', href: 'https://www.ebanma.com/' },
      { text: ' and robot tools at the ' },
      { text: 'Chinese Academy of Sciences', href: 'http://english.ia.cas.cn/' },
      { text: '. I studied at ' },
      { text: 'McMaster', href: 'https://www.mcmaster.ca/' },
      { text: ' and ' },
      { text: 'Dalian Maritime University', href: 'https://www.dlmu.edu.cn/' },
      { text: '. Away from work I take photographs, mostly on a Fujifilm X-M5.' },
    ],
  ],
  facts: [
    { label: 'Based in', value: 'Ottawa, Canada' },
    { label: 'Now', value: 'Ford, since April 2025' },
    { label: 'Languages', value: 'C++, Python, TypeScript' },
    { label: 'Speaks', value: 'English, Mandarin' },
  ],
};

/* Work at Ford: one card each, in this order on a 12-column grid (spans 7 5 / 5 7 / 4 4 4, then again).
   `show` is the card's picture: a rerun board the visitor can run (one run in `runs` crashes until the fix is
   chosen), coverage bars, a funnel, a flow of counts (a column of dots per step, `lead` in the signal colour) or a
   photograph. Cards side by side share a height, so pair a tall picture with a tall one. */
export interface Figure {
  big: string;
  small: string;
}

export type Show =
  | { kind: 'reruns'; runs: number; after: string }
  | { kind: 'bars'; label: string; rows: { name: string; before: number; after: number }[] }
  | { kind: 'funnel'; from: number; to: number; fromLabel: string; toLabel: string }
  | { kind: 'flow'; steps: { n: number; label: string; lead?: boolean }[] }
  | { kind: 'photo'; src: ImageMetadata; alt: string };

export interface WorkItem {
  id: string;
  name: string;
  tools: string;
  year: string;
  text: string;
  figures: Figure[];
  show?: Show;
}

export const work: { title: string; lead: string; items: WorkItem[] } = {
  title: 'Work',
  lead: 'Ford’s code stays at Ford, so these are the numbers: what broke, how often, and what it took.',
  items: [
    {
      id: 'ci-crash',
      name: 'A crash in 19 CI jobs',
      tools: 'GoogleTest, core dumps',
      year: '2025',
      text: 'Presubmit crashed at random in 19 jobs. Core dumps showed detached threads outliving their test fixtures; they are joined in TearDown now.',
      figures: [
        { big: '4–8', small: 'failures a day before' },
        { big: '0', small: 'in 50,000 reruns after' },
      ],
      show: { kind: 'reruns', runs: 200, after: 'After the fix: 0 failures in 50,000 reruns.' },
    },
    {
      id: 'diagnostics',
      name: 'Diagnostics over UDS',
      tools: 'ISO 14229, C++',
      year: '2026',
      text: 'GetDTC for the gateway and the ECUs behind it, and the cause behind 16 failed downloads and 16 read timeouts.',
      figures: [
        { big: '27 µs', small: 'to filter 65 trouble codes' },
        { big: '16', small: 'failed downloads sorted by NRC' },
      ],
      show: { kind: 'photo', src: obdPort, alt: 'The OBD-II diagnostics port under a car dashboard' },
    },
    {
      id: 'field-crashes',
      name: 'Ten field crashes, one cause',
      tools: 'cross-GDB, aarch64 core dumps',
      year: '2025',
      text: 'Ten crash reports from cars in the field, 23 frames symbolized by hand. All ten came from one site, two SIGABRT signatures, both matched to merged fixes.',
      figures: [
        { big: '10 → 1', small: 'reports to one site' },
        { big: '1 day', small: 'to close the duplicates' },
      ],
      show: {
        kind: 'flow',
        steps: [
          { n: 10, label: 'crash reports' },
          { n: 1, label: 'crash site', lead: true },
          { n: 2, label: 'SIGABRT signatures' },
          { n: 2, label: 'fixes merged' },
        ],
      },
    },
    {
      id: 'test-agents',
      name: 'AI agents that write tests',
      tools: 'multi-agent pipeline on Copilot',
      year: '2026',
      text: 'Agents write the unit tests, rerun each one 500 times and throw away anything that flakes once.',
      figures: [
        { big: '4.5×', small: 'faster than the scripts' },
        { big: '−56%', small: 'test code, same coverage' },
      ],
      show: {
        kind: 'bars',
        label: 'Unit-test coverage, before and after',
        rows: [
          { name: 'Line', before: 81.0, after: 95.1 },
          { name: 'Function', before: 73.5, after: 98.1 },
          { name: 'Branch', before: 67.8, after: 87.2 },
        ],
      },
    },
    {
      id: 'log-source',
      name: 'From log line to source line',
      tools: 'VS Code extension',
      year: '2026',
      text: 'Click a line in a log and land on the code that printed it, at the commit the car ran.',
      figures: [
        { big: '3.1 s', small: 'to source, was 95–288 s' },
        { big: '5,532', small: 'of 5,532 lines mapped right' },
        { big: '101', small: 'repositories indexed' },
      ],
    },
    {
      id: 'hangs',
      name: 'Hangs and deadlocks',
      tools: 'ASan, GDB, Valgrind',
      year: '2025–26',
      text: 'A 180 s Jenkins hang proved to be an ASan preload plus fork(), shown with a 70-line reproducer. A 3,600 s one was a leaked IPC retry thread.',
      figures: [
        { big: '8 of 8', small: 'runs hung, 0 of 8 fixed' },
        { big: '100/100', small: 'clean, from 5 crashes in 50' },
      ],
    },
    {
      id: 'triage',
      name: 'LLM triage, checked by hand',
      tools: 'agents with guardrails',
      year: '2026',
      text: 'Agents sort the field events and read 130 C++ modules; a person accepts or rejects every finding.',
      figures: [
        { big: '21', small: 'tickets filed, all verified' },
        { big: '16', small: 'fixes merged' },
      ],
      show: { kind: 'funnel', from: 4041, to: 132, fromLabel: 'raw field events', toLabel: 'need a person' },
    },
  ],
};

/* Things built on my own time: two to four pictures each, the first one shown, the next on hover. */
export interface Side {
  id: string;
  name: string;
  note: string;
  year: string;
  href: string;
  text: string;
  images: { src: ImageMetadata; alt: string; position?: string }[];
}

export const side: { title: string; items: Side[] } = {
  title: 'On my own time',
  items: [
    {
      id: 'tcptrace',
      name: 'TcpTrace',
      note: 'C++ TCP server, Perfetto traces',
      year: '2026',
      href: 'https://github.com/canyon/TcpTrace',
      text: 'A multi-threaded TCP server and clients that trace every message into a Perfetto timeline.',
      images: [
        { src: tcpClient2, alt: 'Perfetto timeline of the client sends', position: 'left' },
        { src: tcpServer, alt: 'Perfetto view of the server threads', position: 'left' },
        { src: tcpClient1, alt: 'Slice details for one client message', position: 'left' },
      ],
    },
    {
      id: 'viewer',
      name: '3D web viewer',
      note: 'point clouds and GeoJSON',
      year: '2025',
      href: 'https://3d-web-viewer-pearl.vercel.app/',
      text: 'React and Three.js. Drag in PCD, PLY, XYZ or GeoJSON files and look around.',
      images: [
        { src: viewerDetail, alt: 'A street point cloud rendered with Three.js' },
        { src: viewerCloud, alt: 'The viewer with a point cloud file open' },
        { src: viewerMap, alt: 'GeoJSON polygons on a map' },
      ],
    },
    {
      id: 'radar',
      name: 'Radar on a Pi',
      note: 'McMaster M.Eng. project',
      year: '2024',
      href: 'https://www.linkedin.com/in/yongqi-pi/overlay/1734576283687/single-media-viewer/',
      text: 'TI radar control ported to ARM64 on a Raspberry Pi 5, pthread bugs fixed. A patent application was filed.',
      images: [{ src: piBoard, alt: 'The Raspberry Pi 5 board' }],
    },
    {
      id: 'evergreen',
      name: 'Evergreen Path',
      note: 'immigration agency website',
      year: '2024',
      href: 'https://www.evergreenpathimmigration.com/',
      text: 'Built on Wix in English and Chinese for an immigration and study-abroad agency.',
      images: [
        { src: evergreenHome, alt: 'Home page of the Evergreen Path website', position: 'top' },
        { src: evergreenServices, alt: 'Services page with four destinations', position: 'top' },
      ],
    },
    {
      id: 'resnet',
      name: 'ResNetToy',
      note: 'ResNet on encrypted CIFAR',
      year: '2023',
      href: 'https://github.com/canyon/ResNetToy',
      text: 'Trains a ResNet on encrypted CIFAR images and draws what every layer sees.',
      images: [
        { src: resnetAugment, alt: 'Encrypted CIFAR training images' },
        { src: resnetConv1, alt: 'Feature maps after the first convolution' },
        { src: resnetAccuracy, alt: 'Accuracy curves for six runs' },
      ],
    },
  ],
};

/* Experience: one block per place, newest first. Each row is two-ended: what was done, and its number. */
export interface Row {
  name: string;
  value: string;
  href?: string;
}

export interface Place {
  id: string;
  name: string;
  role: string;
  where?: string;
  when: string;
  logo?: ImageMetadata;
  href?: string;
  rows: Row[];
}

export const experience: Place[] = [
  {
    id: 'ford',
    name: 'Ford Motor Company',
    role: 'Software developer, central gateway ECU: key management, then diagnostics',
    where: 'Ottawa',
    when: '2025 – now',
    logo: fordLogo,
    href: 'https://www.ford.ca/',
    rows: [
      { name: 'Traced 10 field crashes to one site and two SIGABRT signatures with GDB on core dumps', value: '10 → 1' },
      { name: 'Fixed a GoogleTest crash in 19 CI pipelines: detached threads outlived their fixtures', value: '0 in 50,000' },
      { name: 'Cleared an init-test crash and a mutex and epoll_wait deadlock found in core dumps', value: '100/100 clean' },
      { name: 'Proved a 180 s Jenkins hang was an ASan preload plus fork() deadlock, with a 70-line reproducer', value: '8/8 vs 0/8' },
      { name: 'Found a leaked IPC retry thread behind a 3,600 s CI hang after the GCC 9 to 13 move', value: '2 days' },
      { name: 'Hardened IPC decoders against malformed CAN-processor messages', value: '6 decoders' },
      { name: 'Implemented GetDTC over UDS for the gateway and remote ECUs', value: '27 µs' },
      { name: 'Raised key-management unit-test line coverage', value: '94.7 → 97.9%' },
      { name: 'Cut the key-management unit-test runtime with timeout hooks', value: '−56%' },
      { name: 'Designed multi-agent AI unit-test generation on Copilot', value: '81 → 95% lines' },
      { name: 'Built a VS Code extension that maps log lines to source, commit and line', value: '3.1 s p50' },
      { name: 'Automated core-dump triage as a CLI, Chrome extension, desktop app and agent skill', value: '36 PRs' },
      { name: 'Ran LLM static analysis over 130 C++ modules, every finding accepted or rejected by hand', value: '21 tickets' },
      { name: 'Showed 27.5 points of a branch-coverage gap were gcov artifacts', value: '53.6 → 72.9%' },
    ],
  },
  {
    id: 'evertz',
    name: 'Evertz Microsystems',
    role: 'Software developer, 12-month co-op',
    where: 'Burlington',
    when: '2023 – 24',
    logo: evertzLogo,
    href: 'https://evertz.com/',
    rows: [
      { name: 'Wrote a real-time C++ trace translator to Google Perfetto; diagnosis got faster', value: '−25% time' },
      { name: 'Put JPEG-XS into a custom FFmpeg build with multi-threaded RTP per RFC 9134', value: 'C++' },
      { name: 'Built a trace recorder in React, Next.js, Prisma and PostgreSQL', value: 'full stack' },
    ],
  },
  {
    id: 'bosch',
    name: 'Bosch China',
    role: 'Algorithm developer intern',
    where: 'Shanghai',
    when: '2021 – 22',
    logo: boschLogo,
    href: 'https://www.bosch.com.cn/',
    rows: [
      { name: 'Refactored a V2X ROS project with C++ design patterns', value: '−30% integration' },
      { name: 'Ray-traced free space on LiDAR point clouds with octree maps', value: 'LiDAR' },
      { name: 'Led a fusion framework for LiDAR, radar and camera occupancy grids', value: 'fusion' },
    ],
  },
  {
    id: 'banma',
    name: 'Banma Network Technology (Alibaba)',
    role: 'DevOps developer intern',
    where: 'Shanghai',
    when: '2021',
    logo: banmaLogo,
    href: 'https://www.ebanma.com/',
    rows: [
      { name: 'Automated deployment with Jenkins and Docker', value: '−50% time' },
      { name: 'Added RabbitMQ messaging between microservices', value: '−30% latency' },
      { name: 'Built a Node.js and ECharts monitor for cross-machine resource use', value: 'real time' },
      { name: 'Shipped microservice features for a DevOps platform in Django', value: '10+' },
    ],
  },
  {
    id: 'casia',
    name: 'Institute of Automation, Chinese Academy of Sciences',
    role: 'Software engineer intern',
    where: 'Beijing',
    when: '2021',
    href: 'http://english.ia.cas.cn/',
    rows: [
      { name: 'Wrote a PySerial controller for a robot’s motion system from its driver manual', value: 'Python' },
      { name: 'Built a 3D view of neural-network architectures in OpenGL and D3.js', value: 'OpenGL' },
    ],
  },
  {
    id: 'freelance',
    name: 'Websites for small businesses',
    role: 'Freelance',
    when: '2024',
    rows: [
      { name: 'Evergreen Path Immigration, on Wix', value: 'Wix', href: 'https://www.evergreenpathimmigration.com/' },
      { name: 'Offer Future, a Toronto study-abroad consultancy, on WordPress', value: 'WordPress' },
    ],
  },
  {
    id: 'mcmaster',
    name: 'McMaster University',
    role: 'M.Eng., Computing and Software, GPA 11/12',
    where: 'Hamilton',
    when: '2022 – 24',
    logo: mcmasterLogo,
    href: 'https://www.mcmaster.ca/',
    rows: [{ name: 'Radar and camera data platform on a Raspberry Pi 5, patent application filed', value: 'patent' }],
  },
  {
    id: 'aws',
    name: 'Amazon Web Services',
    role: 'AWS Certified Solutions Architect, Associate',
    when: 'certified',
    logo: awsLogo,
    href: 'https://www.credly.com/badges/97fe86f6-4bdb-4265-9c3d-5a3107ab3360',
    rows: [],
  },
  {
    id: 'dlmu',
    name: 'Dalian Maritime University',
    role: 'B.Eng., Software Engineering, GPA 85/100',
    where: 'Dalian',
    when: '2017 – 21',
    href: 'https://www.dlmu.edu.cn/',
    rows: [
      { name: 'National Second Prize, China Undergraduate Mathematical Contest in Modeling', value: '2019' },
      { name: 'Honorable Mention, MCM/ICM', value: '2019' },
      { name: 'Provincial Third Prize, Lanqiao Cup, C/C++', value: '2019' },
    ],
  },
];

export const record = {
  title: 'Experience',
  lead: 'Ford, then a co-op and three internships, websites for two small businesses, two degrees and a certificate.',
};

export const photographs = {
  title: 'Photographs',
  lead: 'Away from the bench. Most are from a Fujifilm X-M5 on the way to somewhere.',
  /** The photographs page, under its title. */
  page: 'Newest first. Open one for its date, place and camera settings; the arrow keys move between them.',
};

export const contact = {
  question: 'Something to build?',
  sentence: 'Write to me about car software, AI agents, test tooling, a website or a photograph you liked.',
  reply: 'I usually reply within a day.',
  photo: ottawa,
  photoAlt: 'Skaters on the Rideau Canal below the Château Laurier, Ottawa',
  photoCaption: 'The Rideau Canal in winter, Ottawa',
};

export const footer = {
  statement: 'Software and photographs, from Ottawa.',
  template: 'This site is open source. Fork it, change one file and add your photographs.',
};
