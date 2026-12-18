// Every word and picture on the page. Edit here; the components only lay it out.
import type { ImageMetadata } from 'astro';

import viewerCloud from '../assets/work/viewer-cloud.jpg';
import viewerDetail from '../assets/work/viewer-cloud-detail.jpg';
import viewerMap from '../assets/work/viewer-map.jpg';
import tcpServer from '../assets/work/tcptrace-server.jpg';
import tcpClient1 from '../assets/work/tcptrace-client-1.jpg';
import tcpClient2 from '../assets/work/tcptrace-client-2.jpg';
import resnetAugment from '../assets/work/resnet-augment.jpg';
import resnetConv1 from '../assets/work/resnet-conv1.jpg';
import resnetLayer2 from '../assets/work/resnet-layer2.jpg';
import resnetLayers from '../assets/work/resnet-layers.jpg';
import resnetOutput from '../assets/work/resnet-output.jpg';
import resnetAccuracy from '../assets/work/resnet-accuracy.jpg';
import evergreenHome from '../assets/work/evergreen-home.jpg';
import evergreenServices from '../assets/work/evergreen-services.jpg';
import evergreenPhone from '../assets/work/evergreen-phone.jpg';
import piBoard from '../assets/found/raspberry-pi-5.jpg';
import obdPort from '../assets/found/2016-07-odb-ii-connector-01.jpg';
import obdTall from '../assets/found/obd-port-tall.jpg';
import lidar from '../assets/found/ouster-os1-64-lidar-point-cloud-of.png';
import ottawa from '../assets/found/ottawa-rideau-canal-skating-chateau-laurier-parliament.jpg';
import niagara from '../assets/me/niagara.jpg';

import fordLogo from '../assets/logos/ford.png';
import evertzLogo from '../assets/logos/evertz.png';
import boschLogo from '../assets/logos/bosch.png';
import banmaLogo from '../assets/logos/banma.png';
import mcmasterLogo from '../assets/logos/mcmaster.png';
import awsLogo from '../assets/logos/aws.png';

export const profile = {
  name: 'Raymond Pi',
  legal: 'Yongqi Pi',
  email: 'yongqi.pi@outlook.com',
  linkedin: 'https://www.linkedin.com/in/yongqi-pi/',
  github: 'https://github.com/canyon',
  city: 'Ottawa, Canada',
  timeZone: 'America/Toronto',
};

/* The address split at its @, so a narrow column wraps it there: `{emailUser}@<wbr />{emailDomain}`. */
export const [emailUser, emailDomain] = profile.email.split('@');

export const hero = {
  lines: ['Raymond Pi', 'finds crashes'],
  sentence:
    'Embedded C++ at Ford in Ottawa. I make rare crashes reproducible, build AI test tools and take photographs.',
  action: { label: 'See the work', href: '#work' },
};

export const nav = [
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Photographs', href: '#photographs' },
  { label: 'Contact', href: '#contact' },
];

/* Hero ring, clockwise from the top. `label` names the project a frame links to and is its link text.
   `portrait` frames are 3:4, the rest 4:3; `phone` frames stay on small screens. */
