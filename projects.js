(function (root) {
  'use strict';

  const projects = [
    {
      title: 'CareSi', category: 'SMARTAN INNOVATIONS / CONNECTED CARE', tags: ['ai', 'hardware', 'product'], stage: 'In development',
      summary: 'A simpler wearable and app connection between people with dementia and their caregivers.',
      question: 'How can connected care feel less complicated?',
      description: 'A dementia-care wearable and caregiver app we’re developing at Smartan Innovations. The idea is straightforward: reminders that are easier to notice, simple ways to ask for guidance, and a connection back to the people providing care.',
      role: 'As founder and system architect, I work on how the watch, server, and caregiver app fit together. The product plan starts with existing smartwatches so we can learn from patients and caregivers before committing to custom hardware.',
      tech: 'Watch–server–mobile architecture, multi-sensory reminders, location awareness, contextual AI guidance, and caregiver-configured content.',
      status: 'In development. The documents describe a planned existing-smartwatch pilot; completed patient trials are not claimed.', url: 'https://smartaninnovations.com'
    },
    {
      title: 'Smart bike-sharing', category: 'FINAL-YEAR RESEARCH / 2025–JUNE 2026', tags: ['hardware', 'product'], stage: 'Research prototype',
      summary: 'Making the dock, bike, backend, website, and mobile app agree on what’s happening.',
      question: 'What does it take to make a physical service work as one system?',
      description: 'A connected bike-sharing prototype with two docks and one bike device. The mobile app, website, backend, and ESP32 devices have to agree on what’s happening, from commands to live tracking.',
      role: 'I led architecture and integration in a four-person team, connecting the embedded and application components and supporting firmware integration. In testing, server-to-phone commands arrived in 4–10 seconds.',
      tech: 'ESP32, MQTT, Azure VM, Node.js, Flutter, React, OTA updates, GitHub, and CI/CD.',
      status: 'Research prototype. Two docks, one bike device, and a four-person team; response times are test observations.'
    },
    {
      title: 'HopperBot', category: 'INDEPENDENT ROBOTICS / DECEMBER 2025', tags: ['robotics', 'hardware'], stage: 'Prototype & simulation',
      summary: 'An end-to-end robotics build, from joint layout and CAD to ESP32 remote control.',
      question: 'Can I work through the whole robot, not just one part?',
      description: 'A robot project that took me from mechanical design to simulation and remote control, including electronics placement and how the joints fit together.',
      role: 'I designed and built the project end to end: a FreeCAD robot model, ROS2/Gazebo teleoperation, and an ESP32 Wi-Fi controller to validate remote control and embedded integration.',
      tech: 'ROS2, Gazebo, ESP32, MQTT, Ubuntu, FreeCAD, Fusion 360, KiCad, and Webots.',
      status: 'Independent prototype and simulation work.', url: 'https://www.linkedin.com/posts/dilukshan_mqtt-hivemq-ros2-activity-7401337360908787712-m21g'
    },
    {
      title: 'The WhatsApp assistant', category: 'INDEPENDENT SOFTWARE / JULY 2026', tags: ['ai', 'product'], stage: 'Early-user build',
      summary: 'Gmail, GitHub, and Notion workflows connected through a familiar messaging interface.',
      question: 'Can a useful assistant live where people already talk?',
      description: 'A personal assistant inside WhatsApp, connected to Gmail, GitHub, and Notion. Built around productivity and development tasks that otherwise mean hopping between applications.',
      role: 'I built the backend integrations and deployed the workflows on Azure with Docker. The early version reached 10 users, with typical request response times of 3–5 seconds.',
      tech: 'Azure AI Foundry, Azure VM, Docker, a WhatsApp server, AI agents, and third-party integrations.',
      status: 'Early-user project. The user count and timings are reported in my CV.'
    },
    {
      title: 'Walking, then flying', category: 'ROBOTICS / MECHANICAL CONCEPT', tags: ['robotics', 'hardware'], stage: 'Visual concept',
      summary: 'A folding robotic backpack study, exploring the transition from walking to flight.',
      question: 'What would a walking-to-flight transformation actually have to fit?',
      description: 'A Unitree G1 backpack concept with folding mechanical limbs and propeller stations, plus a fire-rescue storyboard. An exploration of how a walking-to-flight transformation might look and fit together.',
      role: 'The project includes articulated geometry, manual mode transitions, folding-path clearance checks, and a roof-first rescue animation. It explores packaging, sequencing, and communicating an engineering idea.',
      tech: 'Gazebo Harmonic, Python, generated mechanical meshes, pose-based animation, and sampled geometry checks.',
      status: 'Visual concept. Pose-driven animation and geometry checks; physical flight and balance control are future work.'
    },
    {
      title: 'PhysioAI', category: 'COMPUTER VISION / REHABILITATION', tags: ['ai', 'product'], stage: 'Working baseline',
      summary: 'Face and voice exercise feedback, exploring what a phone can make easier at home.',
      question: 'Can a phone make practising an exercise a little easier?',
      description: 'An early physiotherapy assistant built around useful feedback during home exercises. The current work focuses on face and voice exercises.',
      role: 'The Flutter project has baseline facial-landmark and symmetry exercises for smiling, eyebrow lifts, and eye closure. The voice module explores pitch, volume, and speech-to-text feedback. I’m interested in making that feedback clearer and easier to use.',
      tech: 'Flutter, facial-landmark tracking, Google ML Kit / MediaPipe exploration, signal processing, speech-to-text, and local storage.',
      status: 'Working baseline. Exercise logic, accuracy, and clinical validation still need refinement.', url: 'https://github.com/gitcivilian/Physio_ai'
    },
    {
      title: 'Anomaly detection, in hardware', category: 'DIGITAL HARDWARE / SIGNAL PROCESSING', tags: ['hardware'], stage: 'RTL experiment',
      summary: 'A small Verilog block that compares incoming readings against a recent signal baseline.',
      question: 'How much useful signal processing can happen close to the sensor?',
      description: 'A small RTL experiment in spotting unusual sensor readings close to the source. A hardware block compares an incoming sample with a recent baseline.',
      role: 'The design uses signed 12-bit samples, an eight-sample sliding mean, absolute-error calculation, and a configurable threshold. It includes a top-level interface, normal and drifting input testbenches, and waveform outputs.',
      tech: 'Verilog RTL, sample buffering, threshold comparison, simulation testbenches, VCD waveforms, and a synthesis script.',
      status: 'RTL experiment. A statistical detector with simulation assets, rather than a fabricated chip or trained neural network.'
    },
    {
      title: 'The Smart Adaptive Cabin', category: 'TEAM SILICON / SYSTEM DESIGN', tags: ['hardware', 'product'], stage: 'Team proposal',
      summary: 'A modular transport-cabin proposal for protecting fragile cargo from a rough journey.',
      question: 'Can the cargo have a calmer journey than the vehicle around it?',
      description: 'A proposal for protecting sensitive cargo from bumps, orientation changes, and fluctuating temperature or humidity. We explored a modular cabin for medical supplies and other fragile shipments.',
      role: 'I led Team Silicon for the proposal. The system concept combines inertial sensing, stabilization, environmental monitoring, and IoT reporting, with dead reckoning considered for GPS interruptions.',
      tech: 'Proposed accelerometers and gyroscopes, active stabilization, environmental sensors, connected monitoring, and dead reckoning.',
      status: 'Team engineering proposal. The transport scenario describes intended behavior, rather than a tested deployment.'
    },
    {
      title: 'H2 perception & control', category: 'HUMANOID ROBOTICS / SIMULATION', tags: ['ai', 'robotics'], stage: 'Simulation exploration',
      summary: 'Connecting stereo views, IMU readings, foot contacts, and a ball-approach behavior.',
      question: 'How does what a robot sees become something it does?',
      description: 'An H2 simulation project connecting sensing and motion. Experiments explore stereo camera views, body motion, foot contact, and a ball-approach behavior.',
      role: 'The sensor demo records stereo frames alongside IMU readings, joint positions, velocities, and foot contacts in MuJoCo. A ROS2 behavior node converts recent detections and range into limited velocity commands.',
      tech: 'Python, MuJoCo, OpenCV, NumPy, a local locomotion-policy runner, ROS2 perception topics, and Twist commands.',
      status: 'Simulation exploration. Sensor and behavior code; real-robot deployment is not claimed.'
    },
    {
      title: 'Wincy', category: 'AI AGENTS / PERSISTENT SYSTEMS', tags: ['ai', 'product'], stage: 'Agent experiment',
      summary: 'An AI-agent runtime with persistent memory, generated skills, and evaluated policy updates.',
      question: 'What should an agent remember, and how should it improve?',
      description: 'A local autonomous-agent project exploring task execution and self-updating strategies. A persistent brain state connects observation, planning, actions, learning, and continuity between runs.',
      role: 'The project contains task queues, strategy-edit experiments, generated skills, candidate evaluation, and rollback paths. It explores the mechanics of improving an agent over time.',
      tech: 'Python, Azure OpenAI, persistent state and memory, policy evaluation, generated skill modules, and a local monitoring UI.',
      status: 'Agent experiment. Documented update and evaluation mechanisms do not imply general intelligence or guaranteed autonomous improvement.'
    },
    {
      title: 'WincyRobo', category: 'EMBODIED AI / ROBOT LEARNING', tags: ['ai', 'robotics'], stage: 'Simulation experiment',
      summary: 'Taking the agent experiment into a simulated body, with actions, memory, and feedback.',
      question: 'What changes when an agent has a body to learn about?',
      description: 'An embodied extension of the Wincy idea, connecting a persistent AI-agent brain to wheeled and walking simulation variants.',
      role: 'The repository explores primitive robot commands, task execution, body constraints, episode feedback, and persistent robot-learning state. A local UI exposes chat, queues, and runtime monitoring.',
      tech: 'Python, Azure OpenAI, PyBullet, robot action primitives, persistent memory, evaluation, and lineage logs.',
      status: 'Simulation and autonomy experiment. Distinct from a deployed physical autonomous robot.'
    },
    {
      title: 'Watch SLM', category: 'SMALL LANGUAGE MODELS / EDGE AI', tags: ['ai', 'hardware'], stage: 'PC test interface',
      summary: 'Exploring text-grounded answers with a very small model and a constrained device budget.',
      question: 'How small can a useful, grounded assistant be?',
      description: 'A text-grounded question-answering experiment aimed at a watch-class device budget. It evaluates a small quantized model, short context, and retrieval gates.',
      role: 'The PC interface uses Gradio and can run with a GGUF model or an extractive fallback. The design keeps answers tied to supplied text and explores tight RAM and CPU constraints.',
      tech: 'SmolLM2-135M-Instruct, GGUF quantization, llama.cpp / llama-cpp-python, Python, Gradio, and text retrieval.',
      status: 'PC test interface and device-target exploration. Watch deployment and answer correctness are not established by decoding settings alone.'
    },
    {
      title: 'CairBox', category: 'SMARTAN INNOVATIONS / CONNECTED LOGISTICS', tags: ['hardware', 'product'], stage: 'Software prototype',
      summary: 'A cold-chain telemetry stack connecting device data, cloud events, and a live dashboard.',
      question: 'Can the condition of a shipment stay visible throughout its journey?',
      description: 'A connected-logistics project with telemetry ingestion, live monitoring, and customer-facing sites.',
      role: 'The local monorepo connects Azure IoT Hub and Event Hubs to a Node.js bridge, Socket.IO, and a React dashboard, alongside customer portal and billing components.',
      tech: 'Azure IoT Hub, Event Hubs, Node.js, Socket.IO, React, Docker, and an optional Stripe billing API.',
      status: 'Software prototype and deployment-oriented code. Production fleet deployment is not claimed.'
    },
    {
      title: 'WehiSteth', category: 'VEHICLE SENSING / TINYML', tags: ['hardware', 'ai'], stage: 'Engineering package',
      summary: 'A vibration and impact logger that starts with trustworthy measurements and a simple baseline.',
      question: 'What can a low-cost sensor reliably tell us about a vehicle’s movement?',
      description: 'An experimental vehicle vibration/impact logger, with an offline-first Android and BLE interface planned around ESP32-C3 and MPU6050 measurements.',
      role: 'The package includes C++ feature extraction, impact rules, recorder firmware, a tree-training/export pipeline, host parity tests, enclosure concepts, and power planning.',
      tech: 'ESP32-C3, MPU6050, ESP-IDF, C++11, Python, scikit-learn, TinyML experiments, and OpenSCAD.',
      status: 'Initial engineering package. Real-vehicle accuracy, final PCB, battery operation, BLE, and Android integration remain unverified or future work.'
    },
    {
      title: 'Intrevistant', category: 'AI APPLICATIONS / INTERVIEW WORKFLOWS', tags: ['ai', 'product'], stage: 'Application prototype',
      summary: 'Video interview and mock-interview flows, exploring speech and visual analysis.',
      question: 'Can interview practice get more useful feedback?',
      description: 'An AI-oriented interview application with mock interview, candidate, and recruiter workflows.',
      role: 'The local application contains Next.js routes, interview interfaces, backend analysis integrations, and authentication/reporting work. The concept explores voice and body-language feedback.',
      tech: 'Next.js, React, TypeScript, video analysis integrations, and database-backed candidate/recruiter workflows.',
      status: 'Application prototype. Analysis of confidence, body language, or hiring suitability is an exploration, not a validated assessment.'
    },
    {
      title: 'Xvorbit', category: 'AI PRODUCTS / ENTREPRENEURSHIP', tags: ['ai', 'product'], stage: 'Platform build',
      summary: 'An AI co-founder and coaching platform for early-stage teams and their working rhythm.',
      question: 'Can AI help a small team keep moving from intention to execution?',
      description: 'A startup coaching and AI co-founder platform, connecting guidance with an early-stage team’s workflow.',
      role: 'The repository combines a React frontend, FastAPI backend, persistent database, Azure OpenAI integration, and infrastructure/deployment work.',
      tech: 'React, FastAPI, SQLAlchemy, PostgreSQL, Azure OpenAI, Docker, Nginx, and Terraform.',
      status: 'Platform build. Commercial traction and coaching outcomes are not claimed.'
    },
    {
      title: 'Smart Track', category: 'UNIVERSITY TEAM PROJECT / PRESENTATION FEEDBACK', tags: ['ai', 'hardware', 'product'], stage: 'Design project',
      summary: 'A presentation-feedback concept combining voice input, timing, and body tracking.',
      question: 'How can a presenter notice what to improve while practising?',
      description: 'A university creative-design project exploring feedback on presentation timing, grammar, eye contact, and hand gestures through camera and microphone inputs.',
      role: 'The proposal assigns me to the voice-recognition functionality in the team. It outlines separate voice and object-detection devices connected to a reporting interface.',
      tech: 'Proposed Python, OpenCV, pretrained speech/vision libraries, ESP32 devices, microphone input, and a user interface.',
      status: 'Team design project and proposal. The available documents do not establish completed user validation.'
    },
    {
      title: 'HeyDoc', category: 'SMARTAN INNOVATIONS / HEALTH ACCESS', tags: ['ai', 'product'], stage: 'Product exploration',
      summary: 'Exploring how connected interfaces and AI can make health information easier to reach.',
      question: 'How can accessing care become less fragmented?',
      description: 'A healthcare-access product direction within Smartan Innovations. The profile describes connected patient/provider workflows, with local hardware and AI-interface work.',
      role: 'This is part of the wider product exploration at the lab I founded. Available materials include interface and hardware concepts; specific clinical outcomes are not established.',
      tech: 'Connected healthcare interfaces, AI application exploration, and patient/provider workflow design.',
      status: 'Product exploration. Features described in the startup profile represent the product direction, rather than a verified deployed service.', url: 'https://smartaninnovations.com'
    },
    {
      title: 'Skyloon CAD studies', category: 'MECHANICAL DESIGN / EARLY EXPLORATION', tags: ['hardware', 'robotics'], stage: 'CAD exploration',
      summary: 'A series of mechanical CAD iterations kept in the Skyloon project folder.',
      question: 'What can a shape teach me before I build it?',
      description: 'An early mechanical-design exploration represented by several Skyloon model revisions and CAD exports.',
      role: 'The work includes several Fusion model revisions and 3MF/IPT exports. It captures the design-iteration side of my project collection.',
      tech: 'Fusion CAD files, iterative mechanical models, 3MF and IPT exports.',
      status: 'CAD exploration. The available artifacts do not establish a manufactured or operational system.'
    },
    {
      title: 'Seeker', category: 'FRONTIER ROBOTICS / IDEA NOTE', tags: ['robotics'], stage: 'Early idea',
      summary: 'A short note about planetary exploration, adaptable robots, and solar sailing.',
      question: 'What might an explorer need in an unfamiliar environment?',
      description: 'A small idea note about a robot for exploring and gathering data in unfamiliar planetary environments, with solar sailing among the interests recorded alongside it.',
      role: 'This is an early question in my project collection rather than an implemented system. I keep it because the curiosity behind it connects to my robotics work.',
      tech: 'Planetary robotics and solar-sailing concept research.',
      status: 'Early idea note. No prototype, simulation result, or universal-environment capability is claimed.'
    },
    {
      title: 'Hand & finger tracking', category: 'COMPUTER VISION / SMALL EXPERIMENT', tags: ['ai'], stage: 'Code experiment',
      summary: 'Webcam landmarks and rough finger-fold estimates using MediaPipe and OpenCV.',
      question: 'What small movements can a camera make visible?',
      description: 'A webcam experiment tracking one hand and displaying per-finger folding estimates based on landmark distances.',
      role: 'The Python script runs MediaPipe hand detection, draws landmarks, and calculates simple tip-to-base distance ratios for finger feedback.',
      tech: 'Python, OpenCV, MediaPipe Hands, webcam input, and landmark-distance heuristics.',
      status: 'Code experiment. The folding percentages are heuristic estimates, not calibrated anatomical measurements.'
    },
    {
      title: 'Sound direction & level', category: 'SIGNAL PROCESSING / AUDIO EXPERIMENT', tags: ['hardware'], stage: 'Code experiment',
      summary: 'Stereo microphone timing differences, band-pass filtering, and a polar sound display.',
      question: 'Can two microphone channels give a useful sense of direction?',
      description: 'An audio experiment estimating direction and level from stereo input, with live polar plotting.',
      role: 'The local scripts explore band-pass filtering, cross-correlation for time-delay estimates, and RMS audio level. Recordings and an analysis plot accompany the code.',
      tech: 'Python, NumPy, SciPy, sounddevice, Matplotlib, stereo audio, and cross-correlation.',
      status: 'Code experiment. Direction depends on microphone geometry and calibration; field accuracy is not established.'
    },
    {
      title: 'OpenWorm / c302 exploration', category: 'BIO-INSPIRED SYSTEMS / LEARNING', tags: ['ai'], stage: 'Learning exploration',
      summary: 'An interest in nervous-system models through the open-source c302 framework.',
      question: 'What can a biological nervous system teach me about intelligent systems?',
      description: 'A learning direction represented by an OpenWorm c302 checkout in my project collection. The framework generates C. elegans neuronal-network models.',
      role: 'A learning exploration with the open-source c302 framework, connecting an interest in biological networks with my wider interest in intelligent systems.',
      tech: 'OpenWorm, c302, NeuroML 2, neuronal-network models, and simulation examples.',
      status: 'Open-source learning exploration. c302 is the work of the OpenWorm project and its contributors.', url: 'https://github.com/openworm/c302'
    }
  ].map((project, index) => ({ ...project, id: index }));

  const labels = { ai: 'AI & models', hardware: 'Electronics & IoT', robotics: 'Robotics', product: 'Products & tools' };
  const featuredIds = [5, 6, 4, 7, 1, 0];

  function normalize(value) {
    return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function filterProjects(collection, { category = 'all', query = '' } = {}) {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    return collection.filter(project => {
      const categoryMatches = category === 'all' || project.tags.includes(category);
      const haystack = normalize([project.title, project.summary, project.question, project.description, project.role, project.tech, project.category, project.stage, ...project.tags.map(tag => labels[tag])].join(' '));
      return categoryMatches && terms.every(term => haystack.includes(term));
    });
  }

  const api = { projects, labels, featuredIds, filterProjects, normalize };
  root.Portfolio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
