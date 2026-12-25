// The first two entries are achievements. The project concepts follow them.
const projectCards = [
  {
    title:'Programming in Java', category:'NPTEL · Elite', image:'assets/java-certificate.webp',
    imageAlt:'NPTEL Elite certificate for Akshay D, Programming in Java, IIT Kharagpur, 72%.',
    lead:'I earned an Elite certificate with a final score of 72%.',
    detail:'I completed IIT Kharagpur’s 12-week NPTEL course from July to October 2026. I received full marks on the online assignments.',
    facts:[['Assignments','25 / 25'],['Proctored exam','46.5 / 75'],['Final score','72%']],
    tags:['Java','IIT Kharagpur','Jul–Oct 2026']
  },
  {
    title:'Cipher Carnival', category:'CTF · 2nd place', image:'assets/cipher-certificate.webp',
    imageAlt:'Certificate of appreciation for Akshay D, second place in the Cipher Carnival CTF challenge.',
    photo:'assets/cipher-team.webp',
    photoAlt:'Team Aura former receiving the Cipher Carnival award in Rajapalayam on 27 July 2026.',
    lead:'My team, Aura former, took second place in the Capture the Flag challenge.',
    detail:'Ramco Institute of Technology’s Department of Computer Science and Engineering hosted the challenge in Rajapalayam on July 23, 24 and 27, 2026.',
    facts:[['Result','Second place'],['Team','Aura former'],['Award ceremony','27 July 2026']],
    tags:['Capture the Flag','Cybersecurity','Team competition']
  },
  {
    title:'Nightshift', category:'Computer vision', image:'assets/project-0.webp',
    lead:'Can a camera follow a car through traffic when rain turns the road into a mirror?',
    detail:'A night-driving experiment that pairs a vehicle detector with motion tracking. Replay the same junction in dry and wet conditions, then inspect each frame where the tracker loses a car.',
    steps:["Pair dry and rainy footage from one junction.","Follow each vehicle through the crossing.","Review identity switches frame by frame."],
    tags:['YOLO','OpenCV','ByteTrack']
  },
  {
    title:'Umbra', category:'Generative AI', image:'assets/project-1.webp',
    lead:'One storyboard, many worlds. Keep the same astronaut in every shot.',
    detail:'Start with a character reference and a sketch. A diffusion pipeline keeps the silhouette and framing consistent while the artist experiments with light, atmosphere and terrain.',
    steps:["Choose an astronaut reference and pose.","Render variations under different lighting.","Compare the suit and silhouette across shots."],
    tags:['Diffusers','ControlNet','PyTorch']
  },
  {
    title:'Ada', category:'Language models', image:'assets/project-2.webp',
    lead:'A research assistant that shows its sources.',
    detail:'Ask a question across a library of papers. Ada retrieves passages, ranks the evidence and links each statement back to the paragraph that supports it. When sources disagree, the reader sees both.',
    steps:["Index a library of papers by paragraph.","Rank the passages for a research question.","Check every claim against the cited text."],
    tags:['RAG','Qdrant','FastAPI']
  },
  {
    title:'Resonance', category:'Audio intelligence', image:'assets/project-3.webp',
    lead:'Find the faint mechanical click hiding under a factory floor’s constant hum.',
    detail:'A sound monitor learns the normal rhythm of a machine. When that rhythm changes, it highlights the unusual frequencies and saves a short clip for an engineer to review.',
    steps:["Capture the machine across operating speeds.","Compare its spectrum with a normal cycle.","Mark the time and frequency of each anomaly."],
    tags:['librosa','Spectrograms','PyTorch']
  },
  {
    title:'Forma', category:'Visual search', image:'assets/project-4.webp',
    lead:'Search an architecture archive with a description of light.',
    detail:'Type “late afternoon shadows on concrete” or start from a photograph. Matching images appear side by side, with tools to refine the search by material, geometry or mood.',
    steps:["Index photographs by their visual features.","Search with text or a reference image.","Refine the matches by light and material."],
    tags:['CLIP','FAISS','Python']
  },
  {
    title:'Watershed', category:'Earth observation', image:'assets/project-5.webp',
    lead:'Trace a changing river from space, one season at a time.',
    detail:'Compare satellite passes over the same watershed. A segmentation model separates water from land, while a cloud mask keeps shadows and missing observations out of the change map.',
    steps:["Align satellite passes from two seasons.","Mask clouds and segment the river.","Map where the river gained or lost ground."],
    tags:['U-Net','Rasterio','Sentinel-2']
  }
];