export interface RingFrame { src: ImageMetadata; to: string; label: string; portrait?: boolean; phone?: boolean; position?: string }
export const ring: RingFrame[] = [
  { src: viewerDetail, to: '#p-viewer', label: '3D web viewer, 2025', phone: true },
  { src: resnetConv1, to: '#p-resnet', label: 'ResNetToy, 2023', portrait: true },
  { src: tcpClient2, to: '#p-tcptrace', label: 'TcpTrace, 2026', phone: true },
  { src: evergreenPhone, to: '#p-evergreen', label: 'Evergreen Path website, 2024', portrait: true, phone: true },
  { src: obdPort, to: '#diagnostics', label: 'Diagnostics over UDS, Ford, 2026', phone: true },
  { src: resnetOutput, to: '#p-resnet', label: 'ResNetToy, 2023', portrait: true, phone: true },
  { src: viewerMap, to: '#p-viewer', label: '3D web viewer, 2025' },
  { src: piBoard, to: '#p-radar', label: 'Radar on a Pi, McMaster, 2024', phone: true },
  { src: resnetAugment, to: '#p-resnet', label: 'ResNetToy, 2023', portrait: true, phone: true },
  { src: tcpServer, to: '#p-tcptrace', label: 'TcpTrace, 2026' },
  { src: evergreenHome, to: '#p-evergreen', label: 'Evergreen Path website, 2024', phone: true },
  { src: lidar, to: '#bosch', label: 'LiDAR free space, Bosch, 2022', phone: true },
  { src: resnetLayer2, to: '#p-resnet', label: 'ResNetToy, 2023', portrait: true },
  { src: viewerCloud, to: '#p-viewer', label: '3D web viewer, 2025', phone: true },
  { src: ottawa, to: '#contact', label: 'Ottawa, home since 2025', portrait: true, phone: true, position: 'right' },
  { src: resnetAccuracy, to: '#p-resnet', label: 'ResNetToy, 2023', phone: true },
  { src: evergreenServices, to: '#p-evergreen', label: 'Evergreen Path website, 2024' },
  { src: tcpClient1, to: '#p-tcptrace', label: 'TcpTrace, 2026', portrait: true },
  { src: resnetLayers, to: '#p-resnet', label: 'ResNetToy, 2023' },
];

export const about = {
  portrait: niagara,
  portraitAlt: 'Raymond Pi in front of Niagara Falls under a rainbow',
  facts: ['Ottawa, Canada', 'At Ford since April 2025'],
  lead: 'Yongqi “Raymond” Pi, software developer at Ford in Ottawa.',
  rest:
    ' I work on the car’s central gateway ECU, an embedded Linux computer between its networks. I take the crashes nobody can reproduce, from core dumps, CAN traces and flaky test runs, make them happen on demand and fix them. I also build AI agents that write and check unit tests.',
  // The second paragraph, as text runs; runs with `href` are linked names.
  second: [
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
    { text: '. Away from work I take photographs.' },
  ],
};

/* Work: one strip per project. Frames are pictures, or title cards drawn from the real numbers.
   `reruns` is the live frame: the visitor reruns a test that crashes once in `runs` runs. */
export type Frame =
  | { kind: 'image'; src: ImageMetadata; alt: string; ratio: number; position?: string }
  | { kind: 'figure'; big: string; small: string }
  | { kind: 'text'; text: string }
  | { kind: 'bars'; label: string; rows: { name: string; before: number; after: number }[] }
  | { kind: 'reruns'; big: string; small: string; runs: number };

export interface Project { id: string; group: 'ford' | 'elsewhere'; name: string; note: string; year: string; href?: string; frames: Frame[] }

