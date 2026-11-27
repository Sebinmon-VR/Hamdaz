// Capability statement content (from the Hamdaz capability list, 2026). Plain data, no imports.
//   areaCapabilities: what Hamdaz supplies and supports in five of the service areas, shown as a "Capabilities"
//     section on that area's page (/services/<id>/), keyed by the area id in data.mjs categories.
//   supplyAreas: the industrial supply ranges, each with its own page at /supply/<id>/ and a section on the What We
//     Do page. groups: a range's product groups ({ title, items }); title is left out when a range has just one.

export const areaCapabilities = {
  cybersecurity: {
    name: 'Cybersecurity',
    intro: [
      'Hamdaz provides cybersecurity solutions, technical support, maintenance and consultancy services to help organisations protect their IT infrastructure and strengthen their security posture.',
      'We support businesses in identifying security vulnerabilities, improving network protection and maintaining secure IT environments through specialised cybersecurity solutions and professional services.',
    ],
    items: [
      'IT Security Solutions',
      'IT Security Support and Maintenance',
      'Cybersecurity Consultancy',
      'Network Security Solutions',
      'Network Security Inspection',
      'Network Security Auditing',
    ],
    focus: 'Strengthening IT security, protecting critical infrastructure and supporting secure business operations.',
  },
  'cloud-infrastructure': {
    name: 'Information Technology',
    intro: [
      'Hamdaz delivers comprehensive IT infrastructure, hardware, software, networking and technical support solutions for enterprise and industrial environments.',
      'From computing equipment and networking infrastructure to software supply, implementation, maintenance and technical consultancy, we support organisations throughout their IT lifecycle.',
    ],
    items: [
      'Desktop Computers, Laptops and Workstations',
      'Servers, Mainframes and Supercomputing Equipment',
      'Computer Monitors and Peripherals',
      'Printers, Scanners and Accessories',
      'IT Networking Equipment and Accessories',
      'Network Diagnostic Tools',
      'Standard and General Application Software',
      'Petroleum Development and Engineering Software',
      'Enterprise Business Solutions',
      'Computer Networking and Network Management',
      'Network Equipment Supply, Installation and Maintenance',
      'Cisco Data Equipment Maintenance and Repair',
      'Computer and Server Maintenance and Testing',
      'IT Software Support and Maintenance',
      'IT Consultancy, Methodology and Standards',
      'IT Training and Certification',
      'E-Learning Systems and Technical Documentation',
    ],
    focus: 'Delivering reliable IT infrastructure, enterprise computing and networking solutions backed by professional technical support.',
  },
  'ai-data': {
    name: 'AI & Digital Solutions',
    intro: [
      'Hamdaz helps organisations embrace digital transformation through artificial intelligence, software development, enterprise applications and electronic data management solutions.',
      'We support businesses in identifying opportunities for automation, developing intelligent applications and implementing digital solutions that improve operational efficiency and business processes.',
    ],
    items: [
      'Artificial Intelligence (AI) Solutions',
      'AI-Powered Business Applications',
      'Software Development',
      'Technical and Engineering Applications',
      'Business Application Development',
      'Computerisation Studies and Consultancy',
      'Electronic Data Management Systems (EDMS)',
      'E-Business Solutions',
      'Smart Retail Solutions and Maintenance',
    ],
    focus: 'Transforming business operations through intelligent technologies, software development and digital innovation.',
  },
  'elv-security': {
    name: 'ELV Systems',
    intro: [
      'Hamdaz provides Extra Low Voltage (ELV) products and technical services covering security, communications, cabling and electronic systems.',
      'We support organisations with the supply, installation and maintenance of ELV infrastructure and associated equipment to meet their operational and technical requirements.',
    ],
    items: [
      'CCTV Systems',
      'Wireless Communication Systems',
      'Sirens and Audible Alarm Systems',
      'Warning and Aviation Lights for Safe Areas',
      'Structured and Data Cabling Systems',
      'Cable Connectors, Adaptors and Markers',
      'Optical Switches and Equipment Spares',
      'Communication Workshop Tools and Materials',
      'Electronic Equipment and Card Repair',
      'CCTV, CATV, MATV and LV Instrumentation Systems Installation and Maintenance',
    ],
    focus: 'Providing dependable security, communication and cabling infrastructure for industrial and commercial environments.',
  },
  'audio-visual': {
    name: 'Audio Visual',
    intro: [
      'Hamdaz supplies audio-visual equipment and solutions to support communication, presentations, information sharing and training environments.',
      'Our capabilities cover professional audio and video equipment, projection systems, public address and sound systems, antennas and training simulation equipment.',
    ],
    items: [
      'Audio and Video Electronic Equipment',
      'Professional Display Equipment',
      'Projectors and Projection Systems',
      'Public Address and Sound Systems',
      'Television Dishes and Antennas',
      'Training Simulators',
    ],
    focus: 'Enabling effective communication and enhanced audio-visual experiences through reliable technology and equipment.',
  },
};

