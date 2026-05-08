import { pipeline, env } from '@xenova/transformers'
import { writeFileSync, mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
env.cacheDir = resolve(__dirname, '../.model-cache')

const TEXTS = {
  technology: [
    { label: 'Neural Networks', text: 'Neural networks learn to recognize patterns by adjusting millions of interconnected weights through backpropagation.' },
    { label: 'The Transistor', text: 'The transistor, invented in 1947, became the fundamental building block of modern computing devices.' },
    { label: 'Cloud Computing', text: 'Cloud computing allows businesses to scale their infrastructure on demand without upfront hardware investment.' },
    { label: 'Quantum Computers', text: 'Quantum computers leverage superposition and entanglement to solve certain problems exponentially faster than classical computers.' },
    { label: 'TCP/IP Protocol', text: 'The TCP/IP protocol stack forms the backbone of internet communication, enabling global data exchange.' },
    { label: 'Machine Learning', text: 'Machine learning algorithms identify hidden patterns in large datasets that would be impossible for humans to detect manually.' },
    { label: 'Blockchain', text: 'Blockchain technology creates immutable distributed ledgers that enable trustless transactions without central authorities.' },
    { label: 'Large Language Models', text: 'Large language models are trained on vast corpora of text to predict and generate coherent human-like responses.' },
    { label: 'GPU Acceleration', text: 'GPUs accelerate deep learning by performing thousands of matrix operations in parallel across their many cores.' },
    { label: 'Convolutional Networks', text: 'Convolutional neural networks excel at image recognition by learning hierarchical visual features from raw pixel data.' },
    { label: 'Von Neumann Arch', text: 'The von Neumann architecture separates memory and processing units, a design that still underpins most computers today.' },
    { label: 'APIs', text: 'APIs allow different software systems to communicate by defining standardized interfaces for data exchange.' },
    { label: 'Containerization', text: 'Containerization with Docker packages applications and their dependencies into portable, isolated environments.' },
    { label: 'Reinforcement Learning', text: 'Reinforcement learning trains agents to make decisions by rewarding desired behaviors and penalizing undesired ones.' },
    { label: 'Solid-State Drives', text: 'Solid-state drives use NAND flash memory to store data persistently without moving mechanical parts.' },
    { label: 'Linux Kernel', text: 'The Linux kernel, released in 1991, powers everything from smartphones to supercomputers worldwide.' },
    { label: 'Transformer Models', text: 'Transformer models revolutionized natural language processing by processing all tokens in parallel with attention mechanisms.' },
    { label: 'Hash Functions', text: 'Cryptographic hash functions produce fixed-length outputs that are computationally infeasible to reverse.' },
    { label: 'Edge Computing', text: 'Edge computing brings processing closer to data sources to reduce latency in real-time applications.' },
    { label: 'Microservices', text: 'Microservices architecture decomposes applications into small independent services that communicate over networks.' },
    { label: 'Diffusion Models', text: 'Diffusion models generate images by learning to reverse a gradual noise-adding process applied to training data.' },
    { label: 'WebAssembly', text: 'WebAssembly enables near-native performance for code running in the browser by compiling to a compact binary format.' },
    { label: '5G Networks', text: '5G networks achieve lower latency and higher bandwidth through millimeter wave frequencies and massive antenna arrays.' },
    { label: 'Gradient Descent', text: 'Gradient descent optimizes model parameters by iteratively moving in the direction that reduces the loss function.' },
    { label: 'Version Control', text: 'Version control systems like Git track changes to code over time, enabling collaboration and safe experimentation.' },
  ],
  science: [
    { label: 'DNA Structure', text: 'DNA stores genetic information in sequences of four nucleotide bases that are transcribed and translated into proteins.' },
    { label: 'Black Holes', text: 'Black holes are regions of spacetime where gravity is so intense that nothing, not even light, can escape.' },
    { label: 'Periodic Table', text: 'The periodic table organizes elements by atomic number, revealing periodic trends in chemical properties.' },
    { label: 'CRISPR-Cas9', text: 'CRISPR-Cas9 allows precise editing of DNA sequences by guiding a bacterial enzyme to specific genetic locations.' },
    { label: 'Plate Tectonics', text: 'Plate tectonics explains how Earth\'s lithosphere is divided into moving plates that shape continents and cause earthquakes.' },
    { label: 'Photosynthesis', text: 'Photosynthesis converts sunlight, water, and carbon dioxide into glucose and oxygen inside chloroplasts.' },
    { label: 'Higgs Boson', text: 'The Higgs boson, discovered in 2012, is the quantum excitation of the field that gives other particles mass.' },
    { label: 'Neuron Signaling', text: 'Neurons communicate by releasing neurotransmitters across synaptic gaps, creating electrochemical signals throughout the brain.' },
    { label: 'Entropy', text: 'Entropy measures disorder in a thermodynamic system; the second law states it always increases in isolated systems.' },
    { label: 'Double Helix', text: 'The double helix structure of DNA was proposed by Watson and Crick in 1953 based on X-ray diffraction images.' },
    { label: 'General Relativity', text: 'General relativity describes gravity as the curvature of spacetime caused by mass and energy.' },
    { label: 'Mitochondria', text: 'Mitochondria generate ATP through oxidative phosphorylation, providing energy for cellular functions.' },
    { label: 'Vaccines', text: 'Vaccines train the immune system by exposing it to antigens that trigger adaptive immune responses.' },
    { label: 'Superconductors', text: 'Superconductors conduct electricity with zero resistance below a critical temperature, enabling powerful magnets.' },
    { label: 'Carbon Cycle', text: 'The carbon cycle tracks how carbon moves between the atmosphere, oceans, soil, and living organisms.' },
    { label: 'Stem Cells', text: 'Stem cells can differentiate into specialized cell types, making them promising for regenerative medicine.' },
    { label: 'Gravitational Waves', text: 'Gravitational waves, ripples in spacetime, were first directly detected by LIGO in 2015.' },
    { label: 'Exoplanets', text: 'Exoplanets are detected using the transit method, measuring the tiny dimming of starlight as a planet passes.' },
    { label: 'Antibiotics', text: 'Antibiotics work by targeting structures unique to bacteria, such as cell walls or ribosomal subunits.' },
    { label: 'Quantum Entanglement', text: 'Quantum entanglement links two particles so that measuring one instantly determines the state of the other.' },
    { label: 'Big Bang', text: 'The Big Bang theory describes the universe as expanding from an extremely hot, dense initial state.' },
    { label: 'Epigenetics', text: 'Epigenetics studies heritable changes in gene expression that do not involve alterations to the DNA sequence itself.' },
    { label: 'Quarks', text: 'Quarks combine in threes to form protons and neutrons, bound by the strong nuclear force via gluons.' },
    { label: 'Ocean Acidification', text: 'Ocean acidification results from seawater absorbing atmospheric CO2, threatening marine calcifying organisms.' },
    { label: 'Krebs Cycle', text: 'The Krebs cycle is a series of chemical reactions that extract energy from acetyl-CoA in aerobic respiration.' },
  ],
  art: [
    { label: 'Impressionism', text: 'Impressionism emerged in 19th-century France as painters sought to capture fleeting moments with loose, visible brushwork.' },
    { label: 'Jazz Origins', text: 'Jazz developed in New Orleans through the fusion of blues, ragtime, and African musical traditions in the early 1900s.' },
    { label: 'Shakespeare', text: 'Shakespeare\'s tragedies explore the fatal consequences of ambition, jealousy, and betrayal in deeply human characters.' },
    { label: 'Bauhaus School', text: 'The Bauhaus school unified fine art and functional design, profoundly influencing modern architecture and industrial aesthetics.' },
    { label: 'Abstract Expressionism', text: 'Abstract expressionism rejected representational imagery in favor of conveying emotion through gesture and color.' },
    { label: 'Sonata Form', text: 'The sonata form structures classical compositions with exposition, development, and recapitulation sections.' },
    { label: 'Cubism', text: 'Cubism fragmented objects into geometric planes viewed simultaneously from multiple perspectives, pioneered by Picasso and Braque.' },
    { label: 'The Novel', text: 'The novel emerged as a literary form in 18th-century Europe, offering extended narrative exploration of character and society.' },
    { label: 'Wabi-Sabi', text: 'Wabi-sabi is a Japanese aesthetic concept that finds beauty in imperfection, transience, and incompleteness.' },
    { label: 'Film Noir', text: 'Film noir used chiaroscuro lighting and morally ambiguous characters to portray a cynical, fatalistic view of modern life.' },
    { label: 'The Renaissance', text: 'The Renaissance saw a revival of classical Greco-Roman ideals in art, emphasizing humanism, perspective, and anatomical accuracy.' },
    { label: 'Blues Music', text: 'Blues music originated among African Americans in the Deep South, expressing hardship through call-and-response patterns.' },
    { label: 'Postmodernism', text: 'Postmodernism in literature uses metafiction, irony, and fragmentation to challenge conventional narrative and meaning.' },
    { label: 'Chiaroscuro', text: 'Chiaroscuro uses dramatic contrasts between light and shadow to create three-dimensionality and emotional intensity in painting.' },
    { label: 'Haiku', text: 'The haiku condenses a moment of observation into 17 syllables, emphasizing seasonal imagery and juxtaposition.' },
    { label: 'Street Art', text: 'Street art transformed urban walls into public galleries, blending social commentary with accessible visual language.' },
    { label: 'Counterpoint', text: 'Counterpoint in music weaves independent melodic lines together in harmonically coherent ways, as mastered by Bach.' },
    { label: 'Minimalism', text: 'Minimalist sculpture strips away ornamentation to reveal the pure geometric relationships between form and space.' },
    { label: 'Magic Realism', text: 'Magic realism blends fantastical elements seamlessly into realistic narratives, exploring myth and historical trauma.' },
    { label: 'Romanticism', text: 'The Romantic movement elevated emotion, nature, and individual experience over Enlightenment reason and classical restraint.' },
    { label: 'Electronic Music', text: 'Electronic music emerged in the mid-20th century as composers began using synthesizers, tape manipulation, and computers.' },
    { label: 'Cut-Up Technique', text: 'The cut-up technique, used by Burroughs and Tzara, creates new texts by literally cutting and rearranging existing ones.' },
    { label: 'Surrealism', text: 'Surrealism sought to unlock the unconscious mind through dreamlike imagery and unexpected juxtapositions of objects.' },
    { label: 'Ink Wash Painting', text: 'Traditional ink wash painting in East Asia uses gradations of black ink to suggest vast landscapes with minimal strokes.' },
    { label: 'Fugue', text: 'The fugue is a complex polyphonic composition in which a main theme is introduced and developed by multiple voices in turn.' },
  ],
  history: [
    { label: 'Printing Press', text: 'The printing press, invented by Gutenberg around 1440, democratized knowledge and accelerated the spread of the Reformation.' },
    { label: 'Roman Empire', text: 'The Roman Empire at its height controlled a contiguous territory stretching from Scotland to Mesopotamia.' },
    { label: 'Silk Road', text: 'The Silk Road was a network of trade routes linking China to the Mediterranean, exchanging goods, ideas, and diseases.' },
    { label: 'French Revolution', text: 'The French Revolution dismantled the ancien régime through a decade of radical political transformation and mass violence.' },
    { label: 'Black Death', text: 'The Black Death killed roughly a third of Europe\'s population in the 14th century, reshaping its social and economic structure.' },
    { label: 'Ancient Egypt', text: 'Ancient Egyptian civilization flourished along the Nile for three millennia, sustained by annual flood-deposited silt.' },
    { label: 'Industrial Revolution', text: 'The Industrial Revolution transformed production from artisanal craft to mechanized factory output, beginning in Britain.' },
    { label: 'Alexander the Great', text: 'Alexander the Great\'s campaigns spread Hellenistic culture from Greece to northwestern India in the 4th century BCE.' },
    { label: 'Cold War', text: 'The Cold War divided the world into competing ideological blocs, driving an arms race and numerous proxy conflicts.' },
    { label: 'Feudalism', text: 'Feudalism organized medieval European society into hierarchies of lords, vassals, and serfs bound by land and service.' },
    { label: 'Mongol Empire', text: 'The Mongol Empire, at its peak, was the largest contiguous land empire in history, stretching across Eurasia.' },
    { label: 'Atlantic Slave Trade', text: 'The Atlantic slave trade forcibly transported over 12 million Africans to the Americas between the 15th and 19th centuries.' },
    { label: 'Westphalia Treaty', text: 'The Treaty of Westphalia in 1648 established the principle of state sovereignty that underpins the modern international order.' },
    { label: 'Tang Dynasty', text: 'The Tang Dynasty is remembered as a golden age of Chinese culture, poetry, and cosmopolitan openness to foreign influence.' },
    { label: 'World War I', text: 'World War I was triggered by the assassination of Archduke Franz Ferdinand and drew in all major European powers.' },
    { label: 'Magna Carta', text: 'The Magna Carta of 1215 placed limits on royal power and laid early foundations for constitutional governance in England.' },
    { label: 'Ottoman Empire', text: 'The Ottoman Empire endured for over 600 years, connecting three continents through trade, administration, and military power.' },
    { label: 'The Enlightenment', text: 'The Enlightenment promoted reason, individual rights, and skepticism of authority, inspiring both American and French revolutions.' },
    { label: 'Maya Civilization', text: 'The Maya developed advanced mathematics, astronomy, and a written script long before European contact.' },
    { label: 'Colonization Americas', text: 'The colonization of the Americas by European powers dramatically transformed its demographics, ecosystems, and cultures.' },
    { label: 'Berlin Wall', text: 'The Berlin Wall, built in 1961 and torn down in 1989, stood as the defining symbol of Cold War division.' },
    { label: 'Meiji Restoration', text: 'The Meiji Restoration modernized Japan in decades by selectively adopting Western technology, law, and military organization.' },
    { label: 'Roman Republic', text: 'The Roman Republic evolved through centuries of conflict between patricians and plebeians over political representation.' },
    { label: 'Athenian Democracy', text: 'Ancient Greek democracy in Athens allowed male citizens to participate directly in legislation and governance.' },
    { label: 'The Crusades', text: 'The Crusades were a series of religious military campaigns by Western Christians to recapture the Holy Land from Muslim rule.' },
  ],
  food: [
    { label: 'Fermentation', text: 'Fermentation uses microorganisms to transform sugars into alcohol, acids, or gases, preserving food and developing complex flavors.' },
    { label: 'Maillard Reaction', text: 'The Maillard reaction, occurring above 140°C, produces the hundreds of flavor compounds responsible for browned food\'s taste.' },
    { label: 'Umami', text: 'Umami, the fifth basic taste, is triggered by glutamate found in aged cheeses, cured meats, and fermented sauces.' },
    { label: 'Haute Cuisine', text: 'French haute cuisine codified classical cooking techniques into a rigorous system under Escoffier in the early 20th century.' },
    { label: 'Sushi Origins', text: 'Sushi traces its origins to Southeast Asian methods of fermenting fish with rice as a preservation technique.' },
    { label: 'Olive Oil', text: 'Extra-virgin olive oil, produced from cold-pressed olives, is prized for its polyphenol content and flavor complexity.' },
    { label: 'Columbian Exchange', text: 'The Columbian Exchange introduced maize, tomatoes, and potatoes to Europe, fundamentally reshaping global diets.' },
    { label: 'Emulsification', text: 'Emulsification allows oil and water to blend into stable mixtures like mayonnaise through the action of lecithin.' },
    { label: 'Sourdough', text: 'Sourdough fermentation uses wild yeasts and lactic acid bacteria to leaven bread and develop its characteristic tang.' },
    { label: 'Spice Trade', text: 'Spices like cinnamon, pepper, and cloves were once so valuable they drove European exploration of maritime trade routes.' },
    { label: 'Blanching', text: 'Blanching briefly scalds vegetables in boiling water to halt enzyme action before freezing, preserving color and texture.' },
    { label: 'Scoville Scale', text: 'The Scoville scale measures the concentration of capsaicin in peppers, quantifying their perceived heat.' },
    { label: 'Molecular Gastronomy', text: 'Molecular gastronomy applies scientific techniques like spherification and sous-vide to create unexpected dining experiences.' },
    { label: 'Chocolate', text: 'Chocolate is derived from cacao beans through fermentation, drying, roasting, and conching over several days.' },
    { label: 'Gut Microbiome', text: 'The gut microbiome, comprising trillions of bacteria, influences digestion, immunity, and even mental health.' },
    { label: 'Confit', text: 'Confit is a preservation method where meat is slowly cooked and stored submerged in its own fat.' },
    { label: 'Tea Culture', text: 'Tea cultivation began in ancient China; today it is the most widely consumed beverage in the world after water.' },
    { label: 'Caramelization', text: 'Caramelization chemically transforms sugars at high heat, producing golden-brown color and complex sweet bitterness.' },
    { label: 'Miso Paste', text: 'Traditional miso paste is fermented for months or years from soybeans, salt, and koji, developing deep savory complexity.' },
    { label: 'Food Safety', text: 'Food safety laws emerged from industrialization scandals that revealed contamination in meatpacking and canning plants.' },
    { label: 'Mediterranean Diet', text: 'The Mediterranean diet emphasizes vegetables, legumes, whole grains, fish, and olive oil, linked to cardiovascular health.' },
    { label: 'Beef Marbling', text: 'Marbling in beef refers to intramuscular fat distribution, which melts during cooking to provide juiciness and flavor.' },
    { label: 'Vinegar', text: 'Vinegar is produced by acetobacter bacteria oxidizing ethanol in wine or fermented grain into acetic acid.' },
    { label: 'Refined Flour', text: 'Refined flour loses most of its fiber and micronutrients during milling, prompting mandatory fortification in many countries.' },
    { label: 'Kimchi', text: 'Korean kimchi is lacto-fermented cabbage spiced with chili paste, ginger, and garlic, serving as a probiotic staple.' },
  ],
  sports: [
    { label: 'Offside Rule', text: 'Football\'s offside rule was introduced to prevent players from gaining an unfair advantage by positioning near the goal.' },
    { label: 'Marathon Distance', text: 'The marathon distance of 42.195 km was standardized at the 1908 London Olympics to finish in front of the royal box.' },
    { label: 'Altitude Training', text: 'High-altitude training increases red blood cell count as the body adapts to reduced oxygen availability.' },
    { label: 'Tennis Rackets', text: 'Tennis racket technology has evolved from wooden frames to graphite composites, dramatically increasing power and spin.' },
    { label: 'Designated Hitter', text: 'The designated hitter rule in baseball allows teams to substitute a specialized batter for the pitcher in the lineup.' },
    { label: 'VO2 Max', text: 'VO2 max measures the maximum rate of oxygen consumption during intense exercise, a key indicator of aerobic fitness.' },
    { label: 'Basketball Origins', text: 'Basketball was invented by James Naismith in 1891 as an indoor game to keep students active during winter.' },
    { label: 'Tour de France', text: 'The Tour de France is a 21-stage cycling race covering approximately 3,500 km through varied French terrain.' },
    { label: 'Interval Training', text: 'Interval training alternates high-intensity effort with rest periods to improve cardiovascular fitness more efficiently.' },
    { label: 'Sumo Wrestling', text: 'Sumo wrestling is governed by ancient Shinto ritual and strict hierarchies, with bouts often lasting only seconds.' },
    { label: 'Butterfly Stroke', text: 'The butterfly stroke in swimming emerged from a loophole in the breaststroke rules and was formalized as its own style.' },
    { label: 'Muscle Hypertrophy', text: 'Muscle hypertrophy occurs when resistance training causes microtears that repair into larger, stronger fibers.' },
    { label: 'Formula 1 Aero', text: 'Formula 1 aerodynamicists use computational fluid dynamics to optimize downforce and drag across every surface of the car.' },
    { label: 'Cricket Test', text: 'Cricket\'s Test format can span five days, testing not only physical skill but strategic endurance and mental resilience.' },
    { label: 'Periodization', text: 'Periodization divides an athlete\'s training into cycles of varying intensity and volume to peak at competition time.' },
    { label: 'Offside Trap', text: 'The offside trap in soccer requires defenders to hold a line simultaneously to catch attacking players in an offside position.' },
    { label: 'Proprioception', text: 'Proprioception is the body\'s ability to sense its own position and movement, crucial for balance and coordination in sport.' },
    { label: 'Belt Grading', text: 'The grading system in martial arts uses colored belts to signify a practitioner\'s level of technical proficiency.' },
    { label: 'Nordic Skiing', text: 'Nordic skiing combines cross-country skiing and biathlon, demanding exceptional aerobic capacity and marksmanship.' },
    { label: 'Goal-Line Tech', text: 'Goal-line technology uses multiple high-speed cameras and magnetic sensors to determine whether the ball crossed the line.' },
    { label: 'Plyometrics', text: 'Plyometrics train the stretch-shortening cycle of muscles to develop explosive power for jumping and sprinting.' },
    { label: 'Ryder Cup', text: 'The Ryder Cup pits European and American professional golfers against each other in team match play every two years.' },
    { label: 'Fencing', text: 'Fencing descended from Renaissance swordsmanship traditions and uses three weapons with different rules and target zones.' },
    { label: 'Lacrosse', text: 'Lacrosse has Indigenous North American origins and is one of the oldest team sports still played in North America.' },
    { label: 'Sleep & Sport', text: 'Sleep deprivation significantly impairs reaction time, decision-making, and muscle recovery in competitive athletes.' },
  ],
}

async function main() {
  console.log('Loading model...')
  const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { quantized: true })

  const allEntries = []
  for (const [cluster, items] of Object.entries(TEXTS)) {
    console.log(`Embedding ${cluster} (${items.length} items)...`)
    for (const item of items) {
      const output = await extractor(item.text, { pooling: 'mean', normalize: true })
      allEntries.push({ cluster, label: item.label, text: item.text, embedding: Array.from(output.data) })
    }
  }

  console.log('Running UMAP...')
  const umapModule = await import('umap-js')
  const UMAP = umapModule.UMAP || umapModule.default?.UMAP
  const embeddings = allEntries.map(e => e.embedding)
  const umap = new UMAP({ nComponents: 2, nNeighbors: 12, minDist: 0.08, spread: 1.2 })
  const embedding2D = await umap.fitAsync(embeddings, epoch => {
    if (epoch % 50 === 0) process.stdout.write(`  epoch ${epoch}\r`)
  })
  console.log('\nUMAP done.')

  const xs = embedding2D.map(p => p[0]), ys = embedding2D.map(p => p[1])
  const xMin = Math.min(...xs), xMax = Math.max(...xs)
  const yMin = Math.min(...ys), yMax = Math.max(...ys)
  const norm = (v, min, max) => ((v - min) / (max - min)) * 11 - 5.5

  const nodes = allEntries.map((entry, i) => ({
    id: `node-${i}`,
    label: entry.label, text: entry.text, cluster: entry.cluster,
    x: parseFloat(norm(embedding2D[i][0], xMin, xMax).toFixed(4)),
    y: parseFloat(norm(embedding2D[i][1], yMin, yMax).toFixed(4)),
    embedding: entry.embedding.map(v => parseFloat(v.toFixed(6))),
  }))

  const outPath = resolve(__dirname, '../src/data/embeddings.ts')
  mkdirSync(resolve(__dirname, '../src/data'), { recursive: true })
  writeFileSync(outPath, `// Auto-generated by scripts/generate-data.mjs\nimport type { EmbeddingNode } from '../types'\n\nexport const EMBEDDING_NODES: EmbeddingNode[] = ${JSON.stringify(nodes, null, 2)}\n`, 'utf8')
  console.log(`Written ${nodes.length} nodes to ${outPath}`)
}

main().catch(console.error)