export const projects: Project[] = [
  {
    id: 'ci-crash', group: 'ford', name: 'A crash in 19 CI jobs', note: 'GoogleTest use-after-free', year: '2025',
    frames: [
      { kind: 'figure', big: '19 jobs', small: 'in presubmit, crashing at random' },
      { kind: 'reruns', big: '1 in 200', small: 'runs reproduced it', runs: 200 },
      { kind: 'text', text: 'Core dumps showed detached threads outliving their test fixtures. Joined in TearDown.' },
      { kind: 'figure', big: '50,000', small: 'reruns after the fix, 0 failures' },
      { kind: 'figure', big: '4–8 a day', small: 'failures before the fix' },
    ],
  },
  {
    id: 'viewer', group: 'elsewhere', name: '3D web viewer', note: 'point clouds and GeoJSON', year: '2025',
    href: 'https://3d-web-viewer-pearl.vercel.app/',
    frames: [
      { kind: 'image', src: viewerDetail, alt: 'Street point cloud rendered with Three.js', ratio: 1.6 },
      { kind: 'image', src: viewerCloud, alt: 'Viewer with a point cloud file open', ratio: 1.6 },
      { kind: 'image', src: viewerMap, alt: 'GeoJSON polygons on a map', ratio: 1.6 },
      { kind: 'text', text: 'React and Three.js. Drag in PCD, PLY, XYZ, TXT or GeoJSON files.' },
    ],
  },
  {
    id: 'test-agents', group: 'ford', name: 'AI agents that write tests', note: 'multi-agent Copilot pipeline', year: '2026',
    frames: [
      { kind: 'figure', big: '4.5×', small: 'faster than the script baseline' },
      { kind: 'figure', big: '500 reruns', small: 'per test, zero flakes allowed' },
      { kind: 'figure', big: '−56%', small: 'test code for the same coverage' },
      {
        kind: 'bars',
        label: 'Unit-test coverage, before and after',
        rows: [
          { name: 'Line', before: 81.0, after: 95.1 },
          { name: 'Function', before: 73.5, after: 98.1 },
          { name: 'Branch', before: 67.8, after: 87.2 },
        ],
      },
    ],
  },
  {
    id: 'tcptrace', group: 'elsewhere', name: 'TcpTrace', note: 'C++ TCP, Perfetto traces', year: '2026',
    href: 'https://github.com/canyon/TcpTrace',
    frames: [
      { kind: 'image', src: tcpClient2, alt: 'Perfetto timeline of client sends', ratio: 1.5, position: 'left' },
      { kind: 'image', src: tcpServer, alt: 'Perfetto view of the server threads', ratio: 1.3, position: 'left' },
      { kind: 'text', text: 'A multi-threaded C++ TCP server and clients that trace every message.' },
      { kind: 'image', src: tcpClient1, alt: 'Slice details for one client message', ratio: 1.3, position: 'right' },
    ],
  },
  {
    id: 'field-crashes', group: 'ford', name: 'Ten field crashes, one cause', note: 'GDB on core dumps', year: '2025',
    frames: [
      { kind: 'figure', big: '10 crashes', small: 'reported from cars in the field' },
      { kind: 'text', text: 'Cross-GDB on aarch64 core dumps, 23 frames symbolized by hand.' },
      { kind: 'figure', big: '1 site', small: 'behind all ten' },
      { kind: 'figure', big: '2 SIGABRTs', small: 'signatures matched to merged fixes' },
      { kind: 'figure', big: '1 day', small: 'to close the duplicates' },
    ],
  },
  {
    id: 'evergreen', group: 'elsewhere', name: 'Evergreen Path', note: 'immigration agency website', year: '2024',
    href: 'https://www.evergreenpathimmigration.com/',
    frames: [
      { kind: 'image', src: evergreenHome, alt: 'Home page of the Evergreen Path website', ratio: 1.68 },
      { kind: 'image', src: evergreenPhone, alt: 'The website on a phone', ratio: 0.58, position: 'top' },
      { kind: 'image', src: evergreenServices, alt: 'Services page with four destinations', ratio: 1.9 },
      { kind: 'text', text: 'Built on Wix in English and Chinese for an immigration and study-abroad agency.' },
    ],
  },
  {
    id: 'log-source', group: 'ford', name: 'From log line to source line', note: 'VS Code extension', year: '2026',
    frames: [
      { kind: 'figure', big: '5,532', small: 'of 5,532 reference lines mapped right' },
      { kind: 'figure', big: '3.1 s', small: 'click to source, was 95–288 s' },
      { kind: 'figure', big: '101 repos', small: '326,175 log patterns indexed' },
      { kind: 'figure', big: '170 ms', small: 'to open a log, was 2.2 s' },
    ],
  },
  {
    id: 'radar', group: 'elsewhere', name: 'Radar on a Pi', note: 'McMaster M.Eng. project', year: '2024',
    href: 'https://www.linkedin.com/in/yongqi-pi/overlay/1734576283687/single-media-viewer/',
    frames: [
      { kind: 'image', src: piBoard, alt: 'Raspberry Pi 5 board', ratio: 1.35 },
      { kind: 'text', text: 'TI radar-control C++ ported to ARM64 on a Raspberry Pi 5, pthread bugs fixed.' },
      { kind: 'figure', big: 'Patent', small: 'application filed for the platform' },
      { kind: 'image', src: piBoard, alt: 'The board’s USB and Ethernet ports', ratio: 0.8, position: 'right' },
    ],
  },
  {
    id: 'hangs', group: 'ford', name: 'Hangs and deadlocks', note: 'ASan, GDB, Valgrind', year: '2025–26',
    frames: [
      { kind: 'figure', big: '8 of 8', small: 'runs hung with ASan preload and fork(), 0 of 8 fixed' },
      { kind: 'figure', big: '3,600 s', small: 'CI hang: a leaked IPC retry thread' },
      { kind: 'figure', big: '100/100', small: 'clean runs, from 5 crashes in 50' },
      { kind: 'figure', big: '500×', small: 'every test rerun, 0 failures' },
    ],
  },
  {
    id: 'resnet', group: 'elsewhere', name: 'ResNetToy', note: 'ResNet on encrypted CIFAR', year: '2023',
    href: 'https://github.com/canyon/ResNetToy',
    frames: [
      { kind: 'image', src: resnetAugment, alt: 'Encrypted CIFAR training images', ratio: 2 },
      { kind: 'image', src: resnetConv1, alt: 'Feature maps after the first convolution', ratio: 1 },
      { kind: 'image', src: resnetLayer2, alt: 'Feature maps after the second layer', ratio: 1 },
      { kind: 'image', src: resnetOutput, alt: 'Output activation map', ratio: 1 },
      { kind: 'image', src: resnetAccuracy, alt: 'Accuracy curves for six runs', ratio: 1.39 },
      { kind: 'image', src: resnetLayers, alt: 'Activations across layers', ratio: 2 },
    ],
  },
  {
    id: 'triage', group: 'ford', name: 'LLM triage, checked by hand', note: 'agents with guardrails', year: '2026',
    frames: [
      { kind: 'figure', big: '4,041', small: 'raw field events filtered' },
      { kind: 'figure', big: '132 left', small: 'that need a person, 97% noise gone' },
      { kind: 'figure', big: '252', small: 'static-analysis findings in 130 C++ modules' },
      { kind: 'figure', big: '21 tickets', small: 'filed, all closed and verified' },
      { kind: 'figure', big: '16 fixes', small: 'merged' },
    ],
  },
];