export const supply = {
  title: 'Industrial Supply',
  text: 'Instrumentation, electrical, HSE & safety and mechanical products and spares, for industrial, commercial and infrastructure operations.',
  // how an order runs, shown on every supply page
  steps: [
    ['Send your requirement', 'An item list, part numbers, specifications and quantities, or your material request.'],
    ['We source and quote', 'We confirm the specification with you and send a quotation with the delivery time.'],
    ['Delivery and follow-up', 'Supplied to your site or store, and we stay in touch for repeat and urgent orders.'],
  ],
};

export const supplyAreas = [
  {
    id: 'instrumentation',
    title: 'Instrumentation',
    icon: 'gauge',
    summary: 'Wellhead safety control panel spares, volume boosters, enclosures and instrument workshop materials.',
    seoTitle: 'Instrumentation Spares & Supply in Abu Dhabi',
    seoDescription: 'Industrial instrumentation from Hamdaz, Abu Dhabi: wellhead safety control panel spares, volume boosters, enclosures and instrument workshop materials.',
    h1: 'Instrumentation products, components and spares',
    lead: 'Instrumentation components, spares and workshop materials that keep operational equipment reliable and available.',
    intro: [
      'Hamdaz provides industrial instrumentation products, specialised components, workshop materials and associated equipment to support industrial operations and maintenance requirements.',
      'We focus on supplying quality instrumentation components and specialised materials that help organisations maintain the reliability and availability of their operational equipment.',
    ],
    groups: [
      {
        items: [
          'Wellhead Safety Control Panel Spares',
          'Volume Boosters',
          'Sunshades and Enclosures',
          'Instrument Workshop Materials and Requisites',
          'Electronic Components and General-Use Accessories',
        ],
      },
    ],
    focus: 'Supporting industrial instrumentation requirements through dependable product supply and specialised components.',
    faqs: [
      ['Which instrumentation products do you supply?', 'Wellhead safety control panel spares, volume boosters, sunshades and enclosures, instrument workshop materials and requisites, and electronic components and general-use accessories. If the item you need is not listed, send us its part number or specification and we will check whether we can source it.'],
    ],
  },
  {
    id: 'electrical',
    title: 'Electrical',
    icon: 'zap',
    summary: 'General electrical accessories and spares, electrical fuses, and electrical and electronic tools.',
    seoTitle: 'Electrical Supplies, Fuses & Tools in Abu Dhabi',
    seoDescription: 'Electrical accessories and spares, fuses, and electrical and electronic tools from Hamdaz in Abu Dhabi, for industrial and commercial sites in the UAE.',
    h1: 'Electrical accessories, spares and tools',
    lead: 'Electrical components, accessories and tools for safe and reliable maintenance and operations.',
    intro: [
      'Hamdaz supplies electrical products, accessories, spare parts and specialised tools to support electrical maintenance and operational requirements.',
      'We help organisations source essential electrical components and equipment required for industrial, commercial and infrastructure applications.',
    ],
    groups: [
      {
        items: [
          'General Electrical Accessories and Spares',
          'Electrical Fuses',
          'Electrical and Electronic Tools',
        ],
      },
    ],
    focus: 'Providing dependable electrical components, accessories and tools to support safe and reliable operations.',
    faqs: [
      ['Which electrical products do you supply?', 'General electrical accessories and spares, electrical fuses, and electrical and electronic tools, for maintenance and operations on industrial, commercial and infrastructure sites. Send us the part numbers or specifications you need and we will check availability.'],
    ],
  },
  {
    id: 'hse-safety',
    title: 'HSE & Safety',
    icon: 'hard-hat',
    summary: 'Personal protective equipment, safety equipment, and emergency and fire protection products for safer workplaces.',
    seoTitle: 'PPE & Safety Equipment Supplier in Abu Dhabi',
    seoDescription: 'PPE, safety equipment and fire protection from Hamdaz in Abu Dhabi: safety shoes, helmets, coveralls, breathing apparatus, eyewash stations and more.',
    h1: 'HSE and safety equipment, PPE and fire protection',
    lead: 'Personal protective equipment, safety consumables, emergency response and fire protection products for safer workplaces.',
    intro: [
      'Hamdaz supplies a comprehensive range of health, safety and emergency protection products to support workplace safety and industrial operational requirements.',
      'Our product portfolio covers personal protective equipment, safety consumables, emergency response products and fire protection materials to help organisations maintain safer working environments.',
    ],
    groups: [
      {
        title: 'Safety Equipment',
        items: [
          'Safety Barriers and Shutters',
          'Safety Signs and Caution Tapes',
          'Traffic Signs',
          'First Aid and Safety Consumables',
          'Flashlights, Masks and Safety Accessories',
          'Wind Socks',
        ],
      },
      {
        title: 'Personal Protective Equipment (PPE)',
        items: [
          'General Safety Shoes and Boots',
          'Fireman Safety Boots',
          'General and Welding Safety Helmets',
          'Fireman Safety Helmets',
          'Safety Goggles',
          'Hearing Protection',
          'General and Drilling Safety Gloves',
          'Fire-Retardant Coveralls',
          'Cotton and Disposable Coveralls',
          'Fireman’s Suits',
          'Safety Harnesses',
          'Escape Sets and Breathing Sets',
          'Breathing Apparatus',
          'Life Jackets',
          'Life-Saving Nets',
          'Vehicle Rollover Protection',
        ],
      },
      {
        title: 'Emergency & Fire Protection',
        items: [
          'Safety Showers',
          'Emergency Eyewash Stations',
          'Emergency Shelters',
          'Fire Blankets',
          'Dry Powder Fire Extinguishing Agents',
          'Foam Generating Systems',
          'Liquefied Inert Gases',
        ],
      },
    ],
    focus: 'Supporting workplace protection, industrial safety and emergency preparedness through a wide range of safety products and equipment.',
    faqs: [
      ['Which PPE do you supply?', 'Safety shoes and boots, including fireman boots; general, welding and fireman helmets; safety goggles and hearing protection; general and drilling gloves; fire-retardant, cotton and disposable coveralls; fireman’s suits; safety harnesses; escape sets, breathing sets and breathing apparatus; life jackets, life-saving nets and vehicle rollover protection.'],
      ['Do you supply emergency and fire protection equipment?', 'Yes: safety showers, emergency eyewash stations, emergency shelters, fire blankets, dry powder fire extinguishing agents, foam generating systems and liquefied inert gases. We also supply site safety equipment such as barriers and shutters, safety and traffic signs, caution tapes, first aid consumables and wind socks.'],
    ],
  },
  {
    id: 'mechanical',
    title: 'Mechanical & Other',
    icon: 'cog',
    summary: 'Belts and pulleys, motor reductor spares, valves, grinding products and OEM operational spares.',
    seoTitle: 'Mechanical Spares & OEM Parts in Abu Dhabi',
    seoDescription: 'Mechanical components and OEM spares from Hamdaz in Abu Dhabi: belts and pulleys, motor reductor spares, ball valves, grease fittings and grinding products.',
    h1: 'Mechanical components, valves and OEM spares',
    lead: 'Mechanical components, valves, power transmission products and OEM spares that keep equipment running.',
    intro: [
      'Hamdaz supports industrial and mechanical maintenance requirements through the supply of specialised mechanical components, equipment spares, valves, power transmission products and OEM operational spares.',
      'We help organisations source essential industrial products and components to support equipment reliability, maintenance activities and uninterrupted operations.',
    ],
    groups: [
      {
        items: [
          'Belts and Pulleys for Power Transmission',
          'Motor Reductor Spare Parts',
          'Plastic Ball Valves',
          'Sealant Injection Grease Fittings for Valves',
          'Grinding Products',
          'OEM Operational Spares',
        ],
      },
    ],
    focus: 'Supporting industrial operations with reliable mechanical components, specialised spares and procurement solutions.',
    faqs: [
      ['Which mechanical products and spares do you supply?', 'Belts and pulleys for power transmission, motor reductor spare parts, plastic ball valves, sealant injection grease fittings for valves, grinding products and OEM operational spares. For OEM spares, send us the equipment make, model and part numbers so we can source the right item.'],
    ],
  },
];

// every product a supply range lists, across its groups
export const supplyItems = (a) => a.groups.flatMap((g) => g.items);