const skillCards = [
  {
    title:'Deep learning', category:'Skill', image:'assets/skill-0.webp',
    lead:'What changes when a model sees a different kind of image?',
    detail:'Train a small baseline, then test one change at a time. Compare learning curves and inspect the mistakes on images from a new camera before choosing a larger model.',
    steps:["Train a compact baseline on one camera.","Fine-tune with a second camera’s images.","Check whether the first camera still performs well."],
    tags:['PyTorch','CNNs','Transfer learning']
  },
  {
    title:'LLM pipelines', category:'Skill', image:'assets/skill-1.webp',
    lead:'Give a language model the right evidence for each question.',
    detail:'Split documents along section boundaries, embed each passage and rank matches. Test retrieval and the final answer separately to locate the source of a bad citation.',
    steps:["Write questions with known source passages.","Measure how often the search retrieves them.","Review whether each answer uses its evidence."],
    tags:['Embeddings','RAG','Reranking']
  },
  {
    title:'Computer vision', category:'Skill', image:'assets/skill-2.webp',
    lead:'Turn frames into objects, tracks and measurements.',
    detail:'Label a sequence, train a detector and follow objects across frames. Review performance by lighting, distance and occlusion to catch failures an average score can hide.',
    steps:["Label objects in consecutive frames.","Run the detector and connect its tracks.","Sort missed detections by lighting condition."],
    tags:['OpenCV','Detection','Segmentation']
  },
  {
    title:'MLOps', category:'Skill', image:'assets/skill-3.webp',
    lead:'Make it possible to recreate a prediction after the model changes.',
    detail:'Version the training data and weights together. Package the inference service, run a fixed test set on each release and watch for drift in live inputs.',
    steps:["Record the data version for each run.","Test the service on fixed examples.","Monitor new inputs and flag changes."],
    tags:['Docker','MLflow','FastAPI']
  },
  {
    title:'Neural nets', category:'Skill', image:'assets/skill-4.webp',
    lead:'Look inside a network to see what it responds to.',
    detail:'Compare feature maps across layers. Mask individual regions of an image and measure the change in confidence to check whether the network relies on the background.',
    steps:["Locate the strongest image activations.","Cover one region at a time.","Chart how the class scores change."],
    tags:['Attention','Grad-CAM','Ablation']
  },
  {
    title:'Data science', category:'Skill', image:'assets/skill-5.webp',
    lead:'A good model starts with a question the data can answer.',
    detail:'Check how the sample was collected, look for gaps and separate training data from evaluation data by time. Compare the model with a simple rule before judging its value.',
    steps:["Inspect how each observation was collected.","Build a time-based validation split.","Compare the forecast with a simple baseline."],
    tags:['SQL','Pandas','scikit-learn']
  },
  {
    title:'AI engineer', category:'Sample experience', image:'assets/skill-6.webp',
    lead:'Applied AI studio · Research assistant prototype',
    detail:'Design a document search workflow for a research team. Work with readers to define useful answers and build a review set from the questions they ask each week.',
    steps:["Interview readers about recurring questions.","Prototype a search tool on a small archive.","Collect feedback on answers and citations."],
    tags:['Prototyping','Language models','Evaluation']
  },
  {
    title:'Vision research', category:'Sample experience', image:'assets/skill-7.webp',
    lead:'Imaging lab · Low-light perception study',
    detail:'Build a benchmark of street scenes captured after dark. Compare object detectors in rain and glare, then document the conditions that cause them to miss pedestrians.',
    steps:["Choose scenes with heavy glare and rain.","Test detectors against the same labels.","Summarize failures in a visual report."],
    tags:['Research','Computer vision','Benchmarking']
  },
  {
    title:'ML deployment', category:'Sample experience', image:'assets/skill-8.webp',
    lead:'Engineering team · Model release workflow',
    detail:'Turn an experimental notebook into a reproducible prediction service. Add validation checks, measure inference time and plan how to roll back a release.',
    steps:["Extract inference code from a notebook.","Test a containerized service under load.","Rehearse rollback to the previous release."],
    tags:['Model serving','Testing','Monitoring']
  }
];