/* Showcase: one photograph cut across a board of tiles, with five colour tiles on it.
   `wide` is cut 6 × 4 on wide screens, `tall` (a 1:2 crop of the same picture) 3 × 6 on narrow ones. */
export const showcase = {
  heading: 'Diagnostics over UDS',
  facts: ['GetDTC: 65 trouble codes filtered in 27 µs', '16 failed downloads sorted by NRC', 'A 1 Hz tester behind 16 read timeouts'],
  action: { label: 'Read the full record', href: '#experience' },
  wide: obdPort,
  tall: obdTall,
  alt: 'OBD-II diagnostics port under a car dashboard, cut across the tiles',
};

/* Experience: two-ended rows in groups. `value` is the right-hand end. */
export interface Row { name: string; value: string; logo?: ImageMetadata; href?: string }
export interface Group { id: string; word: string; rows: Row[] }

export const record: Group[] = [
  {
    id: 'ford', word: 'Ford Motor Company, Ottawa',
    rows: [
      { logo: fordLogo, name: 'Software developer, central gateway ECU: key management, then diagnostics', value: '2025 – now', href: 'https://www.ford.ca/' },
      { name: 'Traced 10 field crashes to one site and two SIGABRT signatures with GDB on core dumps', value: '10 → 1' },
      { name: 'Fixed a GoogleTest crash in 19 CI pipelines: detached threads outlived their fixtures', value: '0 in 50,000' },
      { name: 'Cleared an init-test crash and a mutex/epoll_wait deadlock found in core dumps', value: '100/100 clean' },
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
    id: 'evertz', word: 'Evertz Microsystems, Burlington',
    rows: [
      { logo: evertzLogo, name: 'Software developer, 12-month co-op', value: '2023 – 24', href: 'https://evertz.com/' },
      { name: 'Wrote a real-time C++ trace translator to Google Perfetto, diagnosis 25% faster', value: '25%' },
      { name: 'Put JPEG-XS into a custom FFmpeg build with multi-threaded RTP per RFC 9134', value: 'C++' },
      { name: 'Built a trace recorder in React, Next.js, Prisma and PostgreSQL', value: 'full stack' },
    ],
  },
  {
    id: 'bosch', word: 'Bosch China, Shanghai',
    rows: [
      { logo: boschLogo, name: 'Algorithm developer intern', value: '2021 – 22', href: 'https://www.bosch.com.cn/' },
      { name: 'Refactored a V2X ROS project with C++ design patterns', value: '−30% integration' },
      { name: 'Ray-traced free space on LiDAR point clouds with octree maps', value: 'LiDAR' },
      { name: 'Led a fusion framework for LiDAR, radar and camera occupancy grids', value: 'fusion' },
    ],
  },
  {
    id: 'banma', word: 'Banma Network Technology (Alibaba), Shanghai',
    rows: [
      { logo: banmaLogo, name: 'DevOps developer intern', value: '2021', href: 'https://www.ebanma.com/' },
      { name: 'Automated deployment with Jenkins and Docker', value: '−50% time' },
      { name: 'Added RabbitMQ messaging between microservices', value: '−30% latency' },
      { name: 'Built a Node.js and ECharts monitor for cross-machine resource use', value: 'real time' },
      { name: 'Shipped microservice features for a DevOps platform in Django', value: '10+' },
    ],
  },
  {
    id: 'casia', word: 'Institute of Automation, Chinese Academy of Sciences, Beijing',
    rows: [
      { name: 'Software engineer intern', value: '2021', href: 'http://english.ia.cas.cn/' },
      { name: 'Wrote a PySerial controller for a robot’s motion system from its driver manual', value: 'Python' },
      { name: 'Built a 3D view of neural-network architectures in OpenGL and D3.js', value: 'OpenGL' },
    ],
  },
  {
    id: 'freelance', word: 'Websites for small businesses',
    rows: [
      { name: 'Evergreen Path Immigration, on Wix', value: '2024', href: 'https://www.evergreenpathimmigration.com/' },
      { name: 'Offer Future, a Toronto study-abroad consultancy, on WordPress', value: '2024' },
    ],
  },
  {
    id: 'study', word: 'Study',
    rows: [
      { logo: mcmasterLogo, name: 'M.Eng., Computing and Software, McMaster University', value: 'GPA 11/12', href: 'https://www.mcmaster.ca/' },
      { name: 'Radar and camera data platform on a Raspberry Pi 5, patent application filed', value: '2024' },
      { name: 'B.Eng., Software Engineering, Dalian Maritime University', value: 'GPA 85/100', href: 'https://www.dlmu.edu.cn/' },
    ],
  },
  {
    id: 'honours', word: 'Honours',
    rows: [
      { logo: awsLogo, name: 'AWS Certified Solutions Architect, Associate', value: 'Credly', href: 'https://www.credly.com/badges/97fe86f6-4bdb-4265-9c3d-5a3107ab3360' },
      { name: 'National Second Prize, China Undergraduate Mathematical Contest in Modeling', value: '2019' },
      { name: 'Honorable Mention, MCM/ICM', value: '2019' },
      { name: 'Provincial Third Prize, Lanqiao Cup, C/C++', value: '2019' },
    ],
  },
];

export const contact = {
  sentence: 'Write to me about embedded Linux and C++, test tooling, AI agents or a photograph you liked.',
  question: 'A crash that won’t repeat?',
  place: 'Ottawa, Canada. I usually reply within a day.',
  photo: ottawa,
  photoAlt: 'Skaters on the Rideau Canal below the Château Laurier, Ottawa',
};

export const footer = {
  statement: 'Embedded C++, test tools and photographs, from Ottawa.',
  invitation: 'Write to me',
};
